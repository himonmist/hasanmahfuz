<?php
declare(strict_types=1);

/*
 * MD Hasan Mahfuz — portfolio admin core.
 * No framework, no database: content is one JSON file the public site reads,
 * photos are re-encoded to WebP (originals and their metadata are never kept).
 */

const HM_SECTORS = ['Medical', 'Government', 'Corporate', 'Academic', 'Mentorship'];
const HM_CATEGORIES = ['training', 'achievement', 'events', 'projects'];
const HM_MAX_UPLOAD_BYTES = 20 * 1024 * 1024;   // per photo
const HM_MAX_PIXELS = 60_000_000;               // decompression-bomb guard
const HM_MAX_FILES = 20;                        // per submission
const HM_LOCK_AFTER = 5;                        // failed logins
const HM_LOCK_SECONDS = 900;                    // 15 minutes
const HM_IDLE_SECONDS = 1800;                   // 30 minutes
const HM_MIN_PASSWORD = 12;
const HM_FILE_RE = '/^[a-f0-9]{16}-(640|1600)\.webp$/';

function hm_paths(): array
{
    $site = getenv('HM_SITE_ROOT') ?: dirname(__DIR__);
    $private = getenv('HM_ADMIN_PRIVATE') ?: __DIR__ . '/private';
    return [
        'site' => $site,
        'private' => $private,
        'config' => $private . '/config.php',
        'rate' => $private . '/ratelimit.json',
        'lock' => $private . '/content.lock',
        'sessions' => $private . '/sessions',
        'content' => $site . '/content/site.json',
        'uploads' => $site . '/uploads',
    ];
}

/* ---------- small helpers ---------- */

function h(?string $s): string
{
    return htmlspecialchars((string) $s, ENT_QUOTES | ENT_SUBSTITUTE | ENT_HTML5, 'UTF-8');
}

function hm_clean_text(mixed $v, int $max): string
{
    if (!is_string($v)) return '';
    if (!mb_check_encoding($v, 'UTF-8')) return '';
    $v = preg_replace('/[\x00-\x1F\x7F\x{200B}-\x{200F}\x{202A}-\x{202E}\x{2066}-\x{2069}]/u', ' ', $v) ?? '';
    $v = trim(preg_replace('/\s+/u', ' ', $v) ?? '');
    return mb_substr($v, 0, $max);
}

function hm_write_atomic(string $file, string $data): void
{
    $dir = dirname($file);
    if (!is_dir($dir) && !mkdir($dir, 0750, true) && !is_dir($dir)) throw new RuntimeException('Cannot create ' . basename($dir));
    $tmp = $dir . '/.' . basename($file) . '.' . bin2hex(random_bytes(6)) . '.tmp';
    if (file_put_contents($tmp, $data, LOCK_EX) === false) throw new RuntimeException('Cannot write ' . basename($file));
    if (!rename($tmp, $file)) { @unlink($tmp); throw new RuntimeException('Cannot save ' . basename($file)); }
}

/* ---------- config & passwords ---------- */

function hm_config(): ?array
{
    $f = hm_paths()['config'];
    if (!is_file($f)) return null;
    $c = include $f;
    return is_array($c) && isset($c['user'], $c['hash']) ? $c : null;
}

function hm_save_config(array $c): void
{
    hm_write_atomic(hm_paths()['config'], "<?php\nreturn " . var_export($c, true) . ";\n");
    if (function_exists('opcache_invalidate')) @opcache_invalidate(hm_paths()['config'], true);
}

function hm_password_problem(string $new, string $current = ''): ?string
{
    if (mb_strlen($new) < HM_MIN_PASSWORD) return 'Use at least ' . HM_MIN_PASSWORD . ' characters.';
    if (mb_strlen($new) > 200) return 'That password is too long.';
    if ($current !== '' && hash_equals($current, $new)) return 'Choose a password different from the current one.';
    if (preg_match('/^(.)\1+$/u', $new)) return 'That password is too easy to guess.';
    return null;
}

/* ---------- login rate limiting ---------- */

function hm_rate_update(callable $fn): mixed
{
    $f = hm_paths()['rate'];
    if (!is_dir(dirname($f))) mkdir(dirname($f), 0750, true);
    $fh = fopen($f, 'c+');
    if (!$fh) throw new RuntimeException('Cannot open rate file');
    flock($fh, LOCK_EX);
    $data = json_decode(stream_get_contents($fh) ?: '{}', true);
    if (!is_array($data)) $data = [];
    $now = time();
    foreach ($data as $k => $r) if (($r['until'] ?? 0) < $now && ($r['last'] ?? 0) < $now - HM_LOCK_SECONDS) unset($data[$k]);
    $result = $fn($data, $now);
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, json_encode($data));
    fflush($fh);
    flock($fh, LOCK_UN);
    fclose($fh);
    return $result;
}

function hm_rate_key(string $ip): string
{
    return hash('sha256', $ip);
}

/** Seconds left on a lock-out for this address, 0 when it may try. */
function hm_locked_for(string $ip): int
{
    $k = hm_rate_key($ip);
    return (int) hm_rate_update(fn (array &$d, int $now) => max(0, ($d[$k]['until'] ?? 0) - $now));
}

function hm_rate_fail(string $ip): void
{
    $k = hm_rate_key($ip);
    hm_rate_update(function (array &$d, int $now) use ($k) {
        $r = $d[$k] ?? ['n' => 0, 'until' => 0, 'last' => 0];
        $r['n'] = ($r['last'] < $now - HM_LOCK_SECONDS) ? 1 : $r['n'] + 1;
        $r['last'] = $now;
        if ($r['n'] >= HM_LOCK_AFTER) { $r['until'] = $now + HM_LOCK_SECONDS; $r['n'] = 0; }
        $d[$k] = $r;
        return null;
    });
}

function hm_rate_clear(string $ip): void
{
    $k = hm_rate_key($ip);
    hm_rate_update(function (array &$d) use ($k) { unset($d[$k]); return null; });
}

/** @return 'ok'|'bad'|'locked'|'unconfigured' */
function hm_check_login(string $user, string $pass, string $ip): string
{
    $c = hm_config();
    if (!$c) return 'unconfigured';
    if (hm_locked_for($ip) > 0) return 'locked';
    $okUser = hash_equals((string) $c['user'], $user);
    $okPass = password_verify($pass, (string) $c['hash']); // always run: no timing hint about the username
    if ($okUser && $okPass) {
        hm_rate_clear($ip);
        if (password_needs_rehash((string) $c['hash'], PASSWORD_DEFAULT)) { $c['hash'] = password_hash($pass, PASSWORD_DEFAULT); hm_save_config($c); }
        return 'ok';
    }
    hm_rate_fail($ip);
    return hm_locked_for($ip) > 0 ? 'locked' : 'bad';
}

/* ---------- sessions & CSRF ---------- */

function hm_session_start(bool $secure = true): void
{
    if (session_status() === PHP_SESSION_ACTIVE) return;
    $dir = hm_paths()['sessions'];
    if (!is_dir($dir)) mkdir($dir, 0700, true);
    session_save_path($dir);
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.gc_maxlifetime', (string) HM_IDLE_SECONDS);
    session_name('hm_admin');
    session_set_cookie_params(['lifetime' => 0, 'path' => '/admin/', 'secure' => $secure, 'httponly' => true, 'samesite' => 'Strict']);
    session_start();
    $now = time();
    if (isset($_SESSION['seen']) && $now - (int) $_SESSION['seen'] > HM_IDLE_SECONDS) { $_SESSION = []; session_regenerate_id(true); }
    $_SESSION['seen'] = $now;
}

function hm_csrf_token(): string
{
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
    return $_SESSION['csrf'];
}

function hm_csrf_ok(mixed $token): bool
{
    return is_string($token) && !empty($_SESSION['csrf']) && hash_equals($_SESSION['csrf'], $token);
}

/* ---------- images ---------- */

/** Turn PHP's $_FILES['x'] (single or multiple) into a list of files that were really sent. */
function hm_files(mixed $f): array
{
    if (!is_array($f) || !isset($f['name'])) return [];
    if (!is_array($f['name'])) $f = array_map(fn ($v) => [$v], $f);
    $out = [];
    foreach ($f['name'] as $i => $name) {
        if (($f['error'][$i] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) continue;
        $out[] = ['name' => (string) $name, 'tmp' => (string) ($f['tmp_name'][$i] ?? ''), 'error' => (int) $f['error'][$i], 'size' => (int) ($f['size'][$i] ?? 0)];
    }
    return $out;
}

function hm_upload_error(int $code): string
{
    return match ($code) {
        UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE => 'is larger than the server allows',
        UPLOAD_ERR_PARTIAL => 'was only partly uploaded',
        default => 'could not be uploaded',
    };
}

/**
 * Validate an image by decoding it, then write fresh 1600px and 640px WebP copies.
 * Anything that is not a real JPEG/PNG/WebP picture is refused.
 * @return array{id:string,thumb:string,full:string,ratio:float}
 */
function hm_process_image(string $path, string $uploadsDir): array
{
    if (!is_file($path)) throw new InvalidArgumentException('missing file');
    $size = filesize($path);
    if ($size === false || $size === 0 || $size > HM_MAX_UPLOAD_BYTES) throw new InvalidArgumentException('must be a photo under ' . (HM_MAX_UPLOAD_BYTES >> 20) . ' MB');
    $info = @getimagesize($path);
    if (!$info || !in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) throw new InvalidArgumentException('is not a JPEG, PNG or WebP photo');
    [$w, $h] = $info;
    if ($w < 1 || $h < 1 || $w * $h > HM_MAX_PIXELS) throw new InvalidArgumentException('has unsupported dimensions');
    @ini_set('memory_limit', '512M');
    $src = match ($info[2]) {
        IMAGETYPE_JPEG => @imagecreatefromjpeg($path),
        IMAGETYPE_PNG => @imagecreatefrompng($path),
        IMAGETYPE_WEBP => @imagecreatefromwebp($path),
    };
    if (!$src) throw new InvalidArgumentException('could not be read as a photo');
    if ($info[2] === IMAGETYPE_JPEG && function_exists('exif_read_data')) {
        $o = (int) (@exif_read_data($path)['Orientation'] ?? 1);
        $rot = [3 => 180, 6 => -90, 8 => 90][$o] ?? 0;
        if ($rot) { $r = imagerotate($src, $rot, 0); if ($r) { imagedestroy($src); $src = $r; } }
    }
    $w = imagesx($src); $h = imagesy($src);
    if (!is_dir($uploadsDir) && !mkdir($uploadsDir, 0755, true) && !is_dir($uploadsDir)) throw new RuntimeException('Cannot create the uploads folder');
    $id = bin2hex(random_bytes(8));
    foreach ([1600 => 82, 640 => 78] as $max => $q) {
        $scale = min(1, $max / max($w, $h));
        $nw = max(1, (int) round($w * $scale)); $nh = max(1, (int) round($h * $scale));
        $dst = imagecreatetruecolor($nw, $nh);
        imagealphablending($dst, false); imagesavealpha($dst, true);
        imagecopyresampled($dst, $src, 0, 0, 0, 0, $nw, $nh, $w, $h);
        $file = "$uploadsDir/$id-$max.webp";
        if (!imagewebp($dst, $file, $q)) { imagedestroy($dst); imagedestroy($src); throw new RuntimeException('Cannot save the photo'); }
        imagedestroy($dst);
        @chmod($file, 0644);
    }
    imagedestroy($src);
    return ['id' => $id, 'thumb' => "/uploads/$id-640.webp", 'full' => "/uploads/$id-1600.webp", 'ratio' => round($w / $h, 4)];
}

/** Delete an upload pair by its public path; ignores anything that is not an admin upload. */
function hm_delete_upload(string $publicPath): void
{
    $name = basename($publicPath);
    if ($publicPath !== "/uploads/$name" || !preg_match(HM_FILE_RE, $name)) return;
    $id = substr($name, 0, 16);
    foreach ([640, 1600] as $s) {
        $f = hm_paths()['uploads'] . "/$id-$s.webp";
        if (is_file($f)) @unlink($f);
    }
}

/* ---------- content store ---------- */

function hm_content_read(): array
{
    $f = hm_paths()['content'];
    $d = is_file($f) ? json_decode((string) file_get_contents($f), true) : null;
    if (!is_array($d)) $d = [];
    return ['version' => 1, 'trainings' => array_values($d['trainings'] ?? []), 'gallery' => array_values($d['gallery'] ?? [])];
}

/** Read-modify-write the content file under an exclusive lock. */
function hm_content_update(callable $fn): mixed
{
    $p = hm_paths();
    if (!is_dir($p['private'])) mkdir($p['private'], 0750, true);
    $lock = fopen($p['lock'], 'c');
    if (!$lock) throw new RuntimeException('Cannot lock content');
    flock($lock, LOCK_EX);
    try {
        $data = hm_content_read();
        $result = $fn($data);
        $data['updated'] = gmdate('c');
        hm_write_atomic($p['content'], json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR));
        @chmod($p['content'], 0644);
        return $result;
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

/** @return array{0: array, 1: string[]} cleaned training fields and error messages */
function hm_validate_training(array $in): array
{
    $t = [
        'badge' => hm_clean_text($in['badge'] ?? '', 80),
        'title' => hm_clean_text($in['title'] ?? '', 200),
        'org' => hm_clean_text($in['org'] ?? '', 200),
        'when' => hm_clean_text($in['when'] ?? '', 60),
        'detail' => hm_clean_text($in['detail'] ?? '', 160),
        'sector' => in_array($in['sector'] ?? '', HM_SECTORS, true) ? $in['sector'] : '',
    ];
    $e = [];
    foreach (['badge' => 'Programme name', 'title' => 'Title', 'org' => 'Organisation', 'when' => 'Date'] as $k => $label) if ($t[$k] === '') $e[] = "$label is required.";
    if ($t['sector'] === '') $e[] = 'Choose a sector.';
    return [$t, $e];
}

function hm_new_id(): string
{
    return bin2hex(random_bytes(6));
}

/** @param array<int, array{id:string,thumb:string,full:string,ratio:float}> $images */
function hm_add_training(array $t, array $images, bool $toGallery = true): string
{
    $id = hm_new_id();
    return hm_content_update(function (array &$d) use ($t, $images, $toGallery, $id) {
        $t['id'] = $id;
        $t['cover'] = $images[0]['thumb'] ?? null;
        $t['photos'] = array_map(fn ($i) => $i['thumb'], $images);
        $t['added'] = gmdate('c');
        array_unshift($d['trainings'], $t);
        if ($toGallery) {
            $caption = $t['badge'] . ' — ' . $t['title'];
            foreach (array_reverse($images) as $img) {
                array_unshift($d['gallery'], ['id' => hm_new_id(), 'thumb' => $img['thumb'], 'full' => $img['full'], 'ratio' => $img['ratio'], 'caption' => $caption, 'category' => 'training', 'training' => $id, 'added' => gmdate('c')]);
            }
        }
        return $id;
    });
}

function hm_add_photos(string $category, string $caption, array $images): int
{
    if (!in_array($category, HM_CATEGORIES, true)) throw new InvalidArgumentException('Unknown category');
    $caption = hm_clean_text($caption, 200);
    if ($caption === '') throw new InvalidArgumentException('Caption is required');
    return hm_content_update(function (array &$d) use ($category, $caption, $images) {
        foreach (array_reverse($images) as $img) {
            array_unshift($d['gallery'], ['id' => hm_new_id(), 'thumb' => $img['thumb'], 'full' => $img['full'], 'ratio' => $img['ratio'], 'caption' => $caption, 'category' => $category, 'added' => gmdate('c')]);
        }
        return count($images);
    });
}

/** Remove a programme and the photos uploaded with it. */
function hm_delete_training(string $id): bool
{
    return hm_content_update(function (array &$d) use ($id) {
        $found = null;
        foreach ($d['trainings'] as $i => $t) if (($t['id'] ?? null) === $id) { $found = $t; unset($d['trainings'][$i]); }
        if (!$found) return false;
        $d['trainings'] = array_values($d['trainings']);
        $files = array_merge((array) ($found['photos'] ?? []), [$found['cover'] ?? '']);
        foreach ($d['gallery'] as $i => $g) if (($g['training'] ?? null) === $id) { $files[] = $g['thumb']; unset($d['gallery'][$i]); }
        $d['gallery'] = array_values($d['gallery']);
        $inUse = array_column($d['gallery'], 'thumb');
        foreach (array_unique($files) as $f) if (is_string($f) && $f !== '' && !in_array($f, $inUse, true)) hm_delete_upload($f);
        return true;
    });
}

/** Remove one gallery photo; a programme using it as cover moves to its next photo. */
function hm_delete_photo(string $id): bool
{
    return hm_content_update(function (array &$d) use ($id) {
        $found = null;
        foreach ($d['gallery'] as $i => $g) if (($g['id'] ?? null) === $id) { $found = $g; unset($d['gallery'][$i]); }
        if (!$found) return false;
        $d['gallery'] = array_values($d['gallery']);
        $thumb = $found['thumb'];
        foreach ($d['trainings'] as &$t) {
            $t['photos'] = array_values(array_filter((array) ($t['photos'] ?? []), fn ($p) => $p !== $thumb));
            if (($t['cover'] ?? null) === $thumb) $t['cover'] = $t['photos'][0] ?? null;
        }
        unset($t);
        hm_delete_upload($thumb);
        return true;
    });
}

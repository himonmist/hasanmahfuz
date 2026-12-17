<?php
declare(strict_types=1);
require __DIR__ . '/lib.php';

/* ---- response hardening (also set by .htaccess) ---- */
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store, private, max-age=0');
header('X-Robots-Tag: noindex, nofollow');
header("Content-Security-Policy: default-src 'none'; style-src 'self'; img-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if (!in_array($method, ['GET', 'POST'], true)) { http_response_code(405); exit; }

hm_session_start(getenv('HM_INSECURE_COOKIE') !== '1');
$config = hm_config();
$ip = (string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0');
$authed = !empty($_SESSION['auth']) && $config && hash_equals((string) $config['user'], (string) ($_SESSION['user'] ?? ''));
$mustChange = $authed && !empty($config['must_change']);

function flash(string $type, string $msg): void { $_SESSION['flash'][] = [$type, $msg]; }
function back(string $anchor = ''): never { header('Location: /admin/' . ($anchor ? "#$anchor" : ''), true, 303); exit; }

/** Process every uploaded photo, or none: on any failure the ones already saved are removed. */
function take_photos(string $field, bool $required): array
{
    $files = hm_files($_FILES[$field] ?? null);
    if ($required && !$files) throw new InvalidArgumentException('Add at least one photo.');
    if (count($files) > HM_MAX_FILES) throw new InvalidArgumentException('Upload at most ' . HM_MAX_FILES . ' photos at a time.');
    $done = [];
    try {
        foreach ($files as $f) {
            $label = '“' . hm_clean_text($f['name'], 80) . '”';
            if ($f['error'] !== UPLOAD_ERR_OK) throw new InvalidArgumentException("$label " . hm_upload_error($f['error']) . '.');
            if (!is_uploaded_file($f['tmp']) && getenv('HM_TEST_UPLOADS') !== '1') throw new InvalidArgumentException("$label could not be uploaded.");
            try { $done[] = hm_process_image($f['tmp'], hm_paths()['uploads']); }
            catch (InvalidArgumentException $e) { throw new InvalidArgumentException("$label " . $e->getMessage() . '.'); }
        }
    } catch (Throwable $e) {
        foreach ($done as $d) hm_delete_upload($d['thumb']);
        throw $e;
    }
    return $done;
}

/* ---------------- actions ---------------- */
if ($method === 'POST') {
    $len = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
    if (!$_POST && !$_FILES && $len > 0) { flash('error', 'That upload was too large for the server. Try fewer or smaller photos.'); back(); }
    if (!hm_csrf_ok($_POST['csrf'] ?? null)) {
        http_response_code(403);
        echo '<!doctype html><meta charset="utf-8"><title>Session expired</title><link rel="stylesheet" href="/admin/admin.css?v=1"><main class="narrow"><h1>Session expired</h1><p>For your safety this request was not accepted. <a href="/admin/">Open the admin again</a> and retry.</p></main>';
        exit;
    }
    $action = (string) ($_POST['action'] ?? '');

    if ($action === 'login') {
        $r = hm_check_login(hm_clean_text($_POST['user'] ?? '', 100), (string) ($_POST['password'] ?? ''), $ip);
        if ($r === 'ok') {
            session_regenerate_id(true);
            $_SESSION = ['auth' => true, 'user' => $config['user'], 'seen' => time()];
            hm_csrf_token();
            back();
        }
        usleep(random_int(250_000, 500_000));
        flash('error', $r === 'locked'
            ? 'Too many failed attempts. Try again in ' . max(1, (int) ceil(hm_locked_for($ip) / 60)) . ' minutes.'
            : 'Wrong username or password.');
        back();
    }

    if (!$authed) { flash('error', 'Please log in.'); back(); }

    if ($action === 'logout') {
        $_SESSION = [];
        session_regenerate_id(true);
        flash('ok', 'You are logged out.');
        back();
    }

    if ($action === 'password') {
        $cur = (string) ($_POST['current'] ?? ''); $new = (string) ($_POST['new'] ?? '');
        if (!password_verify($cur, (string) $config['hash'])) { flash('error', 'Your current password is not right.'); back('account'); }
        if ($new !== (string) ($_POST['confirm'] ?? '')) { flash('error', 'The new passwords do not match.'); back('account'); }
        if ($p = hm_password_problem($new, $cur)) { flash('error', $p); back('account'); }
        $config['hash'] = password_hash($new, PASSWORD_DEFAULT);
        $config['must_change'] = false;
        hm_save_config($config);
        session_regenerate_id(true);
        flash('ok', 'Password changed.');
        back();
    }

    if ($mustChange) { flash('error', 'Please set your own password first.'); back(); }

    try {
        switch ($action) {
            case 'add-training':
                [$t, $errors] = hm_validate_training($_POST);
                if ($errors) { $_SESSION['old'] = $_POST; flash('error', implode(' ', $errors)); back('add-training'); }
                $photos = take_photos('photos', false);
                hm_add_training($t, $photos, !empty($_POST['to_gallery']));
                flash('ok', '“' . $t['badge'] . '” is now live in All training programs' . ($photos && !empty($_POST['to_gallery']) ? ' and the Gallery (' . count($photos) . ' photos).' : '.'));
                back('programmes');
            case 'add-photos':
                $cat = (string) ($_POST['category'] ?? '');
                $caption = hm_clean_text($_POST['caption'] ?? '', 200);
                if (!in_array($cat, HM_CATEGORIES, true) || $caption === '') { $_SESSION['old'] = $_POST; flash('error', 'Choose a category and write a caption.'); back('add-photos'); }
                $n = hm_add_photos($cat, $caption, take_photos('photos', true));
                flash('ok', "$n photo" . ($n === 1 ? ' is' : 's are') . ' now live in the Gallery.');
                back('photos');
            case 'delete-training':
                hm_delete_training((string) ($_POST['id'] ?? '')) ? flash('ok', 'Programme deleted.') : flash('error', 'That programme was already deleted.');
                back('programmes');
            case 'delete-photo':
                hm_delete_photo((string) ($_POST['id'] ?? '')) ? flash('ok', 'Photo deleted.') : flash('error', 'That photo was already deleted.');
                back('photos');
            default:
                http_response_code(400); flash('error', 'Unknown action.'); back();
        }
    } catch (InvalidArgumentException $e) {
        $_SESSION['old'] = $_POST;
        flash('error', $e->getMessage());
        back($action);
    } catch (Throwable $e) {
        error_log('[hm-admin] ' . $e->getMessage());
        flash('error', 'Something went wrong while saving. Nothing was changed.');
        back();
    }
}

/* ---------------- views ---------------- */
$flash = $_SESSION['flash'] ?? []; unset($_SESSION['flash']);
$old = $_SESSION['old'] ?? []; unset($_SESSION['old']);
$csrf = hm_csrf_token();
$o = fn (string $k) => h(is_string($old[$k] ?? null) ? $old[$k] : '');
$sel = fn (string $k, string $v) => (($old[$k] ?? '') === $v) ? ' selected' : '';
$hidden = '<input type="hidden" name="csrf" value="' . h($csrf) . '">';

function page_start(string $title): void
{
    echo '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
        '<meta name="robots" content="noindex,nofollow"><title>', h($title), ' · Hasan Mahfuz admin</title>',
        '<link rel="stylesheet" href="/admin/admin.css?v=1"><link rel="icon" href="/favicon.svg"></head><body>';
}
function flashes(array $flash): void
{
    foreach ($flash as [$type, $msg]) echo '<p class="flash ', $type === 'ok' ? 'ok' : 'err', '" role="', $type === 'ok' ? 'status' : 'alert', '">', h($msg), '</p>';
}

if (!$config) {
    page_start('Not set up');
    echo '<main class="narrow"><h1>Admin is not set up yet</h1><p>The admin password file is missing. Upload <code>admin/private/config.php</code> from the install package.</p></main></body></html>';
    exit;
}

if (!$authed) {
    page_start('Log in');
    echo '<main class="narrow"><p class="brand"><span>HM</span> Portfolio admin</p><h1>Log in</h1>';
    flashes($flash);
    echo '<form method="post" action="/admin/" class="card">', $hidden, '<input type="hidden" name="action" value="login">',
        '<label>Username<input name="user" autocomplete="username" required maxlength="100"></label>',
        '<label>Password<input type="password" name="password" autocomplete="current-password" required maxlength="200"></label>',
        '<button class="btn">Log in</button></form>',
        '<p class="muted"><a href="/">← Back to the site</a></p></main></body></html>';
    exit;
}

$content = hm_content_read();
$account = '<section id="account" class="card"><h2>' . ($mustChange ? 'Set your own password' : 'Change password') . '</h2>'
    . ($mustChange ? '<p>For safety, replace the temporary password before you add anything. Use at least ' . HM_MIN_PASSWORD . ' characters; a short sentence works well.</p>' : '')
    . '<form method="post" action="/admin/" class="grid">' . $hidden . '<input type="hidden" name="action" value="password">'
    . '<label>Current password<input type="password" name="current" autocomplete="current-password" required></label>'
    . '<label>New password<input type="password" name="new" autocomplete="new-password" required minlength="' . HM_MIN_PASSWORD . '"></label>'
    . '<label>Repeat new password<input type="password" name="confirm" autocomplete="new-password" required minlength="' . HM_MIN_PASSWORD . '"></label>'
    . '<div><button class="btn">Save password</button></div></form></section>';

page_start('Dashboard');
echo '<header class="top"><p class="brand"><span>HM</span> Portfolio admin</p><nav>',
    '<a href="/" target="_blank" rel="noopener">View site ↗</a>',
    '<form method="post" action="/admin/">', $hidden, '<input type="hidden" name="action" value="logout"><button class="link">Log out</button></form>',
    '</nav></header><main>';
flashes($flash);

if ($mustChange) { echo $account, '</main></body></html>'; exit; }

$sectorOpts = implode('', array_map(fn ($s) => '<option' . $sel('sector', $s) . '>' . h($s) . '</option>', HM_SECTORS));
$catOpts = implode('', array_map(fn ($c) => '<option value="' . h($c) . '"' . $sel('category', $c) . '>' . h(ucfirst($c)) . '</option>', HM_CATEGORIES));
$accept = 'image/jpeg,image/png,image/webp';
$maxMb = HM_MAX_UPLOAD_BYTES >> 20;

echo '<section id="add-training" class="card"><h2>Add a training programme</h2>',
    '<p class="muted">It appears first in <b>All training programs</b>, and its photos are added to the <b>Gallery</b>.</p>',
    '<form method="post" action="/admin/" enctype="multipart/form-data" class="grid">', $hidden, '<input type="hidden" name="action" value="add-training">',
    '<label>Programme name<input name="badge" required maxlength="80" placeholder="OptiMind AI · NIOH Batch-03" value="', $o('badge'), '"></label>',
    '<label>Title<input name="title" required maxlength="200" placeholder="AI Training Program for Ophthalmologists" value="', $o('title'), '"></label>',
    '<label>Organisation<input name="org" required maxlength="200" placeholder="NIOH &amp; Popular Pharma Ltd" value="', $o('org'), '"></label>',
    '<label>Date<input name="when" required maxlength="60" placeholder="12 Jan 2027" value="', $o('when'), '"></label>',
    '<label>Details<input name="detail" maxlength="160" placeholder="1 day · 50+ doctors" value="', $o('detail'), '"></label>',
    '<label>Sector<select name="sector" required><option value="">Choose…</option>', $sectorOpts, '</select></label>',
    '<label class="wide">Photos <small>JPEG, PNG or WebP, up to ', $maxMb, ' MB each, ', HM_MAX_FILES, ' at a time. The first photo becomes the cover.</small>',
    '<input type="file" name="photos[]" accept="', $accept, '" multiple></label>',
    '<label class="check wide"><input type="checkbox" name="to_gallery" value="1" checked> Also add these photos to the Gallery</label>',
    '<div class="wide"><button class="btn">Publish programme</button></div></form></section>';

echo '<section id="add-photos" class="card"><h2>Add photos to the Gallery</h2>',
    '<form method="post" action="/admin/" enctype="multipart/form-data" class="grid">', $hidden, '<input type="hidden" name="action" value="add-photos">',
    '<label>Category<select name="category" required><option value="">Choose…</option>', $catOpts, '</select></label>',
    '<label>Caption<input name="caption" required maxlength="200" placeholder="Keynote at ISACA Dhaka" value="', $o('caption'), '"></label>',
    '<label class="wide">Photos <small>JPEG, PNG or WebP, up to ', $maxMb, ' MB each.</small><input type="file" name="photos[]" accept="', $accept, '" multiple required></label>',
    '<div class="wide"><button class="btn">Publish photos</button></div></form></section>';

echo '<section id="programmes" class="card"><h2>Programmes you added <span class="count">', count($content['trainings']), '</span></h2>';
if (!$content['trainings']) echo '<p class="muted">None yet. The original programmes are built into the site.</p>';
else {
    echo '<ul class="rows">';
    foreach ($content['trainings'] as $t) {
        echo '<li>', !empty($t['cover']) ? '<img src="' . h($t['cover']) . '" alt="" loading="lazy">' : '<span class="ph">HM</span>',
            '<div><b>', h($t['badge'] ?? ''), '</b><br>', h($t['title'] ?? ''), '<br><small>', h(($t['when'] ?? '') . ' · ' . ($t['sector'] ?? '') . ' · ' . count((array) ($t['photos'] ?? [])) . ' photos'), '</small></div>',
            '<details><summary>Delete</summary><form method="post" action="/admin/">', $hidden,
            '<input type="hidden" name="action" value="delete-training"><input type="hidden" name="id" value="', h($t['id'] ?? ''), '">',
            '<button class="btn danger">Delete programme and its photos</button></form></details></li>';
    }
    echo '</ul>';
}
echo '</section>';

echo '<section id="photos" class="card"><h2>Gallery photos you added <span class="count">', count($content['gallery']), '</span></h2>';
if (!$content['gallery']) echo '<p class="muted">None yet.</p>';
else {
    echo '<ul class="tiles">';
    foreach ($content['gallery'] as $g) {
        echo '<li><img src="', h($g['thumb'] ?? ''), '" alt="" loading="lazy"><p>', h($g['caption'] ?? ''), '<br><small>', h(ucfirst((string) ($g['category'] ?? ''))), '</small></p>',
            '<details><summary>Delete</summary><form method="post" action="/admin/">', $hidden,
            '<input type="hidden" name="action" value="delete-photo"><input type="hidden" name="id" value="', h($g['id'] ?? ''), '">',
            '<button class="btn danger">Delete photo</button></form></details></li>';
    }
    echo '</ul>';
}
echo '</section>', $account, '</main></body></html>';

<?php
declare(strict_types=1);
// Minimal test runner for the admin core: php server-tests/run.php

$root = sys_get_temp_dir() . '/hm-admin-test-' . bin2hex(random_bytes(4));
mkdir("$root/site/uploads", 0777, true);
mkdir("$root/site/content", 0777, true);
putenv("HM_SITE_ROOT=$root/site");
putenv("HM_ADMIN_PRIVATE=$root/private");
require __DIR__ . '/../public/admin/lib.php';

$tests = []; $fails = 0;
function test(string $name, callable $fn): void { global $tests; $tests[$name] = $fn; }
function ok(bool $c, string $msg = 'assertion failed'): void { if (!$c) throw new Exception($msg); }
function eq(mixed $a, mixed $b, string $msg = ''): void { if ($a !== $b) throw new Exception(($msg ? "$msg: " : '') . 'expected ' . var_export($b, true) . ', got ' . var_export($a, true)); }
function throws(callable $fn, string $like = ''): void {
    try { $fn(); } catch (Throwable $e) { if ($like === '' || str_contains($e->getMessage(), $like)) return; throw new Exception("wrong error: " . $e->getMessage()); }
    throw new Exception('expected an exception');
}
function jpeg(int $w = 1200, int $h = 800): string {
    $im = imagecreatetruecolor($w, $h); imagefill($im, 0, 0, imagecolorallocate($im, 200, 40, 50));
    $f = tempnam(sys_get_temp_dir(), 'hmj'); imagejpeg($im, $f, 85); imagedestroy($im); return $f;
}
function reset_store(): void { $p = hm_paths(); @unlink($p['content']); @unlink($p['rate']); array_map('unlink', glob($p['uploads'] . '/*') ?: []); }

/* config & passwords */
test('no config means the admin is unconfigured', function () { eq(hm_config(), null); eq(hm_check_login('a', 'b', '1.1.1.1'), 'unconfigured'); });
test('saves config and verifies the password', function () {
    hm_save_config(['user' => 'mahfuz', 'hash' => password_hash('a very long passphrase', PASSWORD_DEFAULT), 'must_change' => true]);
    eq(hm_config()['user'], 'mahfuz');
    eq(hm_check_login('mahfuz', 'a very long passphrase', '10.0.0.1'), 'ok');
    eq(hm_check_login('mahfuz', 'wrong', '10.0.0.1'), 'bad');
    eq(hm_check_login('someone', 'a very long passphrase', '10.0.0.1'), 'bad');
});
test('config file is PHP that prints nothing when requested directly', function () {
    ob_start(); include hm_paths()['config']; eq(ob_get_clean(), '');
});
test('password rules', function () {
    ok(hm_password_problem('short') !== null, 'short');
    ok(hm_password_problem('aaaaaaaaaaaaaaaa') !== null, 'repeated');
    ok(hm_password_problem('same old password', 'same old password') !== null, 'unchanged');
    eq(hm_password_problem('correct horse battery staple'), null);
});

/* lock-out */
test('locks an address after 5 failures and leaves others alone', function () {
    reset_store();
    for ($i = 0; $i < 4; $i++) eq(hm_check_login('mahfuz', 'nope', '9.9.9.9'), 'bad', "try $i");
    eq(hm_check_login('mahfuz', 'nope', '9.9.9.9'), 'locked');
    eq(hm_check_login('mahfuz', 'a very long passphrase', '9.9.9.9'), 'locked', 'right password while locked');
    ok(hm_locked_for('9.9.9.9') > 800);
    eq(hm_check_login('mahfuz', 'a very long passphrase', '8.8.8.8'), 'ok');
    ok(!str_contains((string) file_get_contents(hm_paths()['rate']), '9.9.9.9'), 'IP stored hashed');
});
test('a good login clears earlier failures', function () {
    reset_store();
    for ($i = 0; $i < 4; $i++) hm_check_login('mahfuz', 'nope', '7.7.7.7');
    eq(hm_check_login('mahfuz', 'a very long passphrase', '7.7.7.7'), 'ok');
    for ($i = 0; $i < 4; $i++) eq(hm_check_login('mahfuz', 'nope', '7.7.7.7'), 'bad');
});

/* csrf */
test('CSRF token must match exactly', function () {
    $_SESSION = [];
    $t = hm_csrf_token();
    ok(strlen($t) === 64);
    ok(hm_csrf_ok($t));
    ok(!hm_csrf_ok(''), 'empty'); ok(!hm_csrf_ok(null), 'null'); ok(!hm_csrf_ok(['x']), 'array'); ok(!hm_csrf_ok(substr($t, 1)), 'truncated');
    $_SESSION = []; ok(!hm_csrf_ok($t), 'no session token');
});

/* text */
test('cleans text: controls, bidi tricks, whitespace, length, bad UTF-8', function () {
    eq(hm_clean_text("  AI\x00 for\tDoctors \n", 100), 'AI for Doctors');
    eq(hm_clean_text("abc\u{202E}def", 100), 'abc def');
    eq(hm_clean_text(str_repeat('x', 500), 80), str_repeat('x', 80));
    eq(hm_clean_text("\xff\xfe", 10), '');
    eq(hm_clean_text(['a'], 10), '');
    eq(hm_clean_text('<script>alert(1)</script>', 100), '<script>alert(1)</script>', 'stored as text, escaped on output');
    eq(h('<b>"x"</b>'), '&lt;b&gt;&quot;x&quot;&lt;/b&gt;');
});
test('validates training fields', function () {
    [$t, $e] = hm_validate_training(['badge' => 'PharmaMind AI', 'title' => 'AI for Pharma', 'org' => 'Acme', 'when' => '10 Jan 2027', 'detail' => '1 day', 'sector' => 'Corporate']);
    eq($e, []); eq($t['sector'], 'Corporate');
    [, $e] = hm_validate_training(['sector' => 'Hacker']);
    eq(count($e), 5);
});

/* images */
test('re-encodes a JPEG into 1600 and 640 WebP and keeps no original', function () {
    reset_store();
    $img = hm_process_image(jpeg(3000, 2000), hm_paths()['uploads']);
    ok((bool) preg_match('#^/uploads/[a-f0-9]{16}-640\.webp$#', $img['thumb']));
    eq($img['ratio'], 1.5);
    $files = array_map('basename', glob(hm_paths()['uploads'] . '/*'));
    sort($files); eq(count($files), 2);
    [$w] = getimagesize(hm_paths()['uploads'] . '/' . $img['id'] . '-1600.webp'); eq($w, 1600);
    [$w] = getimagesize(hm_paths()['uploads'] . '/' . $img['id'] . '-640.webp'); eq($w, 640);
});
test('small photos are not upscaled', function () {
    $img = hm_process_image(jpeg(300, 600), hm_paths()['uploads']);
    [$w, $h] = getimagesize(hm_paths()['uploads'] . '/' . $img['id'] . '-1600.webp'); eq([$w, $h], [300, 600]);
});
test('refuses things that are not photos', function () {
    $php = tempnam(sys_get_temp_dir(), 'x'); file_put_contents($php, "<?php system('id'); ?>");
    throws(fn () => hm_process_image($php, hm_paths()['uploads']), 'not a JPEG');
    $svg = tempnam(sys_get_temp_dir(), 'x'); file_put_contents($svg, '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>');
    throws(fn () => hm_process_image($svg, hm_paths()['uploads']), 'not a JPEG');
    $gif = tempnam(sys_get_temp_dir(), 'x'); $im = imagecreate(4, 4); imagecolorallocate($im, 0, 0, 0); imagegif($im, $gif);
    throws(fn () => hm_process_image($gif, hm_paths()['uploads']), 'not a JPEG');
    $empty = tempnam(sys_get_temp_dir(), 'x');
    throws(fn () => hm_process_image($empty, hm_paths()['uploads']), 'under');
});
test('a script hidden after real JPEG data does not survive re-encoding', function () {
    $f = jpeg(400, 300); file_put_contents($f, "<?php echo 'pwned'; ?>", FILE_APPEND);
    $img = hm_process_image($f, hm_paths()['uploads']);
    foreach ([640, 1600] as $s) ok(!str_contains((string) file_get_contents(hm_paths()['uploads'] . "/{$img['id']}-$s.webp"), '<?php'));
});
test('refuses decompression bombs by declared size', function () {
    // PNG header claiming 20000x20000 pixels
    $png = "\x89PNG\r\n\x1a\n" . pack('N', 13) . 'IHDR' . pack('NN', 20000, 20000) . "\x08\x02\x00\x00\x00";
    $png .= pack('N', crc32(substr($png, 12, 17)));
    $f = tempnam(sys_get_temp_dir(), 'x'); file_put_contents($f, $png);
    throws(fn () => hm_process_image($f, hm_paths()['uploads']), 'dimensions');
});
test('hm_files skips empty slots and normalises single uploads', function () {
    eq(count(hm_files(['name' => ['a.jpg', ''], 'tmp_name' => ['/t/a', ''], 'error' => [0, UPLOAD_ERR_NO_FILE], 'size' => [10, 0]])), 1);
    eq(hm_files(['name' => 'a.jpg', 'tmp_name' => '/t/a', 'error' => 0, 'size' => 5])[0]['name'], 'a.jpg');
    eq(hm_files(null), []);
});

/* content */
test('adds a training with photos to both lists, newest first', function () {
    reset_store();
    [$t] = hm_validate_training(['badge' => 'First', 'title' => 'T1', 'org' => 'O', 'when' => 'Jan', 'sector' => 'Medical']);
    hm_add_training($t, [hm_process_image(jpeg(), hm_paths()['uploads'])]);
    [$t] = hm_validate_training(['badge' => 'Second', 'title' => 'T2', 'org' => 'O', 'when' => 'Feb', 'sector' => 'Corporate']);
    $a = hm_process_image(jpeg(), hm_paths()['uploads']); $b = hm_process_image(jpeg(), hm_paths()['uploads']);
    hm_add_training($t, [$a, $b]);
    $d = hm_content_read();
    eq(array_column($d['trainings'], 'badge'), ['Second', 'First']);
    eq($d['trainings'][0]['cover'], $a['thumb']);
    eq(count($d['gallery']), 3);
    eq($d['gallery'][0]['thumb'], $a['thumb'], 'first photo of the newest programme leads the gallery');
    eq($d['gallery'][0]['caption'], 'Second — T2');
    eq($d['gallery'][0]['category'], 'training');
    ok(json_decode((string) file_get_contents(hm_paths()['content']), true) !== null, 'valid JSON on disk');
});
test('a training can skip the gallery', function () {
    reset_store();
    [$t] = hm_validate_training(['badge' => 'B', 'title' => 'T', 'org' => 'O', 'when' => 'W', 'sector' => 'Medical']);
    hm_add_training($t, [hm_process_image(jpeg(), hm_paths()['uploads'])], false);
    eq(count(hm_content_read()['gallery']), 0);
});
test('adds gallery-only photos with category and caption', function () {
    reset_store();
    eq(hm_add_photos('events', ' Keynote at ISACA ', [hm_process_image(jpeg(), hm_paths()['uploads'])]), 1);
    eq(hm_content_read()['gallery'][0]['caption'], 'Keynote at ISACA');
    throws(fn () => hm_add_photos('secret', 'x', []), 'category');
    throws(fn () => hm_add_photos('events', '  ', []), 'Caption');
});
test('deleting a training removes it, its gallery photos and files', function () {
    reset_store();
    [$t] = hm_validate_training(['badge' => 'B', 'title' => 'T', 'org' => 'O', 'when' => 'W', 'sector' => 'Medical']);
    $id = hm_add_training($t, [hm_process_image(jpeg(), hm_paths()['uploads']), hm_process_image(jpeg(), hm_paths()['uploads'])]);
    hm_add_photos('events', 'Other', [hm_process_image(jpeg(), hm_paths()['uploads'])]);
    ok(hm_delete_training($id));
    $d = hm_content_read();
    eq(count($d['trainings']), 0); eq(count($d['gallery']), 1);
    eq(count(glob(hm_paths()['uploads'] . '/*')), 2, 'only the other photo remains');
    ok(!hm_delete_training('nope'));
});
test('deleting a cover photo moves the cover to the next photo', function () {
    reset_store();
    [$t] = hm_validate_training(['badge' => 'B', 'title' => 'T', 'org' => 'O', 'when' => 'W', 'sector' => 'Medical']);
    $a = hm_process_image(jpeg(), hm_paths()['uploads']); $b = hm_process_image(jpeg(), hm_paths()['uploads']);
    hm_add_training($t, [$a, $b]);
    ok(hm_delete_photo(hm_content_read()['gallery'][0]['id']));
    $d = hm_content_read();
    eq($d['trainings'][0]['cover'], $b['thumb']);
    ok(!is_file(hm_paths()['uploads'] . "/{$a['id']}-640.webp"));
    ok(hm_delete_photo($d['gallery'][0]['id']));
    eq(hm_content_read()['trainings'][0]['cover'], null);
});
test('delete never touches files outside uploads', function () {
    $victim = hm_paths()['site'] . '/index.html'; file_put_contents($victim, 'keep');
    foreach (['/uploads/../index.html', '/index.html', '/uploads/aaaaaaaaaaaaaaaa-640.webp/../../index.html', '../index.html'] as $p) hm_delete_upload($p);
    ok(is_file($victim));
});
test('survives a corrupt content file', function () {
    file_put_contents(hm_paths()['content'], '{not json');
    eq(hm_content_read()['trainings'], []);
    hm_add_photos('events', 'x', []);
    eq(hm_content_read()['gallery'], []);
});

foreach ($tests as $name => $fn) {
    try { $fn(); echo "  ✓ $name\n"; }
    catch (Throwable $e) { $fails++; echo "  ✗ $name\n      " . $e->getMessage() . ' (line ' . $e->getLine() . ")\n"; }
}
exec('rm -rf ' . escapeshellarg($root));
echo "\n" . (count($tests) - $fails) . ' passed, ' . $fails . " failed\n";
exit($fails ? 1 : 0);

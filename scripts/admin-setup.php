<?php
// Create the admin login file: php scripts/admin-setup.php <path/to/config.php> <username> [password]
// Without a password a random one is generated and printed once. The owner must change it on first login.
declare(strict_types=1);
[$self, $path, $user] = $argv + [null, null, null];
if (!$path || !$user) { fwrite(STDERR, "usage: php $self <config.php> <username> [password]\n"); exit(2); }
$pass = $argv[3] ?? implode('-', str_split(rtrim(strtr(base64_encode(random_bytes(15)), '+/', 'xy'), '='), 5));
if (!is_dir(dirname($path))) mkdir(dirname($path), 0750, true);
file_put_contents($path, "<?php\nreturn " . var_export(['user' => $user, 'hash' => password_hash($pass, PASSWORD_DEFAULT), 'must_change' => true], true) . ";\n");
if (!isset($argv[3])) echo "username: $user\npassword: $pass\n";

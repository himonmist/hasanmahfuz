<?php
// Local stand-in for the production .htaccess rules, for `php -S` in e2e tests.
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/';
$root = $_SERVER['DOCUMENT_ROOT'];
if (preg_match('#^/admin/(index\.php)?$#', $uri)) { require "$root/admin/index.php"; return true; }
if ($uri === '/admin') { header('Location: /admin/', true, 301); return true; }
if (preg_match('#(^|/)\.(?!well-known)|\.(php\d*|phtml|phar|ini)$|^/admin/(private|lib)#i', $uri)) { http_response_code(403); echo 'Forbidden'; return true; }
if (!in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD'], true)) { http_response_code(405); return true; }
if (str_starts_with($uri, '/admin/') && $uri !== '/admin/admin.css') { http_response_code(403); echo 'Forbidden'; return true; }
return false;

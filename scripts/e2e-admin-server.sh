#!/usr/bin/env bash
# Serves a throwaway copy of dist/ through PHP for the admin e2e tests.
set -euo pipefail
cd "$(dirname "$0")/.."
SITE=.e2e-site
rm -rf "$SITE" && cp -r dist "$SITE"
php scripts/admin-setup.php "$SITE/admin/private/config.php" e2e-admin 'temporary pass 123'
export HM_INSECURE_COOKIE=1
exec php -S localhost:4174 -t "$SITE" e2e/php-router.php

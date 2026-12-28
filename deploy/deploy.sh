#!/usr/bin/env bash
# Deploy do Ventra CRF em crf.ventra.life (Plesk), no mesmo modelo do Ventra Insights (ADR-005 D-71).
# O repositório é público: pasta, usuário e grupo do site não ficam aqui, vêm do ambiente (D-74).
# Rodar como root no servidor:
#   CRF_APP=<pasta do site> CRF_OWNER=<usuário>:<grupo> bash deploy/deploy.sh
# Opcionais: PHP_BIN (padrão: o PHP 8.4 do Plesk), COMPOSER_BIN, NPM_BIN, COMPOSER_HOME.
#
# Durante o deploy o site mostra a página de manutenção (503). Se algo falhar, ele fica em manutenção; depois de
# corrigir: sudo -u <usuário> -H "$PHP_BIN" artisan up
# Ainda não rodou no servidor (DT-18).
set -euo pipefail

main() {
  local APP="${CRF_APP:?defina CRF_APP com a pasta do site no servidor}"
  local OWNER="${CRF_OWNER:?defina CRF_OWNER como usuário:grupo do site}"
  local USUARIO="${OWNER%%:*}"
  local PHP="${PHP_BIN:-/opt/plesk/php/8.4/bin/php}"
  local COMPOSER="${COMPOSER_BIN:-/opt/psa/var/modules/composer/composer.phar}"
  local NPM="${NPM_BIN:-npm}"
  local CHOME="${COMPOSER_HOME:-$(dirname "$APP")/.composer}"

  fix_perms() {
    chown -R "$OWNER" "$APP"
    # O Plesk exige o grupo psaserv no caminho até o docroot, senão o Apache responde 403.
    chgrp psaserv "$APP" "$APP/public"
    chmod 750 "$APP"
    chmod 755 "$APP/public"
    chmod -R ug+rwX "$APP/storage" "$APP/bootstrap/cache"
    chmod 640 "$APP/.env"
  }
  run() { sudo -u "$USUARIO" -H "$@"; }

  cd "$APP"
  [[ -f .env ]] || { echo "falta o .env de produção em $APP (ADR-005 §3)" >&2; exit 1; }
  git config --global --get-all safe.directory | grep -qx "$APP" || git config --global --add safe.directory "$APP"

  run "$PHP" artisan down --render="errors::503" --retry=60 || true
  trap 'echo "deploy falhou: o site ficou em manutenção. Depois de corrigir: sudo -u $USUARIO -H $PHP artisan up" >&2' ERR

  git fetch -q origin main
  git reset -q --hard origin/main
  fix_perms

  run env COMPOSER_HOME="$CHOME" "$PHP" "$COMPOSER" install --no-dev --prefer-dist --no-interaction --optimize-autoloader -q
  # Os assets (public/build) não ficam no git. O Vite 8 pede Node 20.19+ ou 22.12+.
  run "$NPM" ci --no-audit --no-fund --loglevel=error
  run "$NPM" run build

  run "$PHP" artisan optimize:clear -q
  run "$PHP" artisan migrate --force
  run "$PHP" artisan optimize -q
  fix_perms
  run "$PHP" artisan up
  echo "deploy ok: $(git log --oneline -1)"
}

# Tudo dentro de main(): o bash lê a função inteira antes de executar, então o git reset que troca este arquivo
# no meio do deploy não afeta a execução em curso.
main "$@"
exit

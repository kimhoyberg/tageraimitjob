#!/usr/bin/env bash
# Henter tal fra Danmarks Statistik og lægger dem på GitHub. Startes af systemd (se installer.sh).
# installer.sh kopierer filen ud af repoet, så en ændring på GitHub ikke af sig selv ændrer den her.
set -euo pipefail
MAPPE="$(cd "$(dirname "$0")" && pwd -P)"
REPO="$MAPPE/repo"
FORSOEG="${FORSOEG:-10}"
export GIT_SSH_COMMAND="ssh -i '$MAPPE/noegle' -o IdentitiesOnly=yes -o IdentityAgent=none -o BatchMode=yes -o UserKnownHostsFile='$MAPPE/github-noegler' -o StrictHostKeyChecking=yes"
export GIT_TERMINAL_PROMPT=0
export GIT_AUTHOR_NAME=tal-reserve GIT_AUTHOR_EMAIL=reserve@tageraimitjob.dk
export GIT_COMMITTER_NAME=tal-reserve GIT_COMMITTER_EMAIL=reserve@tageraimitjob.dk
# Kører den allerede, venter vi, til den er færdig.
exec 9>"$MAPPE/laas"
flock -w 900 9

g() { git -C "$REPO" -c commit.gpgsign=false -c core.hooksPath=/dev/null "$@"; }

# Lige efter login er nettet ikke altid klar.
n=1
until g fetch -q origin main; do
  if [ "$n" -ge "$FORSOEG" ]; then echo "Kan ikke få fat i GitHub. Prøver igen næste gang."; exit 1; fi
  n=$((n + 1)); sleep 30
done
# Mappen er kun reservens egen kopi, så den følger altid det nyeste på GitHub.
g rebase --abort 2>/dev/null || true
g reset -q --hard origin/main

# Node må kun læse i mappen med siden og kun skrive i dens data-mappe. Den kan ikke starte andre programmer.
RET=(--permission "--allow-fs-read=$REPO/*" "--allow-fs-write=$REPO/data/*")
if node --help | grep -- '--allow-net' >/dev/null; then RET+=(--allow-net); fi
RESULTAT=0
(cd "$REPO" && node "${RET[@]}" scripts/hent-dst.mjs) || RESULTAT=$?

# Det, der kunne hentes, gemmes, også hvis en enkelt tabel fejlede.
g add -- data/sources data/loen.json
if g diff --cached --quiet; then
  echo "Ingen nye tal."
  exit "$RESULTAT"
fi
g commit -q -m "Data: tal fra Danmarks Statistik hentet af reserven $(date +%F)"
n=1
until g push -q origin HEAD:main; do
  if [ "$n" -ge 3 ]; then echo "Kunne ikke lægge tallene på GitHub. Prøver igen næste gang."; exit 1; fi
  n=$((n + 1))
  # Robotten har gemt noget imens. Læg vores ovenpå, og prøv igen.
  g fetch -q origin main
  if ! g rebase -q origin/main; then g rebase --abort; echo "Andre tal kom først. Prøver igen næste gang."; exit 0; fi
done
echo "Nye tal er lagt på GitHub."
exit "$RESULTAT"

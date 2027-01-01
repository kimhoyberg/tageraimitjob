#!/usr/bin/env bash
# Sætter reserven op på en Linux-computer med systemd (fx Fedora). Kør den som dig selv, ikke med sudo.
#   bash installer.sh          sæt op, eller opdater en opsætning
#   bash installer.sh --fjern  fjern det hele igen
set -euo pipefail
NAVN=tageraimitjob-reserve
GITHUB=kimhoyberg/tageraimitjob
MAPPE="${HOME:?}/.local/share/tageraimitjob-reserve"
SYSTEMD="${HOME:?}/.config/systemd/user"
HER="$(cd "$(dirname "$0")" && pwd)"

if [ "$(id -u)" = 0 ]; then echo "Kør den uden sudo."; exit 1; fi

# Sletter kun reservens egen mappe og dens to systemd-filer. Mangler HOME, stopper den i stedet.
if [ "${1:-}" = --fjern ]; then
  systemctl --user disable --now "$NAVN.timer" 2>/dev/null || true
  rm -f "${HOME:?}/.config/systemd/user/tageraimitjob-reserve.service" "${HOME:?}/.config/systemd/user/tageraimitjob-reserve.timer"
  systemctl --user daemon-reload
  rm -rf "${HOME:?}/.local/share/tageraimitjob-reserve"
  echo "Reserven er fjernet fra computeren."
  echo "Slet også nøglen \"$NAVN\" her: https://github.com/$GITHUB/settings/keys"
  exit 0
fi

for program in git node ssh ssh-keygen curl; do
  command -v "$program" >/dev/null || { echo "Mangler $program. Kør først: sudo dnf install git nodejs openssh-clients curl"; exit 1; }
done
node --permission -e 0 2>/dev/null || { echo "Node er for gammel ($(node --version)). Der skal bruges mindst version 22.13."; exit 1; }

mkdir -p "$MAPPE" "$SYSTEMD"
chmod 700 "$MAPPE"
install -m 700 "$HER/hent.sh" "$MAPPE/hent.sh"

# GitHubs egne nøgler hentes over https, så vi er sikre på, at det er GitHub, vi taler med.
curl -fsS https://api.github.com/meta | node -e '
  let t = ""; process.stdin.on("data", (d) => (t += d)).on("end", () => {
    const n = JSON.parse(t).ssh_keys; if (!n?.length) process.exit(1);
    console.log(n.map((x) => `github.com ${x}`).join("\n"));
  });' > "$MAPPE/github-noegler.ny"
mv "$MAPPE/github-noegler.ny" "$MAPPE/github-noegler"

# Nøglen giver kun adgang til dette ene repo.
[ -f "$MAPPE/noegle" ] || ssh-keygen -q -t ed25519 -N '' -C "$NAVN" -f "$MAPPE/noegle"
[ -d "$MAPPE/repo/.git" ] || git clone -q "https://github.com/$GITHUB.git" "$MAPPE/repo"
git -C "$MAPPE/repo" remote set-url --push origin "git@github.com:$GITHUB.git"

export GIT_SSH_COMMAND="ssh -i '$MAPPE/noegle' -o IdentitiesOnly=yes -o IdentityAgent=none -o BatchMode=yes -o UserKnownHostsFile='$MAPPE/github-noegler' -o StrictHostKeyChecking=yes"
# Prøver kun, om vi må skrive. Der bliver ikke lagt noget op.
adgang() { git -C "$MAPPE/repo" push -q --dry-run origin HEAD:refs/heads/reserve-test 2>"$MAPPE/fejl.txt"; }
until adgang; do
  echo
  echo "Giv computeren lov til at lægge tal på GitHub:"
  echo "  1. Åbn https://github.com/$GITHUB/settings/keys/new"
  echo "  2. Title: $NAVN"
  echo "  3. Key: kopiér hele linjen her"
  echo
  cat "$MAPPE/noegle.pub"
  echo
  echo "  4. Sæt flueben ved \"Allow write access\", og tryk på \"Add key\""
  echo
  read -rp "Tryk Enter, når det er gjort (Ctrl+C stopper) " _ || exit 1
  adgang && break
  echo
  echo "Det virker ikke endnu. GitHub svarede:"
  cat "$MAPPE/fejl.txt"
done
echo "✓ Adgangen til GitHub virker."

cat > "$SYSTEMD/$NAVN.service" <<UNIT
[Unit]
Description=Henter tal fra Danmarks Statistik til tageraimitjob.dk

[Service]
Type=oneshot
ExecStart=/usr/bin/env bash %h/.local/share/$NAVN/hent.sh
Environment="PATH=$(dirname "$(command -v node)"):/usr/local/bin:/usr/bin:/bin"
NoNewPrivileges=yes
TimeoutStartSec=20min
Nice=10
UNIT
# Danmarks Statistik udgiver klokken 8. Var computeren slukket, køres den, næste gang du logger ind.
cat > "$SYSTEMD/$NAVN.timer" <<UNIT
[Unit]
Description=Henter tal fra Danmarks Statistik til tageraimitjob.dk tre gange om dagen

[Timer]
OnCalendar=*-*-* 08,12,18:20
Persistent=true
RandomizedDelaySec=5min

[Install]
WantedBy=timers.target
UNIT
systemctl --user daemon-reload
systemctl --user enable --now "$NAVN.timer"

echo "Henter tallene første gang. Det kan tage et par minutter."
if bash "$MAPPE/hent.sh"; then
  echo "✓ Reserven er sat op og kører nu af sig selv."
else
  echo "Opsætningen er på plads, men noget kunne ikke hentes. Kopiér teksten herover, og send den til Claude."
  exit 1
fi

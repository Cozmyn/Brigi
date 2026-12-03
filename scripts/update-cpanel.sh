#!/usr/bin/env bash
# Run only after reviewed changes and successful GitHub Actions checks.
# Download a verified artifact directly to the cPanel server, without gh.
set -Eeuo pipefail
umask 077
root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)
cd "$root"
fail() { echo "Update stopped: $*" >&2; exit 1; }
[[ $(git branch --show-current) == main ]] || fail 'Use the main branch.'
[[ $(node -p 'process.versions.node.split(".")[0]') == 24 ]] || fail 'Activate Node 24 first.'
git diff --quiet && git diff --cached --quiet || fail 'Tracked local changes exist.'
git pull --ff-only origin main
commit=$(git rev-parse HEAD)
repo=Cozmyn/Brigi
mkdir -p "$HOME/brigi-artifacts"
work=$(mktemp -d "$HOME/brigi-artifacts/update-XXXXXXXX")
trap 'rm -rf -- "$work"' EXIT
api() {
  if [[ -n ${GH_TOKEN:-} ]]; then
    printf 'header = "Authorization: Bearer %s"\n' "$GH_TOKEN" | curl --config - -fsSL --retry 2 -H 'Accept: application/vnd.github+json' "$1"
  else
    curl -fsSL --retry 2 -H 'Accept: application/vnd.github+json' "$1"
  fi
}
api "https://api.github.com/repos/$repo/actions/workflows/cpanel-build.yml/runs?head_sha=$commit&status=success&per_page=20" > "$work/runs.json"
run=$(node -e 'const j=JSON.parse(require("fs").readFileSync(process.argv[1])); const r=j.workflow_runs?.find(x=>x.head_sha===process.argv[2]&&x.conclusion==="success"); if(!r) process.exit(1); console.log(r.id)' "$work/runs.json" "$commit") || fail 'No successful cPanel build for this exact commit.'
api "https://api.github.com/repos/$repo/actions/runs/$run/artifacts?per_page=100" > "$work/artifacts.json"
record=$(node -e 'const j=JSON.parse(require("fs").readFileSync(process.argv[1])); const a=j.artifacts?.find(x=>x.name==="brigi-cpanel-build-"+process.argv[2]&&!x.expired); if(!a||!/^sha256:[a-f0-9]{64}$/.test(a.digest||"")) process.exit(1); console.log(a.id+" "+a.digest.slice(7))' "$work/artifacts.json" "$commit") || fail 'Missing verified, unexpired artifact.'
read -r id digest <<< "$record"
[[ "$id" =~ ^[0-9]+$ && "$digest" =~ ^[a-f0-9]{64}$ ]] || fail 'Invalid artifact metadata.'
if [[ -n ${GH_TOKEN:-} ]]; then
  api "https://api.github.com/repos/$repo/actions/artifacts/$id/zip" > "$work/build.zip"
else
  # The repository is public; this mirror was previously used on this hosting.
  # Never trust bytes from the mirror without GitHub's official SHA-256 digest.
  curl -fsSL --retry 2 "https://nightly.link/$repo/actions/artifacts/$id.zip" -o "$work/build.zip"
fi
printf '%s  %s\n' "$digest" "$work/build.zip" | sha256sum -c -
unzip -p "$work/build.zip" brigi-cpanel-build.tar.gz > "$work/brigi-cpanel-build.tar.gz"
unzip -p "$work/build.zip" brigi-cpanel-build.tar.gz.sha256 > "$work/brigi-cpanel-build.tar.gz.sha256"
bash scripts/deploy-cpanel.sh "$work/brigi-cpanel-build.tar.gz"
echo "Activated release: $(readlink .deploy/current)"
echo 'Check https://brigi.ro and /admin. Keep the existing backup and previous release.'

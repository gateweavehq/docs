#!/usr/bin/env bash
set -euo pipefail

# The linux_x64 archive checksum from the pinned Gitleaks release.
version=8.30.1
sha256=551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb
file="gitleaks_${version}_linux_x64.tar.gz"
archive="${RUNNER_TEMP:?}/$file"

curl --proto '=https' --tlsv1.2 -fsSL -o "$archive" \
  "https://github.com/gitleaks/gitleaks/releases/download/v${version}/$file"
printf '%s  %s\n' "$sha256" "$archive" | sha256sum --check -
mkdir "$RUNNER_TEMP/gitleaks"
tar -xzf "$archive" -C "$RUNNER_TEMP/gitleaks" gitleaks

#!/usr/bin/env bash
# Granada installer — Claude Code-style curl | bash.
# Puts `granada` in ~/.local/bin from a GitHub Release tarball (no git clone).
# Requires Node.js 22.12+ (Granada is a Node CLI, not a native binary).
#
#   curl -fsSL https://raw.githubusercontent.com/daskinnyman/granada-release/main/install.sh | bash
# From the private source repo (dev use — fetching the script itself needs
# gh auth or a token; add GRANADA_REPO=daskinnyman/granada to install from the
# private repo's own releases instead of the public mirror's):
#   curl -fsSL -H "Authorization: Bearer $(gh auth token)" \
#     https://raw.githubusercontent.com/daskinnyman/granada/main/scripts/install.sh | bash
set -euo pipefail

REPO="${GRANADA_REPO:-daskinnyman/granada-release}"
VERSION="${GRANADA_VERSION:-latest}"
PREFIX="${GRANADA_PREFIX:-${HOME}/.local}"
MIN_NODE_MAJOR=22
MIN_NODE_MINOR=12
# The OpenSpec a repository on OpenSpec needs on the host's own PATH: SPEC_TOOL_VERSION in
# src/cli/host-deps.ts. This script runs before any Granada code, so it keeps
# a copy; tests/install-release.test.ts fails when the two differ.
OPENSPEC_PACKAGE="@fission-ai/openspec@1.13.2"

log() {
  printf 'granada-install: %s\n' "$*" >&2
}

die() {
  printf 'granada-install: %s\n' "$*" >&2
  exit 1
}

if [[ "${EUID:-$(id -u)}" -eq 0 ]]; then
  die "refusing to run as root (do not use sudo)"
fi

command -v node >/dev/null 2>&1 || die "Node.js ${MIN_NODE_MAJOR}.${MIN_NODE_MINOR}+ is required"
command -v npm >/dev/null 2>&1 || die "npm is required (ships with Node.js)"
# The install itself needs no git, so this only says it.
command -v git >/dev/null 2>&1 || log "git was not found on PATH, and Granada needs it to run: install git too"

node -e "const [ma, mi] = process.versions.node.split('.').map(Number);
if (ma < ${MIN_NODE_MAJOR} || (ma === ${MIN_NODE_MAJOR} && mi < ${MIN_NODE_MINOR})) {
  process.exit(1);
}" || die "Node.js ${MIN_NODE_MAJOR}.${MIN_NODE_MINOR}+ required (found $(node -p 'process.versions.node'))"

github_token() {
  if [[ -n "${GITHUB_TOKEN:-}" ]]; then
    printf '%s' "${GITHUB_TOKEN}"
    return 0
  fi
  if command -v gh >/dev/null 2>&1; then
    gh auth token 2>/dev/null || true
  fi
}

download_with_gh() {
  local dest_dir="$1"
  local tag
  if [[ "${VERSION}" == "latest" ]]; then
    gh release download --repo "${REPO}" --pattern 'granada.tgz' --dir "${dest_dir}" 2>/dev/null \
      || gh release download --repo "${REPO}" --pattern 'granada-[0-9]*.tgz' --dir "${dest_dir}"
  else
    tag="${VERSION#v}"
    gh release download "v${tag}" --repo "${REPO}" --pattern "granada-${tag}.tgz" --dir "${dest_dir}" \
      || gh release download "v${tag}" --repo "${REPO}" --pattern 'granada.tgz' --dir "${dest_dir}"
  fi
}

download_with_curl() {
  local dest_dir="$1"
  local api token curl_auth=() asset_meta asset_id asset_name dest
  command -v curl >/dev/null 2>&1 || die "curl is required to download the release"

  if [[ "${VERSION}" == "latest" ]]; then
    api="https://api.github.com/repos/${REPO}/releases/latest"
  else
    api="https://api.github.com/repos/${REPO}/releases/tags/v${VERSION#v}"
  fi

  token="$(github_token)"
  if [[ -n "${token}" ]]; then
    curl_auth=(-H "Authorization: Bearer ${token}")
  fi

  asset_meta="$(curl -fsSL "${curl_auth[@]+"${curl_auth[@]}"}" -H 'Accept: application/vnd.github+json' "${api}" \
    | node --input-type=commonjs -e '
const fs = require("fs");
let data;
try {
  data = JSON.parse(fs.readFileSync(0, "utf8"));
} catch {
  process.exit(2);
}
const assets = Array.isArray(data.assets) ? data.assets : [];
const asset = assets.find((item) => item.name === "granada.tgz")
  ?? assets.find((item) => /^granada-\d+\.\d+\.\d+.*\.tgz$/.test(String(item.name)));
if (!asset || asset.id == null || !asset.name) process.exit(2);
process.stdout.write(JSON.stringify({ id: asset.id, name: asset.name }));
')" || die "failed to fetch ${api} (private repo needs gh auth login or GITHUB_TOKEN)"

  asset_id="$(printf '%s' "${asset_meta}" | node --input-type=commonjs -e '
const fs = require("fs");
try {
  process.stdout.write(String(JSON.parse(fs.readFileSync(0, "utf8")).id));
} catch {
  process.exit(2);
}
')" || die "failed to parse release metadata from ${api}"
  asset_name="$(printf '%s' "${asset_meta}" | node --input-type=commonjs -e '
const fs = require("fs");
try {
  process.stdout.write(String(JSON.parse(fs.readFileSync(0, "utf8")).name));
} catch {
  process.exit(2);
}
')" || die "failed to parse release metadata from ${api}"
  dest="${dest_dir}/${asset_name}"

  curl -fsSL "${curl_auth[@]+"${curl_auth[@]}"}" -H 'Accept: application/octet-stream' \
    -o "${dest}" \
    "https://api.github.com/repos/${REPO}/releases/assets/${asset_id}" \
    || die "failed to download release asset ${asset_id}"
}

first_tarball() {
  local dir="$1"
  local match
  for match in "${dir}"/granada.tgz "${dir}"/granada-[0-9]*.tgz; do
    if [[ -f "${match}" ]]; then
      printf '%s' "${match}"
      return 0
    fi
  done
  return 1
}

resolve_tarball() {
  if [[ -n "${GRANADA_TARBALL:-}" ]]; then
    printf '%s' "${GRANADA_TARBALL}"
    return 0
  fi

  local tmp found
  tmp="$(mktemp -d)"
  WORK_DIR="${tmp}"

  if command -v gh >/dev/null 2>&1 && gh auth status >/dev/null 2>&1; then
    download_with_gh "${tmp}"
  else
    download_with_curl "${tmp}"
  fi

  found="$(first_tarball "${tmp}")" || die "download produced no granada*.tgz — publish a GitHub Release first"
  printf '%s' "${found}"
}

WORK_DIR=""
cleanup() {
  if [[ -n "${WORK_DIR}" && -d "${WORK_DIR}" ]]; then
    rm -rf "${WORK_DIR}"
  fi
}
trap cleanup EXIT

tarball="$(resolve_tarball)"
[[ -f "${tarball}" ]] || die "tarball not found: ${tarball}"

# --legacy-peer-deps hides no resolution error: granada declares no peer
# dependencies. It is what lets this script still install the tarballs already
# published with a build toolchain in "dependencies", whose optional peer graph
# crashes npm's ideal-tree walk (edgesOut on null). Releases from 0.7.1 on ship
# a manifest that does not need it.
install_cmd=(npm install -g --omit=dev --ignore-scripts --legacy-peer-deps --prefix "${PREFIX}" "${tarball}")

if [[ "${GRANADA_DRY_RUN:-}" == "1" ]]; then
  printf '%s\n' "${install_cmd[*]}"
  exit 0
fi

log "installing into ${PREFIX}"
mkdir -p "${PREFIX}/bin"
"${install_cmd[@]}"

bin_path="${PREFIX}/bin/granada"
[[ -x "${bin_path}" ]] || die "install finished but ${bin_path} is missing"

case ":${PATH}:" in
  *":${PREFIX}/bin:"*) ;;
  *)
    log "add ${PREFIX}/bin to PATH (Claude Code uses the same directory):"
    log "  echo 'export PATH=\"${PREFIX}/bin:\$PATH\"' >> ~/.zshrc && source ~/.zshrc"
    ;;
esac

log "installed ${bin_path}"
log "next steps:"
log "  1. once, for every repository and worktree (writes under your home folder):"
log "       granada host sync"
log "  2. start your host CLI in a repository (an empty folder needs \`git init\` first) and run a track:"
log "       /granada-feature, /granada-patch, /granada-refactor or /granada-bootstrap"
log "  Only if your repository writes its specs with OpenSpec, install it globally,"
log "  so your host CLI finds it on its own PATH:"
log "       npm install -g ${OPENSPEC_PACKAGE}"

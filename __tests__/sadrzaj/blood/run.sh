#!/usr/bin/env bash
set -euo pipefail
if [[ $# -eq 0 ]]; then set -- content/learning/kem/atomic-practice.js; fi
reference="$(realpath "${1:?Provide the upstream repository or source file}")"
if [[ -d "$reference" ]]; then reference="$reference/content/learning/kem/atomic-practice.js"; fi
cd "$(dirname "${BASH_SOURCE[0]}")"
node check.mjs "$reference"

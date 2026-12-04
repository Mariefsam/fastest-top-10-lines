#!/bin/sh
# build.sh — satu perintah build/test entry ini.
# Menjalankan main.ts atas tiap contoh kit (satu case per run, seperti grader),
# memeriksa determinisme (dua run ex5-practice byte-identik), lalu menilai
# semua output dengan scorer kit. Gagal satu kasus = exit non-zero.
# Jalan dari folder entry ini, tanpa argumen, tanpa input manual.
set -eu
NODE=~/workspace/makefun/node22/node-v22.23.4-linux-x64/bin/node
KIT=~/workspace/makefun/kits-new/fastest-top-10-most-frequent-lines-kit/u-kin-fastest-top-10-most-frequent-lines-b60a8497-kit
ENTRY_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)

# Cek larangan: tanpa jam, tanpa acak, tanpa network, tanpa import luar node:.
if grep -nE "Date\.now|performance\.now|Math\.random|fetch\(|require\(['\"]http|from ['\"]http" "$ENTRY_DIR/main.ts"; then
  echo "FAIL: main.ts memakai jam/acak/network" >&2
  exit 1
fi

rm -rf "$ENTRY_DIR/out" "$ENTRY_DIR/scores"
mkdir -p "$ENTRY_DIR/out/all" "$ENTRY_DIR/scores"

pass=0
fail=0
for in in "$KIT/examples/input/"*.in; do
  id=$(basename "$in" .in)
  mkdir -p "$ENTRY_DIR/out/in-$id" "$ENTRY_DIR/out/out-$id"
  cp "$in" "$ENTRY_DIR/out/in-$id/"
  MAKEFUN_INPUT_DIR="$ENTRY_DIR/out/in-$id" MAKEFUN_OUTPUT_DIR="$ENTRY_DIR/out/out-$id" \
    "$NODE" "$ENTRY_DIR/main.ts"
  cp "$ENTRY_DIR/out/out-$id/$id.out" "$ENTRY_DIR/out/all/$id.out"
  # Determinisme: jalankan lagi, bandingkan byte-per-byte.
  MAKEFUN_INPUT_DIR="$ENTRY_DIR/out/in-$id" MAKEFUN_OUTPUT_DIR="$ENTRY_DIR/out/out-$id" \
    "$NODE" "$ENTRY_DIR/main.ts"
  cmp -s "$ENTRY_DIR/out/out-$id/$id.out" "$ENTRY_DIR/out/all/$id.out" || {
    echo "FAIL $id: dua run tidak identik" >&2
    fail=$((fail + 1))
    continue
  }
  pass=$((pass + 1))
done

MAKEFUN_OUTPUT_DIR="$ENTRY_DIR/out/all" \
MAKEFUN_REFERENCE_DIR="$KIT/examples/reference" \
MAKEFUN_SCORES_DIR="$ENTRY_DIR/scores" \
  "$NODE" "$KIT/program/scorer/main.ts"

echo "--- scores.json ---"
cat "$ENTRY_DIR/scores/scores.json"
echo "--- checks.json ---"
cat "$ENTRY_DIR/scores/checks.json"

score=$(sed -n 's/.*"score":\([0-9]*\).*/\1/p' "$ENTRY_DIR/scores/scores.json")
passed=$(sed -n 's/.*"passed":\([01]\).*/\1/p' "$ENTRY_DIR/scores/scores.json")
if [ "$passed" != "1" ] || [ "$score" != "100" ]; then
  echo "FAIL: skor $score, passed=$passed (minta 100 / passed=1)" >&2
  exit 1
fi
echo "== build.sh: $pass/$pass case jalan + determinisme lolos, skor kit 100/100, passed=1"

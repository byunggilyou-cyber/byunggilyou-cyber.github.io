#!/usr/bin/env bash
# Cloudflare 빌드 명령: bash build.sh
# 공개할 파일만 _site 폴더에 모읍니다. tools/ 와 worker/ 는 공개하지 않습니다.
set -euo pipefail
rm -rf _site && mkdir _site
cp *.html *.css *.js *.json robots.txt _site/
cp -r img _site/
cp -r qr-waiver _site/
cp -r admin _site/
cp -r en _site/
cp -r ja _site/
rm -rf _site/qr-waiver/apps-script _site/qr-waiver/README.md

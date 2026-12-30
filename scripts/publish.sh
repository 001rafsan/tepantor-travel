#!/usr/bin/env bash
# Sends the folder "out" (made by scripts/pages.mjs) to the gh-pages branch. That branch always holds one single commit.
set -e
cd "$(dirname "$0")/.."
[ -f out/index.html ] && [ -f out/404.html ] || { echo "Run first: node scripts/pages.mjs"; exit 1; }
name=$(git config user.name); mail=$(git config user.email); url=$(git remote get-url origin)
rm -rf out/.git
git -C out init -q -b gh-pages
git -C out -c core.autocrlf=false add -A
git -C out -c user.name="$name" -c user.email="$mail" commit -qm "Publish the site"
git -C out push -q --force "$url" gh-pages
rm -rf out/.git
echo "sent to gh-pages"

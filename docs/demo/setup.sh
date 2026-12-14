# Sourced by demo.tape from the repository root: moves the shell into a scratch project
# that holds the README's example as src/shipping.js, with the published package installed.
repo=$PWD
cd "$(mktemp -d)" || return
mkdir src
awk '/^```js$/ { f = 1; next } /^```$/ { if (f) exit } f' "$repo/README.md" > src/shipping.js
cp "$repo/docs/demo/move.patch" .
echo '{}' > package.json
npm install --silent --save-dev oxlint@1.83.0 oxlint-plugin-complexity-hints@0.1.1
echo '{ "extends": ["./node_modules/oxlint-plugin-complexity-hints/recommended.json"] }' > .oxlintrc.json
git init -q
git add src
export PS1='$ '
clear

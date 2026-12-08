# The README's demo: the example from the README, linted with the published package,
# the hinted change applied, and the rule passing. Run from the repository root:
#
#   vhs docs/demo/demo.tape
#
# Needs vhs, git and npm, and the network to install the package.

Output docs/demo/demo.gif

Set Shell bash
Set FontSize 16
Set Width 1200
Set Height 1040
Set Padding 20
Set TypingSpeed 40ms

Hide
Type "source docs/demo/setup.sh"
Enter
Sleep 45s
Show

Type "npx oxlint --format agent src/shipping.js"
Sleep 500ms
Enter
Sleep 9s

Type "git apply move.patch && git --no-pager diff"
Sleep 500ms
Enter
Sleep 8s

Type "npx oxlint --format agent src/shipping.js && echo 'no problems'"
Sleep 500ms
Enter
Sleep 5s

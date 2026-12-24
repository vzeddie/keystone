# Keystone

Edit dist/index.html and the assets under dist. Run node test.cjs, bash test/next-version.test.sh and node build.cjs before shipping. Keep campaign-proofs.json out of the public build.

Use one release label when opening a PR. Choose release:major for expansions or reworked mechanics, release:minor for tuning, cosmetic changes and accessibility improvements, or release:patch for small fixes and UI tweaks. Respect an explicit version choice from the maintainer. Direct pushes default to minor. Never hardcode a release version or SHA in the game.

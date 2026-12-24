# Keystone

An isometric puzzle game about setting up color cascades. Move pyramids, choose a starting piece and strike. Clear all 50 boards, then find a higher-scoring sequence. Procedural runs give you 20 boards with one attempt each.

[Play on GitHub Pages](https://vzeddie.github.io/keystone/) · [Download the latest standalone game](https://github.com/vzeddie/keystone/releases/latest/download/keystone.html)

Clears, best scores and procedural runs stay in your browser. The GitHub Pages game, the original prototype and downloaded copies may each have separate saves.

## Development

Run `node test.cjs` for the simulation, campaign, playback and save checks. Run `node build.cjs` to bundle the game, animation sheets and effects into `site/index.html`. No packages are needed. For development, serve the source with `python3 -m http.server 8000 --directory dist`.

## Publishing

Pushes to main run tests and publish a versioned standalone HTML release and the same game on GitHub Pages. Changes confined to docs/ skip publication. Choose GitHub Actions as the Pages source in repository settings.

The first release defaults to v0.1.0. Use the merged pull request's label to select a bump.

| Label | Change |
| --- | --- |
| `release:major` | Expansions or substantial changes to mechanics or balance |
| `release:minor` | Tuning, cosmetics or accessibility improvements |
| `release:patch` | Small fixes or interface adjustments |

The largest label wins. Direct pushes and unlabeled merges default to minor. Run Release manually to override the bump or rebuild an existing version. About shows the version and links to the exact commit.

AI was used extensively in the design, programming, visual effects, sound production and testing of Keystone.

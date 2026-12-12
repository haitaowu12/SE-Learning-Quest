# GitHub Pages publishing

Firebase Hosting is the primary destination for future releases. Use the checked-in `firebase.json` and the repository README’s Firebase instructions. The Pages procedure below is retained for the existing legacy host.

## Requirements

Firebase Hosting serves the contents of `dist/`. Skyline, Deep Signal, Breakwater, Asterfall and the earlier episodes run entirely in the browser. Signal Floor loads at `/signal-floor/` and uses its public room service for multiplayer. The [Signal Floor host guide](../leadership/README.md) covers the function, room storage and local server.

The tested toolchain baseline is Node 22.18 and the committed npm lockfile. `npm ci` is the supported reproducible installation command. A browser must support JavaScript modules, modern DOM APIs and (for automatic persistence) local storage. Export remains available when storage is restricted.

## Integrate code without publishing

The legacy Pages workflow validates pull requests, pushes to `main` and ordinary manual runs without deploying to Pages. The separate Firebase workflow can publish a successful push to `main`. Use a review branch for code-only work. A passing check or merge is not a publication instruction or a record of human usability acceptance. The October 3 continuation keeps the actual-user and learning-outcome evidence gates open.

## Publish this repository or a fork

1. In the repository’s **Settings → Pages**, select **GitHub Actions** as the source.
2. Review the intended main commit and record the publication decision separately from automated test results. Copy its full 40-character commit SHA.
3. In Actions, run **Validate and publish SE Learning Quest** manually on `main`, select `publish`, and supply that exact SHA as `approved_sha`. Leave `publish` false for validation only.
4. Unit/content checks, production build and Chromium/Firefox/WebKit acceptance must all pass. The deployment guard also checks that the requested SHA equals the workflow’s immutable checkout SHA. A missing, abbreviated or mismatched SHA refuses publication; a later main commit requires a new decision and dispatch.
5. The deployment job uploads `dist/` and publishes through the existing `github-pages` environment. Use the URL reported by that successful run, then inspect the deployed version.

This is a fail-closed intent/identity gate, not a signature service or proof of human usability or learning effectiveness. Existing environment protections are not changed. No public deployment is performed by the October 3 integration work.

Vite uses `base: './'`. The generated entry and chunks resolve under `/SE-Learning-Quest/`, a renamed project path, or a custom-domain root without a source change. Hash fragments select the single-player games, so refreshing does not require server-side route rewrites. Serve the directory with a trailing slash, as GitHub Pages does.

Local implementation and local acceptance do not establish that a new version has been published. Publication is complete only when the remote workflow succeeds and the deployed URL has been checked. This change does not change account settings or claim an unobserved live deployment.

## Reproduce production behavior

```sh
npm ci
npm test
npm run build
npm run preview:pages
```

The preview prints `http://127.0.0.1:4173/SE-Learning-Quest/`. It also exposes the same immutable build at `/renamed-project/` and `/` for path-isolation tests. The browser suite uses this preview with strict static-file serving: missing files return 404 rather than an HTML fallback masquerading as a script.

```sh
npx playwright install --with-deps chromium firefox webkit
npm run test:e2e
```

`test-results/acceptance.json` records browser outcomes; failing tests retain traces and screenshots. Representative screenshots are in `output/asterfall/`. CI uploads evidence per browser engine, even when a run fails. Those generated outputs are not required to host the game.

## Assets, storage and updates

The Breakwater chunk includes its 3D renderer and exceeds the default 500 kB warning threshold. Opening Skyline, either RPG or the labs directly does not request that chunk. The labs use native controls and CSS for the backdrop.

Saves are local to browser and deployment path. Moving a project or changing its URL does not automatically transfer browser storage; players should export at the old location and import at the new one. The runtime does not register a service worker, so it makes no promise of a first-time offline launch. After the app and its chunks load, campaign actions do not need a backend.

When changing a published content/schema version, implement and test migration or retain an explicit unsupported-version recovery message. Do not silently erase or reinterpret a player’s history. Test both legacy entry routing and the RPG after CSS or shell changes.

## Primary deployment references

- [Vite static deployment](https://vite.dev/guide/static-deploy.html)
- [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- [GitHub workflow dispatch input types](https://docs.github.com/en/actions/writing-workflows/workflow-syntax-for-github-actions#onworkflow_dispatchinputs)

The project’s relative-base and subpath behavior is also exercised against the actual production output in its own browser tests.

## Branch publication — 29 October 2026

The owner now authorizes local build/verification followed by GitHub Pages branch hosting, replacing the custom Actions deployment requirement above. Run type/content/unit checks and the production build before publishing the exact verified `dist/` bytes to `gh-pages`. Select Deploy from a branch, root. Keep `.nojekyll`, the source commit and per-file SHA-256 manifest. The old manual workflow remains historical and is not the active publication route.

This candidate passes TypeScript and 145 unit tests. Actual in-app browser file import accepted the original released version-1 north-relay/east-fallback fixture, showed the earlier-rules notice and all 25 recorded scenes, then exported exactly the original JSON. This directly checks the repaired compatibility failure. Broad cross-browser and learner acceptance are not newly established. Existing content and route limitations remain.

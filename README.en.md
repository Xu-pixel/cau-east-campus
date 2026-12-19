# China Agricultural University East Campus Walkthrough

[简体中文](README.md) · **English** · [Explore the campus](https://cau-3d.vercel.app/)

Version **1.6.0** opens in first-person walking mode. The walkthrough uses Three.js, WebGPU, TSL and WGSL. All six offline pages share the same campus geometry and materials.

**[Claim a v1 task](docs/todo/v1.md)** · [Task history](TODO.md) · [Contributing and review](CONTRIBUTING.md) · [Asset versions](docs/assets.md)

## Quick start

With Node.js 22.12+ and npm installed, run this command in the cloned repository and open the local URL it prints.

```sh
npm run dev
```

The first run installs dependencies, downloads the seven [pinned assets](assets/manifest.json) (28.28 MiB), checks their sizes and SHA-256 digests, and starts Vite. No account, token or manual extraction is required. Later runs download only missing or damaged files.

- `npm run assets:fetch` prepares the assets without starting Vite. It uses only built-in Node.js modules.
- `npm run assets:check` checks the cache offline. See [asset management](docs/assets.md) for cache paths and version updates.
- `npm run build` creates the website and six standalone HTML pages. Run `npm ci` first if you skipped the development server.

## Submitting changes

> **Please include a screen recording for visual or interaction changes.** Run your modified build in a browser. A 10–30 second clip is usually enough. Hold the camera still at first, then walk closer, turn the camera or demonstrate the interaction so reviewers can see how it looks in motion.
>
> Attach the clip to the PR description or a comment, or share a read-only link. Include the viewpoint or location, season, time of day and quality preset. For asset-only submissions, attach the clip to the relevant issue. Keep videos out of Git. Documentation-only changes need no recording.

You don't need Google Drive access. Claim a task on the [task list](TODO.md) and keep each change focused on one building or area where possible.

| Change | How to submit |
| --- | --- |
| Code, building parameters, shaders or documentation | Stage your changes, run `npm run check:git`, commit only text files and open a PR. |
| Blender white model | Zip the edited building’s `.blend` file. Include the building ID, baseline version and a summary of your changes. |
| Textures, HDR maps or geometry | Attach the changed files and describe their purpose, source and license. Include matching before and after views when available. |

Drag attachments into the PR description or a comment. For models or assets alone, use the task’s issue and skip the empty PR. For ZIP files over 25 MB, provide a read-only download link. Attachments in public repositories are public, so check your sharing rights first. See [GitHub’s attachment guide](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/attaching-files).

Keep models, textures, screenshots and build outputs outside Git. Maintainers verify submissions, archive files, record versions and update the asset manifest. See the [contribution guide](CONTRIBUTING.md).

## Development and deployment

- Run `npm run dev` to start Vite. The root page opens in deep snow. Other routes are `/wind/`, `/light/`, `/autumn/`, `/climb/` and `/cinema/`.
- `npm run build:web` checks TypeScript and builds into `dist/site/`. Run `npm run test:web` to verify entry pages and asset hashes, then `npm run preview` to inspect the build. The task board stays separately in `dist/`.
- `seasons/main.ts` and `seasons/resources.ts` handle startup and asset loading. Three.js, roads and the shield emblem each have a separate hashed file. Rendering uses JS, TSL and WGSL. Rollup uses its official WASM package for Windows systems that restrict native extensions.
- To deploy to Vercel, copy `dist/site/` into an empty staging directory as `public/`. Place the repository’s `vercel.json` alongside it. Deploy as a static site with `public` as the output directory and no server-side install or build commands. Keep the repository, asset cache and local credentials out of the upload. If `../outputs/东校区漫游·男生楼与道路.html` exists at build time, the site includes `/webgl.html` for browsers without WebGPU.
- Hashed files under `/assets/` are cached for one year. Browsers revalidate entry HTML on each visit. After changing assets, update the manifest and rebuild. Never overwrite a published hashed file. Code-only changes preserve texture and HDR URLs.

## Offline pages

Run `npm run build:offline` to bundle each page and its assets into one HTML file with esbuild. These pages work without an internet connection or local server. Run `npm run board` separately for the task board.

| Output | Starting view or purpose |
| --- | --- |
| `seasons/东校区漫游·厚雪.html` | Winter, 17:57, looking east from the garden path toward the men’s residence |
| `seasons/东校区漫游·风与雪.html` | Autumn, 08:25, close to the ginkgo branches outside the library |
| `seasons/东校区漫游·光影优化.html` | Autumn, 06:23, overlooking the library plaza |
| `seasons/cinema.html` | Summer, by the water channel and lawn |
| `seasons/东校区漫游·金秋.html` | Autumn, 06:28, north stairs of the gymnasium |
| `seasons/东校区漫游·攀岩墙.html` | Spring, southeast corner of Residence Hall 3 |
| `dist/board-v1.html` | Select an area or building to see assignments, viewpoints, source files and acceptance criteria |

## Controls and testing

Use Edge or Chrome with hardware acceleration and WebGPU enabled. Standard pages start at ground level. Press WASD or an arrow key, or click the scene, to capture the pointer. Move the mouse to look around. Esc releases the pointer. Click or press P to capture it again. [Browsers require a user gesture for pointer lock](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestPointerLock#security). Links with a viewpoint ID preserve the photo composition.

Open the map or toggle flight at the top left. On touchscreens, drag in the lower left to move. Elsewhere, swipe right to look right or up to look up. Pinch to zoom. In flight, hold the arrows on the right to climb or descend.

| Key | Action |
| --- | --- |
| M | Open the map. Tap a road or label, or choose a landmark from the list to teleport. Select walking mode to follow a route instead. |
| V | Take off or land. Move horizontally with WASD and hold Shift to speed up. Landing finds a nearby walkable spot. |
| E / Q | Ascend / descend. Flight stays 3–80 m above open ground. Climb to clear buildings. |
| Space | Toggle automatic walking |
| H | Hide or show the interface |
| C | Choose from 69 viewpoints, change quality or export a 16-sample 3840 × 2160 PNG |
| L | Adjust season, time, weather, wind and surface wear, or choose one of ten lighting viewpoints |
| B, G, K | Jump to the lawn, southwest side of the men’s residence or climbing wall, respectively |
| T | Start or exit the 60-second cinematic tour |

```sh
npm run test:assets
npm run test:scene
npm run test:travel
npm run check:git
```

The asset tests use mock responses to check downloads, checksums and error handling. Run scene tests after building. Browser regression tests default to Edge on Windows. See [Contributing](CONTRIBUTING.md) for more commands.

- After camera, facade or anti-aliasing changes, run `npm run test:facade` to check depth stability and frame-to-frame changes in distant windows and library stonework under matching light.
- After foliage or shadow changes, run `npm run test:leaves`. It recreates the summer canopy at 27.3 seconds in the four-season video. The camera stays still, wind and film grain are off, and only the sun moves so the test can detect sudden brightness changes.

[Wind and snow](docs/nature.md) covers close-up leaves, wind, snow depth, lamp placement and measurements. [Lighting and performance](docs/rendering.md) covers quality presets, six moving-camera benchmarks, matched views and retesting.

## Project layout and scope

- [Blender building workflow](docs/white-model.md) explains how to edit one building, verify the assembly and regenerate the file list. Models and assembly packages stay outside the repository.
- `grade/` contains buildings, vegetation, roads, terrain, navigation and collision logic. Coordinates are in meters, with X east, Z south and Y up. The layout is estimated from site plans. Building heights, slopes and some structural details still need field measurements.
- `seasons/` contains the interface, lighting, materials, post-processing, camera and tour. For geometry edits, start with scene tests and then inspect the WebGPU output.
- `assets/manifest.json` pins asset versions, public URLs, sizes and SHA-256 digests. Git tracks text only. The local build generates texture inputs and geometry modules.
- `scripts/` contains asset tools, road network and task board generators, and submission checks. Full Blender projects, original photos and footage, finished videos, past experiments and compiled outputs are outside this baseline.

## Assets and licenses

Poly Haven provides [Grass Ground](https://polyhaven.com/a/grass_ground), [Asphalt 02](https://polyhaven.com/a/asphalt_02), [daytime sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) and [sunset sky](https://polyhaven.com/a/qwantani_sunset_puresky) under [CC0](https://polyhaven.com/license). The source and offline pages retain the [MIT license for Three.js 0.180.0](grade/vendor/THREE-LICENSE.txt). These licenses apply only to the respective assets and library.

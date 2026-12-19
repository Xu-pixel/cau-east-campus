# China Agricultural University East Campus Walkthrough

[Explore the campus](https://cau-3d.vercel.app/) · [简体中文](README.md) · [Tasks](TODO.md) · [Contributing](CONTRIBUTING.md)

Walk the paths, teleport from the map or fly over campus in this Three.js walkthrough. Press **L** to change the season, time and weather, or **T** for a one-minute tour. Some building heights, slopes and architectural details are estimates.

## Controls

| Action | Desktop |
| --- | --- |
| Walk and look around | Click the scene, move with WASD and look around with the mouse. Press Esc to release it. |
| Teleport | Press M and select a road or landmark. |
| Fly | Press V to take off or land. Use E to climb and Q to descend, up to 80 m above ground. |
| Frame a shot | Press C for viewpoints and quality settings. Press H to hide the interface. |

On mobile, drag in the lower left to move, swipe elsewhere to look around and pinch to zoom.

Use Chrome or Edge with hardware acceleration enabled. Browsers without the WebGPU API automatically use [WebGL mode](https://cau-3d.vercel.app/?renderer=webgl), which offers fixed lighting presets. Continuous time adjustment, animated wind and 4K captures require WebGPU.

## Quick start

Install Node.js 22.12+ and npm, clone the repository and run this command from the project root.

```sh
npm run dev
```

Open the URL printed in the terminal. The first run installs dependencies, downloads about 28 MiB of [assets](docs/assets.md) and verifies each file. No sign-in is required. Later runs download only missing or damaged files.

## Build and preview

If you skipped `npm run dev`, run `npm ci` first.

```sh
npm run build
npm run preview
```

Deploy the entire `dist/` directory with `index.html` and `assets/` side by side.

## Contributing

Choose a [task](TODO.md) and follow the [contribution guide](CONTRIBUTING.md). **Include a browser recording in your PR for visual or interaction changes.** Share models, textures and videos as attachments or read-only links. Keep them out of Git.

[Building models](docs/white-model.md) · [Lighting and performance](docs/rendering.md) · [Vegetation and snow](docs/nature.md)

## Credits and licenses

Poly Haven provides [Grass Ground](https://polyhaven.com/a/grass_ground), [Asphalt 02](https://polyhaven.com/a/asphalt_02), [daytime sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) and [sunset sky](https://polyhaven.com/a/qwantani_sunset_puresky) under [CC0](https://polyhaven.com/license). Three.js uses the [MIT license](grade/vendor/THREE-LICENSE.txt). These licenses apply only to the respective assets and library.

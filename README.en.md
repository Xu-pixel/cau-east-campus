# China Agricultural University East Campus Walkthrough

[Explore the campus](https://cau-3d.vercel.app/) · [简体中文](README.md) · [Campus plan](docs/reference/east-campus-plan.png) · [Tasks](TODO.md) · [Contributing](CONTRIBUTING.md)

Walk the paths, teleport from the map or fly over campus in this Three.js walkthrough. Press **L** to change the season, time and weather, or **T** for a one-minute tour. Some building heights, slopes and architectural details are estimates.

## CIEE and the Zeng Xianzi Auditorium

Open `/#bridge` after starting the site for a view of the skybridge from 20 m above the road. Press **V** to land, then walk south under the bridge. The night view at street level is `/#photo-20`. The auditorium appears as 曾宪梓报告厅 on the map.

The default material library contains five 1024 × 1024 surface sets. WebGPU starts in High quality with temporal antialiasing. Movement, still views and captures use the same resolution at the device pixel ratio, capped at 5.25 megapixels. Press **C** and open the lens and quality panel to check the live resolution or select Film for 4× MSAA. See [rendering notes](docs/rendering.md).

The first frame uses a starter pack of about 1.4 MB. The current lighting slot loads independently. Walk while the higher resolution textures download. Press **C** to check progress or retry a failed download.

## Winter viewpoints

Press **C** and choose 实拍点 (field views), 信电夜景 (the college at night), or 视频路线 (video routes). Use **[** and **]** or the on-screen arrows to step through the views. Append `#photo-21` to the local URL for the college entrance or `#photo-16` for the steps along the south side of Dormitory 3.

The [index of 39 viewpoints and video times](docs/photo-walk.md) covers two sets of photographs and three clips. Parking bays are empty. Charging posts, the bus shelter and guardrails remain.

## Controls

| Action | Desktop |
| --- | --- |
| Walk and look around | Click the scene, move with WASD and look around with the mouse. Press Esc to release it. |
| Teleport | Press M and select a road or landmark. |
| Fly | Press V to take off or land. Use E to climb and Q to descend, up to 80 m above ground. |
| Frame a shot | Press C for viewpoints and quality settings. Press H to hide the interface. |

On mobile, drag in the lower left to move, swipe elsewhere to look around and pinch to zoom.

Use Chrome or Edge with hardware acceleration enabled. Browsers without the WebGPU API automatically use [WebGL mode](https://cau-3d.vercel.app/?renderer=webgl), which offers fixed lighting presets. The full lighting calendar and animated wind require WebGPU.

## Light presets and field review

Press **L** to choose from 12 times. Each season supports clear, overcast and post-rain lighting. Winter also supports snow. All 156 combinations use offline diffuse light volumes, with separate entries for survey and tour times. Open `/#lamps` for the snowy street at 16:58.

The [per-view log](docs/field-review.json) records changes and remaining discrepancies. Use the [local comparison workflow](docs/photo-walk.md#本地对照) with your own reference files to view all 39 pairs side by side or with a draggable divider.

## Quick start

Install Bun 1.5.0 or newer, clone the repository and run this command from the project root.

```sh
bun run dev
```

Open the URL printed in the terminal. The first run installs dependencies, downloads about 17.58 MiB of [assets](docs/assets.md) and verifies each file. No sign-in is required. Later runs download only missing or damaged files.

Local builds and production share six Comfy Tatami road and facade sets by default. WebGPU also loads four bark sets. Check the asphalt at `/#photo-3` and brickwork at `/#photo-22`. Run `CAU_PBR_DIR=../campus-pbr bun dev` to preview a [local export](docs/rendering.md#本地-tatami-材质). Only the initial conversion requires FFmpeg. Run `CAU_PBR_DIR=off bun dev` for the original surfaces.

Production uses `bun run build:blob` to deploy code only. Browsers load textures, geometry and lighting from Vercel Public Blob. Use `bun run build` for a self-contained offline build.

## Build and preview

If you skipped `bun run dev`, run `bun install --frozen-lockfile` first.

```sh
bun run build
bun run preview
```

Deploy the entire `dist/` directory with `index.html` and `assets/` side by side.

## Contributing

Choose a [task](TODO.md) and follow the [contribution guide](CONTRIBUTING.md). **Include a browser recording in your PR for visual or interaction changes.** Share models, textures and videos as attachments or read-only links. Keep them out of Git.

[Three.js scene development](docs/scene.md) · [Lighting and performance](docs/rendering.md) · [Vegetation and snow](docs/nature.md)

## Credits and licenses

Poly Haven provides [Grass Ground](https://polyhaven.com/a/grass_ground), [Asphalt 02](https://polyhaven.com/a/asphalt_02), [Asphalt 04](https://polyhaven.com/a/asphalt_04), [Rough Concrete](https://polyhaven.com/a/rough_concrete), [Grey Plaster 02](https://polyhaven.com/a/grey_plaster_02), [Fine Grained Wood](https://polyhaven.com/a/fine_grained_wood), [daytime sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) and [sunset sky](https://polyhaven.com/a/qwantani_sunset_puresky) under [CC0](https://polyhaven.com/license). Three.js uses the [MIT license](grade/vendor/THREE-LICENSE.txt). These licenses apply only to the respective assets and library.

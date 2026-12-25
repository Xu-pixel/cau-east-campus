# China Agricultural University East Campus Walkthrough

[Explore the campus](https://cau.touchfish.space/) · [Alternate site](https://cau-3d.vercel.app/) · [Campus map](docs/reference/east-campus-plan.png) · [Photo viewpoints](docs/photo-walk.md) · [简体中文](README.md)

Choose a device before picking a role. **Mobile (我是手机端)** starts WebGL 2 directly. **Desktop (我是电脑端)** tries WebGPU first. You can ignore the recommendation or use **切换设备** on the role screen to choose again. The 3D scene only starts after a device selection.

Select **直接漫游** to start at the library in daylight. In 3D, press **T** for a one-minute tour. Use `/?start=snow` for the snow path, `/?start=food` for the College of Food Science, or `/?start=market` for the shopping street. Existing scene links and numbered viewpoints still open directly.

- **New student (我是新生)** — Choose one of seven gates, check in at the central gym, find your dorm and visit a dining hall. Pick where to eat now or after moving in. This is a simulated itinerary. Follow university notices for actual check-in arrangements.
- **Returning student (我是老生)** — Start at a gate, the men's or women's residence hall, or Dorm 2.
- **Alumni (我是校友)** — Start at a familiar landmark such as the old gate, Alumni House or the centennial bell.
- **Map only (只看地图)** — Plan a walk from the device screen or `/?map=1` without loading 3D. Search by name, pinyin or abbreviation, choose two places and check walking distance and time. Swap endpoints, drag to pan or pinch to zoom.

After choosing a role, select a **male (男生)** or **female (女生)** character. New students get a suggested residence. A manual selection takes precedence when you switch characters. The rider’s hair, jacket and backpack change in the 3D view. See [character options](docs/characters.md).

See the [first-day and transport guide](docs/first-day.md) and [campus entrances and landmarks](docs/campus-index.md).

If WebGPU cannot initialize, the site switches to WebGL 2 and keeps the scene and viewpoint. Use `/?renderer=webgl` to open the role screen directly in mobile mode.

## Controls

| Action | Controls |
| --- | --- |
| Walk and look around | Click the scene, move with WASD, look around with the mouse and press Esc to release it. |
| Change role | Press I to select a role and starting point. |
| Cycle and drive | Press J to pick a bike or car and a starting location. Use W / S to move forward or reverse, A / D to steer, Space to brake, Shift to accelerate and X to get off. Cars use a third-person camera. On a bike, V switches between rider and third-person views. |
| Map and routes | Press M to teleport or walk. Search for 食堂, 公主楼 or ICB, choose with the arrow keys and press Enter. |
| Return to the entrance | Press G or the reset button. Esc first releases the pointer, ends the tour or closes a panel. When idle it returns to the current entrance. |
| Jump and fly | On foot, tap Space to jump. Double-tap Space to take off or land. Hold Space to ascend or Shift to descend. Off a vehicle, V also toggles flight, E ascends and Q descends. |
| Auto-walk | Press R to start, pause or resume. |
| Season, time and weather | Press L. |
| Camera and quality | Press C for settings and H to hide the interface. |

On mobile, use the lower-left joystick to move, swipe to look around and pinch to zoom. Tap 出行 to choose a vehicle. Steer on the left, look around on the right and hold 刹车 to slow down.

## Winter walks and graphics

Open `/?light=3#281` for a winter view outside the College of Economics and Management. Press **C** and choose 路旁与车架 (streets) or 林下与草坪 (groves). Press **R** to walk to the other end and again to return. Try `#283` for a parking row or `#289` for the winter grass and leaf litter south of the gym. [Parked vehicles](docs/parking.md) are scenery. Press **J** to choose a ride.

**C → 镜头与画质** offers Auto, Smooth, High and Film. Auto adjusts to sustained frame rates in motion. It starts on Smooth for touch devices and WebGL 2, and High for desktop WebGPU. To keep distant objects sharp, reduce or disable [grass density](docs/ground-cover.md) independently. The browser saves these graphics settings per origin. Select 恢复默认 to clear them. See [graphics and performance](docs/graphics.md).

## Quick start

Install Bun 1.5.0 or later, run `bun run dev` from the repository root and open the URL printed in the terminal.

## Campus data and regression tests

Walking routes combine road geometry with manually adjusted steps and obstacles. The lightweight map and 3D scene share a precomputed navigation mesh, with collision checks during movement. [Procedural facades](docs/facades.md) use building type, floor count and orientation to place windows, canopies and roof details. [Campus lighting](docs/lighting-campus.md) follows the camera for WebGL 2 sun shadows and uses a spatial grid to find nearby streetlights at night.

| Command | Purpose |
| --- | --- |
| `bun run campus:bake` | Rebuild the navigation mesh and map overview after changing roads, buildings or obstacles, then sync campus data. |
| `bun run campus:sync` | Update entry routes and the landmark index from `seasons/campus-manifest.json`. |
| `bun run campus:check` | Check the manifest, routes, index and navigation data for drift. |
| `bun run test:entry` | Check the device picker, map-only navigation, renderer selection and direct links. |
| `bun run test:welcome` | Exercise characters, first-day tasks, transport and the new round-trip walks in a browser. |
| `bun run test:graphics` | After building, check graphics levels, grass, persistence, touch layout and sustained low frame rates. |

## Assets

Local builds and the live site share the same assets. The first run downloads and caches them automatically. To contribute models or textures, follow the [asset registration guide](docs/assets.md). Send private photos directly to a maintainer and keep them out of the public repository.

## Contributing

Pick a [task](TODO.md) and follow the [contribution guide](CONTRIBUTING.md) to open a PR. Include a screen recording for visual or interaction changes.

## Credits and licenses

[Poly Haven assets](docs/assets.md#素材来源) use [CC0](https://polyhaven.com/license). Three.js uses the [MIT license](grade/vendor/THREE-LICENSE.txt).

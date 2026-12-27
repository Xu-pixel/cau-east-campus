# China Agricultural University East Campus Walkthrough

[Explore the campus](https://cau.touchfish.space/) · [Alternate site](https://cau-3d.vercel.app/) · [Campus map](docs/reference/east-campus-plan.png) · [Photo viewpoints](docs/photo-walk.md) · [简体中文](README.md)

Select **自动识别设备并进入** to detect a starting graphics profile, or choose a device and quality manually. All profiles prefer WebGPU. Use **切换设备** on the role screen to pick again, or **只看地图** to plan a route without starting 3D.

Select **直接漫游** to start at the library in daylight. In 3D, press **T** for a one-minute tour. Use `/?start=snow` for the snow path, `/?start=food` for the College of Food Science, or `/?start=market` for the shopping street. Existing scene links and numbered viewpoints still open directly.

- **New student (我是新生)** — Choose one of seven gates, check in at the central gym, find your dorm and visit a dining hall. Pick where to eat now or after moving in. This is a simulated itinerary. Follow university notices for actual check-in arrangements.
- **Returning student (我是老生)** — Start at a gate, the men's or women's residence hall, or Dorm 2.
- **Alumni (我是校友)** — Start at a familiar landmark such as the old gate, Alumni House or the centennial bell.
- **Map only (只看地图)** — Plan a walk from the device screen or `/?map=1` without loading 3D. Search by name, pinyin or abbreviation, choose two places and check walking distance and time. Swap endpoints, drag to pan or pinch to zoom.

After choosing a role, select a **male (男生)** or **female (女生)** character. New students get a suggested residence. A manual selection takes precedence when you switch characters. The rider’s hair, jacket and backpack change in the 3D view. See [character options](docs/characters.md).

See the [first-day and transport guide](docs/first-day.md) and [campus entrances and landmarks](docs/campus-index.md).

If WebGPU cannot initialize, the site switches to WebGL 2 and keeps the scene and viewpoint. Use `/?renderer=webgl` for compatibility mode. After a graphics interruption, choose **恢复漫游** to rebuild or **只看地图** for the lightweight map. Recovery tries to restore your location and check-in progress. It stops movement and temporarily uses Smooth or Eco.

## Controls

| Action | Controls |
| --- | --- |
| Walk and look around | Click the scene, move with WASD, look around with the mouse and press Esc to release it. |
| Place guide | On foot, approach a landmark and select 看介绍 or press E. On touchscreens you can also tap the indicated building facade. Press Esc or choose 继续漫游 to return to the same spot. |
| Change role | Press I to select a role and starting point. |
| Cycle and drive | Press J to pick a bike or car and a starting location. Use W / S to move forward or reverse, A / D to steer, Space to brake, Shift to accelerate and X to get off. Cars use a third-person camera. On a bike, V switches between rider and third-person views. |
| Map and routes | Press M to teleport or walk. Search for 食堂, 公主楼 or ICB, choose with the arrow keys and press Enter. |
| Return to the entrance | Press G or the reset button. Esc first releases the pointer, ends the tour or closes a panel. When idle it returns to the current entrance. |
| Jump and fly | On foot, tap Space to jump. Double-tap Space to take off or land. Hold Space to ascend or Shift to descend. Off a vehicle, V also toggles flight, E ascends and Q descends. |
| Auto-walk | Press R to start, pause or resume. |
| Season, time and weather | Press L. |
| Camera and quality | Select 画质 in the top toolbar. Press C for viewpoints and H to hide the interface. |

On mobile, use the lower-left joystick to move, swipe to look around and pinch to zoom. Tap 出行 to choose a vehicle. Steer on the left, look around on the right and hold 刹车 to slow down.

## Night walk, postcards and route maps

- Select **夜游东区** on the role screen or in the camera panel, or open `/?night=1`. Visit six stops from the main building to the shopping street. Switch between daytime and night at each viewpoint, or start walking to explore on your own.
- Select **制作明信片** in the camera panel or press **O**. Choose a paper or green border, add a caption and save a PNG with a viewpoint QR code. On **只看地图**, copy a walking route or use **存图** to save it without loading 3D.
- Sound starts off. Enable it for weather and local campus sounds. Tap the bell or press **N** while cycling.
- On eligible computers, **画质 → 预存校园** stores generated geometry locally for return visits. The same control cancels or clears it. See [usage and limits](docs/campus-experience.md).

## Northeast and residential areas

All eight views have place cards. Four extra cards cover the west crossing by the water engineering building, the residential entrance north of the gate, the riverside path and the north side of Dorm 3. Select 查看地图 to locate a card on the map. These stops leave the existing routes and destination list intact.

Open `/?light=3#291` or press **C** and select 东北与家属区. Views `#291` through `#298` cover the two academic crossings, Building 42, the north gate, the residential entrance, the riverbank, the path north of Dorm 3 and the east gate. Press **R** to walk each section in both directions. On the **M** map, choose 东北 to see the outer fence, the residential divider and connecting streets. The [survey notes](docs/northeast.md) distinguish recorded features from inferred details. The map is for simulated walks only.

## Winter walks and graphics

Open `/?light=3#281` for a winter view outside the College of Economics and Management. Press **C** and choose 路旁与车架 (streets) or 林下与草坪 (groves). Press **R** to walk to the other end and again to return. Try `#283` for a parking row or `#289` for the winter grass and leaf litter south of the gym. [Parked vehicles](docs/parking.md) are scenery. Press **J** to choose a ride.

Select **画质** in the top toolbar to choose Auto, Eco, Smooth, High or Film. Auto responds to sustained motion. Phones and laptops start on Smooth and use basic textures until you choose **加载高清材质**. Adjust [grass density](docs/ground-cover.md) independently. The browser remembers manual preferences for this site. Select 恢复默认 to clear them. See [graphics and performance](docs/graphics.md) and [memory and recovery](docs/renderer-memory.md).

## Quick start

Install Bun 1.5.0 or later, run `bun run dev` from the repository root and open the URL printed in the terminal.

## Campus data and regression tests

Walking routes combine road geometry with manually adjusted steps and obstacles. The lightweight map and 3D scene share a precomputed navigation mesh, with collision checks during movement. [Procedural facades](docs/facades.md) use building type, floor count and orientation to place windows, canopies and roof details. [Campus lighting](docs/lighting-campus.md) follows the camera for WebGL 2 sun shadows and uses a spatial grid to find nearby streetlights at night.

| Command | Purpose |
| --- | --- |
| `bun run campus:bake` | Rebuild the navigation mesh and map overview after changing roads, buildings or obstacles, then sync campus data. |
| `bun run campus:sync` | Update entry routes and the landmark index from `seasons/campus-manifest.json`. |
| `bun run campus:check` | Check the manifest, routes, index and navigation data for drift. |
| `bun run test:archive` | Check local scene storage, contention between tabs, recovery from a corrupt archive and removal. Add `--gl` for WebGL. |
| `bun run test:budget` | Check scene entry time, private renderer memory and 1080p submission intervals. Add `--base path/to/dist` for a same-host comparison. |
| `bun run test:entry` | Check the device picker, map-only navigation, renderer selection and direct links. |
| `bun run test:guide` | Check touch and keyboard access to place guides, nearby cards, map centering and auto-walk pause and resume. |
| `bun run test:welcome` | Exercise characters, first-day tasks, transport and the new round-trip walks in a browser. |
| `bun run test:graphics` | Check graphics levels, HD texture upgrades, grass, saved choices, touch layout and automatic downshifts. |
| `bun run test:recovery` | Check WebGL interruption, progress recovery and fallback to the lightweight map. |
| `bun run test:gpu-recovery` | On a WebGPU host, check device loss, scene recovery and graphics preferences. |

## Assets

Local builds and the live site share the same assets. The first run downloads and caches them automatically. To contribute models or textures, follow the [asset registration guide](docs/assets.md). Send private photos directly to a maintainer and keep them out of the public repository.

## Contributing

Pick a [task](TODO.md) and follow the [contribution guide](CONTRIBUTING.md) to open a PR. Include a screen recording for visual or interaction changes.

## Credits and licenses

[Poly Haven assets](docs/assets.md#素材来源) use [CC0](https://polyhaven.com/license). Three.js uses the [MIT license](grade/vendor/THREE-LICENSE.txt).

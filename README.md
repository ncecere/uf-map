# UF Campus Map

An unofficial, interactive map of the University of Florida in Gainesville. Three.js renders the campus with an orthographic camera, local geometry and procedural materials. The app needs WebGL 2. It makes no remote map requests while you explore.

## Run locally

Install with `npm ci` and start Vite with `npm run dev`. Run `npm run build` to create the static site in `dist`. With the development server running and Chrome installed, `npm test` exercises desktop and mobile views. Set `MAP_URL` if Vite uses a different port.

Drag to pan. Right-drag or Shift-drag to rotate and tilt. Use the wheel or pinch to zoom. Twist two fingers to rotate. Drag both fingers vertically together to tilt. Choose **2D** to see a north-up plan and **3D** to restore the previous angle. The compass faces north. Home resets the view. Press / to search by name, abbreviation, street or UF number. Saved places stay in the current browser.

Use WASD to pan. In search, the up and down arrows select a result and Enter opens it. Try “O’Dome”, “Lib West” or “Swamp”. Zoom in for building abbreviations. **Layers** includes an optional north-up minimap, a whole-campus view, location lookup and a control to copy the current camera and time as a link. Location lookup runs in the browser on request. Sharing a view includes the map centre.

## Docker

Build and start the production map from the repository root.

```sh
docker build -t uf-map:latest .
docker run -d --name uf-map --restart unless-stopped -p 127.0.0.1:8088:8080 uf-map:latest
```

Open [the local map](http://localhost:8088). The image builds the bundled snapshot with Node and serves it with Nginx running as an unprivileged user. The container listens on port 8080. Only the published host port needs to change if 8088 is occupied.

Run `MAP_URL=http://localhost:8088 npm test` from a checkout with dependencies and Chrome installed to test the container. Stop and remove it with `docker rm -f uf-map`.

## Walking and campus services

Select a starting place, choose **Walk from here**, then search for or click the destination. You can also select **Directions to here** and choose a starting point or request **My location**. The blue route follows the local walking graph. Expand **Walking directions** for estimated turns. Close the route with × or Escape. Shared routes fit the receiving screen and omit the original camera position. You can reverse the route, copy a link, or exclude mapped stair edges. The orange dashed lines in tours only show stop order. Distances and walking times are estimates. The graph uses inferred connections, including road segments and approximate building approaches. It cannot certify an accessible route, temporary closures or entry permissions.

**Layers** includes dining, bus stops, bike parking, blue-light phones, libraries, entrances and parking by permit. The [local layer snapshot](public/layers.json) uses the [Gatorville campus layers](https://github.com/ncecere/uf-isometric-map/blob/main/data/layers.json) and landmark clues. Additional nearby points come from the campus geometry snapshot. Confirm changed facilities and permit rules with [UF](https://campusmap.ufl.edu/). The layer snapshot is separate from the geometry refresh.

## Exploring the scene

Select a building and choose **Close-up** to move to a lower angle. The view temporarily clears obstructing trees around the selected facade. Select **Campus tour** to follow a route, then use the route menu to switch between the five tours.

**Game day** in Layers adds crowds, flags and players at Ben Hill Griffin Stadium and changes the stadium sound mix. Open **Campus passport** in Layers to see local discovery stamps, tour progress and riddles. **Gainesville time** follows the Eastern time zone.

The clock opens a time slider with dawn, noon, sunset and night presets. A full day takes six minutes by default. Choosing a preset or moving the slider pauses time. **Play** resumes the cycle at the selected speed. The clock is simulated and uses a fixed daylight schedule throughout the year. **Layers → Campus activity** toggles moving cars, buses, pedestrians and the dusk flock. Reduced-motion preferences start the scene with playback and movement disabled.

Search for **Bat Houses**, then choose **Watch the bats at sunset** to see the emergence near Lake Alice. This shortcut enables campus activity and sets the clock to a simulated sunset.

Map labels fade as they enter or leave the view. When space is tight, visible labels keep priority. The reduced-motion setting disables fades.

Sound starts with the first interaction. The speaker button toggles mute and **Layers → Volume** adjusts the master level. These settings persist locally. Ambience follows zoom, location and simulated time. Century Tower chimes on the hour while in view. Scrubbing the clock skips chimes. The sound engine adapts [Gatorville’s Web Audio synthesis](https://github.com/ncecere/uf-isometric-map/blob/af2efb4bb133aeaf111d4bb59e436d1c7261cb3c/src/game/audio.js).

## Visual identity

The interface follows UF’s [color palette](https://brandcenter.ufl.edu/colors/) and [type guide](https://brandcenter.ufl.edu/typography/). IBM Plex Sans, Anybody and Source Serif 4 are bundled locally through Fontsource. The [horizontal signature](https://www.ufl.edu/wp-content/uploads/sites/5/2023/09/UF-logo.png) comes from the UF website. The [Florida Gators mark](https://floridagators.com/images/logos/site/site.png) appears at midfield. This unofficial project does not imply endorsement. See [UF logo usage guidance](https://brandcenter.ufl.edu/the-university-logo/) before publishing.

## Model and simulation sources

The road graph, lane and intersection helpers in `network/` come from the [Gatorville project](https://github.com/ncecere/uf-isometric-map/tree/af2efb4bb133aeaf111d4bb59e436d1c7261cb3c/src/core). The tour descriptions and routes in `guide.json` are a subset of its [landmark guide](https://github.com/ncecere/uf-isometric-map/blob/af2efb4bb133aeaf111d4bb59e436d1c7261cb3c/data/landmarks.json). The 3D simulation draws its own vehicles and pedestrians. Vehicle motion uses a fixed 30 Hz simulation and interpolates between poses. Nearby junctions share access to avoid blocking short connectors. Cars remain visible at night. Pedestrians follow the same obstacle-checked path graph as walking routes, excluding street edges. It uses mapped streets and paths, simplified junction rules and fictional trips. Traffic volumes, bus routes, signal timings and room occupancy are illustrative.

Photo references include [Malachowsky Hall](https://research.med.ufl.edu/files/2023/11/PXL_20231103_165938832-2048x1538.jpg), [Beaty Towers](https://upload.wikimedia.org/wikipedia/commons/a/a0/UF-BeatyTowers.JPG), [University Auditorium](https://abe.ufl.edu/media/abeufledu/100-years/uf-auditorium-cropped.jpg) and [Alachua outside Marston](https://commons.wikimedia.org/wiki/File:Dsg_UF_French_Fries_Sculpture_20050507.jpg). Building details use custom geometry, a generated facade atlas and procedural materials.

## Geometry and accuracy

- [Gatorville campus data](https://gnv.bitop.dev/data/campus.json) supplies footprints, paths, roads, vegetation, water and sports fields in metres from the northwest corner of the map. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). The local adapted dataset is available at [public/campus.json](public/campus.json).
- [UF Campus Map](https://campusmap.ufl.edu/) supplies directory entries. [UF Engineering](https://www.eng.ufl.edu/facilities/hwcoe-buildings-information/hwcoe-building-directory/name/malachowsky-hall/) supplies the Malachowsky Hall construction year. The refresh script compares directory coordinates with mapped centres and drops matched codes displaced by more than 100 metres. The threshold screens for large discrepancies and gives no guarantee about exact outlines or entrances. The [UF building layer](https://tiles.arcgis.com/tiles/IiuFUnlkob76Az9k/arcgis/rest/services/UFColorBasemapStandard/VectorTileServer) was visually compared with the footprint layer across the map.
- [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) and exterior photos informed manual modelling of the stadium, arena, historic core, Reitz Union and health complex. No satellite or photographic textures are bundled. The stadium uses separate grandstands around a regulation-size field. [UF lists Century Tower at 157 feet](https://news.ufl.edu/2024/08/carillon-player/).
- Most heights, roof slopes, windows, individual trees and parking details are approximations. Ground surfaces use a coarse map and an 8-pixel-per-metre inset for close views. The edge and soil bands are a stylized display base. Campus elevation is level. Complex wings and smaller structures can differ from UF records, particularly at Shands. This map is for exploration and does not provide accessible routing or survey measurements.

## Refresh data

Run `npm run refresh` to replace the local snapshot and rebuild pitched roofs. The scripts require network access to Gatorville and UF. Review changes to source IDs before publishing since custom models and label anchors depend on them. The default build uses the checked-in snapshot.

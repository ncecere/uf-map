# Gainesville, Florida · 3D Map

An unofficial map of a 9.73 × 6.23 km section of Gainesville, from NW 43rd Street and Butler Plaza through UF and downtown to East Gainesville. Three.js renders the area with an orthographic camera, local geometry and procedural materials. The app needs WebGL 2. It makes no remote map requests while you explore.

## Run locally

Install with `npm ci` and start Vite with `npm run dev`. Run `npm run build` to create the static site in `dist`. With the development server running and Chrome installed, `npm test` exercises desktop and mobile views. Set `MAP_URL` if Vite uses a different port.

Drag to pan. Right-drag or Shift-drag to rotate and tilt. Use the wheel or pinch to zoom. Twist two fingers to rotate. Drag both fingers vertically together to tilt. Choose **2D** to see a north-up plan and **3D** to restore the previous angle. The compass faces north. Home resets the view. Press / to search by name, abbreviation, street or UF number. Saved places stay in the current browser.

Use WASD to pan. In search, the up and down arrows select a result and Enter opens it. Try “O’Dome”, “Lib West” or “Swamp”. Zoom in for building abbreviations. **Layers** includes an optional north-up minimap, a full-map view, a downtown shortcut, location lookup and a control to copy the current camera and time as a link. Location lookup runs in the browser on request. Sharing a view includes the map centre.

## Exploring Gainesville

Home returns to downtown. **Layers** includes shortcuts for Innovation Square, Depot Park, East Gainesville, Duckpond, Tom Petty Park, Butler Plaza, UF East Campus, UF and the full map. Try searching for “Downtown Gainesville”, “Hippodrome”, “Seagle”, “Cade Museum” or “Historic Gainesville Depot”. Select **Close-up** to face a building’s entrance. Walking directions, saved places, the minimap and shared links work across the original campus boundary. Browser location lookup requires localhost or HTTPS.

[OpenStreetMap contributors](https://www.openstreetmap.org/copyright) provide the [Gainesville extension](public/gainesville.json) under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). The extension adds about 4.45 km east, 2.45 km north and 0.67 km south of the original campus map. The import joins shared street and path vertices in the campus coordinate system. It uses mapped heights and levels where available. Most heights, uses, roof styles, colors and facade details are estimates. Names and mapped points of interest can be outdated.

Street-level references include the [Hippodrome](https://commons.wikimedia.org/wiki/File:Hippodrome_Gainesville.jpg), [Seagle Building](https://seaglebuilding.com/), [Bo Diddley Plaza](https://www.gainesvillefl.gov/Venues/Bo-Diddley-Plaza/Bo-Diddley-Plaza-Photos), [Gainesville Depot](https://www.depotpark.org/) and [Cade Museum](https://www.mortarr.com/project/cade-museum-for-creativity-invention/). Custom geometry in [downtown.js](downtown.js) interprets these photos and the mapped footprints.

The Hippodrome uses six instances of the same [column](assets/hippodrome-column.glb). Edit its [Sculta source](assets/hippodrome-column.sculta) in metres and run `npm run asset:column` with [Sculta 0.4.7](https://github.com/wrong-nebula/sculta/releases/tag/v0.4.7) on PATH. The checked-in GLB uses Three.js Y-up coordinates. Ordinary builds and clients do not need Sculta.

Kelly’s twin stacks share the [Sculta stack model](assets/kelly-stack.sculta). Run `npm run asset:stack` after editing it.

## Checking a section

1. Center a block in **2D**. Use **Layers → Compare this area** to open the same center in OpenStreetMap, Google satellite imagery or Street View. Links open externally only when selected. Street View chooses a nearby panorama when available.
   **Building outlines (2D)** overlays the base footprints in blue, county geometry in orange and aerial adjustments in pink. The colors indicate source, not confidence. Add `outlines=1` to a review URL to start in this mode.
2. Verify street connections, medians, parking aisles, footpaths and water first. Toggle trees and labels off to check roofs, paved areas, courts, foul lines and track lanes. Re-enable them to check canopy and legibility. Confirm shared fields at both neighborhood and close zoom.
3. Check dated street-level photos for elevations and entrances. Retain uncertainty when views are missing or disagree. **Share view** saves a camera position for review. Run the geometry, walking and traffic checks before updating the preview.

The review used OpenStreetMap geometry, [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) and public exterior photography. The [city’s 2022 tree cover](https://www.arcgis.com/home/item.html?id=b8e311fe79d14f9ba40627ef4b9a798e) informs sampled trees. Individual crowns and lane widths are approximate. The aerial at Lincoln shows an unstriped grass infield. Its lane count is estimated. UF identifies [nine lanes at Percy Beard](https://floridagators.com/sports/2015/12/10/_facilities_jgpressly_track_field_).

- At Butler, the [leasing plan](https://cdn.placewise.com/Butler/Butler/files/Butler-Leasing-Information.pdf#page=5) distinguishes the three shopping areas. Exterior references include the [Whole Foods entrance](https://hammocksbybutler.com/assets/images/cache/gallery_26_the_hammocks_1699-82ac3bece84e526ebcb84dafb2bac293.jpg) and [Regal box office](https://www.gannett-cdn.com/presto/2020/10/05/NTGS/bd309b30-30ec-4acd-92bf-19cbc45361ad-FLGAI-100520-RegalClosingAgain-03.JPG). Basin cover reflects the aerial at one point in time. Water levels vary.
- The [UF capital plan, figure 11-1a](https://pdc.ufl.edu/wp-content/uploads/nox/pdc/resources/campus-planning/campus-master-plan/campus-master-plan-2020-2030/pe-11-CIP%20Element%20FINAL%202020.pdf#page=18) and [East Campus entrance photograph](https://www.trustees.ufl.edu/media/trusteesufledu/minutes/2014/External-Relations_June-5%2C-2014.pdf#page=101) informed the site model. Stall markings are approximate. Private drives are excluded from ambient traffic.
- Compare [Hub parking](https://innovate.research.ufl.edu/tech-licensing/standing-innovation/) and [facility views](https://ufinnovateaccelerate.com/wp-content/uploads/2024/05/Our-Facilities.pdf#page=5) with Lots F and G.
- Depot references include the [playground](https://www.playlsi.com/en/commercial-playground-equipment/playgrounds/depot-park/), [Kelly skyline](https://www.moderncities.com/article/2021-jun-sights-and-scenes-gainesvilles-depot-park-page-2) and [former stack](https://www.moderncities.com/article/2017-jan-gainesville-turns-abandoned-industrial-hub-into-park-page-2).
- South Main references include [Fire Station No. 1](https://salasobrien.com/projects/fire-station-no-1/), [The Lynx](https://media.shelf-awareness.com/theshelf/2024_Edit_Content/lynx_042924.jpg) and [South Main Station](https://westkingstudio.com/work-1/project-one-wmysh-eykal-h7ghr-3rzdy).
- East Gainesville references include [Springhill Park](https://www.gainesvillefl.gov/Parks/Springhill-Park), [T.B. McPherson Park](https://www.gainesvillefl.gov/Parks/TB-McPherson-Park), [Mickle Pool](https://www.gainesvillefl.gov/Parks/Andrew-R.-Mickle-Sr.-Pool) and [Kirby-Smith](https://commons.wikimedia.org/wiki/File:Alachua_County_Public_Schools_District_Office,_Gainesville.jpg).
- Duckpond includes the Thomas Center and its gardens. The [city’s design guidelines](https://www.gainesvillefl.gov/files/assets/public/v/1/sustainable-development/planning-department/documents/historicpreservation_rehabilitationndesignguidelines.pdf#page=37) and [a neighborhood porch photo](https://www.zumper.com/apartment-buildings/p497465/1648-duckpond-area-duckpond-gainesville-fl) inform the local porch designs. Each historic house needs individual review before a specific style can be confirmed.

- Downtown references include [Union Street Station](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=29.649653%2C-82.323957&heading=44&pitch=12) and [Hyatt Place](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=29.6498546%2C-82.3239277&heading=265&pitch=16). The galleries, dormers, hotel terrace and Sun Center storefronts use simplified geometry. Roof equipment, parking occupancy and individual plantings are illustrative.
- Around Bo Diddley Plaza, [the City Hall renovation plan](https://www.gainesvillefl.gov/files/assets/public/v/1/city-manager/documents/ch-plaza-renovation-phase-1a.pdf) and [May 2026 reopening coverage](https://www.wuft.org/heard-on-wuft-fm/2026-05-11/gainesville-officials-celebrate-new-plaza-at-city-hall) supersede the old reflecting pools in the aerial and street imagery. The [library](https://aclib.us/headquarters), [federal courthouse](https://www.flnd.uscourts.gov/gainesville) and [county courthouse](https://alachuacounty.us/Depts/Clerk/Pages/CourthouseInformation.aspx) use separate models.
- SW 2nd Avenue references include [Ayers Plaza](https://innovationdistrictgainesville.com/storage/spaces/23/ayers-plaza.jpg), [800 Second](https://innovationdistrictgainesville.com/explore?v=2), [Infinity Hall](https://housing.ufl.edu/infinity-hall/) and [Nine31's structural description](https://www.cfsei.org/2025-cfsei-design-excellence-third-place-winner-residential-hospitality-mcclure-nine31-apartments). The [SW 8th Street view](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=29.6510596%2C-82.3330374&heading=93&pitch=22) shows the lower connector at Ayers. Check the [SW 10th Street facade](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=29.6507724%2C-82.3350542&heading=90&pitch=25) against Infinity Hall's west wing. Heights, rooftop equipment, the extent of the Nine31 setback and parking stripes are approximate.
- At Tom Petty Park the [city construction plans](https://www.gainesvillefl.gov/files/assets/public/v/1/wild-spaces-and-public-spaces/documents/tpp-construction-plan-set-02-28-25.pdf#page=10) and [reopening notice](https://www.gainesvillefl.gov/News-articles/Tom-Petty-Park-new-pickleball-courts) supersede older imagery. Check both branches of the path at the south end before accepting a new OSM extract.

### Reviewing neighboring blocks in parallel

Assign each reviewer a small block, the same source snapshot and a list of building IDs. Include the opposite sidewalk for context. Give shared features such as a crossing or a building spanning two blocks to one reviewer. Keep each proposal in a separate module or asset directory until integration.

For each change, record the ID, the discrepancy, a source link and observation date, and what remains estimated. Identify which images were actually opened. Compare north-up footprints first, then inspect the facade from street level and the roof from above. A blocked photo or a business listing alone leaves the elevation unverified. Use Sculta for distinctive structures where the shared geometry falls short. Include the editable source, dimensions in metres and a strict export check.

Integrate one block at a time, recheck shared edges, then compare the same camera at noon and dusk. The integrator owns shared imports, snapshot regeneration, regression checks and preview publication.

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

Select a building and choose **Close-up** to move to a lower angle. The view temporarily clears obstructing trees around the selected facade. Select **Tours** to follow a route, then use the route menu to switch between tours.

**Game day** in Layers adds crowds, flags and players at Ben Hill Griffin Stadium and changes the stadium sound mix. Open **Gainesville passport** in Layers to see local discovery stamps, tour progress and riddles. **Gainesville time** follows the Eastern time zone.

The clock opens a time slider with dawn, noon, sunset and night presets. A full day takes six minutes by default. Choosing a preset or moving the slider pauses time. **Play** resumes the cycle at the selected speed. The clock is simulated and uses a fixed daylight schedule throughout the year. **Layers → Map activity** toggles moving cars, buses, pedestrians and the dusk flock. Reduced-motion preferences start the scene with playback and movement disabled.

Search for **Bat Houses**, then choose **Watch the bats at sunset** to see the emergence near Lake Alice. This shortcut enables map activity and sets the clock to a simulated sunset.

Map labels fade as they enter or leave the view. When space is tight, visible labels keep priority. The reduced-motion setting disables fades.

Sound starts with the first interaction. The speaker button toggles mute and **Layers → Volume** adjusts the master level. These settings persist locally. Ambience follows zoom, location and simulated time. Century Tower chimes on the hour while in view. Scrubbing the clock skips chimes. The sound engine adapts [Gatorville’s Web Audio synthesis](https://github.com/ncecere/uf-isometric-map/blob/af2efb4bb133aeaf111d4bb59e436d1c7261cb3c/src/game/audio.js).

## Visual identity

The city interface uses teal and gold. Campus landmarks retain UF colors. IBM Plex Sans, Anybody and Source Serif 4 are bundled locally through Fontsource. The [horizontal signature](https://www.ufl.edu/wp-content/uploads/sites/5/2023/09/UF-logo.png) comes from the UF website. The [Florida Gators mark](https://floridagators.com/images/logos/site/site.png) appears at midfield. This unofficial project does not imply endorsement. See [UF logo usage guidance](https://brandcenter.ufl.edu/the-university-logo/) before publishing.

## Model and simulation sources

The road graph, lane and intersection helpers in `network/` come from the [Gatorville project](https://github.com/ncecere/uf-isometric-map/tree/af2efb4bb133aeaf111d4bb59e436d1c7261cb3c/src/core). The tour descriptions and routes in `guide.json` are a subset of its [landmark guide](https://github.com/ncecere/uf-isometric-map/blob/af2efb4bb133aeaf111d4bb59e436d1c7261cb3c/data/landmarks.json). The 3D simulation draws its own vehicles and pedestrians. Vehicle motion uses a fixed 30 Hz simulation and interpolates between poses. At a signal, following cars and opposing through traffic can cross together on green. The simulation checks the planned exit across medians and reserves conflicting turns separately. It uses one travel lane per direction and simulates pedestrians independently. Cars remain visible at night. Pedestrians follow the same obstacle-checked path graph as walking routes, excluding street edges. It uses mapped streets and paths, simplified junction rules and fictional trips. Traffic volumes, bus routes, signal timings and room occupancy are illustrative.

Photo references include [Malachowsky Hall](https://research.med.ufl.edu/files/2023/11/PXL_20231103_165938832-2048x1538.jpg), [Beaty Towers](https://upload.wikimedia.org/wikipedia/commons/a/a0/UF-BeatyTowers.JPG), [University Auditorium](https://abe.ufl.edu/media/abeufledu/100-years/uf-auditorium-cropped.jpg) and [Alachua outside Marston](https://commons.wikimedia.org/wiki/File:Dsg_UF_French_Fries_Sculpture_20050507.jpg). Building details use custom geometry, a generated facade atlas and procedural materials.

## Geometry and accuracy

- [Gatorville campus data](https://gnv.bitop.dev/data/campus.json) supplies footprints, paths, roads, vegetation, water and sports fields in metres from the northwest corner of the original UF section. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). The local adapted dataset is available at [public/campus.json](public/campus.json).
- [UF Campus Map](https://campusmap.ufl.edu/) supplies directory entries. [UF Engineering](https://www.eng.ufl.edu/facilities/hwcoe-buildings-information/hwcoe-building-directory/name/malachowsky-hall/) supplies the Malachowsky Hall construction year. The refresh script compares directory coordinates with mapped centres and drops matched codes displaced by more than 100 metres. The threshold screens for large discrepancies and gives no guarantee about exact outlines or entrances. The [UF building layer](https://tiles.arcgis.com/tiles/IiuFUnlkob76Az9k/arcgis/rest/services/UFColorBasemapStandard/VectorTileServer) was visually compared with the footprint layer across the map.
- [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) and exterior photos informed manual modelling of the stadium, arena, historic core, Reitz Union and health complex. No satellite or photographic textures are bundled. The stadium uses separate grandstands around a regulation-size field. [UF lists Century Tower at 157 feet](https://news.ufl.edu/2024/08/carillon-player/).
- Most heights, roof slopes, windows, individual trees and parking details are approximations. Ground surfaces use a coarse map and a 384 m high-resolution inset for close views. The edge and soil bands are a stylized display base. Campus elevation is level. Complex wings and smaller structures can differ from UF records, particularly at Shands. This map is for exploration and does not provide accessible routing or survey measurements.

## Refresh data

Run `npm run refresh` to refresh both snapshots and rebuild pitched roofs. The scripts use Gatorville, UF, OpenStreetMap and the city canopy service. Use `npm run refresh:city` for the extension. To reuse downloaded inputs, run the following with the [downtown extract](https://api.openstreetmap.org/api/0.6/map.json?bbox=-82.3369,29.6321,-82.315,29.6549), [east extract](https://api.openstreetmap.org/api/0.6/map.json?bbox=-82.3158,29.6321,-82.3005,29.6549) and the 2022 GeoJSON query from [canopy.mjs](canopy.mjs). The remaining seventeen OSM extracts follow the order in [gainesville.mjs](gainesville.mjs) and the snapshot’s `meta.source` list.

```sh
npm run refresh:city -- /path/to/map.json /path/to/east.json /path/to/allcover.geojson \
  /path/to/duck.json /path/to/north.json /path/to/edge.json /path/to/nw16.json /path/to/ne16.json \
  /path/to/nw23.json /path/to/ne23.json /path/to/east23.json /path/to/eastArcher.json \
  /path/to/archer.json /path/to/southMain.json \
  /path/to/westNorth.json /path/to/westCenter.json /path/to/butler.json \
  /path/to/archer34.json /path/to/south34.json /path/to/se34.json
node check-geometry.mjs
node check-routes.mjs
node check-traffic.mjs
```

Review source IDs before publishing. Custom models and label anchors depend on them. The default build uses the checked-in snapshot.

### Tree cover

[Meta and World Resources Institute, Version 2 High Resolution Canopy Height Maps](https://registry.opendata.aws/dataforgood-fb-forestsv2/) (2026) are available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Source imagery for CHM © 2016 Vantor. Accessed 14 December 2026. Run `python3 canopy-height.py` with rasterio and numpy to regenerate the compressed 5 m median height grid. The grid and the municipal tree layer guide crown sizes and placement. Mapped trees take priority. Imagery dates vary, so the result estimates canopy cover and individual trees may differ on the ground.

### County geometry

[Alachua County FL Buildings](https://www.arcgis.com/home/item.html?id=0644bc098bc745ffa696c810af9af249) from Esri Community Maps Contributors is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The [East University supplement](east-footprints.json) contains selected outlines reprojected to the local grid and rounded. Some replace the outline on an existing OSM ID. Recheck these against new OSM coverage when updating.

### Public appraisal records

[Alachua County Property Appraiser](https://maps.acpafl.org/) provides the parcel and CAMA archives. Keep both downloads outside the project. To refresh the building matches, generate the city once, then run the commands below from the project root with Python, pyshp 3, shapely 2 and pyproj installed.

```sh
python3 parcels.py /path/to/publicparcels.zip /path/to/ACPA_CAMAData.zip > appraisal.new.json && mv appraisal.new.json appraisal.json
npm run refresh:city
```

The intersection test requires at least 95% of the footprint inside one parcel, a single substantial mapped building, a single recorded structure with a story count, single-family use and compatible floor area. Parcel boundaries alone cannot place a building. A changed center or area invalidates a cached match. The import keeps only rendering attributes keyed by OSM way or local footprint ID. It excludes owners, mailing addresses, values and parcel identifiers. Roof pitch, porch location and paint colors remain estimates.

import { footprintLayer } from './footprints.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import stackUrl from './assets/kelly-stack.glb?url'
import columnUrl from './assets/hippodrome-column.glb?url'
import { combine, mapWest, mapEast, mapWidth, mapDepth,mapNorth,mapSouth,inCampus, project, unproject } from './world.js'
import { placeSearch } from './search'
import { instructions } from './turns'
import { createElement } from 'lucide'
import { overview } from './overview'
import { explorer } from './explore'
import { pointInRings } from './network/grid'
import { timeOfDay } from './daylight'
import * as T from 'three'
import {
  createIcons,
  Volume2,
  VolumeX,
  Search,
  Layers,
  Sun,
  Moon,
  Plus,
  Minus,
  Scan,
  MapPin,
  Bookmark,
  CirclePlay,
  Landmark,
  BookOpen,
  Trophy,
  TowerControl,
  GraduationCap,
  Utensils,
  X,
  ArrowRight,
  Trees,
  Building2,
} from 'lucide'
import './style.css'
import guide from './guide.json'
import { createAudio } from './audio'
import { life } from './life'
import { daylight } from './daylight'
import { city } from './city'
const $ = (s) => document.querySelector(s)
const icons = () =>
  createIcons({
    icons: {
      Volume2,
      VolumeX,
      Search,
      Layers,
      Sun,
      Moon,
      Plus,
      Minus,
      Scan,
      MapPin,
      Bookmark,
      CirclePlay,
      Landmark,
      BookOpen,
      Trophy,
      TowerControl,
      GraduationCap,
      Utensils,
      X,
      ArrowRight,
      Trees,
      Building2,
    },
  })
const icon = (name) => '<i data-lucide="' + name + '"></i>'
const canvas = $('#map'),
  scene = new T.Scene(),
  cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 9000)
const renderer = new T.WebGLRenderer({ canvas, antialias: true })
renderer.shadowMap.enabled = true
renderer.shadowMap.autoUpdate = false
let shadowX = -9999,
  shadowZ = -9999
renderer.shadowMap.type = T.PCFShadowMap
const sun = new T.DirectionalLight(0xfff1df, 2.05),
  sky = new T.HemisphereLight(0xe1edff, 0xc6d5fb, 1.58)
sun.castShadow = true
sun.shadow.mapSize.set(2048, 2048)
Object.assign(sun.shadow.camera, { left: -810, right: 810, top: 810, bottom: -810, near: 1, far: 4200 })
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.normalBias = 0
sun.shadow.bias = -0.00036
scene.add(sun, sun.target, sky)
scene.background = new T.Color('#b4d9cd')
const gators = new Image()
const ufLogo = new Image()
ufLogo.src = '/uf-logo.png'
gators.src = '/gators.webp'
// Canvas signs capture fonts at draw time, so wait for the local faces before baking.
const [campus, district, layers, portico, kelly] = await Promise.all([
  fetch('/campus.json').then((r) => r.json()),
  fetch('/gainesville.json').then((r) => r.json()),
  fetch('/layers.json').then((r) => r.json()),
  new GLTFLoader().loadAsync(columnUrl),
  new GLTFLoader().loadAsync(stackUrl),
  gators.decode(),
  ufLogo.decode(),
  document.fonts.load('700 24px "IBM Plex Sans"'),
  document.fonts.load('900 76px Anybody'),
  document.fonts.load('700 46px "Source Serif 4"'),
])
const data = combine(campus, district)
const byId = (id) => data.buildings.find((b) => b.id === id)
const areas = data.areas
  .filter((a) => a.n)
  .map((a, i) => {
    const p = a.p[0],
      xs = p.filter((_, i) => !(i % 2)),
      zs = p.filter((_, i) => i % 2)
    return {
      ...a,
      id: 'area-' + a.n + '-' + Math.round(Math.min(...xs)) + '-' + Math.round(Math.min(...zs)),
      legacy: 'area' + i,
      cx: (Math.min(...xs) + Math.max(...xs)) / 2,
      cy: (Math.min(...zs) + Math.max(...zs)) / 2,
    }
  })
const downtown = areas.find((a) => a.n === 'Bo Diddley Plaza')
const depot = areas.find((a) => a.n === 'Depot Park')
const { treeFocus } = city(scene, data, {
  gators,
  ufLogo,
  porticoColumn: portico.scene.getObjectByName('column').geometry,
  stack: kelly.scene.getObjectByName('stack').geometry,
  depot,
  areas,
})
const landmarks = [
  [data.stadiums[0], 'Ben Hill Griffin Stadium', 'trophy'],
  [byId(66), 'Century Tower', 'tower-control'],
  [byId(1), 'O’Connell Center', 'landmark'],
  [byId(677), 'Reitz Union', 'graduation-cap'],
  [byId(1869), 'Library West', 'book-open'],
  [byId(85), 'The Hub', 'utensils'],
  [byId(82), 'Murphree Hall', 'building-2'],
  [byId(70), 'Marston Science Library', 'book-open'],
  [byId(110), 'University Auditorium', 'landmark'],
  [byId(4), 'Turlington Hall', 'graduation-cap'],
  [byId(17), 'Gator Corner', 'utensils'],
  [byId(1733), 'Malachowsky Hall', 'graduation-cap'],
  [byId(2), 'Florida Gym', 'landmark'],
  [byId(72), 'Broward Hall', 'building-2'],
  [areas.find((a) => a.n === 'Lake Alice'), 'Lake Alice', 'trees'],
  [byId(343), 'Baughman Center', 'landmark'],
  [byId(337), 'Bat Houses', 'trees'],
  [byId(104), 'Beaty Towers', 'building-2'],
  [byId(133), 'UF Health Shands', 'building-2'],
  [byId(319), 'Florida Museum', 'landmark'],
  [byId(1867), 'Harn Museum of Art', 'landmark'],
  [data.stadiums[2], 'Pressly Stadium', 'trophy'],
  [data.stadiums[5], 'Condron Ballpark', 'trophy'],
  [downtown, 'Bo Diddley Plaza', 'landmark'],
  [depot, 'Depot Park', 'trees'],
  [byId(1014631703), 'Kelly Generating Station', 'building-2'],
  [byId(418780990), 'Rosa Parks Downtown Station', 'map-pin'],
  [byId(388814161), 'Hippodrome State Theatre', 'landmark'],
  [byId(918765377), 'Cade Museum', 'landmark'],
  [byId(556035965), 'Historic Gainesville Depot', 'building-2'],
  [byId(388813366), 'Seagle Building', 'building-2'],
  [byId(388814455), 'Headquarters Library', 'book-open'],
  [byId(388813361), 'Gainesville City Hall', 'landmark'],
  [byId(388813373), 'Federal Courthouse', 'landmark'],
  [byId(388814456), 'Family & Civil Justice Center', 'landmark'],
  [byId(436585188), 'Matheson History Museum', 'landmark'],
  [byId(429782813), 'UF East Campus', 'building-2'],
  [byId(1873), 'The Standard', 'building-2'],
  [byId(912625110), 'Shoppes at Thornebrook', 'map-pin'],
  [byId(531814902), 'Butler North', 'map-pin'],
  [byId(531814897), 'Regal Butler Town Center', 'map-pin'],
  [byId(962125931), 'Whole Foods Market', 'map-pin'],
  [byId(112286333), 'Butler Plaza', 'map-pin'],
  [byId(970236147), "Satchel’s Pizza", 'utensils'],
  [byId(756768281), 'Ingenuity', 'building-2'],
  [byId(435066979), 'Ward’s Supermarket', 'map-pin'],
  [byId(756373321), 'Plaza Verde', 'map-pin'],
  [byId(388814458), 'Ayers Building', 'building-2'],
  [byId(363163143), 'Infinity Hall', 'graduation-cap'],
  [byId(468900220), 'UF Innovate | The Hub', 'graduation-cap'],
  [byId(1010362423), 'Fire Station 1', 'building-2'],
  [byId(1013079576), 'The Lynx Books', 'book-open'],
  [byId(1006233622), 'South Main Station', 'building-2'],
  [byId(1013620403), 'Cotton Club Museum', 'landmark'],
  [byId(1089883616), 'Wawa', 'map-pin'],
  [byId(1012637587),'School Board Administration Annex','graduation-cap'],
  [byId(1020855865),'Eastside Baptist Church','landmark'],
  [byId(8000000001),'Shell','map-pin'],
  [areas.find(a=>a.n==='Tom Petty Park'),'Tom Petty Park','trees'],
  [byId(441826027),'Gainesville High School','graduation-cap'],
  [areas.find(a=>a.n==='Howard W Bishop Middle School'),'Howard Bishop Middle School','graduation-cap'],
  [areas.find(a=>a.n==='W A Metcalfe Elementary School'),'Metcalfe Elementary School','graduation-cap'],
  [areas.find(a=>a.n==='Westwood Middle School'),'Westwood Middle School','graduation-cap'],
  [areas.find(a=>a.n==='Duckpond'),'Duckpond','trees'],
  [byId(1011570140),'Historic Thomas Center','landmark'],
  [byId(1013313784),'A. Quinn Jones House','landmark'],
  [byId(762661444),'Cypress and Grove','map-pin'],
  [byId(1015613292),'MLK Multipurpose Center','building-2'],
  [areas.find(a=>a.n==='Reserve Park'),'Reserve Park','trees'],
  [areas.find(a=>a.n==='Westside Recreation Center'),'Westside Recreation Center','trophy'],
  [areas.find(a=>a.way===474067248),'Citizens Field','trophy'],
  [byId(632653590), 'Walgreens', 'map-pin'],
  [byId(1089883633), 'Waffle House', 'utensils'],
  [areas.find((a) => a.n === 'Springhill Park'), 'Springhill Park', 'trees'],
  [areas.find((a) => a.n === 'Joseph Williams Elementary School'), 'Williams Elementary', 'graduation-cap'],
  [areas.find((a) => a.n === 'Abraham Lincoln Middle School'), 'Lincoln Middle School', 'graduation-cap'],
  [areas.find((a) => a.n === 'T.B. McPherson Recreation Complex'), 'T.B. McPherson Park', 'trees'],
  [areas.find((a) => a.n === 'B’Nai Israel Cemetery'), 'B’nai Israel Cemetery', 'map-pin'],
  [areas.find((a) => a.n === 'Mount Moriah Baptist Church'), 'Mount Moriah Baptist Church', 'landmark'],
]
downtown.an = 'Downtown Gainesville'
downtown.access = [4930, 350]
depot.access = [4950, 1090]
// Prioritize city destinations in search and when labels overlap.
landmarks.sort(([a], [b]) => Number(!inCampus(b.cx,b.cy)) - Number(!inCampus(a.cx,a.cy)))
for (const [b, title, symbol] of landmarks) Object.assign(b, { title, symbol })
const places = [
  ...new Set([
    ...landmarks.map((a) => a[0]),
    ...data.stadiums,
    ...data.buildings.filter((b) => b.id !== 1852),
    ...areas,
  ]),
]
const stops = new Map()
for (const item of guide.landmarks) {
  const found = places
    .filter((b) => b.n && item.match?.includes(b.n))
    .sort((a, b) => Math.hypot(a.cx - item.x, a.cy - item.y) - Math.hypot(b.cx - item.x, b.cy - item.y))[0]
  const place = found || { id: item.key, n: item.title, cx: item.x, cy: item.y, h: 3, a: 40 }
  if (!found) places.push(place)
  place.guideName = item.title
  place.blurb = item.blurb
  stops.set(item.key, place)
}
const routes = guide.tours.map((t) => ({
  label: t.label,
  stops: t.stops.map((k) => stops.get(k)).filter(Boolean),
}))
routes.unshift(
  {
    label: 'Downtown to Depot Park',
    stops: [
      byId(388813366),
      downtown,
      byId(388814161),
      byId(1013079576),
      byId(1006233622),
      byId(556035965),
      depot,
      byId(918765377),
    ],
  },
  {
    label: 'East Gainesville',
    stops: [
      byId(436585188),
      byId(1013620403),
      ...['Springhill Park', 'T.B. McPherson Recreation Complex', 'Andrew R. Mickle, Sr. Pool'].map((name) =>
        areas.find((a) => a.n === name),
      ),
    ],
  },
)
for (const r of routes.slice(0, 2)) for (const b of r.stops) stops.set('city-' + b.id, b)
let route = routes[0]
const title = (b) => b.title || b.ufn || b.n || 'Building'
const key = (b) => String(b.id ?? b.n)
let saved = JSON.parse(localStorage.getItem('uf-saved') || '[]')
saved = saved.map((k) => areas.find((a) => a.legacy === k)?.id ?? k)
const panel = $('section'),
  results = $('#results'),
  input = $('input[type=search]')
let inspecting = false,
  selected = null,
  touring = false,
  dirty = true
const extra = explorer(scene, data, layers, places, choose, title, () => (dirty = true))
let destination = null,
  activeTrip = null,
  origin = null,
  avoidSteps = false
const back = $('#back'),
  trip = $('#trip')
function cancelTrip() {
  destination = null
  origin = null
  trip.hidden = true
  extra.drawPath()
}
function startTrip(b, to = false) {
  cancelTrip()
  close()
  if (to) destination = b
  else origin = b
  $('#useLocation').hidden = !to
  trip.hidden = false
  trip.querySelector('span').textContent = to
    ? 'To ' + title(b) + ' · Choose a start'
    : 'From ' + title(b) + ' · Choose a destination'
  if (!matchMedia('(pointer:coarse)').matches && innerWidth > 700) input.focus()
}
trip.querySelector('[aria-label="Cancel directions"]').onclick = cancelTrip
$('#useLocation').onclick = () => $('#locate').click()
function travel(a, b) {
  cancelTrip()
  close()
  activeTrip = { from: a, to: b, private: a.private || b.private }
  document.body.classList.add('routing')
  for (const pin of pins) {
    pin.visible = false
    pin.el.classList.remove('shown')
    pin.el.inert = true
  }
  heading(title(a) + ' → ' + title(b))
  const result = extra.directions(a, b, avoidSteps)
  activeTrip.result = result
  const info = document.createElement('p')
  info.textContent = result
    ? Math.round(result.length) +
      ' m · About ' +
      Math.max(1, Math.round(result.seconds / 60)) +
      ' min on foot'
    : 'No matching walking route found.'
  panel.append(info)
  const access = a.access || b.access
  if (access && result) {
    const outside = document.createElement('small')
    const name = access.title || access.ufn || access.n || 'the building'
    outside.textContent =
      'Outdoor estimate ' +
      (a.access ? 'from' : 'to') +
      ' the edge of ' +
      name +
      '. Indoor paths are excluded.'
    panel.append(outside)
  }
  const row = document.createElement('label')
  row.textContent = 'Avoid mapped steps'
  const toggle = document.createElement('input')
  toggle.type = 'checkbox'
  toggle.checked = avoidSteps
  toggle.onchange = () => {
    avoidSteps = toggle.checked
    travel(a, b)
  }
  row.append(toggle)
  panel.append(row)
  const note = document.createElement('small')
  note.textContent = 'Estimated route. Check entrances, accessibility and closures with UF.'
  panel.append(note)
  const actions = document.createElement('div')
  actions.className = 'actions'
  panel.append(actions)
  button(actions, 'Reverse route', '', () => travel(b, a))
  if (!a.private && !b.private)
    button(actions, 'Share route', '', (e) => share(null, e.currentTarget, [a, b]))
  icons()
  if (!result) return
  const details = document.createElement('details')
  const summary = document.createElement('summary')
  summary.textContent = 'Walking directions'
  const steps = document.createElement('ol')
  for (const text of [...instructions(result), 'Arrive at ' + title(b)]) {
    const li = document.createElement('li')
    li.textContent = text
    steps.append(li)
  }
  details.append(summary, steps)
  panel.append(details)
  fitTrip(result)
}
function fitTrip(result) {
  const xs = result.pts.filter((_, i) => i % 2 === 0),
    zs = result.pts.filter((_, i) => i % 2)
  const width = Math.max(...xs) - Math.min(...xs),
    height = Math.max(...zs) - Math.min(...zs)
  // Reserve space for both endpoint badges, the control rail and the open card.
  const mobile = innerWidth <= 700
  const left = mobile ? 30 : Math.min(innerWidth * 0.36, 360)
  const right = innerWidth - 98
  const top = $('#tools').getBoundingClientRect().bottom + 24
  const bottom = mobile ? innerHeight * 0.65 - 120 : innerHeight - 105
  const span = Math.max(
    150,
    (height * innerHeight) / Math.max(90, bottom - top),
    (width * innerHeight) / Math.max(160, right - left),
  )
  Object.assign(target, {
    angle: 0,
    tilt: Math.PI / 2,
    elevation: 0,
    x: Math.min(...xs) + width / 2 + ((innerWidth - left - right) * span) / (2 * innerHeight),
    z: Math.min(...zs) + height / 2 + ((innerHeight - top - bottom) * span) / (2 * innerHeight),
    span,
  })
}
function share(b, el, journey) {
  const label = el.textContent
  const url = new URL(location.href)
  url.search = ''
  if (journey) {
    url.searchParams.set('from', key(journey[0]))
    url.searchParams.set('to', key(journey[1]))
    if (avoidSteps) url.searchParams.set('avoidSteps', '1')
  }
  if (b) url.searchParams.set('b', key(b))
  if (b && inspecting) url.searchParams.set('close', '1')
  if (touring) url.searchParams.set('tour', route.label)
  if (!journey)
    for (const k of ['x', 'z', 'span', 'angle', 'tilt', 'elevation'])
      url.searchParams.set(k, target[k].toFixed(2))
  url.searchParams.set('t', timeOfDay.hour.toFixed(2))
  navigator.clipboard
    ?.writeText(url.href)
    .then(() => {
      el.textContent = 'Copied'
      setTimeout(() => (el.textContent = label), 1800)
    })
    .catch(() => prompt('Copy map link', url.href))
  if (!navigator.clipboard) prompt('Copy map link', url.href)
}
function button(parent, label, cls, fn, symbol) {
  const el = document.createElement('button')
  el.className = cls
  if (symbol) el.innerHTML = icon(symbol)
  el.append(label)
  el.onclick = fn
  parent.append(el)
  return el
}
const pins = landmarks.map(([b, name, symbol]) => {
  const el = button($('#labels'), name, 'pin', () => choose(b))
  el.inert = true
  el.innerHTML = '<span>' + icon(symbol) + '</span>' + name
  return { el, b, visible: false }
})
const marker = new T.Mesh(
  new T.RingGeometry(10, 12, 48),
  new T.MeshBasicMaterial({ color: 0xfa4616, side: T.DoubleSide, depthTest: false, transparent: true }),
)
marker.rotation.x = -Math.PI / 2
marker.renderOrder = 5
marker.visible = false
scene.add(marker)
function close() {
  activeTrip = null
  document.body.classList.remove('routing')
  back.hidden = true
  extra.drawPath()
  panel.hidden = true
  touring = false
  selected = null
  if (inspecting) target.tilt = 0.76
  inspecting = false
  marker.visible = false
  extra.outline(null)
  dirty = true
  document.querySelectorAll('nav button').forEach((el) => el.classList.remove('active'))
}
function heading(name) {
  panel.hidden = false
  panel.innerHTML = '<div class="heading"><b></b></div>'
  $('.heading b').textContent = name
  button($('.heading'), '', '', close, 'x').ariaLabel = 'Close'
}
function choose(b, tour = false) {
  if (destination && b !== destination) {
    results.hidden = true
    input.blur()
    input.value = ''
    return travel(b, destination)
  }
  if (origin && b !== origin) {
    results.hidden = true
    input.blur()
    input.value = ''
    return travel(origin, b)
  }
  cancelTrip()
  audio.play(b.id === 66 ? 'bell' : 'select')
  close()
  touring = tour
  selected = b
  results.hidden = true
  input.value = ''
  input.blur()
  const index = route.stops.indexOf(b)
  heading(title(b))
  panel.scrollTop = 0
  stamp(b)
  const composite = [337, 104, 133].includes(b.id)
  if (tour)
    extra.drawPath(
      route.stops.flatMap((p) => [p.cx, p.cy]),
      true,
    )
  if (b.layer) $('#options').hidden = true
  const p = document.createElement('p')
  p.textContent =
    [
      tour ? 'Stop ' + (index + 1) + ' of ' + route.stops.length : '',
      composite ? '' : b.ab,
      !composite && b.uf ? 'Building ' + b.uf : '',
      composite ? '' : b.address || [b.no, b.st].filter(Boolean).join(' '),
      b.opened,
      !composite && b.yr ? 'Built ' + b.yr : '',
    ]
      .filter(Boolean)
      .join(' · ') || (!inCampus(b.cx,b.cy) ? 'Gainesville, Florida' : 'University of Florida · Gainesville')
  if (tour) {
    const select = document.createElement('select')
    select.ariaLabel = 'Map tour route'
    for (const r of routes) select.add(new Option(r.label, r.label, false, r === route))
    select.onchange = () => {
      route = routes[select.selectedIndex]
      choose(route.stops[0], true)
    }
    panel.append(select)
  }
  if (b.blurb) {
    const story = document.createElement('p')
    story.textContent = b.blurb
    panel.append(story)
    p.className = 'metadata'
  }
  panel.append(p)
  if (b.id === 337) {
    button(
      panel,
      'Watch the bats at sunset',
      'watch',
      () => {
        activity.checked = true
        document.querySelector('[data-time="18.4"]').click()
        target.x = 1115
        target.z = 1140
        target.span = Math.max(62, (65 * innerHeight) / innerWidth)
        target.angle = -0.55
        target.elevation = 8
        target.tilt = 0.57
      },
      'moon',
    )
  }
  const actions = document.createElement('div')
  actions.className = 'actions'
  panel.append(actions)
  const save =
    !b.private &&
    button(
      actions,
      saved.includes(key(b)) ? 'Saved' : 'Save',
      '',
      () => {
        saved = saved.includes(key(b)) ? saved.filter((i) => i !== key(b)) : [...saved, key(b)]
        audio.play(saved.includes(key(b)) ? 'stamp' : 'close')
        localStorage.setItem('uf-saved', JSON.stringify(saved))
        save.lastChild.textContent = saved.includes(key(b)) ? 'Saved' : 'Save'
      },
      'bookmark',
    )
  if (b.uf && !composite) {
    const a = document.createElement('a')
    a.href = 'https://campusmap.ufl.edu/#/index/' + b.uf
    a.target = '_blank'
    a.textContent = 'UF map ↗'
    actions.append(a)
  }
  if ((b.p || b.blurb) && !String(b.id).startsWith('area')) {
    button(
      actions,
      'Close-up',
      'close-up',
      () => {
        inspecting = true
        target.tilt = b.model === 'stage' ? 0.24 : 0.42
        target.angle =
          { kelly: -0.54, hippodrome: 3.04, seagle: -0.42, stage: 0.23, depot: -2.6, cade: -1.99 }[b.model] ??
          {
            66: 0.68,
            110: 1.25,
            677: 0.82,
            1733: 0.23,
            343: -0.07,
            337: -0.5,
            1013079576: -1.95,
            468900220: -2.79,
            1089883616: 1.24,
            1089883633: 1.07,
            632653590: -0.51,
            1010362423: -1.94,
            1006233622: -0.77,
          }[b.id] ??
          b.facing ??
          0.6
        target.elevation =
          { 110: 15, 343: 8, 918765377: 7, 388813366: 11, 388814161: 5 }[b.id] ?? (b.h || 28) * 0.45
        const extent = Math.max(
          { kelly: 164, depot: 74, seagle: 76, cade: 53, stage: 32, hippodrome: 39 }[b.model] ||
            { 110: 68, 1733: 81, 343: 44, 677: 120 }[b.id] ||
            38,
          Math.sqrt(b.a || 100) * 0.94,
          (b.h || 28) * 1.43,
        )
        target.span = Math.max(extent, (extent * 1.4 * innerHeight) / innerWidth)
        target.x = b.id === 1013079576 && inspecting ? 4809 : b.cx
        target.z = b.id === 1013079576 && inspecting ? 904 : b.cy
        panel.hidden = true
        back.hidden = false
        back.textContent = '← ' + title(b)
        back.onclick = () => choose(b, tour)
      },
      'scan',
    )
  }
  if (tour && index > 0) button(actions, 'Previous', '', () => choose(route.stops[index - 1], true))
  if (tour)
    button(
      actions,
      index === route.stops.length - 1 ? 'Finish' : 'Next',
      '',
      () => (index === route.stops.length - 1 ? reset() : choose(route.stops[index + 1], true)),
      'arrow-right',
    )
  button(actions, 'Walk from here', '', () => startTrip(b))
  if (!b.private) button(actions, 'Directions to here', '', () => startTrip(b, true))
  if (!b.private) button(actions, 'Share', '', (e) => share(b, e.currentTarget))
  icons()
  marker.position.set(b.cx, (b.h || 1) + 1, b.cy)
  extra.outline(b)
  marker.visible = !b.p
  marker.scale.setScalar(Math.max(0.34, Math.min(4, Math.sqrt(b.a || 180) / 22)))
  marker.material.opacity = 0.8
  target.elevation = (b.h || 0) * 0.35
  const size = Math.max(108, Math.sqrt(b.a || 300) * 1.72)
  target.x = b.cx
  target.z = b.cy
  target.span = Math.max(size, (size * innerHeight) / innerWidth)
}
function list(target, items) {
  if (!items.length)
    target.insertAdjacentHTML(
      'beforeend',
      '<p>' + (target === panel ? 'Save a place to find it here.' : 'No matching places.') + '</p>',
    )
  for (const b of items) {
    const row = button(target, '', 'row', () => choose(b), b.layer ? null : b.symbol || 'map-pin')
    if (b.layer) row.append(createElement(b.glyph))
    const text = document.createElement('span')
    text.textContent = title(b) + (b.ab ? ' · ' + b.ab : '')
    if (b.caption) {
      const meta = document.createElement('small')
      meta.textContent = b.caption
      text.append(meta)
    }
    row.append(text)
  }
  icons()
}
function showList(savedOnly) {
  const ctrl = savedOnly ? $('#saved') : $('#places'),
    active = ctrl.classList.contains('active')
  close()
  if (active) return
  ctrl.classList.add('active')
  heading(savedOnly ? 'Saved places' : 'Gainesville landmarks')
  list(panel, savedOnly ? places.filter((b) => saved.includes(key(b))) : landmarks.map((l) => l[0]))
}
$('#places').onclick = () => showList(false)
$('#saved').onclick = () => showList(true)
$('#tour').onclick = () => (touring ? reset() : choose(route.stops[0], true))
const findPlaces = placeSearch(places, title, key)
input.oninput = input.onfocus = () => {
  dirty = true
  results.replaceChildren()
  results.hidden = false
  const q = input.value.trim().toLowerCase()
  if (!q)
    return list(
      results,
      landmarks.slice(0, 8).map((l) => l[0]),
    )
  const category = extra.groups.find((g) =>
    [
      g.label.toLowerCase(),
      g.id,
      {
        racks: 'bike',
        entrances: 'entrance',
        bus: 'bus stop',
        phones: 'blue light',
        parking: 'parking',
      }[g.id],
    ].includes(q),
  )
  if (category) {
    const row = button(results, 'Show ' + category.label.toLowerCase() + ' on map', 'row', () => {
      category.toggle.checked = true
      category.toggle.onchange()
      results.hidden = true
      input.value = ''
      input.blur()
    })
    row.prepend(createElement(category.glyph))
  }
  const matches = findPlaces(q).filter((b) => !category || b.n !== category.label)
  if (matches.length || !category) list(results, matches.slice(0, 10))
}
document.addEventListener('pointerdown', (e) => {
  dirty = true
  if (!e.target.closest('header')) results.hidden = true
  if (!e.target.closest('#options,#layers')) $('#options').hidden = true
})
function compareArea() {
  const [lon, lat] = unproject(view.x, view.z).map((v) => v.toFixed(6))
  const zoom = Math.min(
    21,
    Math.max(12, Math.round(Math.log2((156543 * Math.cos((lat * Math.PI) / 180) * innerHeight) / view.span))),
  )
  const google = 'https://www.google.com/maps/@?api=1&'
  $('#referenceOsm').href = 'https://www.openstreetmap.org/#map=' + Math.min(19, zoom) + '/' + lat + '/' + lon
  $('#referenceAerial').href =
    google + 'map_action=map&basemap=satellite&zoom=' + zoom + '&center=' + lat + '%2C' + lon
  $('#referenceStreet').href = google + 'map_action=pano&viewpoint=' + lat + '%2C' + lon
}
$('#compare').ontoggle = compareArea
$('#layers').onclick = () => {
  $('#compare').hidden = !!(selected?.private || activeTrip?.private)
  compareArea()
  $('#share').disabled = !!(selected?.private || activeTrip?.private)
  $('#options').hidden = !$('#options').hidden
  dirty = true
}
$('#names').onchange = (e) => {
  $('#labels').hidden = !e.target.checked
  dirty = true
}
$('#trees').onchange = (e) => {
  scene.children.filter((o) => o.name === 'trees').forEach((o) => (o.visible = e.target.checked))
  renderer.shadowMap.needsUpdate = true
  dirty = true
}
const move = life(scene, data)
const activity = $('#activity')
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
activity.checked = !reducedMotion.matches
activity.onchange = () => (dirty = true)
const campusView = () => ({
  x: innerWidth < 700 ? 2500 : 2600,
  z: innerWidth < 700 ? 510 : 535,
  elevation: 0,
  angle: 0.58,
  tilt: 0.76,
  span: Math.max(510, Math.min(740, (850 * innerHeight) / innerWidth)),
})
const home = () => ({
  x: 4875,
  z: 618,
  elevation: 0,
  angle: 0.22,
  tilt: 0.79,
  span: innerWidth < 700 ? 765 : 715,
})
let view = home(),
  target = home()
const drawInset = overview(data, (x, z) => {
  if (x !== undefined) Object.assign(target, { x, z })
  dirty = true
})
const audio = createAudio(view, cam, data)
const light = daylight(scene, sun, sky, renderer, audio.onHour)
function reset() {
  cancelTrip()
  close()
  target = home()
}
$('#home').onclick = reset
$('#north').onclick = () => (target.angle = Math.round(target.angle / (Math.PI * 2)) * Math.PI * 2)
let lastOrbit = { angle: 0.58, tilt: 0.76 }
$('#plan').onclick = () => {
  if (target.tilt > 1.54) Object.assign(target, lastOrbit)
  else {
    lastOrbit = { angle: target.angle, tilt: target.tilt }
    target.angle = Math.round(target.angle / (Math.PI * 2)) * Math.PI * 2
    target.tilt = Math.PI / 2
  }
}
const drawFootprints = footprintLayer(data, $('#outlines'))
function showFootprints(enabled){
  $('#footprints').checked=enabled
  $('#outlines').hidden=$('#outlineKey').hidden=!enabled
  if(enabled){
    if(target.tilt<=1.54) lastOrbit={angle:target.angle,tilt:target.tilt}
    target.angle=Math.round(target.angle/(Math.PI*2))*Math.PI*2
    target.tilt=Math.PI/2
    $('#options').hidden=true
  }
  dirty=true
}
$('#footprints').onchange=e=>showFootprints(e.target.checked)
$('#outlineKey').onclick=()=>showFootprints(false)
const overviewSpan = () =>
  Math.max(
    (mapWidth * 0.25 + mapDepth) * 0.85,
    ((mapWidth + mapDepth * 0.25) * 1.06 * innerHeight) / innerWidth,
  )
const zoom = (f) => (target.span = T.MathUtils.clamp(target.span * f, 32, overviewSpan() * 1.1))
$('#plus').onclick = () => zoom(0.7)
$('#minus').onclick = () => zoom(1 / 0.7)
const pointers = new Map()
let gesture = null
let start,
  drag = false
function pan(dx, dy) {
  const c = Math.cos(view.angle),
    s = Math.sin(view.angle),
    k = view.span / innerHeight
  dy /= Math.sin(view.tilt)
  target.x -= k * (dx * c + dy * s)
  target.z -= k * (-dx * s + dy * c)
}
canvas.onwheel = (e) => {
  e.preventDefault()
  const prev = target.span
  zoom(Math.exp(Math.max(-0.45, Math.min(0.45, e.deltaY * 0.0015))))
  const k = (target.span - prev) / view.span
  pan((e.clientX - innerWidth / 2) * k, (e.clientY - innerHeight / 2) * k)
}
canvas.oncontextmenu = (e) => e.preventDefault()
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId, e)
  gesture = null
  start = e
  drag = pointers.size > 1
}
canvas.onpointermove = (e) => {
  const prev = pointers.get(e.pointerId)
  if (!prev) {
    if (activeTrip) {
      canvas.style.cursor = 'grab'
      return
    }
    if (e.pointerType === 'mouse' && performance.now() - lastHover > 110) {
      lastHover = performance.now()
      canvas.style.cursor = pick(e) ? 'pointer' : 'grab'
    }
    return
  }
  const dx = e.clientX - prev.clientX,
    dy = e.clientY - prev.clientY
  if (Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) > 4) drag = true
  if (pointers.size === 2) {
    const before = [...pointers.values()]
    const after = before.map((p) => (p === prev ? e : p))
    const vector = ([p, q]) => new T.Vector2(p.clientX - q.clientX, p.clientY - q.clientY)
    if (!gesture) gesture = { initial: before, span: target.span, angle: target.angle, tilt: target.tilt }
    const a = vector(gesture.initial),
      b = vector(after)
    const vertical = after.map((p, i) => p.clientY - gesture.initial[i].clientY)
    const dyMean = (vertical[0] + vertical[1]) / 2
    const rotation = Math.atan2(a.cross(b), a.dot(b))
    if (!gesture.mode) {
      if (
        vertical[0] * vertical[1] > 0 &&
        Math.abs(dyMean) > 7 &&
        Math.abs(vertical[0] - vertical[1]) < Math.abs(dyMean)
      )
        gesture.mode = 'tilt'
      else if (Math.abs(a.length() - b.length()) > 12 || Math.abs(rotation) > 0.13) gesture.mode = 'pinch'
    }
    if (gesture.mode === 'tilt') target.tilt = T.MathUtils.clamp(gesture.tilt + dyMean * 0.006, 0.19, 1.48)
    if (gesture.mode === 'pinch') {
      target.span = gesture.span
      zoom(a.length() / Math.max(1, b.length()))
      target.angle = gesture.angle + rotation
    }
  } else if (e.buttons === 2 || e.shiftKey) {
    target.angle += dx * 0.008
    target.tilt = T.MathUtils.clamp(target.tilt + dy * 0.006, 0.19, 1.48)
  } else pan(dx, dy)
  pointers.set(e.pointerId, e)
}
canvas.onpointercancel = (e) => pointers.delete(e.pointerId)
canvas.onpointerup = (e) => {
  pointers.delete(e.pointerId)
  if (drag || e.button !== 0 || activeTrip) return
  const place = pick(e)
  if (place) choose(place)
  else close()
}
let lastHover = 0
const pickables = scene.children.filter((o) => o.userData.owners)
const resolver = new Map(places.map((b) => [b.id, b]))
function pick(e) {
  const ray = new T.Raycaster()
  ray.setFromCamera({ x: (e.clientX / innerWidth) * 2 - 1, y: 1 - (e.clientY / innerHeight) * 2 }, cam)
  for (const h of ray.intersectObjects(pickables, false)) {
    const b = h.object.userData.owners[h.instanceId ?? h.faceIndex]
    if (!b) continue
    const place = stops.get(b.id) || resolver.get(b.id)
    return b.n || b.ufn || b.title ? b : place?.n ? place : null
  }
  const p = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -1), new T.Vector3())
  if (!p) return
  return (
    [...data.stadiums, ...areas].find((a) => pointInRings(p.x, p.z, a.p)) ||
    [...stops.values()].find((b) => !b.p && Math.hypot(p.x - b.cx, p.z - b.cy) < 6)
  )
}
window.onkeydown = (e) => {
  if (e.key === 'Escape') {
    $('#options').hidden = true
    cancelTrip()
    close()
    results.hidden = true
    input.blur()
    return
  }
  if (e.target.closest('#timePanel')) return
  if (e.target === input) {
    const rows = [...results.querySelectorAll('button')]
    const current = rows.findIndex((r) => r.classList.contains('active'))
    if (e.key === 'Enter') (rows[current] || rows[0])?.click()
    if (rows.length && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault()
      rows[current]?.classList.remove('active')
      const next =
        rows[
          e.key === 'ArrowDown' ? (current + 1) % rows.length : current <= 0 ? rows.length - 1 : current - 1
        ]
      next.classList.add('active')
      next.scrollIntoView({ block: 'nearest' })
    }
    return
  }
  if (e.target.matches('input,select') || e.metaKey || e.ctrlKey || e.altKey) return
  const step = { w: [0, 65], a: [65, 0], s: [0, -65], d: [-65, 0] }[e.key.toLowerCase()]
  if (step) pan(...step)
  if (e.key === '/') {
    e.preventDefault()
    input.focus()
  }
  if (e.key === '+' || e.key === '=') zoom(0.75)
  if (e.key === '-') zoom(1.33)
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') target.angle += e.key === 'ArrowLeft' ? -0.24 : 0.24
  if (e.key === 'Home') reset()
}
window.onresize = () => {
  renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer: coarse)').matches ? 1.4 : 1.75))
  renderer.setSize(innerWidth, innerHeight, false)
  if (activeTrip?.result) fitTrip(activeTrip.result)
  dirty = true
}
window.onresize()
icons()
let labelsPainted = false
function draw(dt) {
  const { x, z, angle, tilt, span } = view
  if (!$('#options').hidden && $('#compare').open) compareArea()
  const w = (span * innerWidth) / innerHeight
  const reach = Math.max(3600, (span * 0.55) / Math.tan(tilt) + 600)
  Object.assign(cam, {
    near: 4100 - reach,
    far: 4100 + reach,
    left: -w / 2,
    right: w / 2,
    top: span / 2,
    bottom: -span / 2,
  })
  cam.position.set(
    x + 4100 * Math.sin(angle) * Math.cos(tilt),
    view.elevation + 4100 * Math.sin(tilt),
    z + 4100 * Math.cos(angle) * Math.cos(tilt),
  )
  cam.lookAt(x, view.elevation, z)
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
  const previousFocus = treeFocus.value.w
  treeFocus.value.set(
    x,
    z,
    angle,
    inspecting && selected && Math.hypot(x - selected.cx, z - selected.cy) < 8
      ? Math.max(12, Math.sqrt(selected.a || 300) * 0.56)
      : 0,
  )
  if (previousFocus !== treeFocus.value.w) renderer.shadowMap.needsUpdate = true
  scene.fog.color.copy(scene.background)
  scene.fog.near = 4100 + span * 0.12
  scene.fog.far = 4100 + Math.max(480, span * 2.1)
  move(dt, cam, view, activity.checked)
  renderer.render(scene, cam)
  if(!$('#outlines').hidden && target.tilt<1.54)showFootprints(false)
  drawFootprints(cam)
  if (!dirty && labelsPainted) return
  labelsPainted = true
  const overhead = target.tilt > 1.54
  const plan = $('#plan')
  if (plan.textContent !== (overhead ? '3D' : '2D')) {
    plan.textContent = overhead ? '3D' : '2D'
    plan.title = plan.ariaLabel = overhead ? 'Return to 3D' : 'North-up overhead view'
  }
  $('#needle').style.transform = 'rotate(' + angle + 'rad)'
  const unit = [5, 10, 25, 50, 100, 200, 500].find((n) => (n * innerHeight) / span > 52) || 500
  $('#scale').style.width = (unit * innerHeight) / span + 'px'
  $('#scale').textContent = unit + ' m'
  const names = !$('#labels').hidden && !activeTrip
  // Prefer established labels. An entering label needs a little extra room
  // so small movements at an overlap boundary don't alternately evict both.
  const used = []
  const tools = $('#tools').getBoundingClientRect()
  const header = $('header').getBoundingClientRect()
  const navigation = $('#navigation').getBoundingClientRect()
  const dock = $('nav').getBoundingClientRect()
  drawInset(view)
  const obstacles = [tools, header, navigation, dock]
  if (!$('#inset').hidden) obstacles.push($('#inset').getBoundingClientRect())
  if (!panel.hidden) obstacles.push(panel.getBoundingClientRect())
  for (const el of [back, trip, $('#options'), $('#timePanel'), $('#results')])
    if (!el.hidden) obstacles.push(el.getBoundingClientRect())
  if (names)
    for (const pin of [...pins].sort((a, b) => Number(b.visible) - Number(a.visible))) {
      const { el, b } = pin
      const p = new T.Vector3(
        b.cx,
        b.id === 1 ? 29 : b.id===1011570140?11.5:(b.h ?? (b === data.stadiums[0] ? 42 : 1)),
        b.cy,
      ).project(cam)
      const left = ((1 + p.x) * innerWidth) / 2,
        top = ((1 - p.y) * innerHeight) / 2 - 19
      const half = el.offsetWidth / 2
      const margin = pin.visible ? 0 : 12
      const available =
        selected !== b &&
        !(selected && span < 125) &&
        left > half + margin &&
        left < innerWidth - half - margin &&
        top > 36 + margin &&
        top < innerHeight - 25 - margin &&
        !obstacles.some(
          (r) =>
            left + half + margin > r.left &&
            left - half - margin < r.right &&
            top + 20 + margin > r.top &&
            top - 36 - margin < r.bottom,
        ) &&
        !used.some(
          ([x, y, r]) => Math.abs(x - left) < r + half + 10 + margin && Math.abs(y - top) < 56 + margin,
        )
      if (available) used.push([left, top, half])
      if (available !== pin.visible) {
        pin.visible = available
        el.classList.toggle('shown', available)
        el.inert = !available
      }
      el.style.transform = 'translate(' + left + 'px,' + top + 'px) translate(-50%,-100%)'
    }
  extra.render(cam, span, used, obstacles, names, selected)
}
let shadowExtent = 810
let previous = performance.now(),
  lastFrame = previous
function tick() {
  const now = performance.now(),
    blend = 1 - Math.exp(-Math.min(300, now - previous) / 105)
  const elapsed = Math.min(0.5, (now - previous) / 1000)
  previous = now
  target.x = T.MathUtils.clamp(target.x, mapWest, mapEast)
  target.z = T.MathUtils.clamp(target.z, mapNorth, mapSouth)
  for (const k in view) {
    const diff = target[k] - view[k]
    if (diff !== 0) {
      view[k] = reducedMotion.matches || Math.abs(diff) < 0.0001 ? target[k] : view[k] + diff * blend
      dirty = true
    }
  }
  const extent =
    view.span < 170 ? 240 : view.span < 360 ? 525 : view.span < 850 ? 810 : view.span < 1500 ? 1500 : 2550
  const refresh =
    shadowExtent !== extent ||
    Math.abs(view.x - shadowX) > extent * 0.2 ||
    Math.abs(view.z - shadowZ) > extent * 0.2
  if (shadowExtent !== extent) {
    shadowExtent = extent
    Object.assign(sun.shadow.camera, {
      left: -extent,
      right: extent,
      top: extent,
      bottom: -extent,
      near: Math.min(1, 1000 - extent),
      far: Math.max(4200, extent + 2000),
    })
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.bias = (-0.00036 * extent) / 810
  }
  if (refresh) {
    shadowX = view.x
    shadowZ = view.z
  }
  if (light(elapsed, shadowX, shadowZ, refresh)) dirty = true
  if (dirty || renderer.shadowMap.needsUpdate || activity.checked) {
    draw(Math.min(0.3, (now - lastFrame) / 1000))
    lastFrame = now
    dirty = false
  }
  requestAnimationFrame(tick)
}
const visited = new Set(JSON.parse(localStorage.getItem('uf-visited') || '[]'))
let clue = null
function stamp(b) {
  const item = [...stops].find(([, place]) => place === b)
  if (!item) return
  const [id] = item
  const before = visited.size
  visited.add(id)
  localStorage.setItem('uf-visited', JSON.stringify([...visited]))
  if (clue === id || before !== visited.size) {
    const tag = document.createElement('small')
    tag.className = 'stamp'
    tag.textContent =
      (clue === id ? 'Riddle solved! ' : '') +
      'Passport · ' +
      visited.size +
      ' of ' +
      stops.size +
      ' discovered'
    if (clue === id) {
      clue = null
      audio.play('stamp')
    }
    panel.append(tag)
  }
}
$('#passport').onclick = () => {
  $('#options').hidden = true
  close()
  heading('Gainesville passport')
  const p = document.createElement('p')
  p.textContent =
    visited.size +
    ' of ' +
    stops.size +
    ' places discovered · ' +
    (visited.size >= 50 ? 'Gainesville expert' : visited.size >= 10 ? 'Gainesville explorer' : 'New arrival')
  panel.append(p)
  for (const r of routes) {
    const count = r.stops.filter((b) => [...stops].some(([id, v]) => v === b && visited.has(id))).length
    button(
      panel,
      r.label + ' · ' + count + '/' + r.stops.length + (count === r.stops.length ? ' ✓' : ''),
      'row',
      () => {
        route = r
        choose(r.stops[0], true)
      },
    )
  }
  const ids = Object.keys(layers.clues).filter((id) => stops.has(id) && !visited.has(id))
  if (ids.length) {
    const clueText = document.createElement('p')
    const next = () => {
      clue = ids[(ids.indexOf(clue) + 1) % ids.length]
      clueText.textContent = layers.clues[clue]
    }
    if (!clue) next()
    else clueText.textContent = layers.clues[clue]
    panel.append(clueText)
    button(panel, 'Another riddle', '', next)
    button(panel, 'Reveal place', '', () => {
      const answer = stops.get(clue)
      clue = null
      choose(answer)
    })
  }
  icons()
}
$('#game').onchange = (e) => {
  scene.getObjectByName('gameDay').visible = e.target.checked
  dirty = true
}
for (const [selector, x, z, span] of [
  ['#sixteenth',5200,-1190,490],
  ['#duckpond',5220,-310,530],
  ['#east', 6310, 880, 1050],
  ['#butler', -700, 3180, 1070],
  ['#eastCampus', 7240, -1967, 355],
  ['#innovation', 4040, 524, 240],
]) {
  $(selector).onclick = () => {
    reset()
    $('#options').hidden = true
    Object.assign(target, { x, z, span: Math.max(span, (span * innerHeight) / innerWidth), angle: 0.16 })
  }
}
$('#campus').onclick = () => {
  reset()
  $('#options').hidden = true
  target = campusView()
}
$('#downtown').onclick = () => {
  reset()
  $('#options').hidden = true
  Object.assign(target, {
    x: downtown.cx,
    z: 475,
    span: Math.max(620, (680 * innerHeight) / innerWidth),
    angle: 0.34,
  })
}
$('#depot').onclick = () => {
  reset()
  $('#options').hidden = true
  Object.assign(target, {
    x: 4960,
    z: 1150,
    span: Math.max(650, (660 * innerHeight) / innerWidth),
    angle: 0.21,
  })
}
$('#overview').onclick = () => {
  reset()
  $('#options').hidden = true
  Object.assign(target, {
    x: mapWest + mapWidth / 2,
    z: mapNorth+mapDepth / 2,
    span: overviewSpan(),
    angle: 0.25,
    tilt: 0.72,
  })
}
$('#share').onclick = (e) => {
  if (selected?.private || activeTrip?.private) {
    return
  }
  share(selected, e.currentTarget, activeTrip ? [activeTrip.from, activeTrip.to] : null)
}
$('#locate').onclick = () => {
  $('#options').hidden = true
  close()
  heading('Your location')
  icons()
  const p = document.createElement('p')
  panel.append(p)
  p.textContent = 'Locating you…'
  const fail = () => (p.textContent = 'Location unavailable. Check browser permissions and try again.')
  if (!navigator.geolocation) return fail()
  navigator.geolocation.getCurrentPosition(
    ({ coords: c }) => {
      if (!p.isConnected || panel.hidden) return
      const [cx, cy] = project(c.longitude, c.latitude)
      if (cx < mapWest || cx > mapEast || cy < mapNorth || cy > mapSouth) {
        p.textContent = 'Your position is outside the map.'
        return
      }
      const access = [...data.stadiums, ...data.buildings].find(
        (b) => !['no', 'roof', 'bridge', 'canopy'].includes(b.k) && pointInRings(cx, cy, b.p),
      )
      choose({
        access,
        id: 'location',
        n: 'Your location',
        cx,
        cy,
        private: true,
        address: 'Estimated accuracy ±' + Math.round(c.accuracy) + ' m',
      })
    },
    fail,
    { timeout: 10000 },
  )
}
const params = new URLSearchParams(location.search)
if (params.has('t') && Number.isFinite(+params.get('t'))) {
  $('#hour').value = +params.get('t') * 60
  $('#hour').oninput()
}
const from = places.find((b) => key(b) === params.get('from')),
  to = places.find((b) => key(b) === params.get('to'))
if (from && to) {
  avoidSteps = params.get('avoidSteps') === '1'
  travel(from, to)
}
const shared = !activeTrip && places.find((b) => key(b) === params.get('b'))
if (shared) {
  route = routes.find((r) => r.label === params.get('tour') && r.stops.includes(shared)) || routes[0]
  choose(shared, route.label === params.get('tour') && route.stops.includes(shared))
  if (params.get('close') === '1') panel.querySelector('.close-up')?.click()
}
for (const [k, min, max] of [
  ['x', mapWest, mapEast],
  ['z', mapNorth, mapSouth],
  ['span', 32, Math.max(15000, overviewSpan() * 1.1)],
  ['angle', -100, 100],
  ['tilt', 0.19, Math.PI / 2],
  ['elevation', 0, 100],
]) {
  if (!activeTrip && params.has(k) && Number.isFinite(+params.get(k)))
    target[k] = T.MathUtils.clamp(+params.get(k), min, max)
}
if(params.get('outlines')==='1')showFootprints(true)
Object.assign(view, target)
tick()
$('#loading').remove()

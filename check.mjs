import { mapWidth } from './world.js'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: 'chrome',
  executablePath: process.env.CHROME_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1360, height: 850 } })
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  // Tap the master output so the test verifies an actual signal in headless Chrome.
  await page.addInitScript(() => {
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (dest, ...rest) {
      if (dest === this.context.destination) {
        const tap = this.context.createAnalyser()
        connect.call(this, tap)
        window.audioProbe = tap
      }
      return connect.call(this, dest, ...rest)
    }
  })
  await page.goto(process.env.MAP_URL || 'http://localhost:5173')
  await page.waitForSelector('#loading', { state: 'detached', timeout: 15000 })
  await page.waitForTimeout(450)
  await page.screenshot({ path: '/tmp/uf.png' })
  await page.click('#layers')
  await page.waitForFunction(
    () => {
      if (!window.audioProbe) return false
      const data = new Float32Array(audioProbe.fftSize)
      audioProbe.getFloatTimeDomainData(data)
      return data.some((n) => Math.abs(n) > 0.00001)
    },
    undefined,
    { timeout: 15000, polling: 100 },
  )
  await page.locator('#volume').fill('32')
  await page.click('#sound')
  assert.equal(await page.getAttribute('#sound', 'aria-pressed'), 'false')
  await page.waitForFunction(() => audioProbe.context.state === 'suspended')
  await page.click('#sound')
  await page.waitForFunction(() => audioProbe.context.state === 'running')
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('uf-audio')).volume), 0.32)
  await page.evaluate(() => {
    window.fades = []
    document.addEventListener('transitionrun', (e) => {
      if (e.target.matches('.pin') && e.propertyName === 'opacity') window.fades.push(e.target.className)
    })
  })
  const canvas = page.locator('#map')
  const first = await canvas.screenshot()
  await page.waitForTimeout(440)
  assert.ok(!first.equals(await canvas.screenshot()), 'scene changes during playback')
  await page.mouse.move(690, 410)
  await page.mouse.wheel(0, 300)
  await page.waitForTimeout(750)
  await page.mouse.wheel(0, -300)
  await page.waitForTimeout(800)
  await page.click('#layers')
  await page.click('#campus')
  await page.locator('.pin.shown:has-text("Ben Hill Griffin Stadium")').click()
  assert.match(await page.locator('section').innerText(), /245 Gale Lemerand Dr/)
  await page.waitForTimeout(1400)
  await page.screenshot({ path: '/tmp/ufstad.png' })
  assert.ok(await page.evaluate(() => window.fades.includes('pin')), 'label fades away on selection')
  await page.locator('#north').click()
  await page.mouse.move(600, 400)
  await page.mouse.down({ button: 'right' })
  await page.mouse.move(600, 535, { steps: 3 })
  await page.mouse.up({ button: 'right' })
  await page.click('#plan')
  await page.waitForTimeout(1400)
  assert.equal(await page.locator('#plan').textContent(), '3D')
  await page.screenshot({ path: '/tmp/uftop.png' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.click('#home')
  await page.waitForTimeout(1400)
  await page.screenshot({ path: '/tmp/ufmobile.png' })
  assert.ok(await page.evaluate(() => window.fades.includes('pin shown')), 'labels fade back in')
  await page.fill('input[type=search]', 'CENT')
  await page.keyboard.press('Enter')
  assert.match(await page.locator('section').innerText(), /375 Newell Dr/)
  await page.click('.actions button')
  await page.click('#saved')
  assert.match(await page.locator('section').innerText(), /Century Tower/)
  await page.click('#tour')
  await page.getByText('Next', { exact: true }).click()
  assert.match(await page.locator('section').innerText(), /Stop 2/)
  await page.selectOption('section select', 'Nature & Lake Alice')
  assert.match(await page.locator('section').innerText(), /Liberty Pond/)
  await page.click('#tour')
  await page.fill('input[type=search]', 'Bat Houses')
  await page.keyboard.press('Enter')
  await page.click('.watch')
  await page.waitForTimeout(1250)
  await page.screenshot({ path: '/tmp/ufbats.png' })
  await page.click('#home')
  await page.click('#layers')
  await page.click('#names')
  assert.equal(await page.locator('#labels').isVisible(), false)
  await page.click('#trees')
  await page.click('#activity')
  await page.click('#clock')
  await page.click('[data-time="22"]')
  assert.equal(await page.locator('#clock time').textContent(), '10:00 PM')
  assert.equal(await page.locator('#play').textContent(), 'Play')
  await page.selectOption('#speed', '24')
  await page.click('#play')
  await page.waitForTimeout(900)
  assert.notEqual(await page.locator('#clock time').textContent(), '10:00 PM')
  await page.click('[data-time="12"]')
  await page.click('#clock')
  await page.fill('input[type=search]', 'MALA')
  await page.keyboard.press('Enter')
  await page.getByText('Close-up', { exact: true }).click()
  await page.waitForTimeout(1300)
  await page.screenshot({ path: '/tmp/ufmobile-detail.png' })
  await page.click('#back')
  assert.match(await page.innerText('section'), /Built 2023/)
  await page.reload()
  await page.waitForSelector('#loading', { state: 'detached', timeout: 15000 })
  assert.equal(await page.inputValue('#volume'), '32')
  assert.ok(
    await page.evaluate(
      () =>
        document.fonts.check('700 14px "IBM Plex Sans"') &&
        document.querySelector('.brand').textContent.includes('Gainesville'),
    ),
  )
  await page.setViewportSize({ width: 1200, height: 800 })
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  const search = async (q) => {
    await page.fill('input[type=search]', q)
    await page.keyboard.press('Enter')
  }
  for (const [query, expected] of [
    ['west library', 'Library West'],
    ['marston libary', 'Marston Science Library'],
    ['turlington entrance', 'Turlington'],
    ['rec', 'Student Recreation'],
    ['bike', 'Show bike parking'],
  ]) {
    await page.fill('input[type=search]', query)
    assert.ok((await page.locator('#results button').first().innerText()).includes(expected), query)
  }
  await page.fill('input[type=search]', 'starbucks')
  const stores = await page.locator('#results button').allInnerTexts()
  assert.ok(stores.some((s) => s.includes('Library West')) && stores.some((s) => s.includes('Marston')))
  assert.ok(new Set(stores).size >= 5)
  await search('odome')
  assert.match(await page.innerText('.heading'), /Connell/)
  await page.fill('input[type=search]', 'museum')
  assert.match(await page.locator('#results button').first().innerText(), /Florida Museum/)
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  assert.doesNotMatch(await page.innerText('section'), /1891/)
  await search('swamp')
  await page.click('#layers')
  await page.check('#game')
  await page.click('#layers')
  await page.waitForTimeout(1150)
  await page.screenshot({ path: '/tmp/ufgame.png' })
  await page.getByText('Walk from here', { exact: true }).click()
  await search('CENT')
  assert.match(await page.innerText('section'), /min on foot/)
  await page.check('section input')
  await page.getByText('Share route', { exact: true }).click()
  await page.waitForTimeout(200)
  const link = await page.evaluate(() => navigator.clipboard.readText())
  assert.match(link, /avoidSteps=1/)
  assert.ok(!new URL(link).searchParams.has('span'))
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(link + '&span=50&x=100&z=200')
  await page.waitForSelector('#loading', { state: 'detached' })
  assert.match(await page.innerText('section'), /min on foot/)
  await page.waitForFunction(() => document.querySelectorAll('.endpoint.visible').length === 2)
  await page.mouse.click(152, 279)
  assert.match(await page.innerText('section'), /min on foot/)
  await page.click('section summary')
  assert.ok((await page.locator('section li').count()) > 2)
  await page.screenshot({ path: '/tmp/ufwalk-mobile.png' })
  await page.click('section summary')
  await page.setViewportSize({ width: 1200, height: 800 })
  await page.waitForTimeout(950)
  await page.screenshot({ path: '/tmp/ufwalk.png' })
  await page.click('.heading button')
  await search('CENT')
  await page.getByText('Directions to here', { exact: true }).click()
  await search('swamp')
  assert.match(await page.innerText('section'), /Stadium → Century Tower/)

  await page.click('#layers')
  await page.check('#parking')
  await page.selectOption('#options select', '0')
  await page.check('#bus')
  await page.click('#layers')
  await page.waitForSelector('.spot.bus.visible')
  await page.click('#layers')
  await page.click('#passport')
  assert.match(await page.innerText('section'), /discovered/)
  await page.click('#layers')
  await page.click('#downtown')
  await page.waitForSelector('.pin.shown:has-text("Hippodrome")')
  await search('Downtown Gainesville')
  assert.match(await page.innerText('.heading'), /Bo Diddley Plaza/)
  await page.getByText('Walk from here', { exact: true }).click()
  await search('Century Tower')
  assert.match(await page.innerText('section'), /min on foot/)
  await page.click('.heading button')
  await search('Cade Museum')
  await page.getByText('Close-up', { exact: true }).click()
  await page.waitForTimeout(1200)
  await page.screenshot({ path: '/tmp/ufcade.png' })
  await page.click('#back')
  await page.click('#layers')
  await page.click('#overview')
  await page.waitForTimeout(1200)
  await page.screenshot({ path: '/tmp/ufall.png' })
  await page.click('#layers')
  await page.check('#mini')
  await page.click('#layers')
  await page.locator('#inset').click()
  await page.goto(
    (process.env.MAP_URL || 'http://localhost:5173') + '/?x=' + (mapWidth - 77) + '&z=850&span=490&t=14',
  )
  await page.waitForSelector('#loading', { state: 'detached' })
  await page.waitForTimeout(500)
  const edge = await page.screenshot({ path: '/tmp/ufedge.png' })
  // The south-east cutaway should contain both a blue backdrop and a dark foundation.
  const counts = await page.evaluate(async (bytes) => {
    const img = new Image()
    img.src = 'data:image/png;base64,' + bytes
    await img.decode()
    const canvas = document.createElement('canvas')
    canvas.width = img.width
    canvas.height = img.height
    const ctx = canvas.getContext('2d')
    ctx.drawImage(img, 0, 0)
    const buf = ctx.getImageData(720, 380, 330, 260).data
    let blue = 0,
      base = 0
    for (let i = 0; i < buf.length; i += 4) {
      const [r, g, b] = [buf[i], buf[i + 1], buf[i + 2]]
      if (b - r > 24 && g > 150 && b > g) blue++
      if (b > r && b < 100 && r < 60) base++
    }
    return { blue, base }
  }, edge.toString('base64'))
  assert.ok(counts.blue > 12000 && counts.base > 80, JSON.stringify(counts))
  await page.goto((process.env.MAP_URL || 'http://localhost:5173') + '/?x=2800&z=665&span=95&t=14')
  await page.waitForSelector('#loading', { state: 'detached' })
  await page.waitForSelector('.spot.code.visible')
  await page.screenshot({ path: '/tmp/ufpave.png' })
  await page.context().grantPermissions(['geolocation'])
  await page.context().setGeolocation({ latitude: 29.65, longitude: -82.349 })
  await search('CENT')
  await page.getByText('Directions to here', { exact: true }).click()
  await page.click('#useLocation')
  await page.waitForSelector('section summary')
  assert.match(await page.innerText('section'), /edge of Ben Hill Griffin Stadium/)
  assert.equal(await page.getByText('Share route', { exact: true }).count(), 0)
  assert.deepEqual(errors, [])
  console.log('Map interaction checks passed.')
} finally {
  await browser.close()
}

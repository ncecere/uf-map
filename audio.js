// Adapted from ncecere/uf-isometric-map, src/game/audio.js (af2efb4).
import { Vector3 } from 'three'
import { timeOfDay } from './daylight'
import { dusk } from './materials'
// The AudioContext is only created after a user gesture. Ambient beds (birds, crickets, frogs, wind,
// crowd, drum cadence) crossfade with what the camera is looking at; the carillon rings each game hour
// when Century Tower is on screen. All melodies and rhythms are original, generic patterns.

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12)

export function createAudio(view, camera, data) {
  const control = document.querySelector('#sound')
  const slider = document.querySelector('#volume')
  let saved = {}
  try {
    saved = JSON.parse(localStorage.getItem('uf-audio')) || {}
  } catch {}
  let muted = !!saved.muted
  let volume = typeof saved.volume === 'number' ? clamp01(saved.volume) : 0.5
  let ac = null,
    master = null,
    sfxBus = null,
    ambBus = null,
    bellBus = null,
    noiseBuf = null
  let unlocked = false,
    timer = 0,
    ctxTimer = 0
  const beds = {}
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))
  const pick = (arr) => arr[(Math.random() * arr.length) | 0]
  function save() {
    try {
      localStorage.setItem('uf-audio', JSON.stringify({ muted, volume }))
    } catch {}
  }
  function announce() {
    control.setAttribute('aria-pressed', String(!muted))
    control.title = muted ? 'Enable sound' : 'Mute sound'
    slider.value = Math.round(volume * 100)
    slider.setAttribute('aria-valuetext', slider.value + '%')
  }

  // ---------------------------------------------------------------- graph
  function ensure() {
    if (ac) return ac
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    try {
      ac = new AC({ latencyHint: 'interactive' })
    } catch {
      try {
        ac = new AC()
      } catch {
        return null
      }
    }
    const comp = ac.createDynamicsCompressor()
    comp.threshold.value = -16
    comp.knee.value = 18
    comp.ratio.value = 4
    comp.attack.value = 0.004
    comp.release.value = 0.22
    master = ac.createGain()
    master.gain.value = 0
    master.connect(comp)
    comp.connect(ac.destination)
    sfxBus = ac.createGain()
    sfxBus.gain.value = 0.9
    sfxBus.connect(master)
    ambBus = ac.createGain()
    ambBus.gain.value = 1.3
    ambBus.connect(master)
    // bells get a little slap-back so they feel like they ring across campus
    bellBus = ac.createGain()
    bellBus.gain.value = 0.9
    bellBus.connect(master)
    const dl = ac.createDelay(1)
    dl.delayTime.value = 0.31
    const fb = ac.createGain()
    fb.gain.value = 0.28
    const lp = ac.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 2200
    bellBus.connect(dl)
    dl.connect(lp)
    lp.connect(fb)
    fb.connect(dl)
    lp.connect(master)

    // shared noise: 3 s, pink-ish
    const len = ac.sampleRate * 3
    noiseBuf = ac.createBuffer(1, len, ac.sampleRate)
    const d = noiseBuf.getChannelData(0)
    let b0 = 0,
      b1 = 0,
      b2 = 0
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1
      b0 = 0.99765 * b0 + w * 0.099046
      b1 = 0.963 * b1 + w * 0.2965164
      b2 = 0.57 * b2 + w * 1.0526913
      d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.22
    }
    buildBeds()
    applyMaster(0.4)
    clearInterval(timer)
    timer = setInterval(pump, 220)
    clearInterval(ctxTimer)
    ctxTimer = setInterval(updateContext, 450)
    updateContext()
    return ac
  }
  function applyMaster(tc = 0.08) {
    if (!ac) return
    const target = muted ? 0 : Math.pow(volume, 1.5)
    master.gain.cancelScheduledValues(ac.currentTime)
    master.gain.setTargetAtTime(target, ac.currentTime, tc)
  }
  function unlock() {
    if (unlocked && ac && ac.state === 'running') return
    if (muted) {
      unlocked = true
      return
    } // stay silent and context-free until unmuted
    if (!ensure()) return
    if (ac.state !== 'running') ac.resume().catch(() => {})
    if (!unlocked) {
      unlocked = true
      announce()
    }
  }
  const live = () => ac && !muted && ac.state === 'running'

  // ---------------------------------------------------------------- voices
  function panNode(pan, dest) {
    if (!pan || !ac.createStereoPanner) return dest
    const p = ac.createStereoPanner()
    p.pan.value = Math.max(-1, Math.min(1, pan))
    p.connect(dest)
    return p
  }
  // one enveloped oscillator. f may glide to f2.
  function tone({
    type = 'sine',
    f = 440,
    f2 = null,
    t = 0,
    dur = 0.12,
    vol = 0.2,
    attack = 0.004,
    dest = sfxBus,
    pan = 0,
    curve = 'exp',
    detune = 0,
  }) {
    const t0 = ac.currentTime + t
    const o = ac.createOscillator(),
      g = ac.createGain()
    o.type = type
    o.frequency.setValueAtTime(f, t0)
    o.detune.value = detune
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(1, f2), t0 + dur)
    g.gain.setValueAtTime(0.0001, t0)
    g.gain.linearRampToValueAtTime(vol, t0 + attack)
    if (curve === 'exp') g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
    else {
      g.gain.setValueAtTime(vol, t0 + Math.max(attack, dur - 0.02))
      g.gain.linearRampToValueAtTime(0.0001, t0 + dur)
    }
    o.connect(g)
    g.connect(panNode(pan, dest))
    o.start(t0)
    o.stop(t0 + dur + 0.03)
    return o
  }
  function noise({
    t = 0,
    dur = 0.1,
    vol = 0.2,
    type = 'lowpass',
    f = 1200,
    f2 = null,
    q = 0.7,
    attack = 0.002,
    dest = sfxBus,
    pan = 0,
  }) {
    const t0 = ac.currentTime + t
    const s = ac.createBufferSource()
    s.buffer = noiseBuf
    s.loop = true
    const fl = ac.createBiquadFilter()
    fl.type = type
    fl.frequency.setValueAtTime(f, t0)
    fl.Q.value = q
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + dur)
    const g = ac.createGain()
    g.gain.setValueAtTime(0.0001, t0)
    g.gain.linearRampToValueAtTime(vol, t0 + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
    s.connect(fl)
    fl.connect(g)
    g.connect(panNode(pan, dest))
    s.start(t0, Math.random() * 2.5)
    s.stop(t0 + dur + 0.03)
  }
  // a cast bell: inharmonic partials with their own decays
  const BELL = [
    [0.5, 0.42, 1.0],
    [1, 1, 0.8],
    [1.19, 0.5, 0.6],
    [1.5, 0.28, 0.5],
    [2, 0.6, 0.38],
    [2.51, 0.2, 0.26],
    [3.01, 0.16, 0.2],
    [4.1, 0.08, 0.13],
  ]
  function bell(freq, t = 0, vel = 0.5, long = 3.2, dest = bellBus) {
    const t0 = ac.currentTime + t
    const out = ac.createGain()
    out.gain.value = vel
    out.connect(dest)
    for (const [ratio, amp, dec] of BELL) {
      const o = ac.createOscillator(),
        g = ac.createGain()
      o.type = 'sine'
      o.frequency.value = freq * ratio * (1 + (Math.random() - 0.5) * 0.002)
      g.gain.setValueAtTime(0.0001, t0)
      g.gain.linearRampToValueAtTime(amp * 0.4, t0 + 0.006)
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + long * dec + 0.1)
      o.connect(g)
      g.connect(out)
      o.start(t0)
      o.stop(t0 + long * dec + 0.15)
    }
    noise({ t, dur: 0.03, vol: vel * 0.12, type: 'bandpass', f: freq * 3, q: 1.5, dest })
  }

  // ---------------------------------------------------------------- one-shots
  const SFX = {
    select() {
      tone({ type: 'triangle', f: 520, f2: 700, dur: 0.06, vol: 0.09 })
      tone({ type: 'sine', f: 1040, t: 0.03, dur: 0.07, vol: 0.04 })
    },
    open() {
      tone({ type: 'triangle', f: 523, dur: 0.09, vol: 0.1 })
      tone({ type: 'triangle', f: 784, t: 0.06, dur: 0.12, vol: 0.1 })
      noise({ dur: 0.12, vol: 0.03, type: 'highpass', f: 3000 })
    },
    close() {
      tone({ type: 'triangle', f: 784, dur: 0.07, vol: 0.08 })
      tone({ type: 'triangle', f: 523, t: 0.05, dur: 0.1, vol: 0.08 })
    },
    // the stamp: woody thunk + ink squish + a little sparkle after
    stamp() {
      tone({ type: 'sine', f: 170, f2: 46, dur: 0.22, vol: 0.5, attack: 0.002 })
      tone({ type: 'triangle', f: 320, f2: 90, dur: 0.07, vol: 0.2 })
      noise({ dur: 0.07, vol: 0.32, type: 'lowpass', f: 1800, f2: 300 })
      noise({ t: 0.05, dur: 0.12, vol: 0.05, type: 'highpass', f: 2500 })
      ;[1175, 1568, 2093].forEach((f, i) =>
        tone({ type: 'triangle', f, t: 0.16 + i * 0.07, dur: 0.22, vol: 0.085 }),
      )
      tone({ type: 'sine', f: 3136, t: 0.37, dur: 0.3, vol: 0.03 })
    },
    // opts: { hour (1..12 strikes), gain 0..1, brief }
    chime(opts = {}) {
      const gain = opts.gain ?? 0.6
      const out = ac.createGain()
      out.gain.value = gain
      out.connect(bellBus)
      // an original eight-note change, then the hour on the big bell
      const phrase = [69, 74, 78, 76, 71, 76, 74, 69]
      const step = 0.42
      phrase.forEach((n, i) => bell(midi(n), i * step + (i >= 4 ? 0.25 : 0), 0.34, 2.4, out))
      const strikes = opts.brief ? 1 : Math.max(1, Math.min(12, opts.hour || 1))
      const start = phrase.length * step + 0.9
      for (let i = 0; i < strikes; i++) bell(midi(50), start + i * 0.78, 0.55, 3.6, out)
      return start + strikes * 0.78 + 2
    },
    bell(opts = {}) {
      bell(midi(opts.note || 74), 0, opts.gain ?? 0.4, 2.2)
    },
  }

  function play(name, opts) {
    if (!unlocked || muted) return false
    if (!ensure() || ac.state !== 'running') {
      ac && ac.resume().catch(() => {})
      return false
    }
    const fn = SFX[name]
    if (!fn) return false
    try {
      return fn(opts) ?? true
    } catch (e) {
      console.warn('[gv audio]', name, e)
      return false
    }
  }

  // ---------------------------------------------------------------- ambient beds
  function bed(name, max) {
    const g = ac.createGain()
    g.gain.value = 0
    g.connect(ambBus)
    return (beds[name] = { gain: g, level: 0, max, next: 0 })
  }
  function loopNoise(dest, type, f, q, gain) {
    const s = ac.createBufferSource()
    s.buffer = noiseBuf
    s.loop = true
    const fl = ac.createBiquadFilter()
    fl.type = type
    fl.frequency.value = f
    fl.Q.value = q
    const g = ac.createGain()
    g.gain.value = gain
    s.connect(fl)
    fl.connect(g)
    g.connect(dest)
    s.start(0, Math.random() * 2)
    return { src: s, filter: fl, gain: g }
  }
  // crickets: a rendered loop of pulsed high sines (two insects, slightly different songs)
  function cricketBuffer() {
    const sr = ac.sampleRate,
      len = Math.floor(sr * 4),
      buf = ac.createBuffer(2, len, sr)
    const voices = [
      { f: 4350, period: 0.52, pulses: 3, pl: 0.016, gap: 0.014, amp: 0.5, ch: 0, off: 0.0 },
      { f: 3920, period: 0.8, pulses: 4, pl: 0.014, gap: 0.012, amp: 0.36, ch: 1, off: 0.21 },
      { f: 5100, period: 1.0, pulses: 2, pl: 0.02, gap: 0.02, amp: 0.2, ch: 1, off: 0.5 },
      { f: 2900, period: 4.0, pulses: 60, pl: 0.011, gap: 0.011, amp: 0.1, ch: 0, off: 1.2 }, // a distant trill
    ]
    for (const v of voices) {
      const d = buf.getChannelData(v.ch),
        o = buf.getChannelData(1 - v.ch)
      for (let t0 = v.off; t0 < 4 - 0.01; t0 += v.period) {
        for (let p = 0; p < v.pulses; p++) {
          const s0 = Math.floor((t0 + p * (v.pl + v.gap)) * sr),
            n = Math.floor(v.pl * sr)
          for (let i = 0; i < n && s0 + i < len; i++) {
            const env = Math.sin((Math.PI * i) / n)
            const x = Math.sin((2 * Math.PI * v.f * i) / sr) * env * env * v.amp
            d[s0 + i] += x
            o[s0 + i] += x * 0.35
          }
        }
      }
    }
    return buf
  }
  function buildBeds() {
    // high-altitude air / wind: more of it when zoomed out
    const air = bed('air', 0.6)
    const a1 = loopNoise(air.gain, 'lowpass', 420, 0.4, 0.45)
    air.filter = a1.filter
    // day birds (scheduled chirps)
    bed('birds', 0.9)
    // night crickets (loop)
    const cr = bed('crickets', 0.32)
    const cs = ac.createBufferSource()
    cs.buffer = cricketBuffer()
    cs.loop = true
    cs.connect(cr.gain)
    cs.start()
    // frogs near water at night (scheduled)
    bed('frogs', 0.8)
    // water lapping near Lake Alice
    const wt = bed('water', 0.35)
    const w1 = loopNoise(wt.gain, 'bandpass', 900, 0.9, 0.3)
    wt.lap = w1.gain
    // stadium crowd
    const cw = bed('crowd', 0.8)
    const c1 = loopNoise(cw.gain, 'bandpass', 620, 0.55, 0.8)
    const c2 = loopNoise(cw.gain, 'bandpass', 1500, 0.9, 0.3)
    cw.body = c1.gain
    cw.air = c2.gain
    cw.airF = c2.filter
    // drum line: distant, so low-passed with an echo
    const dr = bed('drums', 0.3)
    const lp = ac.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 2100
    lp.connect(dr.gain)
    const dl = ac.createDelay(0.5)
    dl.delayTime.value = 0.19
    const fb = ac.createGain()
    fb.gain.value = 0.22
    lp.connect(dl)
    dl.connect(fb)
    fb.connect(lp)
    dr.input = ac.createGain()
    dr.input.connect(lp)
    dr.step = 0
  }

  // --- bird songs: each returns its duration
  const BIRDS = [
    // quick descending tweets
    (t, pan, v) => {
      const n = 2 + ((Math.random() * 3) | 0),
        f = rnd(3200, 4600)
      for (let i = 0; i < n; i++)
        tone({
          f: f * (1 - i * 0.03),
          f2: f * 0.72,
          t: t + i * 0.11,
          dur: 0.07,
          vol: 0.16 * v,
          dest: beds.birds.gain,
          pan,
        })
      return n * 0.11
    },
    // slow whistled up-sweeps ("cheer, cheer")
    (t, pan, v) => {
      const n = 2 + ((Math.random() * 2) | 0),
        f = rnd(1900, 2500)
      for (let i = 0; i < n; i++)
        tone({
          f,
          f2: f * 1.55,
          t: t + i * 0.3,
          dur: 0.22,
          vol: 0.15 * v,
          dest: beds.birds.gain,
          pan,
          attack: 0.03,
        })
      return n * 0.3
    },
    // a fast trill
    (t, pan, v) => {
      const n = 7 + ((Math.random() * 7) | 0),
        f = rnd(3600, 5200)
      for (let i = 0; i < n; i++)
        tone({
          f: f * (i % 2 ? 1 : 1.12),
          t: t + i * 0.045,
          dur: 0.035,
          vol: 0.11 * v,
          dest: beds.birds.gain,
          pan,
        })
      return n * 0.045
    },
    // mockingbird-ish: a little phrase said three times
    (t, pan, v) => {
      const a = rnd(2400, 3400),
        b = a * rnd(1.15, 1.5)
      for (let r = 0; r < 3; r++) {
        tone({ f: a, f2: b, t: t + r * 0.26, dur: 0.08, vol: 0.14 * v, dest: beds.birds.gain, pan })
        tone({
          f: b,
          f2: a * 0.9,
          t: t + r * 0.26 + 0.1,
          dur: 0.09,
          vol: 0.14 * v,
          dest: beds.birds.gain,
          pan,
        })
      }
      return 0.8
    },
    // soft dove coo
    (t, pan, v) => {
      const f = rnd(430, 520)
      ;[0, 0.34, 0.6].forEach((o, i) =>
        tone({
          f: f * (i === 0 ? 1.18 : 1),
          f2: f * 0.94,
          t: t + o,
          dur: i === 0 ? 0.28 : 0.2,
          vol: 0.16 * v,
          dest: beds.birds.gain,
          pan,
          attack: 0.05,
        }),
      )
      return 0.9
    },
  ]
  function frog(t, pan, v) {
    const kind = Math.random()
    const dest = beds.frogs.gain
    if (kind < 0.45) {
      // pulsed croak, two syllables
      const f = rnd(170, 260)
      for (let s = 0; s < 2; s++)
        for (let i = 0; i < 6; i++)
          tone({
            type: 'sawtooth',
            f: f * (1 + s * 0.12 + i * 0.01),
            t: t + s * 0.22 + i * 0.027,
            dur: 0.024,
            vol: 0.14 * v,
            dest,
            pan,
          })
      return 0.6
    }
    if (kind < 0.8) {
      // peeper: bright rising chirps
      const f = rnd(2500, 3100),
        n = 3 + ((Math.random() * 4) | 0)
      for (let i = 0; i < n; i++)
        tone({ f, f2: f * 1.18, t: t + i * 0.19, dur: 0.09, vol: 0.09 * v, dest, pan, attack: 0.015 })
      return n * 0.19
    }
    // a low gator-ish rumble, rarely
    tone({
      type: 'sawtooth',
      f: rnd(58, 70),
      f2: 48,
      t,
      dur: 0.9,
      vol: 0.13 * v,
      dest,
      pan,
      attack: 0.2,
      curve: 'lin',
    })
    noise({ t, dur: 0.9, vol: 0.2 * v, type: 'lowpass', f: 180, dest, pan, attack: 0.25 })
    return 1.6
  }
  // 2-bar cadence, 16ths. b = bass drum, s = snare (S accent), t = tenor, c = cymbal. Original pattern.
  const CADENCE = ['b..sb.s.b.sS..ss', 'b.sSb..sb.sssSss', 'bt.sb.tSb.s.tts.', 'b.s.b.s.SsSsSSSc'].join(
    '',
  )
  const TENOR = [196, 233, 262, 311]
  function drumHit(ch, t, i) {
    const d = beds.drums.input
    if (ch === 'b') {
      tone({ f: 120, f2: 44, t, dur: 0.2, vol: 0.55, dest: d })
      noise({ t, dur: 0.03, vol: 0.12, f: 900, dest: d })
    } else if (ch === 's' || ch === 'S') {
      const v = ch === 'S' ? 0.3 : 0.14
      noise({ t, dur: 0.09, vol: v, type: 'highpass', f: 1400, dest: d })
      tone({ type: 'triangle', f: 230, f2: 170, t, dur: 0.06, vol: v * 0.7, dest: d })
    } else if (ch === 't') {
      const f = TENOR[i % 4]
      tone({ f, f2: f * 0.8, t, dur: 0.13, vol: 0.25, dest: d })
    } else if (ch === 'c') {
      noise({ t, dur: 0.6, vol: 0.12, type: 'highpass', f: 5000, dest: d })
      tone({ f: 120, f2: 44, t, dur: 0.2, vol: 0.5, dest: d })
    }
  }

  // scheduler: look a little ahead and queue what is due
  function pump() {
    if (!live()) return
    const now = ac.currentTime,
      horizon = now + 0.5
    const B = beds
    if (B.birds.level > 0.03) {
      if (B.birds.next < now) B.birds.next = now + rnd(0.1, 1.2)
      while (B.birds.next < horizon) {
        const dur = pick(BIRDS)(B.birds.next - now, rnd(-0.9, 0.9), rnd(0.35, 1))
        B.birds.next += dur + rnd(0.5, 3.2) / (0.35 + B.birds.level)
      }
    }
    if (B.frogs.level > 0.03) {
      if (B.frogs.next < now) B.frogs.next = now + rnd(0.1, 1)
      while (B.frogs.next < horizon) {
        const dur = frog(B.frogs.next - now, rnd(-0.8, 0.8), rnd(0.4, 1))
        B.frogs.next += dur + rnd(0.3, 2.4)
      }
    }
    if (B.drums.level > 0.03) {
      const stepDur = 60 / 116 / 4
      if (B.drums.next < now) {
        B.drums.next = now + 0.05
        B.drums.step = 0
      }
      while (B.drums.next < horizon) {
        const i = B.drums.step % CADENCE.length,
          ch = CADENCE[i]
        if (ch !== '.') drumHit(ch, B.drums.next - now, i)
        B.drums.step++
        B.drums.next += stepDur
        // breathe: after every two passes, rest a couple of bars
        if (B.drums.step % (CADENCE.length * 2) === 0) B.drums.next += stepDur * 32
      }
    }
    if (B.crowd.level > 0.03) {
      if (B.crowd.next < now) {
        // slow swells, and now and then a cheer
        const cheer = Math.random() < 0.3
        const peak = cheer ? rnd(1.3, 1.9) : rnd(0.7, 1.1),
          len = cheer ? rnd(1.8, 3) : rnd(1.5, 4)
        B.crowd.body.gain.setTargetAtTime(0.85 * peak, now, len * 0.25)
        B.crowd.body.gain.setTargetAtTime(0.75, now + len * 0.5, len * 0.4)
        B.crowd.air.gain.setTargetAtTime(cheer ? 0.85 : 0.3, now, len * 0.2)
        B.crowd.air.gain.setTargetAtTime(0.28, now + len * 0.5, len * 0.4)
        B.crowd.airF.frequency.setTargetAtTime(cheer ? 2400 : 1500, now, len * 0.2)
        B.crowd.airF.frequency.setTargetAtTime(1500, now + len * 0.5, len * 0.5)
        B.crowd.next = now + len + rnd(0.5, 3)
      }
    }
    if (B.water.level > 0.03 && B.water.next < now) {
      const len = rnd(1.4, 2.6)
      B.water.lap.gain.setTargetAtTime(rnd(0.5, 0.9), now, len * 0.25)
      B.water.lap.gain.setTargetAtTime(0.2, now + len * 0.45, len * 0.3)
      B.water.next = now + len
    }
  }

  const stadium = data.stadiums[0]
  const tower = data.buildings.find((b) => b.id === 66)
  const places = { lake: [1243, 1291], stadium: [stadium.cx, stadium.cy] }
  const towerPoint = new Vector3()
  function updateContext() {
    if (!live()) return
    const { x: wx, z: wy, span } = view
    const night = dusk.value,
      day = 1 - night
    const zoomIn = smooth(0.2, 1.6, 460 / span)
    const near = (p, r0, r1) => 1 - smooth(r0, r1, Math.hypot(wx - p[0], wy - p[1]))
    const lake = near(places.lake, 260, 760),
      stadium = near(places.stadium, 160, 620)
    const game = stadium * (document.querySelector('#game').checked ? 1 : .18+.5*day) * zoomIn

    const dawn = 1 + 0.6 * (1 - smooth(0, 1.6, Math.abs(timeOfDay.hour - 7))) // dawn chorus
    const target = {
      air: 0.35 + 0.65 * (1 - zoomIn),
      birds: day * (0.25 + 0.75 * zoomIn) * Math.min(1.3, dawn) * (1 - 0.6 * game),
      crickets: night * (0.3 + 0.7 * zoomIn) * (1 - 0.5 * game),
      frogs: night * lake * (0.3 + 0.7 * zoomIn),
      water: lake * zoomIn * 0.9,
      crowd: game * (0.35 + 0.65 * zoomIn),
      drums: game * (0.25 + 0.75 * zoomIn) * (0.4 + 0.6 * day),
    }
    const now = ac.currentTime
    for (const k in target) {
      const b = beds[k]
      if (!b) continue
      b.level = clamp01(target[k])
      b.gain.gain.setTargetAtTime(b.level * b.max, now, 1.1)
    }
    beds.air.filter.frequency.setTargetAtTime(300 + 500 * (1 - zoomIn), now, 1.5)
  }

  // ---------------------------------------------------------------- carillon on the hour
  let chimeBusyUntil = 0
  function onHour(h, fast) {
    if (!live() || ac.currentTime < chimeBusyUntil) return
    const p = towerPoint.set(tower.cx, 20, tower.cy).project(camera)
    if (Math.abs(p.x) > 1 || Math.abs(p.y) > 1) return
    const nearK = 1 - smooth(0.15, 1.4, Math.hypot(p.x, p.y))
    const gain = 0.12 + 0.75 * nearK * smooth(0.1, 2, 460 / view.span)
    const len = SFX.chime({ hour: ((h + 11) % 12) + 1, gain, brief: fast })
    chimeBusyUntil = ac.currentTime + (fast ? 4 : len - 2)
  }

  // ---------------------------------------------------------------- lifecycle
  const gesture = (e) => {
    if (!e.target.closest?.('#sound')) unlock()
  }
  for (const ev of ['pointerdown', 'keydown', 'touchend'])
    window.addEventListener(ev, gesture, { capture: true, passive: true })
  document.addEventListener('visibilitychange', () => {
    if (!ac) return
    if (document.hidden) ac.suspend().catch(() => {})
    else if (!muted && unlocked) ac.resume().catch(() => {})
  })
  function setMuted(value) {
    muted = value
    if (!muted) {
      if (!volume) volume = 0.5
      unlock()
      applyMaster(0.15)
      play('open')
    } else if (ac) {
      applyMaster(0.05)
      setTimeout(() => {
        if (muted) ac.suspend().catch(() => {})
      }, 400)
    }
    save()
    announce()
  }
  control.onclick = () => setMuted(!muted)
  slider.oninput = () => {
    volume = +slider.value / 100
    if (muted !== (volume === 0)) setMuted(!volume)
    else {
      applyMaster(0.05)
      save()
      announce()
    }
  }
  if (!window.AudioContext && !window.webkitAudioContext) {
    muted = true
    control.disabled = slider.disabled = true
  }
  announce()
  return { play, onHour }
}

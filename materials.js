import * as T from 'three'

// A tile is one facade bay, or one repeating patch of roof. The alpha channel
// marks glass so each room can light up independently after sunset.
function atlas() {
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = 1024
  const g = sheet.getContext('2d')
  const rect = (x, y, w, h, c) => {
    g.fillStyle = c
    g.fillRect(x, y, w, h)
  }
  function glass(x, y, w, h, cols, rows, steel = false) {
    rect(x - 6, y - 6, w + 12, h + 13, '#795448')
    rect(x - 5, y - 5, w + 10, h + 10, steel ? '#8498a1' : '#ffe7bd')
    rect(x, y, w, h, '#243343')
    const pane = g.createLinearGradient(0, y, 0, y + h)
    pane.addColorStop(0, '#395976')
    pane.addColorStop(0.45, '#76a4bb')
    pane.addColorStop(1, '#b0d3db')
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const X = x + (i * w) / cols + 2,
          Y = y + (j * h) / rows + 2,
          W = w / cols - 4,
          H = h / rows - 4
        rect(X, Y, W, H, pane)
        rect(X, Y, W, 4, '#2b435b')
        g.save()
        g.globalCompositeOperation = 'destination-out'
        rect(X, Y + 4, W, H - 4, 'rgba(0,0,0,.48)')
        g.restore()
      }
  }
  for (let k = 0; k < 16; k++) {
    g.save()
    g.translate((k % 4) * 256, Math.floor(k / 4) * 256)
    g.beginPath()
    g.rect(0, 0, 256, 256)
    g.clip()
    rect(0, 0, 256, 256, '#ffffff')
    if ([1, 2, 3, 4, 5, 6, 11].includes(k)) {
      rect(0, 0, 256, 256, '#fffdf8')
      for (let row = 0; row < 32; row++)
        for (let col = -1; col < 12; col++) {
          const tone = 211 + Math.floor(36 * (0.5 + 0.5 * Math.sin(row * 43 + col * 37)))
          rect(
            24 * col + (row % 2) * 12,
            row * 8,
            23.1,
            7.3,
            'rgb(' + tone + ',' + (tone - 7) + ',' + (tone - 9) + ')',
          )
        }
      if (k === 1 || k === 2 || k === 11) {
        rect(58, 40, 142, 179, '#bf9c87')
        glass(69, 46, 118, 152, k === 2 ? 3 : 2, k === 2 ? 4 : 2)
        rect(57, 202, 142, 10, '#ffedd4')
        rect(57, 212, 142, 4, '#a98067')
        if (k === 2) {
          rect(55, 29, 146, 13, '#ffe5bc')
          rect(55, 42, 146, 4, '#9d816b')
        }
        if (k === 11) rect(0, 0, 256, 19, '#fff0d8')
      }
      if (k === 3) glass(11, 58, 234, 126, 4, 2, true)
      if (k === 4) {
        rect(0, 34, 256, 166, '#354760')
        rect(0, 188, 256, 18, '#c0c6c7')
        rect(0, 202, 256, 8, '#7c8590')
      }
      if (k === 5) {
        glass(4, 8, 248, 237, 3, 2, true)
        rect(0, 232, 256, 24, '#547182')
      }
    }
    // Kind 0 bypasses sampling. Use its atlas slot for the federal
    // courthouse's interlocking concrete screen (kind 16).
    if (k === 0) {
      rect(0, 0, 256, 256, '#554f42')
      for(let x=0;x<256;x+=64){
        rect(x,0,7,256,'#ede9da')
        for(let y=0;y<256;y+=32){
          rect(x,y,46,6,'#e6e1d1')
          rect(x+18,y+16,46,6,'#f5f3e6')
          rect(x+39,y,7,13,'#e6e1d1')
          rect(x+18,y+16,7,13,'#ece6d1')
        }
      }
    }
    if (k === 12) {
      glass(58, 51, 140, 140, 2, 1, true)
      rect(49, 196, 158, 7, '#bfc2bf')
    }
    if (k === 15) {
      for (let x = 0; x < 256; x += 16) rect(x, 0, 2, 256, '#c8cdca')
      glass(9, 39, 238, 42, 5, 1, true)
      rect(0, 238, 256, 18, '#a5b2b4')
    }
    if (k === 13) {
      for (let y = 0; y < 256; y += 12) rect(0, y, 256, 2, '#d6d2c8')
      rect(48, 48, 160, 144, '#416057')
      glass(79, 46, 98, 148, 2, 3)
      rect(69, 194, 118, 9, '#fff1d9')
    }
    if (k === 14) {
      rect(0, 24, 256, 15, '#ceaf96')
      glass(15, 61, 226, 156, 3, 1, true)
      rect(15, 89, 226, 6, '#354557')
    }
    if (k === 7 || k === 8) {
      rect(0, 0, 256, 256, '#a19c96')
      for (let j = 0; j < 16; j++)
        for (let i = 0; i < 16; i++) {
          const v = 205 + Math.round(25 * Math.sin(i * 7 + j * 47))
          rect(i * 16, j * 16, 15, 14, 'rgb(' + v + ',' + v + ',' + v + ')')
          rect(i * 16, j * 16, 5, 14, '#fbfbfb')
        }
    }
    if (k === 9) {
      rect(0, 0, 256, 256, '#e6e6e6')
      rect(3, 3, 250, 250, '#fdfdfd')
      rect(0, 0, 256, 3, '#cccccc')
    }
    if (k === 10) {
      for (let j = 0; j < 8; j++) {
        rect(j * 32, 0, 3, 256, '#949494')
        rect(j * 32 + 3, 0, 3, 256, '#ffffff')
        rect(j * 32 + 6, 0, 26, 256, '#dddddd')
      }
    }
    g.restore()
  }
  const tex = new T.CanvasTexture(sheet)
  tex.colorSpace = T.SRGBColorSpace
  tex.flipY = false
  tex.anisotropy = 4
  return tex
}
export const dusk = { value: 0 }
export function architecture() {
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  const sheet = atlas()
  material.onBeforeCompile = (shader) => {
    shader.uniforms.sheet = { value: sheet }
    shader.uniforms.dusk = dusk
    shader.vertexShader =
      'attribute vec4 bay; varying vec4 vBay;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBay=bay;')
    shader.fragmentShader =
      'uniform sampler2D sheet; uniform float dusk; varying vec4 vBay;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      float kind=floor(vBay.z+.5);
      vec2 coord=vBay.xy;
      vec2 tile=(vec2(mod(kind,4.),floor(mod(kind,16.)/4.))+.012+fract(coord)*.976)*.25;
      vec4 finish=textureGrad(sheet,tile,dFdx(coord)*.244,dFdy(coord)*.244);
      if(kind>0.){
        float glass=clamp((1.-finish.a)*2.08,0.,1.);
        vec3 tint=diffuseColor.rgb;
        if(kind<6. || kind>10.){
          float trim=smoothstep(.16,.36,finish.r-finish.b)*smoothstep(.79,.975,finish.r);
          tint=mix(tint,vec3(1.),max(trim, max(glass,1.-smoothstep(.13,.25,finish.r))));
        }
        diffuseColor.rgb=finish.rgb*tint;
        float room=fract(sin(dot(floor(coord)+vBay.w, vec2(37.17,17.91)))*995.41);
        totalEmissiveRadiance += dusk * glass * step(.38,room) * mix(vec3(1.,.43,.12),vec3(1.,.84,.49),room);
      }
    `,
      )
  }
  return material
}

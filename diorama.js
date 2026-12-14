import { width, depth, margin,mapWest,mapNorth } from './world.js'
import * as T from 'three'
import { dusk } from './materials'

// A cutaway model keeps the survey boundary explicit without inventing streets.
export function diorama(scene) {
  let y = -0.05
  for (const [height, color, inset] of [
    [2.4, '#639655', 0],
    [2, '#79553f', 0],
    [9, '#b88058', 0.1],
    [2.5, '#e2b17b', 0.1],
    [15, '#9c6449', 0.1],
    [5, '#754b3d', 0.1],
    [3, '#ecdbc3', -1],
    [10, '#284866', -1],
    [5, '#172f49', 1],
  ]) {
    const slab = new T.Mesh(
      new T.BoxGeometry(width - 2 * inset, height, depth - 2 * inset),
      new T.MeshLambertMaterial({ color }),
    )
    slab.position.set(mapWest + width / 2 - margin, y - height / 2, mapNorth+depth / 2 - margin)
    y -= height
    scene.add(slab)
  }
  const sky = new T.ShaderMaterial({
    uniforms: { night: dusk, sky: { value: scene.background }, span: { value: 500 } },
    vertexShader: `
      varying vec2 ground;
      varying float screenY;
      void main(){
        ground=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        screenY=gl_Position.y;
      }`,
    fragmentShader: `
      varying vec2 ground;
      varying float screenY;
      uniform float night,span;
      uniform vec3 sky;
      void main(){
        vec2 q=abs(ground-vec2(8.,18.))-vec2(${width / 2},${depth / 2});
        float d=length(max(q,vec2(0.)))+min(max(q.x,q.y),0.);
        float blur=max(45.,span*.056);
        float shadow=.42*(1.-smoothstep(-blur*.6,blur,d))+.18*exp(-max(0.,d)/(blur*2.));
        vec3 light=mix(vec3(.38,.64,.84),vec3(.81,.91,.98),screenY*.5+.5);
        vec3 dark=mix(vec3(.009,.021,.057),vec3(.052,.104,.196),screenY*.5+.5);
        vec3 col=mix(mix(light,dark,night),sky,.14);
        vec2 grid=abs(fract(ground/100.+.5)-.5)/max(fwidth(ground/100.),vec2(.00001));
        col+=.053*(1.-smoothstep(.0,1.,min(grid.x,grid.y)))*(1.-night*.9);
        gl_FragColor=vec4(col*(1.-shadow),1.);
        #include <colorspace_fragment>
      }`,
  })
  const backdrop = new T.Mesh(new T.PlaneGeometry(34000, 34000).rotateX(-Math.PI / 2), sky)
  backdrop.position.set(mapWest + width / 2 - margin, y - 14, mapNorth+depth / 2 - margin)
  backdrop.onBeforeRender = (_, s, cam) => (sky.uniforms.span.value = cam.top - cam.bottom)
  scene.add(backdrop)
  scene.fog = new T.Fog(0xddeef8, 4250, 5700)
}

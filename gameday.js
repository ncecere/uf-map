import * as T from 'three'
export function gameDay(scene, seats) {
  const group = new T.Group()
  group.name = 'gameDay'
  group.visible = false
  const crowd = new T.InstancedMesh(
    new T.BoxGeometry(0.57, 0.91, 0.53),
    new T.MeshLambertMaterial(),
    seats.length,
  )
  const matrix = new T.Matrix4(),
    color = new T.Color()
  seats.forEach(([x, y, z], i) => {
    const r = Math.abs(Math.sin(i * 321.27) * 941.23) % 1
    crowd.setMatrixAt(i, matrix.makeTranslation(x, y + 0.44, z))
    crowd.setColorAt(
      i,
      color.set(r < 0.43 ? '#fa4616' : r < 0.81 ? '#163bb7' : r < 0.92 ? '#fff7ed' : '#ef8237'),
    )
  })
  group.add(crowd)
  const cloth = new T.PlaneGeometry(5.5, 3, 12, 2).translate(2.75, 0, 0)
  const phase = { value: 0 }
  for (let i = 0; i < 8; i++) {
    const pole = new T.Mesh(
      new T.CylinderGeometry(0.09, 0.13, 7, 6),
      new T.MeshLambertMaterial({ color: '#dbdbd7' }),
    )
    pole.position.set(2503 + (i < 4 ? -46 : 23) + (i % 4) * 6, 42.5, 390)
    const mat = new T.MeshLambertMaterial({ color: i % 2 ? '#fa4616' : '#0021a5', side: T.DoubleSide })
    mat.onBeforeCompile = (s) => {
      s.uniforms.phase = phase
      s.vertexShader =
        'uniform float phase;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          `
      #include <begin_vertex>
      transformed.z+=position.x*.14*sin(position.x*1.5-phase);
      transformed.y-=.04*position.x;`,
        )
    }
    const flag = new T.Mesh(cloth, mat)
    flag.position.copy(pole.position)
    flag.position.y += 2
    group.add(pole, flag)
  }
  crowd.onBeforeRender = () => {
    if (document.querySelector('#activity').checked) phase.value = performance.now() * 0.004
  }
  scene.add(group)
}

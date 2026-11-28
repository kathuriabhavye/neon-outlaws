import * as THREE from 'three'

/**
 * @param {HTMLDivElement} mount
 * @param {string[]} land
 * @param {number} initialAngle
 * @param {import('../types').District} initialDistrict
 */
export function createTerrain(mount, land, initialAngle, initialDistrict) {
  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#100e20')
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100)
  const city = new THREE.Group()
  scene.add(city)
  /** @param {number} x @param {number} y */
  const project = (x, y) => [(x - 400) / 54, (y - 230) / 54]
  const surface = new THREE.MeshStandardMaterial({ color: '#61517b', roughness: 0.82 })
  const geometries = new Set()
  land.forEach((coords, index) => {
    const shape = new THREE.Shape()
    coords
      .split(' ')
      .map((point) => point.split(',').map(Number))
      .forEach(([x, y], i) => {
        const [px, pz] = project(x, y)
        if (i === 0) shape.moveTo(px, -pz)
        else shape.lineTo(px, -pz)
      })
    shape.closePath()
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.21 + index * 0.06, bevelEnabled: false })
    geometries.add(geometry)
    const mesh = new THREE.Mesh(geometry, surface)
    mesh.rotation.x = -Math.PI / 2
    city.add(mesh)
  })
  const grid = new THREE.GridHelper(17, 24, 0x624168, 0x29233d)
  city.add(grid)

  const buildings = [
    [48, 26],
    [54, 33],
    [57, 38],
    [55, 52],
    [61, 55],
    [48, 64],
    [49, 75],
    [51, 69],
    [73, 27],
    [78, 43],
    [77, 52],
    [75, 60],
    [28, 55],
    [30, 61],
    [23, 62],
    [52, 28],
    [50, 39],
    [58, 41],
    [58, 48],
    [56, 55],
    [75, 48],
  ]
  const buildingGeo = new THREE.BoxGeometry(0.24, 1, 0.28)
  const buildingMat = new THREE.MeshStandardMaterial({ color: '#d28abc', roughness: 0.44 })
  geometries.add(buildingGeo)
  buildings.forEach(([x, y], i) => {
    const [px, pz] = project(x * 8, y * 4.6)
    const block = new THREE.Mesh(buildingGeo, buildingMat)
    block.scale.y = 0.16 + (i % 5) * (x > 40 && x < 65 ? 0.15 : 0.055)
    block.position.set(px, 0.3 + block.scale.y / 2, pz)
    city.add(block)
  })

  const marker = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.7, 16),
    new THREE.MeshBasicMaterial({ color: '#ff3d81' }),
  )
  geometries.add(marker.geometry)
  marker.rotation.z = Math.PI
  city.add(marker)
  scene.add(new THREE.HemisphereLight('#f2b9f5', '#262132', 2.5))
  const sun = new THREE.DirectionalLight('#ff895f', 2.6)
  sun.position.set(3, 9, -6)
  scene.add(sun)

  let angle = initialAngle
  let district = initialDistrict
  mount.append(renderer.domElement)
  renderer.domElement.setAttribute('aria-hidden', 'true')
  function render() {
    const [x, z] = project(district.position[0] * 8, district.position[1] * 4.6)
    marker.position.set(x, 1.47, z)
    camera.position.set(Math.sin(angle) * 11, 9.5, Math.cos(angle) * 11)
    camera.lookAt(0, 0, 0)
    renderer.render(scene, camera)
  }
  const resize = new ResizeObserver(() => {
    const w = mount.clientWidth,
      h = mount.clientHeight
    if (!w || !h) return
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
    render()
  })
  resize.observe(mount)

  return {
    /** @param {number} orbit @param {import('../types').District} place */
    draw(orbit, place) {
      angle = orbit
      district = place
      render()
    },
    dispose() {
      resize.disconnect()
      geometries.forEach((geometry) => geometry.dispose())
      surface.dispose()
      buildingMat.dispose()
      marker.material.dispose()
      grid.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}

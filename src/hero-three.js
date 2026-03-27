import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { Line2 } from 'three/addons/lines/Line2.js'
import { LineGeometry } from 'three/addons/lines/LineGeometry.js'
import { LineMaterial } from 'three/addons/lines/LineMaterial.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'

export function initHeroThree(container) {
  if (!container) {
    return () => {}
  }

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x000000)

  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  )
  camera.position.set(0, 0, 35)

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  container.appendChild(renderer.domElement)

  const directionalLight = new THREE.DirectionalLight(0xffffff, 4.0)
  directionalLight.position.set(-30, 30, 20)
  scene.add(directionalLight)

  const celestialSystem = new THREE.Group()
  scene.add(celestialSystem)
  celestialSystem.rotation.set(0.4, 0.5, 0)

  const sphereGeometry = new THREE.SphereGeometry(15.6, 32, 32)
  const sphereMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    wireframe: true,
    transparent: true,
    opacity: 0.12,
    side: THREE.DoubleSide,
  })
  const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial)
  celestialSystem.add(sphere)

  const ringMaterials = []

  const createRingMaterial = (opacity = 0.22) => {
    const material = new LineMaterial({
      color: 0xeaf2ff,
      transparent: true,
      opacity,
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
      linewidth: 0.42,
    })
    material.resolution.set(window.innerWidth, window.innerHeight)
    ringMaterials.push(material)
    return material
  }

  function createSingleTrack(radius, renderOrder = 0) {
    const trackGroup = new THREE.Group()
    const curve = new THREE.EllipseCurve(0, 0, radius, radius, 0, Math.PI * 2, false, 0)
    const points = curve.getPoints(420)
    const positions = []

    points.forEach((point) => {
      positions.push(point.x, point.y, 0)
    })

    const geometry = new LineGeometry()
    geometry.setPositions(positions)

    const line = new Line2(geometry, createRingMaterial(0.24))
    line.computeLineDistances()
    line.renderOrder = renderOrder
    trackGroup.add(line)

    return trackGroup
  }

  const sharedRadius = 21.4

  const track1Group = createSingleTrack(sharedRadius, 1)
  track1Group.rotation.x = Math.PI / 2
  celestialSystem.add(track1Group)

  const track2Group = createSingleTrack(sharedRadius, 2)
  celestialSystem.add(track2Group)

  const starGeometry = new THREE.SphereGeometry(0.12, 16, 16)
  const starMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff })

  const satellitePivot1 = new THREE.Group()
  satellitePivot1.rotation.copy(track1Group.rotation)
  celestialSystem.add(satellitePivot1)

  const littleStar1 = new THREE.Mesh(starGeometry, starMaterial)
  littleStar1.position.set(sharedRadius, 0, 0)
  satellitePivot1.add(littleStar1)

  const satellitePivot2 = new THREE.Group()
  satellitePivot2.rotation.copy(track2Group.rotation)
  celestialSystem.add(satellitePivot2)

  const littleStar2 = new THREE.Mesh(starGeometry, starMaterial)
  littleStar2.position.set(sharedRadius, 0, 0)
  satellitePivot2.add(littleStar2)

  const floatingStarsCount = 420
  const floatingStarsGeometry = new THREE.BufferGeometry()
  const floatingPositions = new Float32Array(floatingStarsCount * 3)
  const floatingSizes = new Float32Array(floatingStarsCount)
  const floatingPhases = new Float32Array(floatingStarsCount)
  const floatingSpeeds = new Float32Array(floatingStarsCount)
  const floatingDrifts = new Float32Array(floatingStarsCount)

  for (let index = 0; index < floatingStarsCount; index += 1) {
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(THREE.MathUtils.randFloatSpread(2))
    const radius = THREE.MathUtils.lerp(17.8, 27.2, Math.pow(Math.random(), 0.7))
    const sinPhi = Math.sin(phi)

    floatingPositions[index * 3] = radius * sinPhi * Math.cos(theta)
    floatingPositions[index * 3 + 1] = radius * Math.cos(phi)
    floatingPositions[index * 3 + 2] = radius * sinPhi * Math.sin(theta)
    floatingSizes[index] = THREE.MathUtils.lerp(0.35, 1.05, Math.random())
    floatingPhases[index] = Math.random() * Math.PI * 2
    floatingSpeeds[index] = THREE.MathUtils.lerp(0.45, 1.15, Math.random())
    floatingDrifts[index] = THREE.MathUtils.lerp(0.12, 0.48, Math.random())
  }

  floatingStarsGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(floatingPositions, 3)
  )
  floatingStarsGeometry.setAttribute('size', new THREE.BufferAttribute(floatingSizes, 1))
  floatingStarsGeometry.setAttribute(
    'phase',
    new THREE.BufferAttribute(floatingPhases, 1)
  )
  floatingStarsGeometry.setAttribute(
    'speed',
    new THREE.BufferAttribute(floatingSpeeds, 1)
  )
  floatingStarsGeometry.setAttribute(
    'drift',
    new THREE.BufferAttribute(floatingDrifts, 1)
  )

  const floatingStarsUniforms = {
    time: { value: 0 },
  }

  const floatingStarsMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: floatingStarsUniforms,
    vertexShader: `
      uniform float time;
      attribute float size;
      attribute float phase;
      attribute float speed;
      attribute float drift;
      varying float vAlpha;

      void main() {
        vec3 p = position;
        vec3 dir = normalize(position);

        p += dir * sin(time * 0.6 * speed + phase) * drift * 1.4;
        p.x += cos(time * 0.38 * speed + phase * 1.7) * drift * 1.1;
        p.y += sin(time * 0.44 * speed + phase * 1.3) * drift * 0.95;
        p.z += cos(time * 0.31 * speed + phase * 2.1) * drift * 0.9;

        float pulse = 0.25 + 0.75 * (0.5 + 0.5 * sin(time * speed * 1.6 + phase * 3.0));
        vAlpha = pulse;

        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = size * (265.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying float vAlpha;

      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float dist = length(uv);
        float core = smoothstep(0.22, 0.0, dist);
        float glow = smoothstep(0.5, 0.0, dist);
        float alpha = (core * 0.7 + glow * 0.35) * vAlpha;
        vec3 color = mix(vec3(0.62, 0.77, 0.98), vec3(1.0), vAlpha * 0.6);
        gl_FragColor = vec4(color, alpha);
      }
    `,
  })

  const floatingStars = new THREE.Points(
    floatingStarsGeometry,
    floatingStarsMaterial
  )
  celestialSystem.add(floatingStars)

  const starsGeometry = new THREE.BufferGeometry()
  const starsCount = 15000
  const posArray = new Float32Array(starsCount * 3)

  for (let index = 0; index < starsCount * 3; index += 1) {
    posArray[index] = (Math.random() - 0.5) * 600
  }

  starsGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3))
  const starsMaterial = new THREE.PointsMaterial({
    size: 0.05,
    color: 0xffffff,
    transparent: true,
    opacity: 0.5,
  })
  const starMesh = new THREE.Points(starsGeometry, starsMaterial)
  scene.add(starMesh)

  const renderScene = new RenderPass(scene, camera)
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    1.2,
    0.6,
    0.1
  )
  const composer = new EffectComposer(renderer)
  composer.addPass(renderScene)
  composer.addPass(bloomPass)

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableZoom = false
  controls.enablePan = false
  controls.enableDamping = true
  controls.dampingFactor = 0.05

  let frameId = 0

  function animate() {
    frameId = window.requestAnimationFrame(animate)

    floatingStarsUniforms.time.value += 0.016
    celestialSystem.rotation.y += 0.0005
    celestialSystem.rotation.x += 0.0002
    satellitePivot1.rotation.z -= 0.006
    satellitePivot2.rotation.z += 0.004
    floatingStars.rotation.y -= 0.0007
    floatingStars.rotation.z += 0.00025
    starMesh.rotation.y -= 0.0001

    controls.update()
    composer.render()
  }

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(window.innerWidth, window.innerHeight)
    composer.setSize(window.innerWidth, window.innerHeight)
    ringMaterials.forEach((material) => {
      material.resolution.set(window.innerWidth, window.innerHeight)
    })
  }

  animate()
  window.addEventListener('resize', onResize)

  return () => {
    window.cancelAnimationFrame(frameId)
    window.removeEventListener('resize', onResize)
    controls.dispose()
    composer.dispose()
    renderer.dispose()

    scene.traverse((object) => {
      if (object.geometry) {
        object.geometry.dispose()
      }

      if (object.material) {
        if (Array.isArray(object.material)) {
          object.material.forEach((material) => material.dispose())
        } else {
          object.material.dispose()
        }
      }
    })

    while (container.firstChild) {
      container.removeChild(container.firstChild)
    }
  }
}

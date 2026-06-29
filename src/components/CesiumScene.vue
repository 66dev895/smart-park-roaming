<template>
  <div class="cesium-container" ref="cesiumContainer">
    <!-- Walk mode hint -->
    <div v-if="store.mode === 'walk'" class="walk-hint">
      WASD 移动 | Q/E 升降 | 鼠标控制视角 | 滚轮调整速度
    </div>
    <!-- Cruise hint -->
    <div v-if="store.mode === 'cruise'" class="cruise-hint">
      🚁 自动巡航中... | <button @click="stopCruise">停止巡航</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRoamingStore } from '../stores/roaming'

const Cesium = window.Cesium
if (!Cesium) {
  console.error('Cesium not loaded! Check CDN in index.html')
}

const store = useRoamingStore()
const cesiumContainer = ref(null)

let viewer = null
let weatherStage = null
let cruiseHandler = null
let walkHandler = null
let poiEntities = []
let boundaryEntity = null

onMounted(async () => {
  await nextTick()
  initViewer()
  setupPOIs()
  setupBoundary()
  setupWeather()
})

onBeforeUnmount(() => {
  viewer?.destroy()
})

// === Viewer Init ===
function initViewer() {
  if (!Cesium) return

  // Use a default access token (free ion token - user should replace with their own)
  Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJlYWE1OWUxNy1mMWZiLTQzYjYtYTQ0OS1jMWUxZGNjYTYxYzIiLCJpZCI6NTc3MzMsImlhdCI6MTYyNzg0NTE4Mn0.XcKpgANiY19MC4bdFUXMVEBToBmqS8kuYpUlxJHYZxk'

  viewer = new Cesium.Viewer(cesiumContainer.value, {
    animation: false,
    timeline: false,
    homeButton: true,
    sceneModePicker: false,
    navigationHelpButton: false,
    fullscreenButton: false,
    geocoder: false,
    infoBox: false,
    selectionIndicator: false,
    baseLayerPicker: false,
    sceneMode: Cesium.SceneMode.SCENE3D,
    terrain: Cesium.Terrain.fromWorldTerrain(),
  })

  // Enable OSM Buildings
  viewer.scene.primitives.add(Cesium.createOsmBuildings())

  // Set initial camera to Beijing area (park area)
  viewer.camera.flyTo({
    destination: Cesium.Cartesian3.fromDegrees(116.3950, 39.9065, 800),
    orientation: { heading: Cesium.Math.toRadians(-30), pitch: Cesium.Math.toRadians(-25) }
  })

  // Sky atmosphere
  viewer.scene.globe.enableLighting = true
  viewer.scene.skyAtmosphere.show = true

  // Update time
  updateTimeOfDay()
}

// === POI Markers ===
function setupPOIs() {
  store.poiMarkers.forEach(poi => {
    const entity = viewer.entities.add({
      position: Cesium.Cartesian3.fromDegrees(poi.lng, poi.lat, poi.alt + 2),
      billboard: {
        image: createPinCanvas(poi.icon || '📍'),
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
        heightReference: Cesium.HeightReference.RELATIVE_TO_GROUND,
        scale: 0.6,
      },
      label: {
        text: poi.name,
        font: '12px Microsoft YaHei',
        fillColor: Cesium.Color.WHITE,
        outlineColor: Cesium.Color.BLACK,
        outlineWidth: 2,
        verticalOrigin: Cesium.VerticalOrigin.TOP,
        pixelOffset: new Cesium.Cartesian2(0, -8),
        heightReference: Cesium.HeightReference.RELATIVE_TO_GROUND,
      },
      id: poi.id,
      description: poi.desc,
    })
    poiEntities.push(entity)

    // Click handler
    entity._clickHandler = viewer.screenSpaceEventHandler.getInputAction(Cesium.ScreenSpaceEventType.LEFT_CLICK)
  })

  viewer.screenSpaceEventHandler.setInputAction((click) => {
    const picked = viewer.scene.pick(click.position)
    if (Cesium.defined(picked) && picked.id && picked.id.id) {
      store.selectPOI(picked.id.id)
    }
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK)
}

function createPinCanvas(icon) {
  const canvas = document.createElement('canvas')
  canvas.width = 32
  canvas.height = 40
  const ctx = canvas.getContext('2d')
  ctx.font = '22px serif'
  ctx.textAlign = 'center'
  ctx.fillText(icon, 16, 28)
  return canvas.toDataURL()
}

// === Park Boundary ===
function setupBoundary() {
  // Sample park boundary polygon (Beijing area)
  const coords = [
    [116.3890, 39.9035], [116.3980, 39.9035],
    [116.3980, 39.9090], [116.3890, 39.9090],
  ]
  viewer.entities.add({
    polygon: {
      hierarchy: Cesium.Cartesian3.fromDegreesArray(coords.flat()),
      material: Cesium.Color.TRANSPARENT,
      outline: true,
      outlineColor: Cesium.Color.fromCssColorString('#22c55e'),
      outlineWidth: 3,
    },
    label: {
      text: '智慧园区边界',
      font: '14px Microsoft YaHei',
      fillColor: Cesium.Color.fromCssColorString('#22c55e'),
      outlineColor: Cesium.Color.BLACK,
      outlineWidth: 1,
    },
    position: Cesium.Cartesian3.fromDegrees(116.3935, 39.9095),
  })

  // Ground overlay for park area
  const parkArea = [
    116.3895, 39.9040, 116.3975, 39.9040,
    116.3975, 39.9085, 116.3895, 39.9085,
  ]
  viewer.entities.add({
    polygon: {
      hierarchy: Cesium.Cartesian3.fromDegreesArray(parkArea),
      material: Cesium.Color.fromCssColorString('#22c55e').withAlpha(0.15),
      classificationType: Cesium.ClassificationType.TERRAIN,
    }
  })
}

// === Weather Effects ===
function setupWeather() {
  // We'll use the PostProcessStage collection
  // Rain effect
  const rainFS = `
    uniform sampler2D colorTexture;
    varying vec2 v_textureCoordinates;
    float hash(vec2 p) { return fract(1e4 * sin(17.0 * p.x + p.y * 0.1) * (0.1 + abs(sin(p.y * 13.0 + p.x)))); }
    void main(void) {
      vec4 color = texture2D(colorTexture, v_textureCoordinates);
      float r = hash(floor(v_textureCoordinates * vec2(100.0, 50.0) + czm_frameNumber * 0.5));
      if (r < 0.02) color = mix(color, vec4(0.6, 0.7, 0.8, 1.0), 0.5);
      gl_FragColor = color;
    }
  `
  const snowFS = `
    uniform sampler2D colorTexture;
    varying vec2 v_textureCoordinates;
    float hash(vec2 p) { return fract(1e4 * sin(17.0 * p.x + p.y * 0.1) * (0.1 + abs(sin(p.y * 13.0 + p.x)))); }
    void main(void) {
      vec4 color = texture2D(colorTexture, v_textureCoordinates);
      float r = hash(floor(v_textureCoordinates * vec2(80.0, 40.0) + czm_frameNumber * 0.3));
      if (r < 0.015) color = mix(color, vec4(1.0, 1.0, 1.0, 0.9), 0.7);
      gl_FragColor = color;
    }
  `
  const fogFS = `
    uniform sampler2D colorTexture;
    varying vec2 v_textureCoordinates;
    void main(void) {
      vec4 color = texture2D(colorTexture, v_textureCoordinates);
      float d = distance(v_textureCoordinates, vec2(0.5));
      color = mix(color, vec4(0.8, 0.85, 0.9, 1.0), d * 0.6);
      gl_FragColor = color;
    }
  `

  // Re-apply weather when it changes
  watch(() => store.weather, (w) => {
    // Remove old weather
    if (weatherStage) {
      viewer.scene.postProcessStages.remove(weatherStage)
      weatherStage = null
    }

    let fs = null
    if (w === 'rain') fs = rainFS
    else if (w === 'snow') fs = snowFS
    else if (w === 'fog') fs = fogFS

    if (fs) {
      weatherStage = viewer.scene.postProcessStages.add(
        new Cesium.PostProcessStage({ fragmentShader: fs })
      )
    }
  })
}

// === Walk Mode ===
watch(() => store.mode, async (m) => {
  // Clean up previous mode
  if (cruiseHandler) { cruiseHandler(); cruiseHandler = null }
  if (walkHandler) { walkHandler(); walkHandler = null }

  if (m === 'walk') {
    walkHandler = setupWalkMode()
  } else if (m === 'cruise') {
    startCruise()
  } else {
    // Orbit mode - re-enable default controls
    viewer.scene.screenSpaceCameraController.enableRotate = true
    viewer.scene.screenSpaceCameraController.enableTranslate = true
    viewer.scene.screenSpaceCameraController.enableZoom = true
    viewer.scene.screenSpaceCameraController.enableTilt = true
  }
})

function setupWalkMode() {
  // Disable default camera controls
  const controller = viewer.scene.screenSpaceCameraController
  controller.enableRotate = false
  controller.enableTranslate = false
  controller.enableZoom = false
  controller.enableTilt = false

  const keys = {}
  const canvas = viewer.canvas
  canvas.setAttribute('tabindex', '0')

  function onKeyDown(e) { keys[e.key.toLowerCase()] = true }
  function onKeyUp(e) { keys[e.key.toLowerCase()] = false }
  let yaw = 0, pitch = 0
  let mouseDown = false

  function onMouseDown(e) { mouseDown = true }
  function onMouseUp(e) { mouseDown = false }
  function onMouseMove(e) {
    if (!mouseDown) return
    yaw -= e.movementX * 0.002
    pitch -= e.movementY * 0.002
    pitch = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, pitch))
  }

  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  canvas.addEventListener('mousedown', onMouseDown)
  canvas.addEventListener('mouseup', onMouseUp)
  canvas.addEventListener('mousemove', onMouseMove)

  // Lock pointer on click
  canvas.addEventListener('click', () => canvas.requestPointerLock())

  // Walk update loop
  let lastTime = Date.now()
  const walkInterval = setInterval(() => {
    if (store.mode !== 'walk') return
    const now = Date.now()
    const dt = (now - lastTime) / 1000
    lastTime = now

    const camera = viewer.camera
    const speed = store.speed * dt

    const forward = camera.direction.clone()
    forward.z = 0
    Cesium.Cartesian3.normalize(forward, forward)

    const right = new Cesium.Cartesian3()
    Cesium.Cartesian3.cross(forward, Cesium.Cartesian3.UNIT_Z, right)
    Cesium.Cartesian3.normalize(right, right)

    const move = new Cesium.Cartesian3()
    if (keys['w']) Cesium.Cartesian3.add(move, forward, move)
    if (keys['s']) Cesium.Cartesian3.subtract(move, forward, move)
    if (keys['a']) Cesium.Cartesian3.subtract(move, right, move)
    if (keys['d']) Cesium.Cartesian3.add(move, right, move)

    if (!Cesium.Cartesian3.equals(move, Cesium.Cartesian3.ZERO)) {
      Cesium.Cartesian3.normalize(move, move)
      Cesium.Cartesian3.multiplyByScalar(move, speed, move)
      camera.position = Cesium.Cartesian3.add(camera.position, move, new Cesium.Cartesian3())
    }

    // Height adjustment
    if (keys['q']) camera.position.z -= speed
    if (keys['e']) camera.position.z += speed

    // Apply rotation (simplified)
    if (mouseDown) {
      const heading = camera.heading + yaw
      camera.setView({
        destination: camera.position,
        orientation: { heading, pitch: camera.pitch + pitch, roll: 0 }
      })
    }
    yaw = 0; pitch = 0
  }, 16)

  return () => {
    clearInterval(walkInterval)
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('keyup', onKeyUp)
    canvas.removeEventListener('mousedown', onMouseDown)
    canvas.removeEventListener('mouseup', onMouseUp)
    canvas.removeEventListener('mousemove', onMouseMove)
  }
}

function startCruise() {
  const route = store.activeRoute
  if (!route || !route.waypoints.length) return

  let wpIndex = 0
  const interval = setInterval(() => {
    if (store.mode !== 'cruise') {
      clearInterval(interval)
      return
    }
    const wp = route.waypoints[wpIndex]
    viewer.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(wp.lng, wp.lat, wp.alt),
      orientation: { heading: Cesium.Math.toRadians(-30), pitch: Cesium.Math.toRadians(-20) },
      duration: 2,
    })
    wpIndex = (wpIndex + 1) % route.waypoints.length
  }, 3000)

  cruiseHandler = () => clearInterval(interval)
}

function stopCruise() {
  store.setMode('orbit')
}

// === Time of Day ===
watch(() => store.timeOfDay, updateTimeOfDay)

function updateTimeOfDay() {
  if (!viewer) return
  const hour = store.timeOfDay
  // Map 0-24 to Cesium clock
  viewer.clock.currentTime = Cesium.JulianDate.fromDate(new Date(2024, 6, 15, hour, 0, 0))
  // Adjust light
  const base = 0.1 + Math.sin((hour - 6) / 14 * Math.PI) * 0.9
  viewer.scene.light.intensity = Math.max(0.2, base * 3)
}
</script>

<style scoped>
.cesium-container {
  width: 100%; height: 100%; position: relative;
}

.walk-hint, .cruise-hint {
  position: absolute; top: 12px; left: 50%; transform: translateX(-50%);
  background: rgba(0,0,0,0.8); color: #fff; padding: 8px 16px;
  border-radius: 8px; font-size: 13px; z-index: 5;
  button {
    background: #ef4444; border: none; color: #fff;
    padding: 2px 8px; border-radius: 4px; cursor: pointer; margin-left: 8px;
  }
}
</style>

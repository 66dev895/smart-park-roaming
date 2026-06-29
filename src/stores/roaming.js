import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useRoamingStore = defineStore('roaming', () => {
  // Roaming state
  const mode = ref('orbit') // 'orbit' | 'walk' | 'cruise'
  const weather = ref('clear') // 'clear' | 'rain' | 'snow' | 'fog'
  const timeOfDay = ref(12) // 0-24
  const speed = ref(3) // walk speed m/s
  const selectedPOI = ref(null)
  const activeFloor = ref(0) // For floor switching in a building

  // Cruise waypoints (park tour route)
  const cruiseRoutes = ref([
    {
      name: '领导参观路线',
      waypoints: [
        { lng: 116.3912, lat: 39.9070, alt: 60, name: '园区入口' },
        { lng: 116.3930, lat: 39.9075, alt: 50, name: '中心广场' },
        { lng: 116.3950, lat: 39.9078, alt: 45, name: '研发大楼' },
        { lng: 116.3965, lat: 39.9068, alt: 40, name: '景观湖' },
        { lng: 116.3948, lat: 39.9058, alt: 50, name: '展示中心' },
      ]
    },
    {
      name: '安防巡逻路线',
      waypoints: [
        { lng: 116.3905, lat: 39.9062, alt: 30, name: '西北角' },
        { lng: 116.3970, lat: 39.9065, alt: 30, name: '东北角' },
        { lng: 116.3968, lat: 39.9048, alt: 30, name: '东南角' },
        { lng: 116.3902, lat: 39.9045, alt: 30, name: '西南角' },
      ]
    }
  ])
  const activeRouteIndex = ref(0)

  // POI markers
  const poiMarkers = ref([
    { id: 'entrance', name: '园区主入口', lng: 116.3912, lat: 39.9070, alt: 10, icon: '🏛️', desc: '园区正门，访客登记处', stats: { visitors: 328, temp: '24°C' } },
    { id: 'rd', name: '研发中心A座', lng: 116.3950, lat: 39.9078, alt: 10, icon: '🏢', desc: '核心技术研发办公楼，12层', stats: { employees: 560, rooms: 48 }, floors: ['B1-停车场', 'F1-大堂/展厅', 'F2-F4-研发部', 'F5-F7-实验室', 'F8-F12-办公区'] },
    { id: 'lake', name: '中央景观湖', lng: 116.3965, lat: 39.9068, alt: 10, icon: '🌊', desc: '面积 5000㎡，含喷泉和步道', stats: { area: '5000m²', depth: '2.5m' } },
    { id: 'expo', name: '智慧展厅', lng: 116.3948, lat: 39.9058, alt: 10, icon: '🏛️', desc: '智慧城市成果展示中心', stats: { capacity: 200, events: 12 } },
    { id: 'canteen', name: '员工餐厅', lng: 116.3935, lat: 39.9062, alt: 10, icon: '🍽️', desc: '可容纳 800 人同时就餐', stats: { seats: 800, hours: '7:00-20:00' } },
    { id: 'parking', name: '地下停车场', lng: 116.3925, lat: 39.9055, alt: 10, icon: '🅿️', desc: 'B1-B2 双层停车场，800 车位', stats: { total: 800, available: 342 } },
  ])

  const activeRoute = computed(() => cruiseRoutes.value[activeRouteIndex.value])
  const selectedPOIData = computed(() => poiMarkers.value.find(p => p.id === selectedPOI.value) || null)

  function setMode(m) { mode.value = m; if (m === 'walk') selectedPOI.value = null }
  function setWeather(w) { weather.value = w }
  function setTime(t) { timeOfDay.value = t }
  function setSpeed(s) { speed.value = s }
  function selectPOI(id) { selectedPOI.value = id }
  function setActiveFloor(f) { activeFloor.value = f }
  function nextRoute() { activeRouteIndex.value = (activeRouteIndex.value + 1) % cruiseRoutes.value.length }

  return {
    mode, weather, timeOfDay, speed, selectedPOI, activeFloor,
    cruiseRoutes, activeRouteIndex, poiMarkers,
    activeRoute, selectedPOIData,
    setMode, setWeather, setTime, setSpeed, selectPOI, setActiveFloor, nextRoute,
  }
})

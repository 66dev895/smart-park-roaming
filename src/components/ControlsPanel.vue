<template>
  <div class="controls-panel">
    <!-- Mode Switch -->
    <div class="panel-section">
      <h4>🗺️ 模式</h4>
      <div class="btn-group">
        <button :class="{ active: store.mode === 'orbit' }" @click="store.setMode('orbit')">🖱️ 轨道</button>
        <button :class="{ active: store.mode === 'walk' }" @click="store.setMode('walk')">🚶 漫游</button>
        <button :class="{ active: store.mode === 'cruise' }" @click="store.setMode('cruise')">🚁 巡航</button>
      </div>
    </div>

    <!-- Weather -->
    <div class="panel-section">
      <h4>🌤️ 天气</h4>
      <div class="btn-group">
        <button :class="{ active: store.weather === 'clear' }" @click="store.setWeather('clear')">☀️</button>
        <button :class="{ active: store.weather === 'rain' }" @click="store.setWeather('rain')">🌧️</button>
        <button :class="{ active: store.weather === 'snow' }" @click="store.setWeather('snow')">❄️</button>
        <button :class="{ active: store.weather === 'fog' }" @click="store.setWeather('fog')">🌫️</button>
      </div>
    </div>

    <!-- Time -->
    <div class="panel-section">
      <h4>🕐 时间 ({{ store.timeOfDay }}:00)</h4>
      <input type="range" min="0" max="24" :value="store.timeOfDay"
        @input="store.setTime(Number($event.target.value))" />
    </div>

    <!-- Cruise Route -->
    <div class="panel-section" v-if="store.mode === 'cruise'">
      <h4>🛣️ 路线</h4>
      <select @change="onRouteChange">
        <option v-for="(r, i) in store.cruiseRoutes" :key="i" :value="i" :selected="i === store.activeRouteIndex">
          {{ r.name }}
        </option>
      </select>
      <ul class="waypoint-list">
        <li v-for="(wp, i) in store.activeRoute.waypoints" :key="i">
          {{ i + 1 }}. {{ wp.name }}
        </li>
      </ul>
    </div>

    <!-- Speed (walk mode) -->
    <div class="panel-section" v-if="store.mode === 'walk'">
      <h4>🏃 速度: {{ store.speed }} m/s</h4>
      <input type="range" min="1" max="10" step="0.5" :value="store.speed"
        @input="store.setSpeed(Number($event.target.value))" />
    </div>
  </div>
</template>

<script setup>
import { useRoamingStore } from '../stores/roaming'
const store = useRoamingStore()

function onRouteChange(e) {
  store.activeRouteIndex = Number(e.target.value)
}
</script>

<style scoped>
.controls-panel {
  position: absolute; top: 12px; left: 12px; z-index: 5;
  width: 220px; max-height: calc(100vh - 60px); overflow-y: auto;
}

.panel-section {
  background: rgba(0,0,0,0.75);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 8px; padding: 10px; margin-bottom: 8px;
  backdrop-filter: blur(8px);
  h4 { font-size: 11px; color: #888; margin-bottom: 6px; text-transform: uppercase; }
}

.btn-group {
  display: flex; gap: 4px; flex-wrap: wrap;
  button {
    flex: 1; min-width: 40px; padding: 4px 6px;
    background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.1);
    color: #ccc; border-radius: 4px; cursor: pointer; font-size: 12px;
    transition: all .15s;
    &:hover { background: rgba(255,255,255,0.15); }
    &.active { background: rgba(59, 130, 246, 0.4); border-color: #3b82f6; color: #fff; }
  }
}

input[type=range] { width: 100%; accent-color: #3b82f6; margin-top: 4px; }
select {
  width: 100%; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.1);
  color: #ccc; padding: 4px 6px; border-radius: 4px; font-size: 12px; margin-bottom: 6px;
}

.waypoint-list {
  list-style: none; font-size: 11px; color: #999;
  li { padding: 2px 0; }
}
</style>

<template>
  <div id="roaming-app">
    <CesiumScene />

    <!-- Top-left: Mode controls -->
    <ControlsPanel />

    <!-- Top-right: POI info panel -->
    <POIPanel />

    <!-- Bottom: status bar -->
    <div class="status-bar">
      <span>模式: {{ modeLabel[store.mode] }}</span>
      <span>天气: {{ weatherLabel[store.weather] }}</span>
      <span>时间: {{ store.timeOfDay }}:00</span>
      <span v-if="store.mode === 'walk'">速度: {{ store.speed }} m/s</span>
      <span v-if="store.mode === 'cruise'">{{ store.activeRoute.name }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoamingStore } from './stores/roaming'
import CesiumScene from './components/CesiumScene.vue'
import ControlsPanel from './components/ControlsPanel.vue'
import POIPanel from './components/POIPanel.vue'

const store = useRoamingStore()

const modeLabel = { orbit: '🖱️ 轨道模式', walk: '🚶 步行漫游', cruise: '🚁 自动巡航' }
const weatherLabel = { clear: '☀️ 晴天', rain: '🌧️ 雨天', snow: '❄️ 雪天', fog: '🌫️ 雾天' }
</script>

<style lang="less" scoped>
#roaming-app {
  width: 100%; height: 100%; position: relative;
}

.status-bar {
  position: absolute; bottom: 0; left: 0; right: 0;
  display: flex; gap: 20px; padding: 6px 16px;
  background: rgba(0,0,0,0.7); color: #ccc; font-size: 12px;
  z-index: 10;
}
</style>

<template><div ref="el" class="cb-box-flat" :style="{ height: height + 'px' }" /></template>
<script setup>
import { ref, onMounted, watch, onBeforeUnmount } from 'vue'
import L from 'leaflet'
const props = defineProps({ sites: { type: Array, default: () => [] }, height: { type: Number, default: 520 }, colors: { type: Object, default: () => ({}) } })
const emit = defineEmits(['select'])
const el = ref(null); let map = null; let layer = null
function render() {
  if (!map) return
  if (layer) layer.remove()
  layer = L.layerGroup().addTo(map)
  for (const s of props.sites) {
    const m = L.circleMarker([s.lat, s.lon], {
      radius: Math.min(16, 4 + Math.sqrt(s.n) * 1.4), color: '#1A1A1A', weight: 1.2,
      fillColor: props.colors[s.category] || '#DA7C75', fillOpacity: 0.8,
    })
    m.bindPopup(`<b>${s.country || 'Site'}</b> (${s.lat.toFixed(2)}, ${s.lon.toFixed(2)})<br>${s.n} comparisons<br>${s.outcomes.join(', ')}<br><i>${s.papers.join(', ')}</i>`)
    m.on('click', () => emit('select', s))
    m.addTo(layer)
  }
}
onMounted(() => {
  map = L.map(el.value, { worldCopyJump: true, minZoom: 1 }).setView([20, 10], 2)

  const osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  })
  const light = L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    subdomains: 'abcd', maxZoom: 19,
  })

  osm.addTo(map) // default layer
  L.control.layers({ 'OpenStreetMap': osm, 'Light': light }, null, { position: 'topright' }).addTo(map)

  render()
})
watch(() => props.sites, render)
onBeforeUnmount(() => map && map.remove())
</script>
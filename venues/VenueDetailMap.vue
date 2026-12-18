<script setup>
import { ref, computed, watch, onMounted, onUnmounted, shallowRef, nextTick, getCurrentInstance } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { OFFER_COLORS } from './venueFilters.js'

const props = defineProps({
  /** Stored coordinates (DRAHT: centre of the postal code). Shown until the address is found, and when it is not. */
  lat: { type: Number, default: null },
  lon: { type: Number, default: null },
  /** Address text, one part per line: name, street, postal code and place. */
  address: { type: String, default: '' },
  /** Postal code, added to the address when the address text does not contain it. */
  zip: { type: String, default: '' },
  /** ISO country (de, at, ch): selects the postal-code rules of the search. */
  country: { type: String, default: '' },
  /**
   * FLOW's geocoding endpoint, e.g. `https://flow.hands-on-technology.org/api/geocode`.
   * Without it the map shows the stored coordinates only.
   */
  geocodeUrl: { type: String, default: '' },
  /** Show the address in a popup above the pin. */
  popup: { type: Boolean, default: false },
  /** ⋮ menu: open in Google/Apple Maps or OpenStreetMap, copy, share. */
  menu: { type: Boolean, default: true },
  /** Title when sharing the location (falls back to the first address line). */
  title: { type: String, default: '' },
  pinColor: { type: String, default: OFFER_COLORS.other },
})

/**
 * `resolved` reports the outcome of each search: `{ lat, lon, query, precision }` from
 * FLOW (precision: street, postal, city or text), or `null` when nothing was found.
 */
const emit = defineEmits(['resolved'])

/*
 * Texts. A host with vue-i18n can override each one with `venues.<name>`; without
 * vue-i18n (FLOW) or without the key the map uses its own German or English text.
 */
const TEXTS = {
  detailMapLabel: { de: 'Karte des Veranstaltungsorts', en: 'Map of the venue location' },
  detailNoMapCoords: { de: 'Für diesen Ort sind keine Kartenkoordinaten hinterlegt.', en: 'No map coordinates are stored for this venue.' },
  mapLoading: { de: 'Karte wird geladen…', en: 'Loading map…' },
  mapMenu: { de: 'Karten-Optionen', en: 'Map options' },
  mapOpenGoogle: { de: 'In Google Maps öffnen', en: 'Open in Google Maps' },
  mapOpenApple: { de: 'In Apple Karten öffnen', en: 'Open in Apple Maps' },
  mapOpenOsm: { de: 'Auf OpenStreetMap öffnen', en: 'Open on OpenStreetMap' },
  mapCopyCoords: { de: 'Koordinaten kopieren', en: 'Copy coordinates' },
  mapCopyAddress: { de: 'Adresse kopieren', en: 'Copy address' },
  mapShare: { de: 'Teilen', en: 'Share' },
  mapCopiedCoords: { de: 'Koordinaten kopiert', en: 'Coordinates copied' },
  mapCopiedAddress: { de: 'Adresse kopiert', en: 'Address copied' },
  mapCopyFailed: { de: 'Kopieren hat nicht geklappt', en: 'Could not copy' },
}

const globals = getCurrentInstance()?.appContext.config.globalProperties

function text(name) {
  const key = `venues.${name}`
  if (typeof globals?.$te === 'function' && globals.$te(key)) return globals.$t(key)
  const raw = globals?.$i18n?.locale
  const locale = String((raw && typeof raw === 'object' ? raw.value : raw) || document.documentElement.lang || 'de')
  return locale.toLowerCase().startsWith('en') ? TEXTS[name].en : TEXTS[name].de
}

const mapRoot = ref(null)
const menuButton = ref(null)
const menuEl = ref(null)
const mapInstance = shallowRef(null)
const markerLayer = shallowRef(null)
let resizeObserver = null
let geocodeAbort = null
let noticeTimer = null

/** Coordinates on the map: the stored ones first, then FLOW's hit. */
const resolvedLat = ref(null)
const resolvedLon = ref(null)
/** FLOW found the street, so the map may zoom in closer. */
const precise = ref(false)
const geocoding = ref(false)
const menuOpen = ref(false)
const menuStyle = ref({})
const notice = ref('')

const isAppleDevice = typeof navigator !== 'undefined' && /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent)
const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

const hasCoords = computed(() => {
  const lat = Number(resolvedLat.value)
  const lon = Number(resolvedLon.value)
  return resolvedLat.value != null && resolvedLon.value != null &&
    Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180
})

/** The address as FLOW gets it: the text, plus the postal code when the text lacks it. */
const fullAddress = computed(() => {
  const address = (props.address || '').trim()
  const zip = String(props.zip || '').trim()
  if (!zip || address.includes(zip)) return address
  return address ? `${address}\n${zip}` : zip
})

const hasMapSource = computed(() => hasCoords.value || Boolean(fullAddress.value))

function popupContent() {
  const el = document.createElement('div')
  el.className = 'venue-detail-map-popup'
  el.style.whiteSpace = 'pre-line'
  // textContent: the address comes from outside and must not be read as HTML.
  el.textContent = fullAddress.value
  return el
}

function syncMarker() {
  const map = mapInstance.value
  const layer = markerLayer.value
  if (!map || !layer) return
  layer.clearLayers()
  if (!hasCoords.value) return
  const lat = Number(resolvedLat.value)
  const lon = Number(resolvedLon.value)
  const marker = L.circleMarker([lat, lon], {
    radius: 14,
    color: '#fff',
    weight: 2,
    fillColor: props.pinColor || OFFER_COLORS.other,
    fillOpacity: 0.92,
  })
  marker.addTo(layer)
  // Street level only for a street hit; a postal-code centre stays at 14 so its inaccuracy does not show.
  map.setView([lat, lon], precise.value ? 16 : 14, { animate: false })
  if (props.popup && fullAddress.value) {
    marker.bindPopup(popupContent(), { offset: [0, -10] })
    marker.openPopup()
  }
  nextTick(() => map.invalidateSize({ animate: false }))
}

function useStoredCoords() {
  resolvedLat.value = props.lat
  resolvedLon.value = props.lon
  precise.value = false
}

async function geocodeAddress() {
  geocodeAbort?.abort()
  geocodeAbort = null

  const query = fullAddress.value
  if (!props.geocodeUrl || !query) {
    geocoding.value = false
    return
  }

  const abort = new AbortController()
  geocodeAbort = abort
  geocoding.value = true

  let hit = null
  try {
    const url = new URL(props.geocodeUrl, window.location.href)
    url.searchParams.set('address', query)
    const cc = (props.country || '').toLowerCase().trim()
    if (cc) url.searchParams.set('country', cc)
    const res = await fetch(url, { signal: abort.signal, headers: { Accept: 'application/json' } })
    if (res.ok) {
      const data = await res.json()
      const lat = Number(data?.lat)
      const lon = Number(data?.lon)
      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        hit = { lat, lon, query: data.query || query, precision: data.precision || '' }
      }
    }
  } catch (e) {
    if (e?.name === 'AbortError') return
  }
  if (abort.signal.aborted) return

  geocoding.value = false
  if (hit) {
    resolvedLat.value = hit.lat
    resolvedLon.value = hit.lon
    precise.value = hit.precision === 'street'
  } else {
    useStoredCoords()
  }
  syncMarker()
  emit('resolved', hit)
}

/* ── ⋮ menu ── */

function placeMenu() {
  const rect = menuButton.value?.getBoundingClientRect()
  if (!rect) return
  menuStyle.value = {
    top: `${Math.round(rect.bottom + 6)}px`,
    right: `${Math.round(window.innerWidth - rect.right)}px`,
  }
}

function menuItems() {
  return Array.from(menuEl.value?.querySelectorAll('button') || [])
}

async function openMenu() {
  placeMenu()
  menuOpen.value = true
  await nextTick()
  menuItems()[0]?.focus()
}

function closeMenu(returnFocus = false) {
  if (!menuOpen.value) return
  menuOpen.value = false
  if (returnFocus) menuButton.value?.focus()
}

function toggleMenu() {
  if (menuOpen.value) closeMenu()
  else openMenu()
}

function onPointerDown(e) {
  if (!menuOpen.value) return
  if (menuEl.value?.contains(e.target) || menuButton.value?.contains(e.target)) return
  closeMenu()
}

function onKeydown(e) {
  if (!menuOpen.value) return
  if (e.key === 'Escape' || e.key === 'Tab') {
    // Escape closes the menu only, not a dialog around the map.
    if (e.key === 'Escape') e.stopPropagation()
    e.preventDefault()
    closeMenu(true)
    return
  }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    const items = menuItems()
    const index = items.indexOf(document.activeElement)
    const step = e.key === 'ArrowDown' ? 1 : -1
    items[(index + step + items.length) % items.length]?.focus()
  }
}

function onViewportChange() {
  closeMenu()
}

const coordsText = computed(() => `${resolvedLat.value}, ${resolvedLon.value}`)
const googleUrl = computed(() => `https://www.google.com/maps/search/?api=1&query=${resolvedLat.value},${resolvedLon.value}`)

function openUrl(url) {
  window.open(url, '_blank', 'noopener')
  closeMenu()
}

function showNotice(message) {
  notice.value = message
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => { notice.value = '' }, 2000)
}

async function copy(value, done) {
  closeMenu(true)
  try {
    await navigator.clipboard.writeText(value)
    showNotice(text(done))
  } catch {
    showNotice(text('mapCopyFailed'))
  }
}

async function share() {
  closeMenu(true)
  const firstLine = fullAddress.value.split('\n')[0] || ''
  try {
    await navigator.share({ title: props.title || firstLine, text: fullAddress.value, url: googleUrl.value })
  } catch {
    /* cancelled */
  }
}

watch(menuOpen, (open) => {
  const method = open ? 'addEventListener' : 'removeEventListener'
  document[method]('pointerdown', onPointerDown, true)
  document[method]('keydown', onKeydown, true)
  window[method]('resize', onViewportChange)
  window[method]('scroll', onViewportChange, true)
})

watch(hasCoords, (has) => {
  if (!has) closeMenu()
})

/* ── lifecycle ── */

onMounted(() => {
  useStoredCoords()
  if (!mapRoot.value) return

  const map = L.map(mapRoot.value, {
    scrollWheelZoom: true,
    attributionControl: true,
  })
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map)
  markerLayer.value = L.layerGroup().addTo(map)
  mapInstance.value = map

  if (hasCoords.value) syncMarker()
  else map.setView([51.1, 10.4], 5)

  geocodeAddress()

  resizeObserver = new ResizeObserver(() => {
    map.invalidateSize({ animate: false })
    if (hasCoords.value) syncMarker()
  })
  if (mapRoot.value?.parentElement) resizeObserver.observe(mapRoot.value.parentElement)
})

watch(
  () => [props.lat, props.lon, props.address, props.zip, props.country, props.geocodeUrl],
  () => {
    useStoredCoords()
    syncMarker()
    geocodeAddress()
  },
)

watch(
  () => [props.pinColor, props.popup],
  () => syncMarker(),
)

onUnmounted(() => {
  geocodeAbort?.abort()
  geocodeAbort = null
  closeMenu()
  onMenuCleanup()
  clearTimeout(noticeTimer)
  resizeObserver?.disconnect()
  resizeObserver = null
  mapInstance.value?.remove()
  mapInstance.value = null
  markerLayer.value = null
})

function onMenuCleanup() {
  document.removeEventListener('pointerdown', onPointerDown, true)
  document.removeEventListener('keydown', onKeydown, true)
  window.removeEventListener('resize', onViewportChange)
  window.removeEventListener('scroll', onViewportChange, true)
}
</script>

<template>
  <div class="venue-detail-map-wrap liquid-surface-inner">
    <template v-if="hasMapSource">
      <div
        ref="mapRoot"
        class="venue-detail-map"
        role="img"
        :aria-label="text('detailMapLabel')"
      />
      <p v-if="!hasCoords" class="venue-detail-map-overlay">
        {{ geocoding ? text('mapLoading') : text('detailNoMapCoords') }}
      </p>
      <button
        v-if="menu && hasCoords"
        ref="menuButton"
        class="venue-detail-map-menu-btn"
        type="button"
        aria-haspopup="menu"
        :aria-expanded="menuOpen ? 'true' : 'false'"
        :aria-label="text('mapMenu')"
        :title="text('mapMenu')"
        @click="toggleMenu"
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" width="18" height="18" fill="currentColor">
          <circle cx="8" cy="3" r="1.5" />
          <circle cx="8" cy="8" r="1.5" />
          <circle cx="8" cy="13" r="1.5" />
        </svg>
      </button>
      <p v-if="notice" class="venue-detail-map-notice" role="status">{{ notice }}</p>
    </template>
    <p v-else class="venue-detail-map-empty">
      {{ text('detailNoMapCoords') }}
    </p>

    <Teleport to="body">
      <div
        v-if="menuOpen && hasCoords"
        ref="menuEl"
        class="venue-detail-map-menu"
        role="menu"
        :aria-label="text('mapMenu')"
        :style="menuStyle"
      >
        <button type="button" role="menuitem" @click="openUrl(googleUrl)">{{ text('mapOpenGoogle') }}</button>
        <button
          v-if="isAppleDevice"
          type="button"
          role="menuitem"
          @click="openUrl(`https://maps.apple.com/?q=${resolvedLat},${resolvedLon}`)"
        >{{ text('mapOpenApple') }}</button>
        <button
          type="button"
          role="menuitem"
          @click="openUrl(`https://www.openstreetmap.org/?mlat=${resolvedLat}&mlon=${resolvedLon}&zoom=16`)"
        >{{ text('mapOpenOsm') }}</button>
        <hr class="venue-detail-map-menu-divider" />
        <button type="button" role="menuitem" @click="copy(coordsText, 'mapCopiedCoords')">{{ text('mapCopyCoords') }}</button>
        <button
          v-if="fullAddress"
          type="button"
          role="menuitem"
          @click="copy(fullAddress, 'mapCopiedAddress')"
        >{{ text('mapCopyAddress') }}</button>
        <button v-if="canShare" type="button" role="menuitem" @click="share">{{ text('mapShare') }}</button>
        <slot name="menu" :lat="resolvedLat" :lon="resolvedLon" :close="() => closeMenu(true)" />
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.venue-detail-map-wrap {
  position: relative;
  width: 100%;
  min-height: 220px;
  height: 100%;
  border-radius: var(--radius-lg);
  overflow: hidden;
}
.venue-detail-map {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.venue-detail-map-empty {
  margin: 0;
  padding: 2rem 1rem;
  text-align: center;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}
.venue-detail-map-overlay {
  position: absolute;
  inset: 0;
  z-index: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 1rem;
  text-align: center;
  background: var(--color-bg-muted, rgba(255, 255, 255, 0.6));
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}
.venue-detail-map-menu-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 1000;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  padding: 0;
  border: 1px solid var(--liquid-border, rgba(15, 23, 42, 0.12));
  border-radius: var(--radius, 10px);
  background: var(--liquid-popover-fill, rgba(255, 255, 255, 0.92));
  color: var(--color-text);
  box-shadow: var(--shadow-sm);
  cursor: pointer;
}
.venue-detail-map-menu-btn:hover,
.venue-detail-map-menu-btn[aria-expanded='true'] {
  color: var(--color-accent);
}
.venue-detail-map-notice {
  position: absolute;
  left: 50%;
  bottom: 12px;
  z-index: 1000;
  transform: translateX(-50%);
  margin: 0;
  padding: 0.35rem 0.8rem;
  border-radius: var(--radius-full, 9999px);
  background: var(--liquid-popover-fill, rgba(255, 255, 255, 0.92));
  color: var(--color-text);
  box-shadow: var(--shadow-sm);
  font-size: var(--text-sm);
  white-space: nowrap;
}
.venue-detail-map-menu {
  position: fixed;
  z-index: 1200;
  display: flex;
  flex-direction: column;
  min-width: 15rem;
  padding: 0.35rem;
  border-radius: var(--radius-lg, 16px);
  border: 1px solid var(--liquid-border, rgba(15, 23, 42, 0.12));
  background: var(--liquid-popover-fill, rgba(255, 255, 255, 0.96));
  backdrop-filter: blur(var(--liquid-popover-blur, 18px)) saturate(var(--liquid-popover-saturate, 1.4));
  -webkit-backdrop-filter: blur(var(--liquid-popover-blur, 18px)) saturate(var(--liquid-popover-saturate, 1.4));
  box-shadow: var(--shadow-lg);
}
.venue-detail-map-menu :deep(button),
.venue-detail-map-menu > button {
  display: block;
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: 0;
  border-radius: var(--radius, 10px);
  background: transparent;
  color: var(--color-text);
  font: inherit;
  font-size: var(--text-sm);
  text-align: left;
  cursor: pointer;
}
.venue-detail-map-menu :deep(button:hover),
.venue-detail-map-menu :deep(button:focus-visible),
.venue-detail-map-menu > button:hover,
.venue-detail-map-menu > button:focus-visible {
  background: var(--color-bg-hover);
  outline: none;
}
.venue-detail-map-menu-divider {
  margin: 0.3rem 0.5rem;
  border: 0;
  border-top: 1px solid var(--color-border-strong, rgba(15, 23, 42, 0.1));
}
</style>

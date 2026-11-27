<script setup>
/**
 * Tertiary (level-3) in-page tabs: liquid-glass capsule, the selected tab
 * sits under a lens that springs across the bar (same as the mobile tab bar).
 *
 * Navigation levels:
 * 1. Primary – sidebar main
 * 2. Secondary – sidebar children
 * 3. Tertiary – these page tabs
 */
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps({
  /** @type {{ id: string|number, label: string, icon?: string, iconSrc?: string, disabled?: boolean, active?: boolean, count?: number, dot?: boolean, dotTitle?: string }[]} */
  tabs: {
    type: Array,
    required: true,
  },
  modelValue: {
    type: [String, Number],
    default: null,
  },
  ariaLabel: {
    type: String,
    default: 'Tabs',
  },
  compact: {
    type: Boolean,
    default: false,
  },
  /** Stretch across the full width with equal tabs. */
  fill: {
    type: Boolean,
    default: false,
  },
  /** Spacing for tabs directly above a `.glass-page-panel`. */
  attached: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue', 'select'])

const navEl = ref(null)
const lens = ref({ on: false, x: 0, y: 0, width: 0, height: 0, swoosh: false, instant: false })
let lensPlaced = false
let lensResize = null
let lensSwooshTimer = 0

function isActive(tab, modelValue) {
  if (modelValue != null && modelValue !== '') {
    return tab.id === modelValue
  }
  return !!tab.active
}

function onSelect(tab) {
  if (tab.disabled) return
  emit('update:modelValue', tab.id)
  emit('select', tab)
}

function placeLens() {
  const nav = navEl.value
  if (!nav) return
  const active = nav.querySelector('.glass-page-tab--active')
  if (!(active instanceof HTMLElement)) {
    lensPlaced = false
    lens.value = { ...lens.value, on: false, swoosh: false }
    return
  }
  const navBox = nav.getBoundingClientRect()
  // Detached or hidden (e.g. a kept-alive page): keep the last position.
  if (!nav.isConnected || navBox.width === 0) return
  const box = active.getBoundingClientRect()
  const x = box.left - navBox.left + nav.scrollLeft
  const y = box.top - navBox.top
  const moved = lensPlaced && Math.abs(x - lens.value.x) > 1
  if (lensPlaced && !moved && Math.abs(box.width - lens.value.width) < 1 && Math.abs(box.height - lens.value.height) < 1) return
  const first = !lensPlaced
  lens.value = { on: true, x, y, width: box.width, height: box.height, swoosh: moved, instant: first }
  lensPlaced = true
  if (first) {
    requestAnimationFrame(() => {
      lens.value = { ...lens.value, instant: false }
    })
    return
  }
  if (!moved) return
  window.clearTimeout(lensSwooshTimer)
  lensSwooshTimer = window.setTimeout(() => {
    lens.value = { ...lens.value, swoosh: false }
  }, 280)
}

watch(navEl, (el) => {
  lensResize?.disconnect()
  lensResize = null
  lensPlaced = false
  if (!el) return
  nextTick(() => {
    placeLens()
    if (typeof ResizeObserver !== 'undefined') {
      lensResize = new ResizeObserver(() => placeLens())
      lensResize.observe(el)
    }
  })
})

watch(() => [props.modelValue, props.tabs], () => nextTick(() => placeLens()), { deep: true })

onBeforeUnmount(() => {
  lensResize?.disconnect()
  window.clearTimeout(lensSwooshTimer)
})
</script>

<template>
  <nav
      ref="navEl"
      class="glass-page-tabs"
      :class="{
        'glass-page-tabs--compact': compact,
        'glass-page-tabs--fill': fill,
        'glass-page-tabs--attached': attached,
        'glass-page-tabs--lens': lens.on,
      }"
      :aria-label="ariaLabel"
      role="tablist"
  >
    <span
        v-show="lens.on"
        class="glass-page-tabs__lens"
        :class="{ 'is-swoosh': lens.swoosh, 'is-instant': lens.instant }"
        :style="{
          width: `${lens.width}px`,
          height: `${lens.height}px`,
          transform: `translate(${lens.x}px, ${lens.y}px)`,
        }"
        aria-hidden="true"
    >
      <span class="glass-page-tabs__lens-glass"/>
    </span>
    <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        role="tab"
        class="glass-page-tab"
        :class="{ 'glass-page-tab--active': isActive(tab, modelValue) }"
        :aria-selected="isActive(tab, modelValue)"
        :disabled="tab.disabled"
        @click="onSelect(tab)"
    >
      <img v-if="tab.iconSrc" :src="tab.iconSrc" alt="" class="glass-page-tab__logo">
      <i v-else-if="tab.icon" class="bi" :class="tab.icon" aria-hidden="true"/>
      <span>{{ tab.label }}</span>
      <span v-if="tab.count" class="glass-page-tab__count">{{ tab.count }}</span>
      <span v-if="tab.dot" class="glass-page-tab__dot" :title="tab.dotTitle || undefined"/>
    </button>
  </nav>
</template>

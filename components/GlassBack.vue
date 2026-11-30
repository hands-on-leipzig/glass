<script setup>
/**
 * Round back control. One level up, icon only; the destination stays in the label
 * for the tooltip and screen readers.
 */
defineProps({
  label: {
    type: String,
    default: 'Zurück',
  },
})
</script>

<template>
  <button type="button" class="glass-back" :aria-label="label" :title="label">
    <i class="bi bi-arrow-left" aria-hidden="true"/>
  </button>
</template>

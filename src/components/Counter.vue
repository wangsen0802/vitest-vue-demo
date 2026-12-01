<script setup lang="ts">
import { ref } from 'vue'

const props = withDefaults(defineProps<{ initial?: number; step?: number }>(), {
  initial: 0,
  step: 1,
})

const emit = defineEmits<{ change: [value: number] }>()

const count = ref(props.initial)

function increment() {
  count.value += props.step
  emit('change', count.value)
}
</script>

<template>
  <div class="counter">
    <span class="count">{{ count }}</span>
    <button @click="increment">+{{ step }}</button>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import type { DefineComponent } from 'vue'

const props = defineProps<{
  src?: string
  options?: Record<string, any>
  height?: string
}>()

const emit = defineEmits<{
  rendered: []
  error: [error: unknown]
}>()

const PowerPoint = shallowRef<DefineComponent | null>(null)
const loading = ref(true)
const loadError = ref<unknown>(null)

const defaultOptions = Object.freeze({})

const mergedOptions = computed(() => ({
  ...defaultOptions,
  ...props.options,
}))

const wrapperStyle = computed(() => ({
  height: props.height || '100vh',
  overflow: 'auto',
}))

async function loadPptxComponent() {
  try {
    const mod = await import('@vue-office/pptx/lib/v3/vue-office-pptx.mjs')
    PowerPoint.value = mod.default
  } catch (err) {
    loadError.value = err
    emit('error', err)
  } finally {
    loading.value = false
  }
}

onMounted(loadPptxComponent)

const renderedHandler = () => emit('rendered')
const errorHandler = (error: unknown) => emit('error', error)
</script>

<template>
  <div v-if="loading">Loading PowerPoint component...</div>
  <div v-else-if="loadError" class="error">Failed to load PowerPoint component</div>
  <component
    v-else
    :is="PowerPoint"
    :src="src"
    :options="mergedOptions"
    :style="wrapperStyle"
    @rendered="renderedHandler"
    @error="errorHandler"
  />
</template>

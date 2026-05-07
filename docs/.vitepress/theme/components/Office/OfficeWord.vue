<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import type { DefineComponent } from 'vue'

const props = defineProps<{
  src?: string
  options?: Record<string, any>
  height?: string
}>()

const emit = defineEmits<{
  rendered: [event: any]
  error: [error: unknown]
}>()

const Word = shallowRef<DefineComponent | null>(null)
const loading = ref(true)
const loadError = ref<unknown>(null)

const defaultOptions = Object.freeze({
  className: 'word',
  inWrapper: true,
  ignoreWidth: true,
  ignoreHeight: false,
  ignoreFonts: false,
  breakPages: true,
  ignoreLastRenderedPageBreak: false,
  experimental: false,
  trimXmlDeclaration: true,
  useBase64URL: false,
  useMathMLPolyfill: false,
  showChanges: false,
  debug: false,
})

const mergedOptions = computed(() => ({
  ...defaultOptions,
  ...props.options,
}))

const wrapperStyle = computed(() => ({
  height: props.height || '100vh',
  overflow: 'auto',
}))

async function loadWordComponent() {
  try {
    const mod = await import('@vue-office/docx/lib/v3/vue-office-docx.mjs')
    Word.value = mod.default
    await import('@vue-office/docx/lib/v3/index.css')
  } catch (err) {
    loadError.value = err
    emit('error', err)
  } finally {
    loading.value = false
  }
}

onMounted(loadWordComponent)

const renderedHandler = (event: any) => emit('rendered', event)
const errorHandler = (error: unknown) => emit('error', error)
</script>

<template>
  <div v-if="loading">Loading Word component...</div>
  <div v-else-if="loadError" class="error">Failed to load Word component</div>
  <component
    v-else
    :is="Word"
    :src="src"
    :options="mergedOptions"
    :style="wrapperStyle"
    @rendered="renderedHandler"
    @error="errorHandler"
  />
</template>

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

const Excel = shallowRef<DefineComponent | null>(null)
const loading = ref(true)
const loadError = ref<unknown>(null)

const defaultOptions = Object.freeze({
  xls: false,
  minColLength: 0,
  minRowLength: 0,
  widthOffset: 15,
  heightOffset: 8,
  beforeTransformData: (workbookData: any) => workbookData,
  transformData: (workbookData: any) => workbookData,
})

const mergedOptions = computed(() => ({
  ...defaultOptions,
  ...props.options,
}))

const wrapperStyle = computed(() => ({
  height: props.height || '100vh',
  overflow: 'auto',
}))

async function loadExcelComponent() {
  try {
    const mod = await import('@vue-office/excel/lib/v3/vue-office-excel.mjs')
    Excel.value = mod.default
    await import('@vue-office/excel/lib/v3/index.css')
  } catch (err) {
    loadError.value = err
    emit('error', err)
  } finally {
    loading.value = false
  }
}

onMounted(loadExcelComponent)

const renderedHandler = (event: any) => emit('rendered', event)
const errorHandler = (error: unknown) => emit('error', error)
</script>

<template>
  <div v-if="loading">Loading Excel component...</div>
  <div v-else-if="loadError" class="error">Failed to load Excel component</div>
  <component
    v-else
    :is="Excel"
    :src="src"
    :options="mergedOptions"
    :style="wrapperStyle"
    @rendered="renderedHandler"
    @error="errorHandler"
  />
</template>

<style lang="scss" scoped>
:deep(.x-spreadsheet) {
  ul {
    margin: 0 !important;
    padding: 0 !important;
    list-style: none !important;
  }
  li {
    margin: 0 !important;
    list-style: none !important;
  }
}
</style>

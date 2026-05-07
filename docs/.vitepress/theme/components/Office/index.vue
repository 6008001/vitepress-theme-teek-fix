<script setup lang="ts">
import { computed, onUnmounted, ref, Teleport, watch } from 'vue'
import OfficeExcel from './OfficeExcel.vue'
import OfficePdf from './OfficePDF.vue'
import OfficePowerPoint from './OfficePowerPoint.vue'
import OfficeWord from './OfficeWord.vue'

type OfficeType = 'word' | 'excel' | 'ppt' | 'pdf'

const props = withDefaults(
  defineProps<{
    src?: string
    type?: OfficeType
    options?: Record<string, any>
    height?: string
    download?: boolean
    fileName?: string
    viewport?: boolean
  }>(),
  {
    options: () => ({}),
    download: true,
    viewport: true,
  },
)

const extMap: Record<string, OfficeType> = {
  doc: 'word',
  docx: 'word',
  xls: 'excel',
  xlsx: 'excel',
  ppt: 'ppt',
  pptx: 'ppt',
  pdf: 'pdf',
}

const componentMap: Record<OfficeType, any> = {
  word: OfficeWord,
  excel: OfficeExcel,
  ppt: OfficePowerPoint,
  pdf: OfficePdf,
}

const computedType = computed<OfficeType | null>(() => {
  if (props.type) return props.type
  if (!props.src) return null
  const ext = props.src.split(/[?#]/)[0].toLowerCase().split('.').pop()
  return ext ? (extMap[ext] ?? null) : null
})

const currentComponent = computed(() =>
  computedType.value ? componentMap[computedType.value] : null,
)

const showError = computed(() => !!props.src && !currentComponent.value)

const downloadFileName = computed(() => {
  if (props.fileName) return props.fileName
  if (!props.src) return 'download'
  return props.src.split(/[?#]/)[0].split('/').pop() || 'download'
})

const showModal = ref(false)

const openModal = () => (showModal.value = true)
const closeModal = () => (showModal.value = false)

const onKeydown = (e: KeyboardEvent) => e.key === 'Escape' && closeModal()

watch(showModal, (v) => {
  document.body.style.overflow = v ? 'hidden' : ''
  v
    ? window.addEventListener('keydown', onKeydown)
    : window.removeEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div class="office-preview">
    <div v-if="src" class="office-toolbar">
      <button v-if="viewport" class="btn" @click="openModal">
        <svg viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="M3 21v-5h2v3h3v2zm13 0v-2h3v-3h2v5zM3 8V3h5v2H5v3zm16 0V5h-3V3h5v5z"
          />
        </svg>
      </button>

      <a
        v-if="download"
        :href="src"
        :download="downloadFileName"
        target="_blank"
        rel="noopener"
        class="btn link"
      >
        <svg viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="m12 16l-5-5l1.4-1.45l2.6 2.6V4h2v8.15l2.6-2.6L17 11zm-6 4q-.825 0-1.412-.587T4 18v-3h2v3h12v-3h2v3q0 .825-.587 1.413T18 20z"
          />
        </svg>
      </a>
    </div>

    <div v-if="showError" class="office-preview-error">不支持的文件类型</div>

    <component
      v-else-if="currentComponent"
      :is="currentComponent"
      :src="src"
      :options="options"
      :height="height"
    />
  </div>

  <Teleport to="body">
    <div v-if="showModal" class="office-modal">
      <div class="office-modal-mask" @click="closeModal" />
      <div class="office-modal-container">
        <div class="office-toolbar">
          <button class="btn" @click="closeModal">
            <svg viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M6 21v-3H3v-2h5v5zm10 0v-5h5v2h-3v3zM3 8V6h3V3h2v5zm13 0V3h2v3h3v2z"
              />
            </svg>
          </button>

          <a
            v-if="download"
            :href="src"
            :download="downloadFileName"
            target="_blank"
            rel="noopener"
            class="btn link"
          >
            <svg viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="m12 16l-5-5l1.4-1.45l2.6 2.6V4h2v8.15l2.6-2.6L17 11zm-6 4q-.825 0-1.412-.587T4 18v-3h2v3h12v-3h2v3q0 .825-.587 1.413T18 20z"
              />
            </svg>
          </a>
        </div>

        <div class="office-modal-body">
          <component
            v-if="currentComponent"
            :is="currentComponent"
            :src="src"
            :options="options"
            height="100%"
          />
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.office-preview {
  background: var(--color-base-100);
}

.office-toolbar {
  display: flex;
  justify-content: flex-start;
  gap: 1rem;
  align-items: center;
  padding: 8px 12px;
  border-bottom: 1px solid #f0f0f0;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  border: 1px solid #d9d9d9;
  background: var(--color-base-100);
  border-radius: 4px;
  cursor: pointer;
  color: var(--color-base-content);
}

.btn svg {
  width: 18px;
  height: 18px;
}

.btn:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.link {
  text-decoration: none;
}

.office-modal {
  position: fixed;
  inset: 0;
  z-index: 10000;
}

.office-modal-mask {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
}

.office-modal-container {
  position: relative;
  width: 100vw;
  height: 100vh;
  background: var(--color-base-100);
  display: flex;
  flex-direction: column;
}

.office-modal-body {
  flex: 1;
  overflow: auto;
}

.office-preview-error {
  padding: 8px;
  color: var(--color-error);
}
</style>

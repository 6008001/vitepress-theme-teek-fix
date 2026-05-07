import Teek, { ThemeColorName, themeColorStorageKey, useStorage } from 'vitepress-theme-teek'
import { h, watch } from 'vue'
// Teek 在线主题包引用（需安装 Teek 在线版本）
// 引入主题样式
import 'vitepress-theme-teek/index.css'
// 引入移动端代码块样式
import 'vitepress-theme-teek/theme-chalk/tk-code-block-mobile.css'
// 引入侧边栏样式
import 'vitepress-theme-teek/theme-chalk/tk-sidebar.css'
// 引入导航栏样式
import 'vitepress-theme-teek/theme-chalk/tk-nav.css'
// 文章目录样式
import 'vitepress-theme-teek/theme-chalk/tk-aside.css'
// 文档以及标题样式
import 'vitepress-theme-teek/theme-chalk/tk-doc-h1-gradient.css'
// 表格样式
import 'vitepress-theme-teek/theme-chalk/tk-table.css'
// 文章 mark 标签样式
import 'vitepress-theme-teek/theme-chalk/tk-mark.css'
//引用样式
import 'vitepress-theme-teek/theme-chalk/tk-blockquote.css'
// Vitepress 首页彩虹渐变样式
import 'vitepress-theme-teek/theme-chalk/tk-index-rainbow.css'
// 文档淡入效果样式
import 'vitepress-theme-teek/theme-chalk/tk-doc-fade-in.css'
// Banner 描述渐变样式
import 'vitepress-theme-teek/theme-chalk/tk-banner-desc-gradient.css'
// 主题增强样式
// 导航栏毛玻璃样式
import 'vitepress-theme-teek/theme-chalk/tk-nav-blur.css'
// Markdown 容器样式
import 'vitepress-theme-teek/theme-chalk/tk-container.css'
// Markdown 容器左框样式
import 'vitepress-theme-teek/theme-chalk/tk-container-left.css'
// Markdown 容器流体样式
import 'vitepress-theme-teek/theme-chalk/tk-container-flow.css'
// Banner 全屏图片放大样式
import 'vitepress-theme-teek/tk-plus/banner-full-img-scale.scss'
//代码组图标样式
import 'virtual:group-icons.css'
// 引入时间线样式
import 'vitepress-markdown-timeline/dist/theme/index.css'
// 进度条组件
import { NProgress } from 'nprogress-v2/dist/index.js'
// 进度条样式
import 'nprogress-v2/dist/index.css'
import './style/index.scss'
import { inBrowser } from 'vitepress'
// 日历卡片
import CalendarCard from './components/CalendarCard.vue'
// 归档页贡献图
import ContributeChart from './components/ContributeChart.vue'
import Office from './components/Office/index.vue'

// 使用 daisyui
const themeColorDaisyUIAttribute = 'data-theme'
const themeColor = useStorage<string>(themeColorStorageKey, ThemeColorName.vpDefault)
const switchTheme = () => {
  if (!inBrowser) {
    return
  }
  const el = document.documentElement
  if (el.getAttribute(themeColorDaisyUIAttribute) === themeColor.value) {
    return
  }
  el.setAttribute(themeColorDaisyUIAttribute, themeColor.value)
  const computedStyle = getComputedStyle(el)

  // vitePress 亮色 暗色 主题切换 vitePress-theme-appearance
  el.classList.remove('dark')
  const colorScheme = computedStyle.getPropertyValue('color-scheme')
  let vitePressThemeAppearance: string
  if (colorScheme === 'light') {
    vitePressThemeAppearance = 'light'
  } else if (colorScheme === 'dark') {
    vitePressThemeAppearance = 'dark'
    el.classList.add('dark')
  } else {
    vitePressThemeAppearance = 'auto'
  }
  localStorage.setItem('vitepress-theme-appearance', vitePressThemeAppearance)
}
switchTheme()
watch(themeColor, () => switchTheme(), { immediate: true })

export default {
  extends: Teek,
  Layout: () =>
    h(Teek.Layout, null, {
      'teek-archives-top-before': () => h(ContributeChart),
      'teek-home-card-my-after': () => h(CalendarCard),
    }),
  async enhanceApp({ app, router }) {
    app.component('Office', Office)
    // 切换路由进度条
    if (inBrowser) {
      NProgress.configure({ showSpinner: false })
      router.onBeforeRouteChange = () => NProgress.start()
      router.onAfterRouteChange = () => {
        setTimeout(() => {
          NProgress.done()
        }, 100)
      }
    }
  },
}

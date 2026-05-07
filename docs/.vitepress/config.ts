import * as zlib from 'zlib'
import { compression, defineAlgorithm } from 'vite-plugin-compression2'
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer'
import { defineConfig } from 'vitepress'
// 导入时间线插件
import timeline from 'vitepress-markdown-timeline'
// 导入代码组图标插件
// @ts-ignore
import { groupIconMdPlugin, groupIconVitePlugin } from 'vitepress-plugin-group-icons'
// 导入 Mermaid 插件
import { MermaidMarkdown, MermaidPlugin } from 'vitepress-plugin-mermaid'
// @ts-ignore
import { defineTeekConfig } from 'vitepress-theme-teek/config'
import { LayoutMode } from 'vitepress-theme-teek/es/components/theme/ThemeEnhance/src/themeEnhance'

const teekConfig = defineTeekConfig({
  teekTheme: true,
  teekHome: true,
  vpHome: false,
  viewTransition: {
    enabled: true,
  },

  // 修改 Loading 文案
  loading: false,
  // 是否启用侧边栏展开/折叠触发器，点击触发器可以展开/折叠侧边栏
  sidebarTrigger: true,
  // 视图渐入过渡效果
  windowTransition: true,
  themeSize: 'large',
  backTop: {
    // 是否启动回到顶部功能
    enabled: true,
    // 回到顶部按钮的显示内容，可选配置 progress | icon
    content: 'progress',
    // 回到顶部后的回调
    done: (TkMessage: { success: (arg0: string) => any }) => TkMessage.success('已达到顶部🎉'),
  },
  wallpaper: {
    // 是否启用壁纸模式
    enabled: false,
    // 开启壁纸模式后，是否隐藏 Banner
    hideBanner: false,
    // 开启壁纸模式后，是否隐藏 Banner 或 bodyBgImage 的遮罩层，则确保 banner.mask 和 bodyBgImage.mask 为 true 才生效
    hideMask: false,
  },
  banner: {
    enabled: false,
    name: '',
    bgStyle: 'pure',
    mask: true,
    maskBg: 0,
    description: ['逆水行舟', '不进则退', '逆水行舟，不进则退'],
    descStyle: 'types',
  },
  author: { name: 'LIN', link: '' },
  blogger: {
    avatar: 'favicon.png',
    shape: 'circle-rotate',
    name: 'LIN',
    slogan: '逆水行舟',
  },
  footerInfo: {
    theme: {
      name: 'LIN',
    },
    copyright: {
      createYear: 2025,
      suffix: 'LIN',
    },
  },

  vitePlugins: {
    autoFrontmatter: false,
    sidebarOption: {
      initItems: false,
      collapsed: true,
      restart: false,
      ignoreList: [/^images$/i, /\.png$/i, /\.gif$/i],
    },
  },
  themeEnhance: {
    enabled: true,
    position: 'top',
    layoutSwitch: {
      disabled: false,
      defaultMode: LayoutMode.BothWidthAdjustable,
      defaultDocMaxWidth: 100,
      defaultPageMaxWidth: 100,
    },
    themeColor: {
      defaultSpread: false,
    },
  },
  toComment: {
    enabled: false,
  },
  //文章列表配置
  post: {
    excerptPosition: 'top', // 文章摘要位置
    showMore: true, // 是否显示更多按钮
    moreLabel: '阅读全文 >', // 更多按钮文字
    emptyLabel: '暂无文章', // 文章列表为空时的标签
    coverImgMode: 'full', // 封面图模式，default 为默认，full 为全图
    showCapture: true, // 是否在摘要位置显示文章部分文字，当为 true 且不使用 frontmatter.describe 和 <!-- more --> 时，会自动截取前 300 个字符作为摘要
    splitSeparator: false, // 文章信息（作者、创建时间、分类、标签等信息）是否添加 | 分隔符
    transition: true, // 是否开启过渡动画
    transitionName: 'tk-slide-fade', // 自定义过渡动画名称
    // listStyleTitleTagPosition: "right", // 列表模式下的标题标签位置（postStyle 为 list）
    cardStyleTitleTagPosition: 'left', // 卡片模式下的标题标签位置（postStyle 为 card）
    defaultCoverImg: [], // 默认封面图地址，如果不设置封面图则使用默认封面图地址
  },
  //文章分享按钮是否显示
  articleShare: { enabled: false },
  // 新版代码块配置
  codeBlock: {
    enabled: true, // 是否禁用新版代码块
    collapseHeight: 700, // 超出高度后自动折叠，设置 true 则默认折叠，false 则默认不折叠
    overlay: true, // 代码块底部是否显示展开/折叠遮罩层
    overlayHeight: 400, // 当出现遮罩层时，指定代码块显示高度，当 overlay 为 true 时生效
    langTextTransform: 'capitalize', // 语言文本显示样式，为 text-transform 的值:none, capitalize, lowercase, uppercase
    copiedDone: (TkMessage: { success: (arg0: string) => any }) => TkMessage.success('复制成功！'),
  },
  articleAnalyze: {
    // 作者、日期、分类、标签、字数、阅读时长、浏览量等文章信息的图标是否显示
    showIcon: true,
    // 文章日期格式，首页和文章页解析日期时使用
    dateFormat: 'yyyy-MM-dd hh:mm:ss',
    dateUTC: false,
    // 是否展示作者、日期、分类、标签、字数、阅读时长、浏览量等文章信息，分别作用于首页和文章页
    showInfo: true,
    // 是否展示作者
    showAuthor: true,
    // 是否展示创建日期
    showCreateDate: true,
    // 是否展示更新日期，仅在文章页显示
    showUpdateDate: false,
    // 是否展示分类
    showCategory: false,
    // 是否展示标签
    showTag: false,
  },
  // 分类卡片配置
  category: {
    enabled: true,
  },
  // 标签卡片配置
  tag: {
    enabled: false,
  },
  //精选文章卡片
  topArticle: {
    // 是否启用精选文章卡片
    enabled: false,
    // 一页显示的数量
    limit: 5,
    // 是否自动翻页
    autoPage: false,
    // 翻页间隔时间，单位：毫秒。autoPage 为 true 时生效
    pageSpeed: 4000,
    // 精选文章的日期格式
    dateFormat: 'yyyy-MM-dd hh:mm:ss',
  },

  //友情链接卡片
  friendLink: {
    // 是否启用友情链接卡片
    enabled: false,
    // 一页显示的数量
    limit: 5,
    // 是否自动滚动
    autoScroll: false,
    // 滚动间隔时间，单位：毫秒。autoScroll 为 true 时生效
    scrollSpeed: 2500,
    // 是否自动翻页
    autoPage: false,
    // 翻页间隔时间，单位：毫秒。autoPage 为 true 时生效
    pageSpeed: 4000,
  },
  // 风险链接提示页
  riskLink: {
    //是否启用风险链接提示功能
    enabled: false,
    // 黑名单，匹配到的链接提示风险
    blacklist: [],
  },
})

// https://vitepress.dev/reference/site-config
export default defineConfig({
  extends: teekConfig,
  base: '/docs/',
  title: 'LIN',
  description: '逆水行舟',
  cleanUrls: true,
  lastUpdated: true,
  lang: 'zh-CN',
  head: [
    ['link', { rel: 'icon', href: '/docs/favicon.ico' }],
    [
      'script',
      { id: 'theme-preload' },
      `
      (function() {
        try {
          const storageKey = 'tk:themeColor';
          const defaultTheme = 'vp-default';
          let theme = localStorage.getItem(storageKey) || defaultTheme;

          const el = document.documentElement;
          el.setAttribute('data-theme', theme);

          setTimeout(() => {
            const computed = getComputedStyle(el);
            const colorScheme = computed.getPropertyValue('color-scheme').trim();

            el.classList.remove('dark');

            let appearance = 'auto';
            if (colorScheme === 'dark') {
              appearance = 'dark';
              el.classList.add('dark');
            } else if (colorScheme === 'light') {
              appearance = 'light';
            }

            localStorage.setItem('vitepress-theme-appearance', appearance);
          }, 0);

        } catch(e) {
          console.warn('[Theme Preload] failed:', e);
        }
      })();
    `,
    ],
  ],
  markdown: {
    // 开启行号
    lineNumbers: true,
    image: {
      // 默认禁用；设置为 true 可为所有图片启用懒加载。
      lazyLoading: true,
    },
    // 更改容器默认值标题
    container: {
      tipLabel: '提示',
      warningLabel: '警告',
      dangerLabel: '危险',
      infoLabel: '信息',
      detailsLabel: '详细信息',
    },
    config: (md) => {
      //时间线插件
      md.use(timeline)
      // 代码组图标插件
      md.use(groupIconMdPlugin)
      // Mermaid
      md.use(MermaidMarkdown)
    },
  },
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    logo: '/teek-logo-mini.svg',
    langMenuLabel: '多语言',
    darkModeSwitchLabel: '主题',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    sidebarMenuLabel: '菜单',
    returnToTopLabel: '返回顶部',
    lastUpdated: {
      text: '最后更新于',
    },
    outline: {
      level: [2, 4],
      label: '本页导航',
    },
    docFooter: {
      prev: '上一页',
      next: '下一页',
    },

    // https://vitepress.dev/reference/default-theme-config
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Markdown', link: '/Markdown' },
      {
        text: '文章索引',
        items: [
          {
            text: '本站',
            items: [
              { text: '文章分类', link: '/categories' },
              { text: '文章标签', link: '/tags' },
              { text: '文章归档', link: '/archives' },
              { text: '文章清单', link: '/articleOverview' },
              // {
              //   text: '风险提示',
              //   link: '/risk-link?target=https://github.com',
              // },
            ],
          },
        ],
      },
    ],

    socialLinks: [{ icon: 'github', link: 'https://github.com/vuejs/vitepress' }],
    search: {
      provider: 'local',
    },
  },

  vite: {
    build: {
      chunkSizeWarningLimit: 4096, // 限制警告的块大小
      assetsInlineLimit: 4096, // 小于 4KB 的字体转为 base64
      minify: 'terser', // 使用 Terser 进行代码压缩
      terserOptions: {
        compress: {
          drop_console: false, // 关闭"一刀切"删除所有 console
          drop_debugger: true, // 保留移除 debugger 的配置
          // 明确指定要移除的 console 方法（排除 info）
          pure_funcs: [
            'console.log',
            'console.warn',
            'console.error',
            'console.debug',
            'console.trace',
          ],
          dead_code: true, // 移除不可达代码（消除死代码）
          arrows: true, // 将 function 转换为箭头函数（优化代码体积）
          unused: true, // 移除未使用的变量/函数（需确保不影响程序逻辑）
          join_vars: true, // 合并连续 var 声明（优化作用域）
          collapse_vars: true, // 内联单次使用的变量（体积优化）
        },
        format: {
          comments: false, // 移除所有注释（保留版权声明需使用正则表达式）
          preamble: '/* 项目版本 1.0.0 */', // 文件头部添加版权声明（需遵守 MIT 协议）
        },
        mangle: {
          toplevel: true, // 混淆顶级作用域变量名（保留 class/function 名称）
          properties: false, // 保留对象属性名（防止破坏 DOM 属性绑定）
        },
      },
    },
    plugins: [
      groupIconVitePlugin({
        customIcon: {
          mts: 'vscode-icons:file-type-typescript',
          cts: 'vscode-icons:file-type-typescript',
          ts: 'vscode-icons:file-type-typescript',
          tsx: 'vscode-icons:file-type-typescript',
          mjs: 'vscode-icons:file-type-js',
          cjs: 'vscode-icons:file-type-js',
          json: 'vscode-icons:file-type-json',
          js: 'vscode-icons:file-type-js',
          jsx: 'vscode-icons:file-type-js',
          md: 'vscode-icons:file-type-markdown',
          py: 'vscode-icons:file-type-python',
          ico: 'vscode-icons:file-type-favicon',
          html: 'vscode-icons:file-type-html',
          css: 'vscode-icons:file-type-css',
          scss: 'vscode-icons:file-type-scss',
          yml: 'vscode-icons:file-type-light-yaml',
          yaml: 'vscode-icons:file-type-light-yaml',
          php: 'vscode-icons:file-type-php',
        },
      }),
      MermaidPlugin(),
      compression({
        algorithms: [
          defineAlgorithm('gzip', { level: 9 }),
          defineAlgorithm('brotliCompress', {
            params: {
              [zlib.constants.BROTLI_PARAM_QUALITY]: 11,
            },
          }),
        ],
      }),
      // 图片优化插件
      ViteImageOptimizer({
        include: /\.(png|jpe?g|gif|svg|webp)$/i, // 指定要优化的图片格式
        exclude: /node_modules/, // 排除 node_modules 目录

        // 为不同类型的图片指定优化配置
        png: {
          quality: 80, // 图片质量 (0-100)
        },
        jpeg: {
          quality: 80,
          progressive: true, // 启用渐进式加载 (对于 JPEG)
        },
        jpg: {
          quality: 80,
          progressive: true,
        },
        webp: {
          quality: 80,
          lossless: false, // 是否进行无损压缩
        },
        svg: {
          multipass: true, // 对 SVG 进行多通道优化
        },
      }),
    ],
    optimizeDeps: {
      include: ['mermaid'],
    },
    ssr: {
      noExternal: ['mermaid'],
    },
    server: {
      // 是否监听所有地址
      host: true,
      // 端口号
      port: 15173,
      // 若端口已被占用则会直接退出
      strictPort: false,
      // 运行后自动打开网页
      open: true,
    },
  },
})

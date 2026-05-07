import { fileURLToPath, URL } from 'node:url'
import zlib from 'zlib'
import { webUpdateNotice } from '@plugin-web-update-notification/vite'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import { defineConfig, loadEnv } from 'vite'
import { compression, defineAlgorithm } from 'vite-plugin-compression2'
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const VITE_PUBLIC_PATH = env.VITE_PUBLIC_PATH || '/'
  return {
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
      vue(),
      vueJsx(),
      vueDevTools(),
      tailwindcss(),
      webUpdateNotice({
        versionType: 'git_commit_hash',
        logVersion: true,
        checkInterval: 10 * 1000,
        checkOnWindowFocus: true,
        checkImmediately: true,
        checkOnLoadFileError: true,
        notificationProps: {
          title: '系统更新',
          description: '系统有更新，请刷新页面',
          buttonText: '刷新',
        },
        notificationConfig: {
          primaryColor: 'var(--color-primary)',
          secondaryColor: 'var(--color-secondary)',
          placement: 'bottomRight',
        },
        hiddenDismissButton: true,
      }),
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
    // 开发或打包构建时用到的公共基础路径
    base: VITE_PUBLIC_PATH,
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    // 开发环境服务器配置
    server: {
      // 是否监听所有地址
      host: true,
      // 端口号
      port: 5173,
      // 端口被占用时，是否直接退出
      strictPort: false,
      // 是否自动打开浏览器
      open: true,
      // 反向代理
      proxy: {
        '/docs/': {
          target: 'http://localhost:15173',
          // 是否为 WebSocket
          ws: false,
          // 是否允许跨域
          changeOrigin: true,
          secure: false,
        },
        '/alist': {
          target: 'https://6008001.xyz',
          // 是否为 WebSocket
          ws: false,
          // 是否允许跨域
          changeOrigin: true,
          secure: false,
        },
      },
      // 是否允许跨域
      cors: true,
      // 预热常用文件，提高初始页面加载速度
      warmup: {
        clientFiles: ['./src/router/**/*.*'],
      },
    },
  }
})

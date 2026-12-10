import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';
import { fileURLToPath } from 'url';
// https://vitejs.dev/config/
export default defineConfig({
    base: '/stdqs/',
    plugins: [vue()],
    server: {
        port: 5173,
        strictPort: true, // 端口被占用时直接报错,不自动切换
        proxy: {
            // 多人共享评论服务（server-comment，本地 5280；生产由 nginx 转发）
            // 应用 base 为 /stdqs/，浏览器实际请求 /stdqs/api/...，需 rewrite 去掉前缀
            '/stdqs/api': {
                target: 'http://localhost:5280',
                changeOrigin: true,
                rewrite: function (p) { return p.replace(/^\/stdqs/, ''); },
            },
            // 项目管理系统（dqs-pm）后端（本地 5179；线上同源 /dqs-pm/api/...）
            // 说明列表·设置页拉取非草稿需求编码用；rewrite 去掉 /dqs-pm 前缀后转发到后端 /api
            '/dqs-pm/api': {
                target: 'http://localhost:5179',
                changeOrigin: true,
                rewrite: function (p) { return p.replace(/^\/dqs-pm/, ''); },
            },
            '/api': {
                target: 'http://localhost:5280',
                changeOrigin: true,
            },
        },
    },
    resolve: {
        alias: {
            '@': resolve(fileURLToPath(new URL('.', import.meta.url)), 'src'),
        },
    },
    css: {
        preprocessorOptions: {
            scss: {
                api: 'modern-compiler',
                additionalData: "@use \"@/styles/variables.scss\" as *;",
            },
        },
    },
});

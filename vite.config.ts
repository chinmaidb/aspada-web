import adapter from '@sveltejs/adapter-node'
import { sveltekit } from '@sveltejs/kit/vite'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    tailwindcss(),
    sveltekit({
      preprocess: vitePreprocess(),
      adapter: adapter({
        out: 'build',
      }),
      alias: {
        '@': './src',
        '@/*': './src/*',
        $lib: './src/lib',
        '$lib/*': './src/lib/*',
        $components: './src/components',
        '$components/*': './src/components/*',
        $types: './src/types',
        '$types/*': './src/types/*',
        $layouts: './src/layouts',
        '$layouts/*': './src/layouts/*',
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/@milkdown')) {
            return 'milkdown'
          }
          if (id.includes('node_modules/pocketbase')) {
            return 'pocketbase'
          }
          if (id.includes('node_modules/marked')) {
            return 'marked'
          }
        },
      },
    },
  },
  server: {
    watch: {
      ignored: ['**/node_modules/**', '**/.git/**', '**/build/**', '**/.svelte-kit/**'],
    },
  },
})

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { crx, ManifestV3Export } from '@crxjs/vite-plugin';
import manifest from './manifest.json';
import svgr from 'vite-plugin-svgr';
import ts from 'vite-plugin-ts';

import { resolve } from 'path';

import hotReloadExtension from 'hot-reload-extension-vite';

export default defineConfig({
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      input: {
        'crosscheck-devtools': resolve(
          __dirname,
          'src/content-scripts/crosscheck-devtools.ts'
        ),
        'captured-modal': resolve(__dirname, 'src/captured-modal/index.tsx'),
        'captured': resolve(__dirname, 'captured.html'),
        'offscreen': resolve(__dirname, 'src/offscreen/offscreen.ts'),
      },
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name].[ext]',
      },
    },
  },

  plugins: [
    svgr(),
    react(),
    ts(),
    crx({ manifest: manifest as unknown as ManifestV3Export }),
    hotReloadExtension({
      log: true,
      backgroundPath: 'assets/[name].js', // relative path to background script file
    }),
  ],
});

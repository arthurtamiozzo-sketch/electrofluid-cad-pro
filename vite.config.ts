import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcDir = path.resolve(__dirname, 'src');
          const distSrc = path.resolve(distDir, 'src');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          if (fs.existsSync(distDir) && fs.existsSync(srcDir)) {
            fs.mkdirSync(distSrc, {recursive: true});
            for (const file of fs.readdirSync(srcDir)) {
              if (/^0\d_.*\.(js|css)$/.test(file)) {
                fs.copyFileSync(path.join(srcDir, file), path.join(distSrc, file));
              }
            }
          }
          const standaloneSrc = path.resolve(__dirname, 'electrofluid-cad-pro-standalone.html');
          if (fs.existsSync(distDir) && fs.existsSync(standaloneSrc)) {
            fs.copyFileSync(standaloneSrc, path.join(distDir, 'electrofluid-cad-pro-standalone.html'));
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

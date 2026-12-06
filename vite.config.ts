import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

const htmlInputs = {
  main: path.resolve(__dirname, 'index.html'),
  shop: path.resolve(__dirname, 'shop.html'),
  collections: path.resolve(__dirname, 'collections.html'),
  product: path.resolve(__dirname, 'product.html'),
  styleStudio: path.resolve(__dirname, 'style-studio.html'),
  wishlist: path.resolve(__dirname, 'wishlist.html'),
  cart: path.resolve(__dirname, 'cart.html'),
  checkout: path.resolve(__dirname, 'checkout.html'),
  about: path.resolve(__dirname, 'about.html'),
  contact: path.resolve(__dirname, 'contact.html'),
  login: path.resolve(__dirname, 'login.html'),
};

export default defineConfig(() => {
  return {
    appType: 'mpa' as const,
    plugins: [
      {
        name: 'copy-static-assets-folder',
        apply: 'build' as const,
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'assets');
          const distAssets = path.resolve(distDir, 'assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    build: {
      rollupOptions: {
        input: htmlInputs,
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const pages = {
  portfolio: 'index.html',
  admin: 'admin/index.html',
  shopsphere: 'projects/shopsphere/index.html',
  taskflow: 'projects/taskflow/index.html',
  medicare: 'projects/medicare/index.html',
  learnloop: 'projects/learnloop/index.html',
  devpulse: 'projects/devpulse/index.html',
  greenbasket: 'projects/greenbasket/index.html',
};

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: Object.fromEntries(Object.entries(pages).map(([name, path]) => [name, resolve(root, path)])),
    },
  },
});

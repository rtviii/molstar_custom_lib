import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/index.ts'),
      name: 'MolstarBundle',
      fileName: (format) => `molstar-custom.js`,
      formats: ['umd']
    },
    rollupOptions: {
      // We want to bundle everything into the library
      external: [], 
      output: {
        globals: {
          // No external globals needed if we bundle everything
        },
      },
    },
  },
  resolve: {
    alias: {
      // This helps Vite find the molstar files if the default node resolution fails
      'molstar': path.resolve(__dirname, 'node_modules/molstar')
    }
  },
  define: {
    'process.env.NODE_ENV': '"production"'
  }
});
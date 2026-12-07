import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/**/*.{ts,tsx}', '!src/**/*.spec.{ts,tsx}', '!src/**/*.test.{ts,tsx}'],
  format: ['esm', 'cjs'],
  dts: true,
  splitting: true,
  treeshake: true,
  sourcemap: true,
  clean: true,
  outDir: 'dist',
  external: [
    'react',
    'react-dom',
    'react/jsx-runtime',
    '@emotion/cache',
    '@emotion/react',
    '@emotion/styled',
    '@mui/material',
    '@mui/icons-material',
    '@mui/system',
    '@dnd-kit/core',
    '@dnd-kit/sortable',
    '@dnd-kit/utilities',
    'dayjs',
    'formik',
    'framer-motion',
    'lodash',
    'react-imask',
    'react-number-format',
    'sanitize-html',
    'simplebar-react',
    'sweetalert2',
    'sweetalert2-react-content',
    '@tsepulvedacaroca01/react-utils',
  ],
  outExtension({ format }) {
    return {
      js: format === 'cjs' ? '.cjs' : '.js',
    };
  },
  async onSuccess() {
    const cssSrc = path.resolve('src/sweet-alert/sweet-alert.css');
    const cssDest = path.resolve('dist/sweet-alert/sweet-alert.css');
    if (fs.existsSync(cssSrc)) {
      fs.mkdirSync(path.dirname(cssDest), { recursive: true });
      fs.copyFileSync(cssSrc, cssDest);
    }
  },
});

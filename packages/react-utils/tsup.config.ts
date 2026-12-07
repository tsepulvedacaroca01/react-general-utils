import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/**/*.ts', '!src/**/*.spec.ts', '!src/**/*.test.ts', '!src/**/*.d.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  splitting: true,
  // esbuild ya realiza tree-shaking nativo por entrada sin invocar la pasada de Rollup que
  // dispara advertencias CJS MIXED_EXPORTS ni duplica los comentarios de sourcemap.
  treeshake: false,
  sourcemap: true,
  clean: true,
  outDir: 'dist',
  external: [
    /^@emotion\/cache(\/.*)?$/,
    /^@mui\/material(\/.*)?$/,
    /^axios(\/.*)?$/,
    /^cookies-next(\/.*)?$/,
    /^dayjs(\/.*)?$/,
    /^jose(\/.*)?$/,
    /^js-file-download(\/.*)?$/,
    /^lodash(\/.*)?$/,
    /^next(\/.*)?$/,
    /^react(\/.*)?$/,
    /^react-dom(\/.*)?$/,
    /^use-debounce(\/.*)?$/,
    /^yup(\/.*)?$/,
  ],
  outExtension({ format }) {
    return {
      js: format === 'cjs' ? '.cjs' : '.js',
    };
  },
});

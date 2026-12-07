/** @type {import('jest').Config} */
module.exports = {
  displayName: 'react-utils',
  testEnvironment: 'node',
  globalSetup: '<rootDir>/jest.globalSetup.cjs',
  setupFiles: ['<rootDir>/jest.setup.cjs'],
  roots: ['<rootDir>/src'],
  testMatch: ['**/*.spec.ts', '**/*.test.ts'],
  transform: {
    '^.+\\.[tj]sx?$': [
      'ts-jest',
      {
        tsconfig: '<rootDir>/tsconfig.spec.json',
      },
    ],
  },
  transformIgnorePatterns: ['node_modules/(?!(\\.pnpm/jose@|jose/))'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  collectCoverageFrom: ['src/**/*.ts', '!src/**/*.{spec,test}.ts', '!src/**/*.d.ts'],
  coverageDirectory: '<rootDir>/coverage',
};

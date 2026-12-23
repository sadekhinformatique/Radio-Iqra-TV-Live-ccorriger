/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  testMatch: ['<rootDir>/__tests__/**/*.test.ts', '<rootDir>/__tests__/**/*.test.tsx'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    'app/**/*.{ts,tsx}',
    '!**/*.d.ts',
    '!src/ui/icon-codepoints.ts',
  ],
  clearMocks: true,
  // Les suites d'intégration Expo Router (montage complet de l'app) dépassent 5 s
  // sur une machine chargée ; 30 s évite des échecs de lenteur sans masquer d'échec.
  testTimeout: 30000,
};

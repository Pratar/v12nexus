// jest.config.test.js
// Simplified Jest configuration for MVP testing
// MKK/GIOS methodology implementation

module.exports = {
  testEnvironment: 'node',
  rootDir: '.',
  testMatch: [
    '<rootDir>/tests/**/*.test.ts',
    '<rootDir>/tests/**/*.test.js'
  ],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  transform: {
    '^.+\\.(ts|tsx)$': 'ts-jest',
    '^.+\\.(js|jsx)$': 'babel-jest'
  },
  preset: 'ts-jest',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@/core/(.*)$': '<rootDir>/src/core/$1',
    '^@/api/(.*)$': '<rootDir>/src/api/$1',
    '^@/frontend/(.*)$': '<rootDir>/src/frontend/$1',
    '^@/backend/(.*)$': '<rootDir>/src/backend/$1',
    '^@/shared/(.*)$': '<rootDir>/src/shared/$1'
  },
  setupFilesAfterEnv: [
    '<rootDir>/tests/setup.comprehensive.ts'
  ],
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  testTimeout: 30000,
  verbose: true,
  clearMocks: true,
  restoreMocks: true,
  errorOnDeprecated: true,
  maxWorkers: '50%',
  cache: true,
  cacheDirectory: '.jest_cache',
  globals: {
    'ts-jest': {
      tsconfig: 'tsconfig.json',
      isolatedModules: true
    }
  }
};

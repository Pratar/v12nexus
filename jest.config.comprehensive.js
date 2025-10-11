// jest.config.comprehensive.js
// Comprehensive Jest configuration for V12Nexus TDD testing
// MKK/GIOS methodology implementation

module.exports = {
  // Test environment
  testEnvironment: 'node',

  // Root directory for tests
  rootDir: '.',

  // Test file patterns
  testMatch: [
    '<rootDir>/tests/**/*.test.ts',
    '<rootDir>/tests/**/*.test.js',
    '<rootDir>/tests/**/*.comprehensive.test.ts',
    '<rootDir>/tests/**/*.edge-cases.test.ts',
    '<rootDir>/tests/**/*.security.test.ts',
    '<rootDir>/tests/**/*.performance.test.ts'
  ],

  // Module file extensions
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],

  // Transform files
  transform: {
    '^.+\\.(ts|tsx)$': 'ts-jest',
    '^.+\\.(js|jsx)$': 'babel-jest'
  },

  // TypeScript configuration
  preset: 'ts-jest',

  // Module name mapping for absolute imports
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@/core/(.*)$': '<rootDir>/src/core/$1',
    '^@/api/(.*)$': '<rootDir>/src/api/$1',
    '^@/frontend/(.*)$': '<rootDir>/src/frontend/$1',
    '^@/backend/(.*)$': '<rootDir>/src/backend/$1',
    '^@/shared/(.*)$': '<rootDir>/src/shared/$1'
  },

  // Setup files
  setupFilesAfterEnv: [
    '<rootDir>/tests/setup.comprehensive.ts',
    '<rootDir>/tests/utils/custom-matchers.ts'
  ],

  // Coverage configuration
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html', 'json'],

  // Coverage thresholds - MKK/GIOS requirements
  coverageThreshold: {
    global: {
      branches: 85,
      functions: 85,
      lines: 85,
      statements: 85
    },
    // Module-specific thresholds
    './src/core/reputation/': {
      branches: 95,
      functions: 95,
      lines: 95,
      statements: 95
    },
    './src/core/validation/': {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90
    },
    './src/core/smart-contracts/': {
      branches: 95,
      functions: 95,
      lines: 95,
      statements: 95
    },
    './src/core/auth/': {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90
    },
    './src/core/knowledge/': {
      branches: 85,
      functions: 85,
      lines: 85,
      statements: 85
    },
    './src/core/governance/': {
      branches: 85,
      functions: 85,
      lines: 85,
      statements: 85
    },
    './src/api/': {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    },
    './src/frontend/': {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    },
    './src/backend/': {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },

  // Coverage collection
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.test.{ts,tsx}',
    '!src/**/*.spec.{ts,tsx}',
    '!src/**/index.ts',
    '!src/**/setup.ts'
  ],

  // Test timeout - MKK/GIOS performance requirements
  timeout: 300000, // 5 minutes for comprehensive tests

  // Verbose output
  verbose: true,

  // Clear mocks between tests
  clearMocks: true,

  // Restore mocks between tests
  restoreMocks: true,

  // Error handling
  errorOnDeprecated: true,

  // Parallel execution
  maxWorkers: '50%',

  // Cache
  cache: true,

  // Projects for different test types
  projects: [
    {
      displayName: 'unit',
      testMatch: ['<rootDir>/tests/unit/**/*.test.ts'],
      testEnvironment: 'node',
      timeout: 30000,
      coverageThreshold: {
        global: {
          branches: 85,
          functions: 85,
          lines: 85,
          statements: 85
        }
      }
    },
    {
      displayName: 'integration',
      testMatch: ['<rootDir>/tests/integration/**/*.test.ts'],
      testEnvironment: 'node',
      timeout: 60000,
      setupFilesAfterEnv: [
        '<rootDir>/tests/setup.ts',
        '<rootDir>/tests/integration/setup.ts'
      ],
      coverageThreshold: {
        global: {
          branches: 80,
          functions: 80,
          lines: 80,
          statements: 80
        }
      }
    },
    {
      displayName: 'e2e',
      testMatch: ['<rootDir>/tests/e2e/**/*.test.ts'],
      testEnvironment: 'node',
      timeout: 120000,
      setupFilesAfterEnv: [
        '<rootDir>/tests/setup.ts',
        '<rootDir>/tests/e2e/setup.ts'
      ],
      coverageThreshold: {
        global: {
          branches: 70,
          functions: 70,
          lines: 70,
          statements: 70
        }
      }
    },
    {
      displayName: 'performance',
      testMatch: ['<rootDir>/tests/**/*.performance.test.ts'],
      testEnvironment: 'node',
      timeout: 300000,
      coverageThreshold: {
        global: {
          branches: 60,
          functions: 60,
          lines: 60,
          statements: 60
        }
      }
    },
    {
      displayName: 'security',
      testMatch: ['<rootDir>/tests/**/*.security.test.ts'],
      testEnvironment: 'node',
      timeout: 60000,
      coverageThreshold: {
        global: {
          branches: 80,
          functions: 80,
          lines: 80,
          statements: 80
        }
      }
    },
    {
      displayName: 'edge-cases',
      testMatch: ['<rootDir>/tests/**/*.edge-cases.test.ts'],
      testEnvironment: 'node',
      timeout: 120000,
      coverageThreshold: {
        global: {
          branches: 70,
          functions: 70,
          lines: 70,
          statements: 70
        }
      }
    }
  ],

  // Global configuration
  globals: {
    'ts-jest': {
      tsconfig: 'tsconfig.json',
      isolatedModules: true
    }
  },

  // Test result processor
  testResultsProcessor: '<rootDir>/tests/utils/test-results-processor.js',

  // Custom matchers
  setupFilesAfterEnv: [
    '<rootDir>/tests/setup.ts',
    '<rootDir>/tests/utils/custom-matchers.ts'
  ],

  // Performance monitoring
  reporters: [
    'default',
    ['jest-junit', {
      outputDirectory: 'test-results',
      outputName: 'junit.xml',
      classNameTemplate: '{classname}',
      titleTemplate: '{title}',
      ancestorSeparator: ' › ',
      usePathForSuiteName: true
    }],
    ['jest-html-reporters', {
      publicPath: './test-results',
      filename: 'test-report.html',
      expand: true
    }]
  ],

  // Memory management
  maxWorkers: '50%',
  workerIdleMemoryLimit: '512MB',

  // Test environment variables
  testEnvironmentOptions: {
    url: 'http://localhost:3000'
  },

  // Module resolution
  moduleDirectories: ['node_modules', 'src'],

  // Transform ignore patterns
  transformIgnorePatterns: [
    'node_modules/(?!(.*\\.mjs$))'
  ],

  // Test path ignore patterns
  testPathIgnorePatterns: [
    '/node_modules/',
    '/dist/',
    '/build/',
    '/coverage/'
  ],

  // Watch mode configuration
  watchPathIgnorePatterns: [
    '/node_modules/',
    '/dist/',
    '/build/',
    '/coverage/'
  ],

  // Snapshot configuration
  snapshotSerializers: ['jest-serializer-raw'],

  // Test match patterns for different test types
  testMatch: [
    '<rootDir>/tests/**/*.test.ts',
    '<rootDir>/tests/**/*.test.js',
    '<rootDir>/tests/**/*.comprehensive.test.ts',
    '<rootDir>/tests/**/*.edge-cases.test.ts',
    '<rootDir>/tests/**/*.security.test.ts',
    '<rootDir>/tests/**/*.performance.test.ts'
  ],

  // Test name patterns
  testNamePattern: '',

  // Test timeout for different test types
  timeout: 300000,

  // Update snapshots
  updateSnapshot: false,

  // Use fake timers
  fakeTimers: {
    enableGlobally: false
  },

  // Test retry configuration
  retryTimes: 3,

  // Test bail configuration
  bail: false,

  // Test force exit
  forceExit: true,

  // Test detect open handles
  detectOpenHandles: true,

  // Test detect leaks
  detectLeaks: true
};

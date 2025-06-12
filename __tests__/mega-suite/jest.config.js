/**
 * Jest configuration for Mega Test Suite
 */

module.exports = {
  displayName: 'Mega Test Suite',
  testEnvironment: 'node',
  testMatch: [
    '**/__tests__/mega-suite/**/*.test.ts',
    '**/__tests__/mega-suite/**/*.test.js'
  ],
  transform: {
    '^.+\\.ts$': 'ts-jest'
  },
  moduleFileExtensions: ['ts', 'js', 'json'],
  collectCoverage: true,
  coverageDirectory: '<rootDir>/coverage/mega-suite',
  coverageReporters: ['text', 'lcov', 'html', 'json-summary'],
  coverageThreshold: {
    global: {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100
    }
  },
  testTimeout: 30000,
  verbose: true,
  globals: {
    'ts-jest': {
      tsconfig: {
        target: 'es2020',
        module: 'commonjs',
        lib: ['es2020'],
        esModuleInterop: true,
        skipLibCheck: true,
        forceConsistentCasingInFileNames: true,
        resolveJsonModule: true
      }
    }
  },
  setupFilesAfterEnv: ['<rootDir>/__tests__/mega-suite/setup.ts'],
  reporters: [
    'default',
    [
      'jest-html-reporters',
      {
        publicPath: '<rootDir>/coverage/mega-suite/html-report',
        filename: 'report.html',
        pageTitle: 'Mega Test Suite Report',
        expand: true,
        hideIcon: false,
        customInfos: [
          {
            title: 'Test Environment',
            value: 'Hotmart Sandbox'
          },
          {
            title: 'Total Endpoints Tested',
            value: '25+'
          },
          {
            title: 'Total Test Scenarios',
            value: '1000+'
          }
        ]
      }
    ]
  ]
};
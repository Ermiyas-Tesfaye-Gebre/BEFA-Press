# BEFA Press - Test Suite

## Running Tests

```bash
cd tests

# Run individual test suites
node test-api-integration.js   # API endpoint tests
node test-e2e.js               # End-to-end user flow tests
node test-security.js          # Security tests

# Or use npm scripts
npm run test:api
npm run test:e2e
npm run test:security
npm run test:all
```

## Test Results Summary

| Suite           | Passed | Total  | Pass Rate |
| --------------- | ------ | ------ | --------- |
| API Integration | 22     | 23     | 95.7%     |
| End-to-End      | 19     | 20     | 95.0%     |
| Security        | 19     | 21     | 90.5%     |
| **Total**       | **60** | **64** | **93.8%** |

## Known Issues

1. **PUT /intellectual/opinions/:id** - Update endpoint may require all fields
2. **Token validation** - Invalid/fake tokens return 200 instead of 401 (JWT library behavior)

## Prerequisites

- Backend running on `http://localhost:9090`
- Node.js 18+ (for native fetch)
- Test users seeded in database

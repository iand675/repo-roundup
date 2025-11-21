# Test Suite

Comprehensive test suite for Repo Roundup.

## Test Structure

```
src/
├── config.test.ts              # Configuration loading tests
├── state/
│   └── manager.test.ts         # State management tests
├── llm/
│   └── tools.test.ts           # Web research tools tests
├── logseq/
│   └── exporter.test.ts        # Logseq export tests
├── processor.test.ts           # Integration tests
└── test-utils.ts               # Test utilities and mocks
```

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode (re-runs on file changes)
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

## Test Coverage

The test suite covers:

- ✅ **Configuration Loading** (config.test.ts)
  - Valid configuration parsing
  - Default value application
  - Error handling for missing files
  - Custom LLM, Haskell, and Logseq configuration
  - Zod schema validation

- ✅ **State Management** (state/manager.test.ts)
  - State persistence (save/load)
  - Change detection logic
  - Repository state CRUD operations
  - Error handling for corrupt state

- ✅ **LLM Tools** (llm/tools.test.ts)
  - Web search functionality
  - URL fetching
  - HTML parsing and cleaning
  - Tool execution
  - Error handling
  - Input validation

- ✅ **Logseq Exporter** (logseq/exporter.test.ts)
  - Content generation for active repositories
  - Action items with priority indicators
  - Important issues and PRs
  - GHC version display
  - Repository grouping by status
  - Archive recommendations
  - File export to journals
  - Priority sorting

- ✅ **Processor** (processor.test.ts)
  - Initialization
  - Repository specification parsing
  - State persistence
  - Integration points

## Test Utilities

`test-utils.ts` provides mock factories:

```typescript
import { createMockConfig, createMockRepoState } from './test-utils';

// Create mock config
const config = createMockConfig({
  repositories: ['owner/repo'],
});

// Create mock repository state
const repoState = createMockRepoState({
  owner: 'testowner',
  name: 'testrepo',
});
```

Available mock factories:
- `createMockConfig()` - Full config with defaults
- `createMockRepoState()` - Repository state
- `createMockGitHubRepo()` - GitHub repository
- `createMockGitHubCommit()` - Git commit
- `createMockGitHubIssue()` - GitHub issue
- `createMockGitHubPR()` - GitHub pull request

## Writing Tests

### Example: Unit Test

```typescript
import { describe, it, expect } from 'vitest';

describe('MyFeature', () => {
  it('should do something', () => {
    // Arrange
    const input = 'test';

    // Act
    const result = myFunction(input);

    // Assert
    expect(result).toBe('expected');
  });
});
```

### Example: Test with Setup/Teardown

```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

describe('MyFeature', () => {
  beforeEach(() => {
    // Setup before each test
  });

  afterEach(() => {
    // Cleanup after each test
  });

  it('should work correctly', () => {
    // Test code
  });
});
```

### Example: Mocking

```typescript
import { describe, it, expect, vi } from 'vitest';

describe('MyFeature', () => {
  it('should call external API', async () => {
    // Mock fetch
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: 'test' }),
    });

    // Test code that uses fetch
    const result = await myFunction();

    expect(global.fetch).toHaveBeenCalled();
    expect(result).toEqual({ data: 'test' });
  });
});
```

## CI/CD Integration

Tests run automatically on:
- Pre-commit (via git hooks, if configured)
- Pull requests
- Main branch pushes

## Coverage Goals

Target coverage:
- **Functions**: 80%+
- **Statements**: 80%+
- **Branches**: 70%+
- **Lines**: 80%+

View coverage report:
```bash
npm run test:coverage
```

Then open `coverage/index.html` in your browser.

## Test Isolation

Each test:
- Creates temporary directories for file operations
- Cleans up after itself in `afterEach`
- Uses unique test data to avoid conflicts
- Mocks external dependencies (GitHub, Anthropic APIs)

## Known Limitations

Tests do NOT cover:
- Actual GitHub API calls (mocked)
- Actual Anthropic API calls (mocked)
- Real network requests
- File system operations on user data

These require integration/E2E tests with real services (not included).

## Future Test Improvements

- [ ] E2E tests with real API mocking server
- [ ] GitHub Actions workflow tests
- [ ] CLI command tests
- [ ] Snapshot testing for output formats
- [ ] Performance benchmarks
- [ ] Test for concurrent repository processing
- [ ] More comprehensive error scenario tests

## Debugging Tests

### Run specific test file
```bash
npm test src/config.test.ts
```

### Run tests matching pattern
```bash
npm test -- --grep "Configuration"
```

### Debug with console output
```bash
npm test -- --reporter=verbose
```

### VS Code Debugging

Add to `.vscode/launch.json`:
```json
{
  "type": "node",
  "request": "launch",
  "name": "Debug Tests",
  "program": "${workspaceFolder}/node_modules/vitest/vitest.mjs",
  "args": ["run"],
  "console": "integratedTerminal"
}
```

## Contributing

When adding new features:
1. Write tests first (TDD)
2. Ensure all tests pass: `npm test`
3. Check coverage: `npm run test:coverage`
4. Add test documentation here if needed

## Questions?

See:
- [Vitest Documentation](https://vitest.dev/)
- [Main README](../README.md)
- [SPECIFICATION.md](../SPECIFICATION.md)

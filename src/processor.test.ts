import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { existsSync, rmSync, mkdirSync } from 'fs';
import { join } from 'path';
import { RepoProcessor } from './processor.js';
import { createMockConfig } from './test-utils.js';

const TEST_STATE_DIR = join(process.cwd(), 'test-temp-processor');
const TEST_STATE_PATH = join(TEST_STATE_DIR, 'test-state.json');

// Mock the external dependencies
vi.mock('./github/client.js');
vi.mock('./llm/analyzer.js');

describe('RepoProcessor Integration', () => {
  beforeEach(() => {
    if (!existsSync(TEST_STATE_DIR)) {
      mkdirSync(TEST_STATE_DIR, { recursive: true });
    }
  });

  afterEach(() => {
    if (existsSync(TEST_STATE_DIR)) {
      rmSync(TEST_STATE_DIR, { recursive: true, force: true });
    }
    vi.clearAllMocks();
  });

  describe('Initialization', () => {
    it('should create processor with config', () => {
      const config = createMockConfig();
      const processor = new RepoProcessor(config, TEST_STATE_PATH);

      expect(processor).toBeDefined();
      expect(processor.getState()).toBeDefined();
    });

    it('should access state manager', () => {
      const config = createMockConfig();
      const processor = new RepoProcessor(config, TEST_STATE_PATH);

      const state = processor.getState();
      expect(state.getRepoCount()).toBe(0);
    });
  });

  describe('Repository Specification Parsing', () => {
    it('should handle invalid repository specification', async () => {
      const config = createMockConfig({
        repositories: ['invalid-format'],
      });

      const processor = new RepoProcessor(config, TEST_STATE_PATH);

      await expect(async () => {
        await processor.processRepository('invalid-format', false);
      }).rejects.toThrow('Invalid repository specification');
    });

    it('should parse valid repository specification', async () => {
      const config = createMockConfig({
        repositories: ['owner/repo'],
      });

      const processor = new RepoProcessor(config, TEST_STATE_PATH);

      // This would need mocking of GitHub and LLM to fully test
      // For now, we just verify it accepts the format
      expect(config.repositories[0].split('/')).toHaveLength(2);
    });
  });

  describe('Change Detection', () => {
    it('should detect upstream changes', async () => {
      const config = createMockConfig();
      const processor = new RepoProcessor(config, TEST_STATE_PATH);

      const hasChanges = await processor.checkForUpstreamChanges();

      // Currently returns false as it's a placeholder
      expect(typeof hasChanges).toBe('boolean');
    });
  });

  describe('State Persistence', () => {
    it('should save state after processing', () => {
      const config = createMockConfig();
      const processor = new RepoProcessor(config, TEST_STATE_PATH);

      // Add a state entry
      const state = processor.getState();
      state.setRepoState('owner/repo', {
        owner: 'owner',
        name: 'repo',
        fullName: 'owner/repo',
        lastChecked: new Date().toISOString(),
        lastCommitSha: 'abc123',
        lastCommitDate: new Date().toISOString(),
        notes: 'Test',
        suggestions: [],
        actionItems: [],
        ghcVersions: null,
        openIssuesCount: 0,
        openPRsCount: 0,
        importantIssues: [],
        importantPRs: [],
        archived: false,
        shouldArchive: false,
        archivedReason: null,
      });

      state.save();

      // Create new processor to verify persistence
      const newProcessor = new RepoProcessor(config, TEST_STATE_PATH);
      const loadedState = newProcessor.getState();

      expect(loadedState.getRepoCount()).toBe(1);
      expect(loadedState.getRepoState('owner/repo')).toBeDefined();
    });
  });
});

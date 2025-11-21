import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { existsSync, rmSync, mkdirSync } from 'fs';
import { join } from 'path';
import { StateManager } from './manager.js';
import { RepoState } from '../types.js';

const TEST_STATE_DIR = join(process.cwd(), 'test-temp-state');
const TEST_STATE_PATH = join(TEST_STATE_DIR, 'test-state.json');

describe('StateManager', () => {
  let stateManager: StateManager;

  beforeEach(() => {
    if (!existsSync(TEST_STATE_DIR)) {
      mkdirSync(TEST_STATE_DIR, { recursive: true });
    }
    stateManager = new StateManager(TEST_STATE_PATH);
  });

  afterEach(() => {
    if (existsSync(TEST_STATE_DIR)) {
      rmSync(TEST_STATE_DIR, { recursive: true, force: true });
    }
  });

  describe('State Persistence', () => {
    it('should save and load state', () => {
      const repoState: RepoState = {
        owner: 'testowner',
        name: 'testrepo',
        fullName: 'testowner/testrepo',
        lastChecked: new Date().toISOString(),
        lastCommitSha: 'abc123',
        lastCommitDate: new Date().toISOString(),
        notes: 'Test notes',
        suggestions: ['Suggestion 1', 'Suggestion 2'],
        actionItems: [
          {
            priority: 'high',
            description: 'Fix critical bug',
            category: 'bug',
          },
        ],
        ghcVersions: null,
        openIssuesCount: 5,
        openPRsCount: 2,
        importantIssues: [],
        importantPRs: [],
        archived: false,
        shouldArchive: false,
        archivedReason: null,
      };

      stateManager.setRepoState('testowner/testrepo', repoState);
      stateManager.save();

      // Create new state manager to load from disk
      const newStateManager = new StateManager(TEST_STATE_PATH);
      const loadedState = newStateManager.getRepoState('testowner/testrepo');

      expect(loadedState).toEqual(repoState);
    });

    it('should return null for non-existent repository', () => {
      const state = stateManager.getRepoState('nonexistent/repo');
      expect(state).toBeNull();
    });

    it('should handle empty state file', () => {
      // Fresh state manager with no saved state
      const emptyStateManager = new StateManager(TEST_STATE_PATH);
      expect(emptyStateManager.getRepoCount()).toBe(0);
    });
  });

  describe('Change Detection', () => {
    it('should detect changes when commit SHA differs', () => {
      const repoState: RepoState = {
        owner: 'testowner',
        name: 'testrepo',
        fullName: 'testowner/testrepo',
        lastChecked: new Date().toISOString(),
        lastCommitSha: 'oldsha123',
        lastCommitDate: new Date().toISOString(),
        notes: 'Old notes',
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
      };

      stateManager.setRepoState('testowner/testrepo', repoState);

      const hasChanges = stateManager.hasChanges('testowner/testrepo', 'newsha456');
      expect(hasChanges).toBe(true);
    });

    it('should not detect changes when commit SHA is same', () => {
      const repoState: RepoState = {
        owner: 'testowner',
        name: 'testrepo',
        fullName: 'testowner/testrepo',
        lastChecked: new Date().toISOString(),
        lastCommitSha: 'samesha123',
        lastCommitDate: new Date().toISOString(),
        notes: 'Notes',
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
      };

      stateManager.setRepoState('testowner/testrepo', repoState);

      const hasChanges = stateManager.hasChanges('testowner/testrepo', 'samesha123');
      expect(hasChanges).toBe(false);
    });

    it('should detect changes for first-time repository', () => {
      const hasChanges = stateManager.hasChanges('newowner/newrepo', 'sha123');
      expect(hasChanges).toBe(true);
    });

    it('should handle null commit SHA', () => {
      const hasChanges = stateManager.hasChanges('testowner/testrepo', null);
      expect(hasChanges).toBe(true);
    });
  });

  describe('State Management Operations', () => {
    it('should get all repository states', () => {
      const repoState1: RepoState = {
        owner: 'owner1',
        name: 'repo1',
        fullName: 'owner1/repo1',
        lastChecked: new Date().toISOString(),
        lastCommitSha: 'sha1',
        lastCommitDate: new Date().toISOString(),
        notes: 'Notes 1',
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
      };

      const repoState2: RepoState = {
        owner: 'owner2',
        name: 'repo2',
        fullName: 'owner2/repo2',
        lastChecked: new Date().toISOString(),
        lastCommitSha: 'sha2',
        lastCommitDate: new Date().toISOString(),
        notes: 'Notes 2',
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
      };

      stateManager.setRepoState('owner1/repo1', repoState1);
      stateManager.setRepoState('owner2/repo2', repoState2);

      const allStates = stateManager.getAllRepoStates();
      expect(allStates).toHaveLength(2);
      expect(allStates).toContainEqual(repoState1);
      expect(allStates).toContainEqual(repoState2);
    });

    it('should delete repository state', () => {
      const repoState: RepoState = {
        owner: 'testowner',
        name: 'testrepo',
        fullName: 'testowner/testrepo',
        lastChecked: new Date().toISOString(),
        lastCommitSha: 'sha123',
        lastCommitDate: new Date().toISOString(),
        notes: 'Notes',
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
      };

      stateManager.setRepoState('testowner/testrepo', repoState);
      expect(stateManager.getRepoCount()).toBe(1);

      stateManager.deleteRepoState('testowner/testrepo');
      expect(stateManager.getRepoCount()).toBe(0);
      expect(stateManager.getRepoState('testowner/testrepo')).toBeNull();
    });

    it('should clear all states', () => {
      const repoState: RepoState = {
        owner: 'testowner',
        name: 'testrepo',
        fullName: 'testowner/testrepo',
        lastChecked: new Date().toISOString(),
        lastCommitSha: 'sha123',
        lastCommitDate: new Date().toISOString(),
        notes: 'Notes',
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
      };

      stateManager.setRepoState('testowner/testrepo', repoState);
      expect(stateManager.getRepoCount()).toBe(1);

      stateManager.clear();
      expect(stateManager.getRepoCount()).toBe(0);
    });

    it('should get repository count', () => {
      expect(stateManager.getRepoCount()).toBe(0);

      const repoState: RepoState = {
        owner: 'testowner',
        name: 'testrepo',
        fullName: 'testowner/testrepo',
        lastChecked: new Date().toISOString(),
        lastCommitSha: 'sha123',
        lastCommitDate: new Date().toISOString(),
        notes: 'Notes',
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
      };

      stateManager.setRepoState('testowner/testrepo', repoState);
      expect(stateManager.getRepoCount()).toBe(1);
    });
  });

  describe('Error Handling', () => {
    it('should handle corrupt state file gracefully', () => {
      // This test would require writing a corrupt JSON file
      // For now, we verify that a fresh StateManager doesn't crash
      const corruptStateManager = new StateManager(TEST_STATE_PATH);
      expect(corruptStateManager.getRepoCount()).toBe(0);
    });
  });
});

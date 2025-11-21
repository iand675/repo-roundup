/**
 * Test utilities and mock factories
 */

import { RepoState, Config, GitHubRepo, GitHubCommit, GitHubIssue, GitHubPR } from './types.js';

export function createMockConfig(overrides?: Partial<Config>): Config {
  return {
    repositories: ['owner/repo1', 'owner/repo2'],
    checkInterval: 'daily',
    llm: {
      model: 'claude-sonnet-4.0-20250514',
      maxTokens: 8192,
    },
    github: {
      includeArchived: false,
      includeForks: false,
    },
    logseq: {
      enabled: false,
      graphPath: '~/logseq',
    },
    haskell: {
      trackGHCVersions: true,
      preferredGHCVersion: '9.12.1',
    },
    ...overrides,
  };
}

export function createMockRepoState(overrides?: Partial<RepoState>): RepoState {
  return {
    owner: 'testowner',
    name: 'testrepo',
    fullName: 'testowner/testrepo',
    lastChecked: new Date().toISOString(),
    lastCommitSha: 'abc123',
    lastCommitDate: new Date().toISOString(),
    notes: 'Test repository notes',
    suggestions: ['Test suggestion'],
    actionItems: [
      {
        priority: 'medium',
        description: 'Test action item',
        category: 'maintenance',
      },
    ],
    ghcVersions: null,
    openIssuesCount: 0,
    openPRsCount: 0,
    importantIssues: [],
    importantPRs: [],
    archived: false,
    shouldArchive: false,
    archivedReason: null,
    ...overrides,
  };
}

export function createMockGitHubRepo(overrides?: Partial<GitHubRepo>): GitHubRepo {
  return {
    full_name: 'owner/repo',
    name: 'repo',
    owner: {
      login: 'owner',
    },
    archived: false,
    fork: false,
    pushed_at: new Date().toISOString(),
    default_branch: 'main',
    open_issues_count: 0,
    description: 'Test repository',
    language: 'TypeScript',
    topics: ['test'],
    ...overrides,
  } as GitHubRepo;
}

export function createMockGitHubCommit(overrides?: Partial<GitHubCommit>): GitHubCommit {
  return {
    sha: 'abc123',
    commit: {
      author: {
        date: new Date().toISOString(),
      },
      message: 'Test commit message',
    },
    ...overrides,
  } as GitHubCommit;
}

export function createMockGitHubIssue(overrides?: Partial<GitHubIssue>): GitHubIssue {
  return {
    number: 1,
    title: 'Test issue',
    html_url: 'https://github.com/owner/repo/issues/1',
    created_at: new Date().toISOString(),
    user: {
      login: 'testuser',
    },
    labels: [],
    state: 'open',
    ...overrides,
  } as GitHubIssue;
}

export function createMockGitHubPR(overrides?: Partial<GitHubPR>): GitHubPR {
  return {
    number: 1,
    title: 'Test PR',
    html_url: 'https://github.com/owner/repo/pull/1',
    created_at: new Date().toISOString(),
    user: {
      login: 'testuser',
    },
    labels: [],
    state: 'open',
    draft: false,
    ...overrides,
  } as GitHubPR;
}

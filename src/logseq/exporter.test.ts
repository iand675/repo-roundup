import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { existsSync, rmSync, mkdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { LogseqExporter } from './exporter.js';
import { RepoState, Config } from '../types.js';

const TEST_LOGSEQ_DIR = join(process.cwd(), 'test-temp-logseq');
const TEST_JOURNALS_DIR = join(TEST_LOGSEQ_DIR, 'journals');

describe('LogseqExporter', () => {
  let config: Config;
  let exporter: LogseqExporter;

  beforeEach(() => {
    if (!existsSync(TEST_LOGSEQ_DIR)) {
      mkdirSync(TEST_LOGSEQ_DIR, { recursive: true });
    }
    if (!existsSync(TEST_JOURNALS_DIR)) {
      mkdirSync(TEST_JOURNALS_DIR, { recursive: true });
    }

    config = {
      repositories: ['owner/repo1'],
      checkInterval: 'daily',
      logseq: {
        enabled: true,
        graphPath: TEST_LOGSEQ_DIR,
      },
    };

    exporter = new LogseqExporter(config, TEST_LOGSEQ_DIR);
  });

  afterEach(() => {
    if (existsSync(TEST_LOGSEQ_DIR)) {
      rmSync(TEST_LOGSEQ_DIR, { recursive: true, force: true });
    }
  });

  const createMockRepoState = (overrides?: Partial<RepoState>): RepoState => ({
    owner: 'testowner',
    name: 'testrepo',
    fullName: 'testowner/testrepo',
    lastChecked: new Date().toISOString(),
    lastCommitSha: 'abc123',
    lastCommitDate: new Date('2025-01-20').toISOString(),
    notes: 'This is a test repository with recent activity.',
    suggestions: ['Add more tests', 'Update documentation'],
    actionItems: [
      {
        priority: 'high',
        description: 'Fix critical security vulnerability',
        category: 'bug',
      },
      {
        priority: 'medium',
        description: 'Update dependencies',
        category: 'dependency',
      },
      {
        priority: 'low',
        description: 'Improve code coverage',
        category: 'maintenance',
      },
    ],
    ghcVersions: null,
    openIssuesCount: 5,
    openPRsCount: 2,
    importantIssues: [
      {
        number: 42,
        title: 'Security vulnerability in auth',
        url: 'https://github.com/testowner/testrepo/issues/42',
        createdAt: new Date('2025-01-15').toISOString(),
        author: 'security-researcher',
        labels: ['security', 'critical'],
        reason: 'Critical security issue affecting user authentication',
      },
    ],
    importantPRs: [
      {
        number: 10,
        title: 'Add new feature X',
        url: 'https://github.com/testowner/testrepo/pull/10',
        createdAt: new Date('2025-01-18').toISOString(),
        author: 'contributor',
        labels: ['enhancement'],
        reason: 'Major feature that has been waiting for review',
      },
    ],
    archived: false,
    shouldArchive: false,
    archivedReason: null,
    ...overrides,
  });

  describe('Content Generation', () => {
    it('should generate Logseq content for active repository', async () => {
      const repos = [createMockRepoState()];
      const content = await exporter.exportToLogseq(repos);

      expect(content).toContain('## Repository Roundup');
      expect(content).toContain('### Active Repositories (1)');
      expect(content).toContain('**[testowner/testrepo]');
      expect(content).toContain('This is a test repository');
      expect(content).toContain('Last commit:');
      expect(content).toContain('Open: 5 issues, 2 PRs');
    });

    it('should include action items with priority indicators', async () => {
      const repos = [createMockRepoState()];
      const content = await exporter.exportToLogseq(repos);

      expect(content).toContain('🔴 TODO Fix critical security vulnerability #bug');
      expect(content).toContain('🟡 TODO Update dependencies #dependency');
      expect(content).toContain('🟢 TODO Improve code coverage #maintenance');
    });

    it('should include important issues with links', async () => {
      const repos = [createMockRepoState()];
      const content = await exporter.exportToLogseq(repos);

      expect(content).toContain('Important issues:');
      expect(content).toContain('[#42]');
      expect(content).toContain('Security vulnerability in auth');
      expect(content).toContain(
        'Critical security issue affecting user authentication'
      );
    });

    it('should include important PRs with links', async () => {
      const repos = [createMockRepoState()];
      const content = await exporter.exportToLogseq(repos);

      expect(content).toContain('Important PRs:');
      expect(content).toContain('[#10]');
      expect(content).toContain('Add new feature X');
      expect(content).toContain('Major feature that has been waiting for review');
    });

    it('should include GHC versions for Haskell projects', async () => {
      const repos = [
        createMockRepoState({
          ghcVersions: ['9.8.2', '9.10.1', '9.12.1'],
        }),
      ];
      const content = await exporter.exportToLogseq(repos);

      expect(content).toContain('GHC versions: 9.8.2, 9.10.1, 9.12.1');
    });

    it('should include collapsed suggestions', async () => {
      const repos = [createMockRepoState()];
      const content = await exporter.exportToLogseq(repos);

      expect(content).toContain('collapsed:: true');
      expect(content).toContain('Suggestions:');
      expect(content).toContain('Add more tests');
      expect(content).toContain('Update documentation');
    });

    it('should group repositories by status', async () => {
      const repos = [
        createMockRepoState({ fullName: 'owner/active-repo' }),
        createMockRepoState({
          fullName: 'owner/should-archive',
          shouldArchive: true,
          archivedReason: 'No activity in 3 years',
        }),
        createMockRepoState({
          fullName: 'owner/archived-repo',
          archived: true,
        }),
      ];

      const content = await exporter.exportToLogseq(repos);

      expect(content).toContain('### Active Repositories (1)');
      expect(content).toContain('### Repositories to Consider Archiving (1)');
      expect(content).toContain('### Archived Repositories (1)');
    });

    it('should show archive recommendations', async () => {
      const repos = [
        createMockRepoState({
          shouldArchive: true,
          archivedReason: 'No commits in 2+ years, project superseded',
        }),
      ];

      const content = await exporter.exportToLogseq(repos);

      expect(content).toContain('⚠️ **Consider archiving**:');
      expect(content).toContain('No commits in 2+ years, project superseded');
    });

    it('should handle empty action items', async () => {
      const repos = [
        createMockRepoState({
          actionItems: [],
        }),
      ];

      const content = await exporter.exportToLogseq(repos);

      expect(content).not.toContain('Action items:');
    });

    it('should limit to top 5 action items', async () => {
      const repos = [
        createMockRepoState({
          actionItems: Array(10)
            .fill(0)
            .map((_, i) => ({
              priority: 'medium' as const,
              description: `Action item ${i + 1}`,
              category: 'maintenance' as const,
            })),
        }),
      ];

      const content = await exporter.exportToLogseq(repos);

      // Should contain items 1-5
      expect(content).toContain('Action item 1');
      expect(content).toContain('Action item 5');
      // Should not contain items 6-10
      expect(content).not.toContain('Action item 6');
    });

    it('should limit important issues to top 3', async () => {
      const repos = [
        createMockRepoState({
          importantIssues: Array(5)
            .fill(0)
            .map((_, i) => ({
              number: i + 1,
              title: `Issue ${i + 1}`,
              url: `https://github.com/owner/repo/issues/${i + 1}`,
              createdAt: new Date().toISOString(),
              author: 'user',
              labels: [],
              reason: 'Important',
            })),
        }),
      ];

      const content = await exporter.exportToLogseq(repos);

      expect(content).toContain('Issue 1');
      expect(content).toContain('Issue 3');
      expect(content).not.toContain('Issue 4');
    });
  });

  describe('File Export', () => {
    it('should export to Logseq journal file', async () => {
      const repos = [createMockRepoState()];
      const testDate = new Date('2025-01-21');

      await exporter.exportToLogseq(repos, testDate);

      const journalPath = join(TEST_JOURNALS_DIR, '2025_01_21.md');
      expect(existsSync(journalPath)).toBe(true);

      const content = readFileSync(journalPath, 'utf-8');
      expect(content).toContain('## Repository Roundup');
      expect(content).toContain('testowner/testrepo');
    });

    it('should export to standalone markdown file', () => {
      const repos = [createMockRepoState()];
      const outputPath = join(TEST_LOGSEQ_DIR, 'output.md');

      exporter.exportToMarkdown(repos, outputPath);

      expect(existsSync(outputPath)).toBe(true);

      const content = readFileSync(outputPath, 'utf-8');
      expect(content).toContain('## Repository Roundup');
    });

    it('should use collapsed formatting for archived repos', async () => {
      const repos = [
        createMockRepoState({
          fullName: 'owner/archived',
          archived: true,
        }),
      ];

      const content = await exporter.exportToLogseq(repos);

      // Check for collapsed formatting in archived section
      expect(content).toContain('collapsed:: true');
    });
  });

  describe('Priority Sorting', () => {
    it('should sort action items by priority', async () => {
      const repos = [
        createMockRepoState({
          actionItems: [
            { priority: 'low', description: 'Low item', category: 'maintenance' },
            { priority: 'high', description: 'High item', category: 'bug' },
            { priority: 'medium', description: 'Medium item', category: 'feature' },
          ],
        }),
      ];

      const content = await exporter.exportToLogseq(repos);

      // High priority items should appear before low priority
      const highIndex = content.indexOf('🔴 TODO High item');
      const mediumIndex = content.indexOf('🟡 TODO Medium item');
      const lowIndex = content.indexOf('🟢 TODO Low item');

      expect(highIndex).toBeLessThan(mediumIndex);
      expect(mediumIndex).toBeLessThan(lowIndex);
    });
  });
});

import { Octokit } from '@octokit/rest';
import { GitHubRepo, GitHubCommit, GitHubIssue, GitHubPR, GHCInfo } from '../types.js';
import { ENV } from '../config.js';

export class GitHubClient {
  private octokit: Octokit;

  constructor(token?: string) {
    this.octokit = new Octokit({
      auth: token || ENV.GITHUB_TOKEN(),
    });
  }

  async getAuthenticatedUser(): Promise<string> {
    const { data } = await this.octokit.users.getAuthenticated();
    return data.login;
  }

  async getRepository(owner: string, repo: string): Promise<GitHubRepo> {
    const { data } = await this.octokit.repos.get({ owner, repo });
    return data as GitHubRepo;
  }

  async getUserRepositories(username?: string): Promise<GitHubRepo[]> {
    const user = username || (await this.getAuthenticatedUser());
    const { data } = await this.octokit.repos.listForUser({
      username: user,
      per_page: 100,
      sort: 'updated',
    });
    return data as GitHubRepo[];
  }

  async getRecentCommits(
    owner: string,
    repo: string,
    count: number = 10
  ): Promise<GitHubCommit[]> {
    try {
      const { data } = await this.octokit.repos.listCommits({
        owner,
        repo,
        per_page: count,
      });
      return data as GitHubCommit[];
    } catch (error) {
      console.error(`Error fetching commits for ${owner}/${repo}:`, error);
      return [];
    }
  }

  async getLatestCommit(owner: string, repo: string): Promise<GitHubCommit | null> {
    const commits = await this.getRecentCommits(owner, repo, 1);
    return commits[0] || null;
  }

  async getIssues(owner: string, repo: string, state: 'open' | 'closed' | 'all' = 'open'): Promise<GitHubIssue[]> {
    try {
      const { data } = await this.octokit.issues.listForRepo({
        owner,
        repo,
        state,
        per_page: 100,
      });
      // Filter out pull requests (GitHub API returns PRs as issues too)
      return data.filter(issue => !issue.pull_request) as GitHubIssue[];
    } catch (error) {
      console.error(`Error fetching issues for ${owner}/${repo}:`, error);
      return [];
    }
  }

  async getPullRequests(owner: string, repo: string, state: 'open' | 'closed' | 'all' = 'open'): Promise<GitHubPR[]> {
    try {
      const { data } = await this.octokit.pulls.list({
        owner,
        repo,
        state,
        per_page: 100,
      });
      return data as GitHubPR[];
    } catch (error) {
      console.error(`Error fetching PRs for ${owner}/${repo}:`, error);
      return [];
    }
  }

  async getFileContent(owner: string, repo: string, path: string): Promise<string | null> {
    try {
      const { data } = await this.octokit.repos.getContent({
        owner,
        repo,
        path,
      });

      if ('content' in data && data.type === 'file') {
        return Buffer.from(data.content, 'base64').toString('utf-8');
      }
      return null;
    } catch (error) {
      return null;
    }
  }

  async getGHCInfo(owner: string, repo: string): Promise<GHCInfo | null> {
    // Check common CI files for GHC versions
    const ciFiles = [
      '.github/workflows/ci.yml',
      '.github/workflows/test.yml',
      '.github/workflows/build.yml',
      '.github/workflows/haskell.yml',
      '.travis.yml',
      'cabal.project',
    ];

    const versionsFound = new Set<string>();

    for (const file of ciFiles) {
      const content = await this.getFileContent(owner, repo, file);
      if (content) {
        // Look for GHC version patterns
        const ghcMatches = content.matchAll(/ghc[:\s-]+['"]?(\d+\.\d+(?:\.\d+)?)/gi);
        for (const match of ghcMatches) {
          versionsFound.add(match[1]);
        }

        // Also look for matrix definitions
        const matrixMatches = content.matchAll(/['"](\d+\.\d+(?:\.\d+)?)['"](?=.*ghc)/gi);
        for (const match of matrixMatches) {
          versionsFound.add(match[1]);
        }
      }
    }

    if (versionsFound.size === 0) {
      return null;
    }

    const versions = Array.from(versionsFound).sort();
    // As of early 2025, latest stable GHC is 9.12.x
    const latestStableGHC = '9.12.1';
    const hasOutdatedGHC = versions.every(v => {
      const [major, minor] = v.split('.').map(Number);
      return major < 9 || (major === 9 && minor < 8);
    });

    return {
      versionsInCI: versions,
      latestStableGHC,
      hasOutdatedGHC,
    };
  }
}

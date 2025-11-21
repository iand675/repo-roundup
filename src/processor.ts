import { GitHubClient } from './github/client.js';
import { LLMAnalyzer } from './llm/analyzer.js';
import { StateManager } from './state/manager.js';
import { Config, RepoState, AnalysisContext } from './types.js';

export class RepoProcessor {
  private github: GitHubClient;
  private analyzer: LLMAnalyzer;
  private state: StateManager;
  private config: Config;

  constructor(config: Config, statePath?: string) {
    this.config = config;
    this.github = new GitHubClient();
    this.analyzer = new LLMAnalyzer(config);
    this.state = new StateManager(statePath);
  }

  async processRepositories(forceUpdate: boolean = false): Promise<RepoState[]> {
    const results: RepoState[] = [];

    for (const repoSpec of this.config.repositories) {
      console.log(`\nProcessing ${repoSpec}...`);
      try {
        const result = await this.processRepository(repoSpec, forceUpdate);
        results.push(result);
        this.state.setRepoState(result.fullName, result);
      } catch (error) {
        console.error(`Error processing ${repoSpec}:`, error);
      }
    }

    this.state.save();
    return results;
  }

  async processRepository(repoSpec: string, forceUpdate: boolean = false): Promise<RepoState> {
    const [owner, name] = repoSpec.split('/');
    if (!owner || !name) {
      throw new Error(`Invalid repository specification: ${repoSpec}`);
    }

    const fullName = `${owner}/${name}`;

    // Fetch repository data
    const repo = await this.github.getRepository(owner, name);
    const latestCommit = await this.github.getLatestCommit(owner, name);
    const previousState = this.state.getRepoState(fullName);

    // Check if we need to update
    const hasChanges = !previousState ||
      previousState.lastCommitSha !== latestCommit?.sha ||
      forceUpdate;

    if (!hasChanges) {
      console.log(`  No changes detected, skipping analysis`);
      return previousState!;
    }

    console.log(`  Changes detected, analyzing...`);

    // Fetch additional data for analysis
    const [recentCommits, issues, prs, ghcInfo] = await Promise.all([
      this.github.getRecentCommits(owner, name, 10),
      this.github.getIssues(owner, name, 'open'),
      this.github.getPullRequests(owner, name, 'open'),
      this.isHaskellRepo(repo.language)
        ? this.github.getGHCInfo(owner, name)
        : Promise.resolve(null),
    ]);

    // Build analysis context
    const context: AnalysisContext = {
      repo,
      recentCommits,
      issues,
      prs,
      previousState,
      ghcInfo,
    };

    // Analyze with LLM
    const analysis = await this.analyzer.analyzeRepository(context);

    // Create new state
    const newState: RepoState = {
      owner,
      name,
      fullName,
      lastChecked: new Date().toISOString(),
      lastCommitSha: latestCommit?.sha || null,
      lastCommitDate: latestCommit?.commit.author.date || null,
      notes: analysis.notes,
      suggestions: analysis.suggestions,
      actionItems: analysis.actionItems,
      ghcVersions: ghcInfo?.versionsInCI || null,
      openIssuesCount: issues.length,
      openPRsCount: prs.length,
      importantIssues: analysis.importantIssues,
      importantPRs: analysis.importantPRs,
      archived: repo.archived,
      shouldArchive: analysis.shouldArchive,
      archivedReason: analysis.archivedReason,
    };

    console.log(`  Analysis complete`);
    return newState;
  }

  private isHaskellRepo(language: string | null): boolean {
    return language?.toLowerCase() === 'haskell';
  }

  getState(): StateManager {
    return this.state;
  }

  async checkForUpstreamChanges(): Promise<boolean> {
    // Check for GHC releases or other upstream changes
    // This is a placeholder for future implementation
    // Could check Hackage, Stackage, GHC releases, etc.
    return false;
  }
}

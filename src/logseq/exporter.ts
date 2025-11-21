import { writeFileSync, existsSync, mkdirSync, readFileSync, appendFileSync } from 'fs';
import { join } from 'path';
import { format } from 'date-fns';
import { RepoState, Config } from '../types.js';

export class LogseqExporter {
  private config: Config;
  private graphPath: string | null;

  constructor(config: Config, graphPath?: string) {
    this.config = config;
    this.graphPath = graphPath ||
      config.logseq?.graphPath ||
      process.env.LOGSEQ_PATH ||
      null;
  }

  async exportToLogseq(repos: RepoState[], date?: Date): Promise<string> {
    const targetDate = date || new Date();
    const content = this.generateLogseqContent(repos, targetDate);

    if (this.graphPath && this.config.logseq?.enabled) {
      const journalPath = this.getJournalPath(targetDate);
      this.writeToJournal(journalPath, content);
      console.log(`\nExported to Logseq: ${journalPath}`);
    }

    return content;
  }

  private generateLogseqContent(repos: RepoState[], date: Date): string {
    let content = `## Repository Roundup\n`;
    content += `Generated on ${format(date, 'PPpp')}\n\n`;

    // Group repos by status
    const activeRepos = repos.filter(r => !r.archived && !r.shouldArchive);
    const archivedRepos = repos.filter(r => r.archived);
    const shouldArchiveRepos = repos.filter(r => r.shouldArchive && !r.archived);

    if (activeRepos.length > 0) {
      content += `### Active Repositories (${activeRepos.length})\n\n`;
      for (const repo of activeRepos) {
        content += this.formatRepoSection(repo);
      }
    }

    if (shouldArchiveRepos.length > 0) {
      content += `### Repositories to Consider Archiving (${shouldArchiveRepos.length})\n\n`;
      for (const repo of shouldArchiveRepos) {
        content += this.formatRepoSection(repo);
      }
    }

    if (archivedRepos.length > 0) {
      content += `### Archived Repositories (${archivedRepos.length})\n\n`;
      for (const repo of archivedRepos) {
        content += this.formatRepoSection(repo, true);
      }
    }

    return content;
  }

  private formatRepoSection(repo: RepoState, collapsed: boolean = false): string {
    let section = '';

    // Repo header
    section += `- ${collapsed ? 'collapsed:: true\n  ' : ''}**[${repo.fullName}](https://github.com/${repo.fullName})**\n`;

    // Status indicators
    if (repo.shouldArchive) {
      section += `  - ⚠️ **Consider archiving**: ${repo.archivedReason}\n`;
    }

    // Notes
    if (repo.notes) {
      section += `  - ${repo.notes}\n`;
    }

    // Last activity
    if (repo.lastCommitDate) {
      const lastCommitDate = new Date(repo.lastCommitDate);
      section += `  - Last commit: ${format(lastCommitDate, 'PPP')}\n`;
    }

    // GHC versions for Haskell projects
    if (repo.ghcVersions && repo.ghcVersions.length > 0) {
      section += `  - GHC versions: ${repo.ghcVersions.join(', ')}\n`;
    }

    // Open issues and PRs
    if (repo.openIssuesCount > 0 || repo.openPRsCount > 0) {
      section += `  - Open: ${repo.openIssuesCount} issues, ${repo.openPRsCount} PRs\n`;
    }

    // Important issues
    if (repo.importantIssues.length > 0) {
      section += `  - Important issues:\n`;
      for (const issue of repo.importantIssues.slice(0, 3)) {
        section += `    - [#${issue.number}](${issue.url}) ${issue.title} - ${issue.reason}\n`;
      }
    }

    // Important PRs
    if (repo.importantPRs.length > 0) {
      section += `  - Important PRs:\n`;
      for (const pr of repo.importantPRs.slice(0, 3)) {
        section += `    - [#${pr.number}](${pr.url}) ${pr.title} - ${pr.reason}\n`;
      }
    }

    // Action items (top 3-5)
    if (repo.actionItems.length > 0) {
      section += `  - Action items:\n`;
      const topItems = repo.actionItems
        .sort((a, b) => {
          const priorityOrder = { high: 0, medium: 1, low: 2 };
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        })
        .slice(0, 5);

      for (const item of topItems) {
        const emoji = item.priority === 'high' ? '🔴' : item.priority === 'medium' ? '🟡' : '🟢';
        section += `    - ${emoji} TODO ${item.description} #${item.category}\n`;
      }
    }

    // Suggestions (collapsed)
    if (repo.suggestions.length > 0) {
      section += `  - collapsed:: true\n    Suggestions:\n`;
      for (const suggestion of repo.suggestions) {
        section += `    - ${suggestion}\n`;
      }
    }

    section += '\n';
    return section;
  }

  private getJournalPath(date: Date): string {
    if (!this.graphPath) {
      throw new Error('Logseq graph path not configured');
    }

    const journalsDir = join(this.graphPath, 'journals');
    if (!existsSync(journalsDir)) {
      mkdirSync(journalsDir, { recursive: true });
    }

    // Logseq uses format: yyyy_MM_dd.md
    const filename = format(date, 'yyyy_MM_dd') + '.md';
    return join(journalsDir, filename);
  }

  private writeToJournal(journalPath: string, content: string): void {
    // Check if file exists
    if (existsSync(journalPath)) {
      // Append to existing journal
      const existingContent = readFileSync(journalPath, 'utf-8');

      // Check if we already have a Repository Roundup section
      if (existingContent.includes('## Repository Roundup')) {
        console.warn('Repository Roundup section already exists in journal, skipping');
        return;
      }

      appendFileSync(journalPath, '\n' + content);
    } else {
      // Create new journal file
      writeFileSync(journalPath, content, 'utf-8');
    }
  }

  exportToMarkdown(repos: RepoState[], outputPath: string): void {
    const content = this.generateLogseqContent(repos, new Date());
    writeFileSync(outputPath, content, 'utf-8');
    console.log(`\nExported to: ${outputPath}`);
  }
}

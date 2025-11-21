#!/usr/bin/env node

import { Command } from 'commander';
import { loadConfig } from '../config.js';
import { RepoProcessor } from '../processor.js';
import { LogseqExporter } from '../logseq/exporter.js';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read package.json for version
let version = '0.1.0';
try {
  const packageJson = JSON.parse(
    readFileSync(join(__dirname, '../../package.json'), 'utf-8')
  );
  version = packageJson.version;
} catch (error) {
  // Ignore error, use default version
}

const program = new Command();

program
  .name('repo-roundup')
  .description('A daily roundup tool for monitoring GitHub repositories with AI-powered insights')
  .version(version);

program
  .command('check')
  .description('Check all configured repositories for updates')
  .option('-f, --force', 'Force analysis even if no changes detected')
  .option('-c, --config <path>', 'Path to config file')
  .option('-s, --state <path>', 'Path to state file')
  .action(async (options) => {
    try {
      console.log('Loading configuration...');
      const config = loadConfig(options.config);

      console.log(`Checking ${config.repositories.length} repositories...`);
      const processor = new RepoProcessor(config, options.state);
      const results = await processor.processRepositories(options.force);

      console.log('\n✓ Analysis complete!');
      console.log(`Processed ${results.length} repositories`);

      // Show summary
      const withActionItems = results.filter(r => r.actionItems.length > 0);
      const shouldArchive = results.filter(r => r.shouldArchive);

      if (withActionItems.length > 0) {
        console.log(`${withActionItems.length} repositories have action items`);
      }

      if (shouldArchive.length > 0) {
        console.log(`${shouldArchive.length} repositories should be considered for archiving`);
      }
    } catch (error) {
      console.error('Error:', error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

program
  .command('export')
  .description('Export repository analysis to Logseq or markdown')
  .option('-c, --config <path>', 'Path to config file')
  .option('-s, --state <path>', 'Path to state file')
  .option('-o, --output <path>', 'Output path for markdown file (alternative to Logseq)')
  .option('-l, --logseq <path>', 'Path to Logseq graph directory')
  .action(async (options) => {
    try {
      const config = loadConfig(options.config);
      const processor = new RepoProcessor(config, options.state);
      const state = processor.getState();
      const repos = state.getAllRepoStates();

      if (repos.length === 0) {
        console.log('No repository states found. Run "repo-roundup check" first.');
        return;
      }

      const exporter = new LogseqExporter(config, options.logseq);

      if (options.output) {
        exporter.exportToMarkdown(repos, options.output);
      } else {
        await exporter.exportToLogseq(repos);
      }
    } catch (error) {
      console.error('Error:', error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

program
  .command('roundup')
  .description('Run check and export in one command (the daily roundup)')
  .option('-f, --force', 'Force analysis even if no changes detected')
  .option('-c, --config <path>', 'Path to config file')
  .option('-s, --state <path>', 'Path to state file')
  .option('-o, --output <path>', 'Output path for markdown file (alternative to Logseq)')
  .option('-l, --logseq <path>', 'Path to Logseq graph directory')
  .action(async (options) => {
    try {
      console.log('🤠 Starting daily roundup...\n');

      // Run check
      console.log('Loading configuration...');
      const config = loadConfig(options.config);

      console.log(`Checking ${config.repositories.length} repositories...`);
      const processor = new RepoProcessor(config, options.state);
      const results = await processor.processRepositories(options.force);

      console.log('\n✓ Analysis complete!');

      // Run export
      const exporter = new LogseqExporter(config, options.logseq);

      if (options.output) {
        exporter.exportToMarkdown(results, options.output);
      } else {
        await exporter.exportToLogseq(results);
      }

      console.log('\n🎉 Daily roundup complete!');
    } catch (error) {
      console.error('Error:', error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

program
  .command('status')
  .description('Show status of all tracked repositories')
  .option('-c, --config <path>', 'Path to config file')
  .option('-s, --state <path>', 'Path to state file')
  .action(async (options) => {
    try {
      const config = loadConfig(options.config);
      const processor = new RepoProcessor(config, options.state);
      const state = processor.getState();
      const repos = state.getAllRepoStates();

      if (repos.length === 0) {
        console.log('No repository states found. Run "repo-roundup check" first.');
        return;
      }

      console.log(`\nTracking ${repos.length} repositories:\n`);

      for (const repo of repos) {
        console.log(`${repo.fullName}`);
        console.log(`  Last checked: ${new Date(repo.lastChecked).toLocaleString()}`);
        if (repo.lastCommitDate) {
          console.log(`  Last commit: ${new Date(repo.lastCommitDate).toLocaleString()}`);
        }
        console.log(`  Action items: ${repo.actionItems.length}`);
        console.log(`  Open issues: ${repo.openIssuesCount}, PRs: ${repo.openPRsCount}`);
        if (repo.shouldArchive) {
          console.log(`  ⚠️  Should archive: ${repo.archivedReason}`);
        }
        console.log();
      }
    } catch (error) {
      console.error('Error:', error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

program
  .command('init')
  .description('Initialize a new configuration file')
  .option('-o, --output <path>', 'Output path for config file', 'config/config.json')
  .action(async (options) => {
    const { writeFileSync, existsSync, mkdirSync } = await import('fs');
    const { dirname } = await import('path');

    const exampleConfig = {
      repositories: [
        'owner/repo1',
        'owner/repo2',
      ],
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
    };

    try {
      const dir = dirname(options.output);
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
      }

      if (existsSync(options.output)) {
        console.error(`Config file already exists at: ${options.output}`);
        process.exit(1);
      }

      writeFileSync(options.output, JSON.stringify(exampleConfig, null, 2), 'utf-8');
      console.log(`✓ Created config file at: ${options.output}`);
      console.log('\nNext steps:');
      console.log('1. Edit the config file to add your repositories');
      console.log('2. Set GITHUB_TOKEN and ANTHROPIC_API_KEY in your .env file');
      console.log('3. Run: repo-roundup check');
    } catch (error) {
      console.error('Error:', error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

program.parse();

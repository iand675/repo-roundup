import { z } from 'zod';

// Configuration schema
export const ConfigSchema = z.object({
  repositories: z.array(z.string()).describe('List of repositories to monitor (format: owner/repo)'),
  checkInterval: z.string().default('daily').describe('How often to check (daily, weekly, etc.)'),
  llm: z.object({
    model: z.string().default('claude-sonnet-4.0-20250514'),
    maxTokens: z.number().default(8192),
  }).optional(),
  github: z.object({
    includeArchived: z.boolean().default(false),
    includeForks: z.boolean().default(false),
  }).optional(),
  logseq: z.object({
    enabled: z.boolean().default(false),
    graphPath: z.string().optional(),
    template: z.string().optional(),
  }).optional(),
  haskell: z.object({
    trackGHCVersions: z.boolean().default(true),
    preferredGHCVersion: z.string().optional(),
  }).optional(),
});

export type Config = z.infer<typeof ConfigSchema>;

// Repository state
export interface RepoState {
  owner: string;
  name: string;
  fullName: string;
  lastChecked: string;
  lastCommitSha: string | null;
  lastCommitDate: string | null;
  notes: string;
  suggestions: string[];
  actionItems: ActionItem[];
  ghcVersions: string[] | null;
  openIssuesCount: number;
  openPRsCount: number;
  importantIssues: IssueInfo[];
  importantPRs: PRInfo[];
  archived: boolean;
  shouldArchive: boolean | null;
  archivedReason: string | null;
}

export interface ActionItem {
  priority: 'high' | 'medium' | 'low';
  description: string;
  category: 'maintenance' | 'feature' | 'bug' | 'documentation' | 'dependency' | 'deprecation';
}

export interface IssueInfo {
  number: number;
  title: string;
  url: string;
  createdAt: string;
  author: string;
  labels: string[];
  reason: string; // Why this is considered important
}

export interface PRInfo {
  number: number;
  title: string;
  url: string;
  createdAt: string;
  author: string;
  labels: string[];
  reason: string; // Why this is considered important
}

// GitHub API types
export interface GitHubRepo {
  full_name: string;
  name: string;
  owner: {
    login: string;
  };
  archived: boolean;
  fork: boolean;
  pushed_at: string;
  default_branch: string;
  open_issues_count: number;
  description: string | null;
  language: string | null;
  topics: string[];
}

export interface GitHubCommit {
  sha: string;
  commit: {
    author: {
      date: string;
    };
    message: string;
  };
}

export interface GitHubIssue {
  number: number;
  title: string;
  html_url: string;
  created_at: string;
  user: {
    login: string;
  };
  labels: Array<{ name: string }>;
  state: string;
  pull_request?: unknown;
}

export interface GitHubPR {
  number: number;
  title: string;
  html_url: string;
  created_at: string;
  user: {
    login: string;
  };
  labels: Array<{ name: string }>;
  state: string;
  draft: boolean;
}

// LLM Analysis types
export interface AnalysisContext {
  repo: GitHubRepo;
  recentCommits: GitHubCommit[];
  issues: GitHubIssue[];
  prs: GitHubPR[];
  previousState: RepoState | null;
  ghcInfo: GHCInfo | null;
}

export interface GHCInfo {
  versionsInCI: string[];
  latestStableGHC: string;
  hasOutdatedGHC: boolean;
}

export interface AnalysisResult {
  notes: string;
  suggestions: string[];
  actionItems: ActionItem[];
  importantIssues: IssueInfo[];
  importantPRs: PRInfo[];
  shouldArchive: boolean;
  archivedReason: string | null;
}

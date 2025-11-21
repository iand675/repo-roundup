# Repo Roundup - Technical Specification

Version: 0.1.0
Last Updated: January 2025

## Table of Contents

1. [Overview](#overview)
2. [Core Requirements](#core-requirements)
3. [Architecture](#architecture)
4. [Feature Specifications](#feature-specifications)
5. [Data Models](#data-models)
6. [API Specifications](#api-specifications)
7. [Integration Points](#integration-points)
8. [Configuration Schema](#configuration-schema)
9. [Output Formats](#output-formats)
10. [Future Enhancements](#future-enhancements)
11. [Design Decisions](#design-decisions)

---

## Overview

### Purpose

Repo Roundup is an intelligent repository monitoring and maintenance tool designed to help developers and maintainers track the health and status of multiple GitHub repositories. It uses AI (Claude by Anthropic) to provide actionable insights, prioritize work, and maintain a historical record of repository states.

### Goals

1. **Reduce Maintenance Burden**: Automate the discovery of important issues, PRs, and maintenance tasks
2. **Prioritize Work**: Provide AI-generated action items prioritized by importance
3. **Track Changes**: Monitor repositories for meaningful changes over time
4. **Facilitate Decision-Making**: Suggest when to archive, deprecate, or invest in repositories
5. **Integrate with Workflows**: Export insights to daily note-taking systems (Logseq)
6. **Language-Aware Analysis**: Provide specialized insights for language ecosystems (initially Haskell)

### Non-Goals

1. Not a replacement for CI/CD systems
2. Not a code quality analyzer (no static analysis)
3. Not a deployment tool
4. Not a project management system (but integrates with them)

---

## Core Requirements

### Functional Requirements

#### FR-1: Repository Monitoring
- **FR-1.1**: System MUST fetch repository metadata from GitHub API
- **FR-1.2**: System MUST track commit history for each monitored repository
- **FR-1.3**: System MUST fetch and track open issues
- **FR-1.4**: System MUST fetch and track open pull requests
- **FR-1.5**: System MUST detect changes since last check (new commits)
- **FR-1.6**: System MUST support monitoring both public and private repositories
- **FR-1.7**: System SHOULD support batch processing of multiple repositories

#### FR-2: Change Detection
- **FR-2.1**: System MUST maintain state between runs
- **FR-2.2**: System MUST detect new commits by comparing SHAs
- **FR-2.3**: System SHOULD skip analysis if no changes detected (unless forced)
- **FR-2.4**: System SHOULD detect upstream dependency changes (future)
- **FR-2.5**: System MUST persist state to disk in JSON format
- **FR-2.6**: System MUST handle state corruption gracefully

#### FR-3: AI-Powered Analysis
- **FR-3.1**: System MUST use Claude (Anthropic) for repository analysis
- **FR-3.2**: System MUST provide configurable LLM model selection
- **FR-3.3**: System MUST generate human-readable summary notes
- **FR-3.4**: System MUST identify 3-5 prioritized action items
- **FR-3.5**: System MUST categorize action items by type (bug, feature, maintenance, etc.)
- **FR-3.6**: System MUST assign priority levels (high, medium, low)
- **FR-3.7**: System MUST identify important issues that need attention
- **FR-3.8**: System MUST identify important PRs that need attention
- **FR-3.9**: System SHOULD provide reasoning for importance assessments
- **FR-3.10**: System SHOULD consider historical context from previous analyses
- **FR-3.11**: System MUST support web research tools for Claude
- **FR-3.12**: System MUST allow Claude to search the web to verify information
- **FR-3.13**: System MUST allow Claude to fetch specific URLs for documentation
- **FR-3.14**: System MUST limit tool calls to prevent excessive requests (max 5 iterations)
- **FR-3.15**: System SHOULD log when web research tools are used

#### FR-4: Language-Specific Features (Haskell)
- **FR-4.1**: System MUST detect GHC versions from CI configuration files
- **FR-4.2**: System MUST identify outdated GHC versions
- **FR-4.3**: System SHOULD suggest GHC version updates
- **FR-4.4**: System SHOULD track Hackage package information (future)
- **FR-4.5**: System SHOULD track Stackage LTS compatibility (future)

#### FR-5: Archive Recommendations
- **FR-5.1**: System MUST evaluate whether repositories should be archived
- **FR-5.2**: System MUST provide reasoning for archive recommendations
- **FR-5.3**: System SHOULD consider activity level, community interest, and alternatives
- **FR-5.4**: System MUST NOT recommend archiving unless strong evidence exists

#### FR-6: Export and Reporting
- **FR-6.1**: System MUST export results to Logseq journal format
- **FR-6.2**: System MUST export results to standalone Markdown format
- **FR-6.3**: System SHOULD support custom templates (future)
- **FR-6.4**: System MUST include clickable links to issues/PRs
- **FR-6.5**: System MUST format action items with priority indicators
- **FR-6.6**: System MUST group repositories by status (active, archived, should-archive)
- **FR-6.7**: System MUST NOT overwrite existing journal entries

#### FR-7: CLI Interface
- **FR-7.1**: System MUST provide a `check` command for analysis
- **FR-7.2**: System MUST provide an `export` command for output generation
- **FR-7.3**: System MUST provide a `roundup` command combining check+export
- **FR-7.4**: System MUST provide a `status` command for viewing tracked repos
- **FR-7.5**: System MUST provide an `init` command for configuration setup
- **FR-7.6**: System MUST support `--help` for all commands
- **FR-7.7**: System MUST support `--version` flag
- **FR-7.8**: System SHOULD provide progress indicators for long operations

#### FR-8: Configuration Management
- **FR-8.1**: System MUST support JSON configuration files
- **FR-8.2**: System MUST validate configuration against schema
- **FR-8.3**: System MUST support environment variables for secrets
- **FR-8.4**: System MUST provide sensible defaults
- **FR-8.5**: System MUST support custom config file paths
- **FR-8.6**: System SHOULD provide config migration tools (future)

### Non-Functional Requirements

#### NFR-1: Performance
- **NFR-1.1**: Analysis of single repository SHOULD complete within 30 seconds
- **NFR-1.2**: System SHOULD process repositories in parallel where possible
- **NFR-1.3**: System MUST respect GitHub API rate limits
- **NFR-1.4**: System SHOULD cache GitHub responses (future)
- **NFR-1.5**: System MUST NOT block on single repository failures

#### NFR-2: Reliability
- **NFR-2.1**: System MUST handle network failures gracefully
- **NFR-2.2**: System MUST handle API errors without losing state
- **NFR-2.3**: System MUST validate LLM responses before processing
- **NFR-2.4**: System MUST provide meaningful error messages
- **NFR-2.5**: System SHOULD retry transient failures with backoff

#### NFR-3: Maintainability
- **NFR-3.1**: Code MUST use TypeScript with strict mode
- **NFR-3.2**: Code MUST include type definitions for all public APIs
- **NFR-3.3**: System MUST separate concerns (GitHub, LLM, State, Export)
- **NFR-3.4**: Configuration schema MUST be versioned
- **NFR-3.5**: System SHOULD include integration tests (future)

#### NFR-4: Security
- **NFR-4.1**: Secrets MUST be stored in environment variables, not config files
- **NFR-4.2**: System MUST NOT log API keys or tokens
- **NFR-4.3**: System MUST use HTTPS for all API calls
- **NFR-4.4**: GitHub token MUST have minimal required scopes

#### NFR-5: Usability
- **NFR-5.1**: First-time setup SHOULD take less than 5 minutes
- **NFR-5.2**: Error messages MUST be actionable
- **NFR-5.3**: Documentation MUST include examples
- **NFR-5.4**: CLI SHOULD follow standard conventions (--help, --version)

#### NFR-6: Cost Efficiency
- **NFR-6.1**: System MUST minimize LLM API calls through change detection
- **NFR-6.2**: System SHOULD use appropriate LLM model sizes
- **NFR-6.3**: System SHOULD batch API requests where possible

---

## Architecture

### High-Level Architecture

```
┌─────────────┐
│   CLI       │ (Commander.js)
└──────┬──────┘
       │
       v
┌─────────────┐
│  Processor  │ (Orchestration)
└──────┬──────┘
       │
       ├────────────┬────────────┬────────────┬────────────┐
       v            v            v            v            v
┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
│  GitHub  │ │   LLM    │ │  State   │ │  Logseq  │ │  Config  │
│  Client  │ │ Analyzer │ │ Manager  │ │ Exporter │ │  Loader  │
└──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘
     │            │            │
     v            v            v
┌──────────┐ ┌──────────┐ ┌──────────┐
│  GitHub  │ │ Anthropic│ │   File   │
│   API    │ │   API    │ │  System  │
└──────────┘ └──────────┘ └──────────┘
```

### Component Responsibilities

#### CLI (`src/cli/index.ts`)
- Parse command-line arguments
- Route to appropriate commands
- Handle user interaction
- Display results and errors

#### Processor (`src/processor.ts`)
- Orchestrate repository analysis workflow
- Coordinate between components
- Implement change detection logic
- Handle batch processing

#### GitHub Client (`src/github/client.ts`)
- Abstract GitHub API interactions
- Fetch repository metadata
- Fetch commits, issues, PRs
- Parse CI configuration files
- Handle authentication
- Respect rate limits

#### LLM Analyzer (`src/llm/analyzer.ts`)
- Build analysis prompts from context
- Call Anthropic API
- Parse structured responses
- Validate LLM outputs
- Handle API errors

#### State Manager (`src/state/manager.ts`)
- Load/save repository state
- Track changes over time
- Provide state queries
- Handle state migrations

#### Logseq Exporter (`src/logseq/exporter.ts`)
- Format analysis results
- Generate Logseq markdown
- Write to journal files
- Prevent duplicates

#### Config Loader (`src/config.ts`)
- Load and validate configuration
- Parse environment variables
- Provide configuration schema
- Handle missing configs

### Data Flow

1. **Check Command Flow**:
   ```
   CLI → Processor → Config Loader
                  ↓
                  GitHub Client (fetch repo data)
                  ↓
                  State Manager (check for changes)
                  ↓
                  LLM Analyzer (if changes detected)
                  ↓
                  State Manager (save results)
   ```

2. **Export Command Flow**:
   ```
   CLI → Processor → State Manager (load results)
                  ↓
                  Logseq Exporter (format & write)
   ```

3. **Roundup Command Flow**:
   ```
   Combines Check + Export flows
   ```

---

## Feature Specifications

### Feature 1: Repository Monitoring

#### Description
Monitor GitHub repositories for changes and activity.

#### Inputs
- Repository identifier (owner/repo)
- GitHub authentication token
- Previous state (if available)

#### Processing
1. Fetch repository metadata via GitHub API
2. Fetch recent commits (last 10)
3. Fetch open issues (up to 100)
4. Fetch open pull requests (up to 100)
5. Compare current state with previous state
6. Determine if analysis is needed

#### Outputs
- Repository metadata
- Commit history
- Issue list
- PR list
- Change detection flag

#### Error Handling
- Repository not found → Log error, skip repository
- Authentication failure → Exit with error
- Rate limit exceeded → Wait and retry or exit
- Network timeout → Retry with backoff

---

### Feature 2: Change Detection

#### Description
Efficiently detect when repositories need re-analysis.

#### Algorithm
```typescript
function needsAnalysis(repo: string, currentSHA: string, forceFlag: boolean): boolean {
  if (forceFlag) return true;

  const previousState = state.getRepoState(repo);
  if (!previousState) return true; // First time

  if (previousState.lastCommitSha !== currentSHA) return true;

  // Future: Check for upstream changes (GHC releases, etc.)

  return false;
}
```

#### Optimization
- Skip GitHub API calls if possible
- Use conditional requests (ETags) - future enhancement
- Batch requests where possible

---

### Feature 3: AI-Powered Analysis

#### Description
Use Claude to generate intelligent insights about repository health.

#### Prompt Engineering

The prompt includes:
1. **Context**: Repository metadata, description, language, topics
2. **Activity**: Recent commits with messages and dates
3. **Issues**: Open issues with titles, authors, labels
4. **PRs**: Open pull requests with status
5. **History**: Previous analysis notes (for continuity)
6. **Language-Specific**: GHC versions for Haskell projects

#### Expected Output Format (JSON)

```json
{
  "notes": "Summary of current state and changes",
  "suggestions": [
    "General improvement suggestions"
  ],
  "actionItems": [
    {
      "priority": "high|medium|low",
      "description": "Specific actionable task",
      "category": "maintenance|feature|bug|documentation|dependency|deprecation"
    }
  ],
  "importantIssues": [
    {
      "number": 123,
      "title": "Issue title",
      "url": "https://...",
      "createdAt": "ISO date",
      "author": "username",
      "labels": ["bug", "critical"],
      "reason": "Why this is important"
    }
  ],
  "importantPRs": [
    {
      "number": 456,
      "title": "PR title",
      "url": "https://...",
      "createdAt": "ISO date",
      "author": "username",
      "labels": ["enhancement"],
      "reason": "Why this is important"
    }
  ],
  "shouldArchive": false,
  "archivedReason": null
}
```

#### Guidelines for LLM

1. Provide 3-5 actionable items (not more)
2. Prioritize based on impact and urgency
3. Consider repository context (activity level, purpose)
4. Be conservative with archive recommendations
5. Focus on incremental improvements
6. Identify security-critical issues
7. Highlight community engagement opportunities

#### Response Validation

- Ensure JSON is parseable
- Validate required fields exist
- Validate enum values (priority, category)
- Provide fallback if validation fails

---

### Feature 3.5: Web Research Tools

#### Description
Allow Claude to perform web research during analysis to verify information and make informed recommendations.

#### Available Tools

**1. Web Search (`web_search`)**
- Search the web for information
- Returns top search result snippets
- Use cases:
  - Verify latest versions of languages/dependencies
  - Check if packages are deprecated
  - Find best practices
  - Research alternatives

**2. Fetch URL (`fetch_url`)**
- Fetch and read content from a specific URL
- Returns text content of the page
- Use cases:
  - Read documentation
  - Check release notes
  - Verify information from specific sources

#### Implementation

Uses Anthropic's tool calling / function calling feature:

```typescript
const tools = [
  {
    name: 'web_search',
    description: 'Search the web for information...',
    input_schema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: '...' }
      }
    }
  },
  {
    name: 'fetch_url',
    description: 'Fetch and read content from URL...',
    input_schema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: '...' }
      }
    }
  }
]
```

#### Tool Execution Loop

1. Send initial analysis request with tools available
2. If Claude requests tool use (`stop_reason === 'tool_use'`):
   a. Extract tool calls from response
   b. Execute each tool (web search or URL fetch)
   c. Send results back to Claude
   d. Repeat up to 5 times (prevent infinite loops)
3. Return final analysis response

#### Example Flow

```
User: Analyze repository with GHC 8.10.7
  ↓
Claude: I see GHC 8.10.7. Let me check the latest version.
  [tool_use: web_search("latest stable GHC version 2025")]
  ↓
System: Executes web search, returns results
  ↓
Claude: Based on search results, GHC 9.12.1 is latest.
  Returns analysis with recommendation to update
```

#### Safety & Limits

- Maximum 5 tool calls per analysis
- Tool calls are logged to console
- HTTP requests timeout after 30 seconds
- Only HTTP/HTTPS URLs allowed
- Text content limited to 5000 characters
- Basic HTML stripping applied

#### Benefits

- **Accurate Recommendations**: Verify information before suggesting
- **Up-to-Date**: Always use current version information
- **Context-Aware**: Research alternatives specific to repository
- **Trustworthy**: Recommendations based on real data

---

### Feature 4: Haskell-Specific Analysis

#### Description
Provide specialized insights for Haskell repositories.

#### GHC Version Detection

**Search Locations**:
- `.github/workflows/*.yml`
- `.travis.yml`
- `cabal.project`
- `stack.yaml` (future)

**Patterns**:
```regex
ghc[:\s-]+['"]?(\d+\.\d+(?:\.\d+)?)
```

**Analysis**:
- List detected GHC versions
- Compare against latest stable (9.12.x as of 2025)
- Flag if all versions are older than 9.8
- Suggest adding newer versions to CI matrix

#### Hackage Integration (Future)

- Check if package is on Hackage
- Fetch download statistics
- Check for deprecation notices
- Compare versions

#### Stackage Integration (Future)

- Check LTS compatibility
- Suggest Stackage snapshot updates

---

### Feature 5: Archive Recommendations

#### Description
Suggest when repositories should be archived.

#### Criteria (All must be true for recommendation)

1. **Inactivity**: No commits in 24+ months
2. **No Community Interest**: No recent issues or PRs from external contributors
3. **Obsolescence**: One of:
   - Technology is deprecated (e.g., old API that's shut down)
   - Superseded by better alternative
   - No longer maintained by owner
4. **Low Value**: Limited historical or reference value

#### Conservative Approach

The system should be **conservative** and only suggest archiving when there's strong evidence. When in doubt, don't recommend archiving.

#### Output

- Boolean flag: `shouldArchive`
- Text reason: `archivedReason`
- Included in action items if true

---

### Feature 6: Logseq Export

#### Description
Export analysis results to Logseq daily journal format.

#### File Location

```
{logseqPath}/journals/yyyy_MM_dd.md
```

#### Format

See [Output Formats](#output-formats) section.

#### Behavior

- Create file if it doesn't exist
- Append to existing file
- Skip if "Repository Roundup" section already exists
- Use Logseq-specific syntax (collapsed blocks, TODO syntax)

---

### Feature 7: CLI Commands

#### `repo-roundup check`

**Purpose**: Analyze configured repositories

**Options**:
- `-f, --force`: Force analysis even without changes
- `-c, --config <path>`: Custom config path
- `-s, --state <path>`: Custom state file path

**Output**:
- Progress messages for each repository
- Summary of repositories processed
- Count of action items found
- Count of archive suggestions

**Exit Codes**:
- 0: Success
- 1: Error occurred

---

#### `repo-roundup export`

**Purpose**: Export saved analysis to Logseq or Markdown

**Options**:
- `-c, --config <path>`: Custom config path
- `-s, --state <path>`: Custom state file path
- `-o, --output <path>`: Export to markdown file instead
- `-l, --logseq <path>`: Custom Logseq graph path

**Output**:
- Confirmation of export location
- Warning if no state found

---

#### `repo-roundup roundup`

**Purpose**: Run check + export (daily workflow)

**Options**:
- All options from `check` and `export`

**Output**:
- Combined output from both commands
- Final "complete" message

---

#### `repo-roundup status`

**Purpose**: View tracked repository status

**Options**:
- `-c, --config <path>`: Custom config path
- `-s, --state <path>`: Custom state file path

**Output**:
```
Tracking N repositories:

owner/repo1
  Last checked: Jan 20, 2025 10:30 AM
  Last commit: Jan 15, 2025
  Action items: 3
  Open issues: 5, PRs: 2

owner/repo2
  ...
```

---

#### `repo-roundup init`

**Purpose**: Initialize configuration file

**Options**:
- `-o, --output <path>`: Output path (default: config/config.json)

**Output**:
- Creates example config file
- Displays next steps

**Behavior**:
- Creates parent directories if needed
- Fails if file already exists
- Uses sensible defaults

---

## Data Models

### RepoState

```typescript
interface RepoState {
  owner: string;                    // Repository owner
  name: string;                     // Repository name
  fullName: string;                 // "owner/repo"
  lastChecked: string;              // ISO timestamp
  lastCommitSha: string | null;     // Latest commit SHA
  lastCommitDate: string | null;    // ISO timestamp of latest commit
  notes: string;                    // AI-generated summary
  suggestions: string[];            // List of suggestions
  actionItems: ActionItem[];        // Prioritized action items
  ghcVersions: string[] | null;     // GHC versions (Haskell only)
  openIssuesCount: number;          // Count of open issues
  openPRsCount: number;             // Count of open PRs
  importantIssues: IssueInfo[];     // Issues needing attention
  importantPRs: PRInfo[];           // PRs needing attention
  archived: boolean;                // GitHub archived status
  shouldArchive: boolean | null;    // AI recommendation
  archivedReason: string | null;    // Reason for archive recommendation
}
```

### ActionItem

```typescript
interface ActionItem {
  priority: 'high' | 'medium' | 'low';
  description: string;
  category: 'maintenance' | 'feature' | 'bug' | 'documentation' | 'dependency' | 'deprecation';
}
```

### IssueInfo / PRInfo

```typescript
interface IssueInfo {
  number: number;
  title: string;
  url: string;
  createdAt: string;              // ISO timestamp
  author: string;
  labels: string[];
  reason: string;                 // Why this is important
}

interface PRInfo {
  number: number;
  title: string;
  url: string;
  createdAt: string;
  author: string;
  labels: string[];
  reason: string;
}
```

### Config

```typescript
interface Config {
  repositories: string[];         // ["owner/repo", ...]
  checkInterval: string;          // "daily", "weekly", etc.
  llm?: {
    model: string;                // Claude model ID
    maxTokens: number;            // Max response tokens
  };
  github?: {
    includeArchived: boolean;     // Monitor archived repos
    includeForks: boolean;        // Monitor forked repos
  };
  logseq?: {
    enabled: boolean;             // Enable Logseq export
    graphPath: string;            // Path to Logseq graph
    template?: string;            // Custom template (future)
  };
  haskell?: {
    trackGHCVersions: boolean;    // Enable GHC tracking
    preferredGHCVersion?: string; // Target GHC version
  };
}
```

---

## API Specifications

### GitHub API Usage

#### Authentication
- Method: Personal Access Token (PAT)
- Header: `Authorization: token <PAT>`
- Required Scopes: `repo`, `read:org`

#### Endpoints Used

1. **Get Repository**
   - `GET /repos/{owner}/{repo}`
   - Rate: 5000/hour (authenticated)

2. **List Commits**
   - `GET /repos/{owner}/{repo}/commits`
   - Params: `per_page=10`

3. **List Issues**
   - `GET /repos/{owner}/{repo}/issues`
   - Params: `state=open`, `per_page=100`
   - Note: Includes PRs (filter by checking `pull_request` field)

4. **List Pull Requests**
   - `GET /repos/{owner}/{repo}/pulls`
   - Params: `state=open`, `per_page=100`

5. **Get File Content**
   - `GET /repos/{owner}/{repo}/contents/{path}`
   - Used for: CI config files, cabal files, etc.

#### Rate Limiting

- Authenticated: 5000 requests/hour
- Check remaining: Response header `X-RateLimit-Remaining`
- Reset time: Response header `X-RateLimit-Reset`
- Strategy: Log warning if < 100 remaining

---

### Anthropic API Usage

#### Authentication
- Method: API Key
- Header: `x-api-key: <key>`

#### Endpoint

- `POST /v1/messages`

#### Request Format

```json
{
  "model": "claude-sonnet-4.0-20250514",
  "max_tokens": 8192,
  "messages": [
    {
      "role": "user",
      "content": "<prompt>"
    }
  ]
}
```

#### Response Format

```json
{
  "id": "msg_...",
  "type": "message",
  "role": "assistant",
  "content": [
    {
      "type": "text",
      "text": "..."
    }
  ],
  "model": "claude-sonnet-4.0-20250514",
  "stop_reason": "end_turn",
  "usage": {
    "input_tokens": 1234,
    "output_tokens": 567
  }
}
```

#### Error Handling

- 401: Invalid API key → Exit with error
- 429: Rate limit → Wait and retry
- 500: Server error → Retry with backoff
- Parse error: Use fallback response

---

## Integration Points

### Logseq

#### Integration Method
- File system write to `journals/` directory
- Markdown format with Logseq-specific syntax

#### Logseq-Specific Features

1. **Collapsed Blocks**
   ```markdown
   - collapsed:: true
     Content
   ```

2. **TODO Syntax**
   ```markdown
   - TODO Task description #tag
   ```

3. **Links**
   ```markdown
   [[Page Name]]
   [External](https://...)
   ```

4. **Tags**
   ```markdown
   #tag
   ```

#### File Naming
- Format: `yyyy_MM_dd.md`
- Example: `2025_01_21.md`

---

### Environment Variables

Required:
- `GITHUB_TOKEN`: GitHub personal access token
- `ANTHROPIC_API_KEY`: Anthropic API key

Optional:
- `GITHUB_USERNAME`: Default GitHub username
- `LOGSEQ_PATH`: Path to Logseq graph
- `CONFIG_PATH`: Custom config file path

---

### File System

#### Paths Used

- `config/config.json`: Configuration file
- `config/state.json`: Persistent state
- `{LOGSEQ_PATH}/journals/*.md`: Logseq journals
- `.env`: Environment variables

#### Permissions Required

- Read: Config files, CI files (via GitHub API)
- Write: State file, Logseq journals, export files

---

## Configuration Schema

### Schema Definition (Zod)

```typescript
const ConfigSchema = z.object({
  repositories: z.array(z.string())
    .describe('List of repositories to monitor (format: owner/repo)'),

  checkInterval: z.string()
    .default('daily')
    .describe('How often to check (daily, weekly, etc.)'),

  llm: z.object({
    model: z.string()
      .default('claude-sonnet-4.0-20250514'),
    maxTokens: z.number()
      .default(8192),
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
```

### Validation Rules

1. Repository format: Must match `owner/repo` pattern
2. Model: Must be valid Anthropic model ID
3. Max tokens: Must be > 0 and <= model limit
4. Paths: Must be valid file system paths

### Example Configuration

See `config/config.example.json`

---

## Output Formats

### Logseq Format

```markdown
## Repository Roundup
Generated on January 21, 2025 at 10:30 AM

### Active Repositories (3)

- **[owner/repo](https://github.com/owner/repo)**
  - Project is actively maintained with recent commits addressing technical debt.
  - Last commit: January 20, 2025
  - GHC versions: 9.8.2, 9.10.1, 9.12.1
  - Open: 5 issues, 2 PRs
  - Important issues:
    - [#42](https://github.com/owner/repo/issues/42) Memory leak in parser - Critical bug affecting users
  - Action items:
    - 🔴 TODO Fix memory leak in parser #bug
    - 🟡 TODO Update GHC CI matrix to include 9.12.1 #dependency
    - 🟢 TODO Add documentation for new API endpoints #documentation
  - collapsed:: true
    Suggestions:
    - Consider adding automated benchmark tracking
    - Add contributing guidelines for new contributors

### Repositories to Consider Archiving (1)

- **[owner/old-project](https://github.com/owner/old-project)**
  - ⚠️ **Consider archiving**: No activity in 3 years, superseded by new-project
  - Last commit: January 15, 2022
  - Open: 2 issues, 0 PRs

### Archived Repositories (1)

- collapsed:: true
  **[owner/archived-repo](https://github.com/owner/archived-repo)**
  - This repository has been archived by the owner.
  - Last commit: June 1, 2020
```

### Markdown Format

Same as Logseq format, but without Logseq-specific syntax:
- No `collapsed::` properties
- Regular markdown checkboxes instead of TODO syntax
- Standard markdown formatting

---

## Future Enhancements

### High Priority

#### FE-1: Parallel Repository Processing
**Description**: Process multiple repositories concurrently
**Benefit**: Significantly faster for large repository lists
**Implementation**: Use Promise.all() with concurrency limit
**Complexity**: Medium

#### FE-2: Incremental Updates
**Description**: Only fetch changed data from GitHub
**Benefit**: Reduced API calls, faster processing
**Implementation**: Use ETags and conditional requests
**Complexity**: Medium

#### FE-3: Notification System
**Description**: Send notifications for high-priority items
**Benefit**: Don't miss critical issues
**Options**: Email, Slack, Discord
**Complexity**: Medium

#### FE-4: Web Dashboard
**Description**: View repository status in web interface
**Benefit**: Better visualization and exploration
**Technology**: Simple static site or Next.js
**Complexity**: High

### Medium Priority

#### FE-5: Stackage Integration
**Description**: Track Stackage LTS compatibility for Haskell
**Benefit**: Better Haskell ecosystem awareness
**Data Source**: Stackage API
**Complexity**: Low

#### FE-6: Hackage Integration
**Description**: Fetch Hackage package statistics
**Benefit**: Track package downloads and health
**Data Source**: Hackage API
**Complexity**: Low

#### FE-7: Dependency Tracking
**Description**: Monitor upstream dependencies for updates
**Benefit**: Proactive dependency maintenance
**Sources**: Dependabot, GitHub Security, package registries
**Complexity**: High

#### FE-8: Custom Templates
**Description**: User-defined export templates
**Benefit**: Flexibility for different workflows
**Technology**: Handlebars or similar
**Complexity**: Medium

#### FE-9: Multiple LLM Providers
**Description**: Support OpenAI, Google, etc.
**Benefit**: Flexibility and cost optimization
**Implementation**: Abstract LLM interface
**Complexity**: Medium

#### FE-10: Scheduled Runs
**Description**: Built-in scheduler (alternative to cron)
**Benefit**: Easier setup for users
**Technology**: node-cron or similar
**Complexity**: Low

### Low Priority

#### FE-11: Repository Discovery
**Description**: Auto-discover user's repositories
**Benefit**: Easier initial setup
**Implementation**: GitHub API list user repos
**Complexity**: Low

#### FE-12: Issue Creation
**Description**: Create GitHub issues from action items
**Benefit**: Streamline workflow
**Consideration**: Could be noisy
**Complexity**: Medium

#### FE-13: PR Review Assistance
**Description**: Summarize PR changes with AI
**Benefit**: Faster PR reviews
**Complexity**: High

#### FE-14: Code Quality Metrics
**Description**: Track test coverage, code complexity
**Benefit**: More comprehensive analysis
**Sources**: Coverage reports, static analysis tools
**Complexity**: High

#### FE-15: Multi-Language Support
**Description**: Specialized analyzers for Python, Rust, etc.
**Benefit**: Better insights across ecosystems
**Complexity**: High (per language)

#### FE-16: Historical Trends
**Description**: Track metrics over time, generate charts
**Benefit**: Understand repository evolution
**Implementation**: Time-series database or enhanced state
**Complexity**: Medium

#### FE-17: Team Features
**Description**: Multi-user support, shared state
**Benefit**: Team collaboration
**Complexity**: High

#### FE-18: GitHub Actions Integration
**Description**: Run as GitHub Action
**Benefit**: Automated CI/CD integration
**Complexity**: Medium

---

## Design Decisions

### DD-1: Why TypeScript?

**Decision**: Use TypeScript instead of JavaScript or other languages

**Rationale**:
- Type safety reduces bugs
- Excellent tooling and IDE support
- Large ecosystem (npm)
- Good performance for I/O-bound operations
- Familiar to many developers

**Alternatives Considered**:
- Python: Considered but TypeScript chosen for type safety
- Rust: Too complex for this use case
- Go: Considered but TypeScript ecosystem better for this domain

---

### DD-2: Why Claude (Anthropic)?

**Decision**: Use Claude as the primary LLM

**Rationale**:
- Excellent instruction following
- Long context windows (important for repo analysis)
- Structured output capabilities
- Good API reliability
- Reasonable pricing

**Future**: May support multiple providers

---

### DD-3: Why JSON for State?

**Decision**: Use JSON files for state instead of database

**Rationale**:
- Simple to implement
- Human-readable
- Easy to backup and version control
- No database setup required
- Sufficient for expected data volume

**Trade-offs**:
- Not suitable for very large numbers of repositories (100+)
- No query capabilities
- No concurrent access protection

**Future**: May add SQLite option for larger deployments

---

### DD-4: Why Logseq-Specific Export?

**Decision**: Build Logseq-specific export format

**Rationale**:
- User's specific request
- Growing popularity of Logseq for knowledge management
- Daily journal format aligns well with daily roundup concept

**Design**: Generic enough to support other formats in future

---

### DD-5: Conservative Archive Recommendations

**Decision**: Only recommend archiving with strong evidence

**Rationale**:
- Archiving is a significant decision
- Better to not suggest than suggest incorrectly
- Users can override if needed

**Criteria**: Multiple factors must align (inactivity + obsolescence + low value)

---

### DD-6: Change Detection Before Analysis

**Decision**: Only analyze repositories with changes

**Rationale**:
- Significant cost savings (LLM API calls)
- Faster execution
- Reduces noise in daily reports

**Trade-offs**:
- May miss external changes (GHC releases, etc.)
- Can be overridden with --force flag

**Future**: Add upstream change detection

---

### DD-7: CLI-First Design

**Decision**: Build as CLI tool first, not GUI

**Rationale**:
- Easier to automate (cron, schedulers)
- Fits developer workflows
- Easier to build and maintain
- Can be wrapped by GUI later

**Future**: May add web dashboard as separate component

---

### DD-8: Synchronous Processing

**Decision**: Process repositories sequentially (for now)

**Rationale**:
- Simpler implementation
- Easier to debug
- Respects rate limits naturally
- Sufficient for initial use case

**Future**: Add parallel processing with concurrency control

---

### DD-9: No Code Analysis

**Decision**: Don't perform static code analysis

**Rationale**:
- Out of scope for this tool
- Many other tools do this well
- Would require language-specific parsers
- Focus is on maintenance and project management

**Boundary**: Focus on repository-level health, not code-level quality

---

### DD-10: Environment Variables for Secrets

**Decision**: Use .env file for secrets, not config file

**Rationale**:
- Security best practice
- Prevents accidental commits of secrets
- Standard pattern developers expect
- Easy to integrate with secret management systems

---

## Appendix

### A. GitHub Token Setup

1. Go to GitHub Settings → Developer settings → Personal access tokens
2. Generate new token (classic)
3. Select scopes:
   - `repo` (full control of private repositories)
   - `read:org` (read organization membership)
4. Copy token and add to `.env` file

### B. Anthropic API Key Setup

1. Go to https://console.anthropic.com/
2. Create API key
3. Copy key and add to `.env` file

### C. Model Selection Guide

**Claude Sonnet 4.0** (Recommended):
- Best balance of performance and cost
- 200K context window
- Excellent at following instructions

**Claude Opus 4.0** (Alternative):
- Highest intelligence
- Best for complex reasoning
- Higher cost

**Claude Haiku** (Budget option):
- Fastest, cheapest
- May have less nuanced analysis
- Good for high-volume use cases

### D. GitHub API Rate Limits

**Authenticated**: 5000 requests/hour
**Unauthenticated**: 60 requests/hour

**Per Repository** (~4-6 requests):
- Get repository: 1 request
- List commits: 1 request
- List issues: 1 request
- List PRs: 1 request
- Get file contents: 1-2 requests

**Example**: 100 repositories = ~500 requests, well within limits

### E. Cost Estimation

**Anthropic API** (per repository analysis):
- Input: ~2000-4000 tokens
- Output: ~1000-2000 tokens
- Cost: ~$0.03-$0.05 per analysis

**Daily run** with 20 repositories:
- If 5 have changes: 5 × $0.04 = $0.20/day
- Monthly: ~$6

**GitHub API**: Free within rate limits

### F. Logseq Graph Setup

1. Create or open Logseq graph
2. Note the graph directory path
3. Add path to `.env` or config
4. Ensure write permissions

Journals will be created at: `{graph}/journals/yyyy_MM_dd.md`

---

## Glossary

- **GHC**: Glasgow Haskell Compiler
- **LTS**: Long Term Support (Stackage)
- **PAT**: Personal Access Token (GitHub)
- **PR**: Pull Request
- **Repo**: Repository
- **SHA**: Secure Hash Algorithm (Git commit identifier)

---

## Version History

- **0.1.0** (2025-01): Initial specification

---

## References

- [GitHub REST API Documentation](https://docs.github.com/en/rest)
- [Anthropic API Documentation](https://docs.anthropic.com/)
- [Logseq Documentation](https://docs.logseq.com/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Commander.js](https://github.com/tj/commander.js)
- [Zod](https://zod.dev/)

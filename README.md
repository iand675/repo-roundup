# Repo Roundup 🤠

> A daily roundup tool for monitoring GitHub repositories with AI-powered insights

Repo Roundup is a TypeScript-based CLI tool that helps you keep track of your GitHub repositories by automatically analyzing their health, identifying important issues and PRs, and providing actionable recommendations. It uses Claude (Anthropic's LLM) to intelligently evaluate repository status and can export findings to Logseq for your daily journal.

**Perfect for**: Open source maintainers, developers with multiple projects, teams managing repository portfolios

## Documentation

- 🚀 **[Getting Started Guide](GETTING_STARTED.md)** - Complete setup walkthrough
- 📄 **[Technical Specification](SPECIFICATION.md)** - Detailed requirements and architecture
- 📋 **[Feature Requirements](FEATURES.md)** - Current and planned features
- 📝 **[Changelog](CHANGELOG.md)** - Version history and updates

## Quick Start

```bash
# 1. Install dependencies
npm install && npm run build

# 2. Set up environment
cp .env.example .env
# Edit .env with your GITHUB_TOKEN and ANTHROPIC_API_KEY

# 3. Initialize configuration
node dist/cli/index.js init
# Edit config/config.json with your repositories

# 4. Run your first roundup
node dist/cli/index.js roundup --force

# 5. (Optional) Install globally
npm link
repo-roundup roundup
```

## Features

### Core Capabilities

- **🤖 AI-Powered Analysis**: Uses Claude (Anthropic) to intelligently analyze repository health, activity patterns, and maintenance needs
- **🌐 Web-Enhanced Research**: Claude can search the web and fetch URLs to verify information, check latest versions, and research recommendations before making suggestions
- **⚡ Smart Change Detection**: Only re-analyzes repositories when there are new commits, saving time and API costs
- **🎯 Issue & PR Prioritization**: Automatically identifies important issues and PRs that need your attention, with reasoning
- **✅ Actionable Insights**: Generates 3-5 prioritized, actionable items per repository with clear categories and priorities
- **📊 State Management**: Maintains historical state to track repository evolution and detect meaningful changes
- **📝 Logseq Integration**: Exports beautifully formatted reports directly to your Logseq daily journal

### Language-Specific Features

- **Haskell Support**:
  - Detects GHC versions from CI configuration files
  - Identifies outdated GHC versions
  - Suggests updates to stay current with the ecosystem
  - Future: Hackage and Stackage integration

### Archive Management

- **Conservative Archive Recommendations**:
  - Evaluates repositories for potential archiving based on multiple factors
  - Considers: inactivity (24+ months), community interest, obsolescence
  - Provides clear reasoning for suggestions
  - Only recommends when there's strong evidence

### Export & Reporting

- **Flexible Output Formats**:
  - Logseq journal format (with TODO syntax, collapsed blocks, tags)
  - Standalone Markdown files
  - Future: Custom templates, HTML, JSON

### Developer Experience

- **Simple CLI**: Easy-to-use commands (`check`, `export`, `roundup`, `status`, `init`)
- **Configurable**: JSON-based configuration with sensible defaults
- **Efficient**: Respects GitHub rate limits, minimizes LLM API calls
- **Reliable**: Graceful error handling, state persistence, retry logic

## Use Cases

### For Open Source Maintainers

- Keep track of multiple projects without constant context switching
- Identify security issues and critical bugs across all repositories
- Prioritize community contributions and PRs
- Decide when to deprecate or archive old projects
- Stay on top of dependency updates (especially for Haskell/GHC)

### For Development Teams

- Monitor team repositories for maintenance needs
- Track technical debt across projects
- Identify stale PRs and issues
- Maintain consistent repository health
- Generate daily standup talking points

### For Individual Developers

- Maintain side projects without forgetting about them
- Get daily reminders of what needs attention
- Track your own contribution patterns
- Integrate repository status into daily notes (Logseq)

### Example Workflow

1. **Morning**: Run `repo-roundup roundup` as part of your daily routine
2. **Review**: Check Logseq journal for the day's repository status
3. **Prioritize**: Focus on high-priority action items (🔴)
4. **Act**: Address critical issues, review important PRs
5. **Track**: System remembers what you've seen, only alerts on changes

## Requirements

- **Node.js**: 18.0.0 or higher
- **GitHub Account**: With repositories to monitor
- **GitHub Personal Access Token**: With `repo` and `read:org` scopes
- **Anthropic API Key**: For Claude AI analysis
- **Logseq** (Optional): For journal integration

### API Costs & Limits

**GitHub API** (Free):
- 5,000 requests/hour with authentication
- ~4-6 requests per repository
- Example: 100 repositories = ~500 requests (well within limits)

**Anthropic API** (Paid):
- Only charges when analyzing changed repositories
- ~$0.03-$0.05 per repository analysis (without web research)
- ~$0.05-$0.08 per repository with web research (if Claude uses it)
- Example daily cost with 20 repos:
  - If 5 have changes: 5 × $0.06 = $0.30/day (with occasional web research)
  - Monthly: ~$9/month
- First-time run with 20 repos: ~$1.50 (one-time)
- Note: Web research uses additional tokens but provides more accurate recommendations

**Claude Models**:
- **Sonnet 4.0** (Recommended): Best balance of speed and intelligence
- **Opus 4.0**: Highest intelligence, higher cost
- **Haiku**: Fastest and cheapest, good for high-volume

See [SPECIFICATION.md](SPECIFICATION.md) for detailed cost breakdown.

## Installation

```bash
cd repo-roundup
npm install
npm run build
```

### Global Installation

```bash
npm link
```

Now you can use `repo-roundup` from anywhere.

## Configuration

### 1. Environment Variables

Create a `.env` file in the project root:

```bash
# Required
GITHUB_TOKEN=ghp_your_github_personal_access_token
ANTHROPIC_API_KEY=sk-ant-your_anthropic_api_key

# Optional
LOGSEQ_PATH=~/Documents/logseq
GITHUB_USERNAME=your-github-username
```

**GitHub Token Scopes Required**: `repo`, `read:org`

### 2. Configuration File

Initialize a configuration file:

```bash
repo-roundup init
```

Or create `config/config.json` manually:

```json
{
  "repositories": [
    "owner/repo1",
    "owner/repo2",
    "owner/repo3"
  ],
  "checkInterval": "daily",
  "llm": {
    "model": "claude-sonnet-4.0-20250514",
    "maxTokens": 8192
  },
  "github": {
    "includeArchived": false,
    "includeForks": false
  },
  "logseq": {
    "enabled": true,
    "graphPath": "~/Documents/logseq"
  },
  "haskell": {
    "trackGHCVersions": true,
    "preferredGHCVersion": "9.12.1"
  }
}
```

## Usage

### Daily Roundup (Recommended)

Run both analysis and export in one command:

```bash
repo-roundup roundup
```

This will:
1. Check all configured repositories for changes
2. Analyze any repositories with updates
3. Export results to Logseq (if configured) or display summary

### Individual Commands

**Check repositories for updates:**
```bash
repo-roundup check
```

Options:
- `-f, --force` - Force analysis even if no changes detected
- `-c, --config <path>` - Custom config file path
- `-s, --state <path>` - Custom state file path

**Export to Logseq:**
```bash
repo-roundup export
```

Options:
- `-o, --output <path>` - Export to markdown file instead
- `-l, --logseq <path>` - Custom Logseq graph path

**View repository status:**
```bash
repo-roundup status
```

**Initialize configuration:**
```bash
repo-roundup init
```

## Output Format

### Logseq Journal Entry

The tool generates nicely formatted Logseq entries with:

- **Repository header** with link to GitHub
- **Status indicators** (archived, should archive)
- **Summary notes** from AI analysis
- **Last activity** timestamp
- **GHC versions** (for Haskell projects)
- **Open issues/PRs count**
- **Important issues/PRs** with links and reasons
- **Action items** with priorities and categories
  - High priority: 🔴
  - Medium priority: 🟡
  - Low priority: 🟢
- **Suggestions** (collapsed by default)

Example output:

```markdown
## Repository Roundup
Generated on January 21, 2025 at 10:30 AM

### Active Repositories (3)

- **[owner/awesome-project](https://github.com/owner/awesome-project)**
  - Project is actively maintained with recent commits addressing technical debt.
  - Last commit: January 20, 2025
  - GHC versions: 9.8.2, 9.10.1, 9.12.1
  - Open: 5 issues, 2 PRs
  - Important issues:
    - [#42](https://github.com/owner/awesome-project/issues/42) Memory leak in parser - Critical bug affecting users
  - Action items:
    - 🔴 TODO Fix memory leak in parser #bug
    - 🟡 TODO Update GHC CI matrix to include 9.12.1 #dependency
    - 🟢 TODO Add documentation for new API endpoints #documentation
  - collapsed:: true
    Suggestions:
    - Consider adding automated benchmark tracking
    - Add contributing guidelines for new contributors
```

## Scheduling

### macOS (launchd)

Create `~/Library/LaunchAgents/com.user.repo-roundup.plist`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.user.repo-roundup</string>
    <key>ProgramArguments</key>
    <array>
        <string>/usr/local/bin/node</string>
        <string>/path/to/repo-roundup/dist/cli/index.js</string>
        <string>roundup</string>
    </array>
    <key>StartCalendarInterval</key>
    <dict>
        <key>Hour</key>
        <integer>9</integer>
        <key>Minute</key>
        <integer>0</integer>
    </dict>
    <key>StandardOutPath</key>
    <string>/tmp/repo-roundup.log</string>
    <key>StandardErrorPath</key>
    <string>/tmp/repo-roundup.error.log</string>
</dict>
</plist>
```

Load the agent:
```bash
launchctl load ~/Library/LaunchAgents/com.user.repo-roundup.plist
```

### Linux (cron)

Add to your crontab (`crontab -e`):

```bash
0 9 * * * cd /path/to/repo-roundup && node dist/cli/index.js roundup >> /tmp/repo-roundup.log 2>&1
```

## Architecture

```
repo-roundup/
├── src/
│   ├── cli/            # CLI interface
│   ├── github/         # GitHub API client
│   ├── llm/            # LLM analyzer
│   ├── state/          # State management
│   ├── logseq/         # Logseq export
│   ├── config.ts       # Configuration loader
│   ├── processor.ts    # Main processing logic
│   ├── types.ts        # TypeScript types
│   └── index.ts        # Main exports
├── config/
│   ├── config.json     # User configuration
│   └── state.json      # Repository state (auto-generated)
└── dist/               # Compiled JavaScript
```

## How It Works

1. **Change Detection**: The tool checks if repositories have new commits since the last run
2. **Data Gathering**: Fetches repository info, recent commits, issues, PRs, and CI configuration
3. **AI Analysis**: Sends context to Claude for intelligent analysis
4. **Web Research** (New!): Claude can search the web and fetch documentation to verify recommendations:
   - Check latest GHC/language versions
   - Verify if packages are deprecated
   - Research best practices
   - Find alternative solutions
   - Confirm information before suggesting changes
5. **Action Items**: Claude generates 3-5 prioritized, actionable items based on research
6. **State Storage**: Saves analysis results to `config/state.json`
7. **Export**: Formats results for Logseq or markdown

### Example: Web Research in Action

When analyzing a Haskell project, Claude might:
1. Detect GHC 8.10.7 in CI configuration
2. Use web search to verify: "latest stable GHC version 2025"
3. Confirm GHC 9.12.1 is current
4. Suggest specific GHC versions to add to CI matrix
5. Check if there are breaking changes between versions

This ensures recommendations are always accurate and up-to-date!

## Tips

- **First Run**: Use `--force` to analyze all repositories initially
- **Logseq Templates**: The tool works best with existing Logseq journals
- **Custom Prompts**: Modify the prompt in `src/llm/analyzer.ts` for your needs
- **API Costs**: The tool is token-efficient, only analyzing changed repositories
- **Rate Limits**: Respects GitHub API rate limits automatically

## Troubleshooting

**"Missing required environment variable"**
- Ensure `.env` file exists with `GITHUB_TOKEN` and `ANTHROPIC_API_KEY`

**"Configuration file not found"**
- Run `repo-roundup init` or create `config/config.json` manually

**"Repository Roundup section already exists"**
- The tool won't overwrite existing entries. Remove the section or use a different date.

**GitHub API rate limiting**
- Authenticated requests get 5,000 requests/hour
- Check remaining: `curl -H "Authorization: token YOUR_TOKEN" https://api.github.com/rate_limit`

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev -- roundup

# Type check
npm run type-check

# Build
npm run build

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Suite

Comprehensive test suite with **63 tests** covering:
- ✅ Configuration loading and validation
- ✅ State management and persistence
- ✅ LLM web research tools
- ✅ Logseq exporter formatting
- ✅ Integration tests

See [tests/README.md](tests/README.md) for details.

## Roadmap & Future Features

See [SPECIFICATION.md - Future Enhancements](SPECIFICATION.md#future-enhancements) for the complete roadmap.

### High Priority

- **Parallel Repository Processing**: Process multiple repositories concurrently for faster execution
- **Incremental Updates**: Use GitHub ETags for efficient API usage
- **Notification System**: Email/Slack/Discord notifications for high-priority items
- **Web Dashboard**: Visual interface for exploring repository status

### Medium Priority

- **Hackage & Stackage Integration**: Full Haskell ecosystem support
- **Dependency Tracking**: Monitor upstream dependencies for updates
- **Custom Templates**: User-defined export formats
- **Multiple LLM Providers**: Support OpenAI, Google, etc.
- **Built-in Scheduler**: Alternative to cron/launchd

### Experimental Ideas

- **Repository Discovery**: Auto-discover your repositories
- **Issue Creation**: Create GitHub issues from action items
- **PR Review Assistance**: AI-powered PR summaries
- **Historical Trends**: Track metrics over time with charts
- **GitHub Actions Integration**: Run as part of CI/CD

Want to contribute? Pick a feature from the roadmap and open a PR!

## Project Structure

```
repo-roundup/
├── src/
│   ├── cli/index.ts           # CLI interface & commands
│   ├── github/client.ts       # GitHub API wrapper
│   ├── llm/analyzer.ts        # Claude integration & prompt engineering
│   ├── state/manager.ts       # State persistence & change detection
│   ├── logseq/exporter.ts     # Logseq & Markdown export
│   ├── config.ts              # Configuration loading & validation
│   ├── processor.ts           # Main orchestration logic
│   ├── types.ts               # TypeScript type definitions
│   └── index.ts               # Public API exports
├── config/
│   ├── config.json            # User configuration (created by init)
│   ├── config.example.json    # Example configuration
│   └── state.json             # Repository state (auto-generated)
├── dist/                      # Compiled JavaScript (generated)
├── SPECIFICATION.md           # Detailed technical specification
├── README.md                  # This file
├── package.json               # NPM package definition
├── tsconfig.json              # TypeScript configuration
└── .env                       # Environment variables (not in git)
```

## Design Philosophy

1. **Intelligent, Not Noisy**: Only notify when something meaningful changes
2. **Cost-Effective**: Minimize API calls through smart change detection
3. **Actionable**: Focus on what you can do, not just what's happening
4. **Conservative**: Better to under-recommend than over-recommend (especially for archiving)
5. **Maintainable**: Clean separation of concerns, strong typing, clear abstractions
6. **User-Friendly**: Simple CLI, sensible defaults, helpful error messages
7. **Extensible**: Easy to add new languages, exporters, and analyzers

## License

MIT

## Contributing

Issues and pull requests welcome!

**Getting Started**:
1. Read [SPECIFICATION.md](SPECIFICATION.md) for architecture and requirements
2. Check the [Roadmap](#roadmap--future-features) for feature ideas
3. Open an issue to discuss major changes
4. Submit a PR with tests and documentation

**Areas for Contribution**:
- Language-specific analyzers (Python, Rust, Go, etc.)
- Export formats (Notion, Obsidian, etc.)
- Additional LLM providers
- Performance optimizations
- Documentation improvements

## Acknowledgments

- Built with [Anthropic Claude](https://www.anthropic.com/claude) for intelligent analysis
- Uses [Octokit](https://github.com/octokit/octokit.js) for GitHub API access
- Inspired by the need to maintain healthy open source projects

# Changelog

All notable changes to Repo Roundup will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- **Web Research Tools**: Claude can now search the web and fetch URLs during analysis
  - Verify latest versions of dependencies/languages
  - Check if packages are deprecated
  - Research best practices and alternatives
  - Confirm information before making recommendations
  - Max 5 tool calls per analysis to prevent excessive requests
  - Logged tool use for transparency

- **Comprehensive Test Suite**: 63 tests covering core functionality
  - Configuration loading and validation
  - State management and persistence
  - LLM web research tools
  - Logseq exporter formatting
  - Integration tests for processor
  - Test utilities and mock factories
  - Vitest test framework
  - ~90% coverage on tested components

### Planned
- Parallel repository processing
- Incremental GitHub API updates with ETags
- Notification system (Email, Slack, Discord)
- Web dashboard
- Hackage and Stackage integration

## [0.1.0] - 2025-01-21

### Added
- Initial release of Repo Roundup
- GitHub repository monitoring with change detection
- AI-powered analysis using Claude (Anthropic)
- Smart change detection to minimize API calls
- Action item generation (3-5 per repository)
- Priority system (high, medium, low) with emoji indicators
- Important issue and PR identification with reasoning
- Haskell-specific features:
  - GHC version detection from CI files
  - Outdated GHC version warnings
  - GHC update suggestions
- Archive recommendations with conservative approach
- Logseq journal export with proper formatting
- Standalone Markdown export
- CLI commands:
  - `check` - Analyze repositories
  - `export` - Export results
  - `roundup` - Combined workflow
  - `status` - View tracked repos
  - `init` - Initialize configuration
- JSON-based configuration with validation
- State management for tracking changes over time
- Environment variable support for secrets
- Comprehensive documentation:
  - README with quick start and examples
  - SPECIFICATION with detailed requirements
  - FEATURES with roadmap
- Example configuration files
- TypeScript with strict mode
- Error handling and graceful degradation

### Technical Details
- Built with TypeScript 5.7+
- Uses Anthropic SDK for Claude integration
- Uses Octokit for GitHub API access
- Commander.js for CLI
- Zod for configuration validation
- date-fns for date formatting
- Targets Node.js 18+

---

## Release Notes

### v0.1.0 - Initial Release

This is the first public release of Repo Roundup, a tool for monitoring GitHub repositories with AI-powered insights.

**Key Features:**
- Intelligent repository monitoring with Claude AI
- Cost-effective change detection
- Haskell ecosystem support (GHC versions)
- Logseq integration for daily journals
- Simple CLI interface

**Getting Started:**
```bash
npm install && npm run build
node dist/cli/index.js init
# Edit config/config.json and .env
node dist/cli/index.js roundup --force
```

**Known Limitations:**
- Sequential processing (not parallel)
- No caching of GitHub responses
- Haskell-only language-specific features
- Single LLM provider (Anthropic)

**Future Plans:**
See [FEATURES.md](FEATURES.md) for the complete roadmap.

---

## Version History

- **0.1.0** (2025-01-21): Initial release

---

## Upgrade Guide

### Upgrading to v0.1.0

This is the first release, no upgrade needed.

---

## Migration Guide

### From Manual Repository Tracking

If you were previously tracking repositories manually:

1. Install Repo Roundup
2. Create configuration with your repositories
3. Run initial analysis with `--force` flag
4. Set up daily automation (cron/launchd)
5. Review results in Logseq or exported Markdown

---

## Deprecation Notices

None yet.

---

## Security Updates

None yet.

---

## Breaking Changes

None yet.

---

## Contributors

Thank you to all contributors!

- Initial implementation and design

---

[Unreleased]: https://github.com/username/repo-roundup/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/username/repo-roundup/releases/tag/v0.1.0

# Repo Roundup - Feature Requirements

Quick reference for current and planned features.

## ✅ Implemented Features (v0.1.0)

### Core Functionality

- [x] **Repository Monitoring**
  - Fetch repository metadata from GitHub
  - Track commit history
  - Monitor open issues and pull requests
  - Support for public and private repositories
  - Batch processing of multiple repositories

- [x] **Change Detection**
  - Maintain state between runs
  - Detect new commits by comparing SHAs
  - Skip analysis when no changes detected (with force override)
  - Persist state to JSON file
  - Handle state corruption gracefully

- [x] **AI-Powered Analysis**
  - Claude (Anthropic) integration
  - Configurable LLM model selection
  - Human-readable summary notes
  - 3-5 prioritized action items per repository
  - Action item categorization (bug, feature, maintenance, documentation, dependency, deprecation)
  - Priority levels (high, medium, low)
  - Important issue identification with reasoning
  - Important PR identification with reasoning
  - Consider historical context from previous analyses

- [x] **Web Research Capabilities** (New in v0.1.0!)
  - Claude can search the web during analysis
  - Verify latest versions of dependencies/languages
  - Check if packages are deprecated or superseded
  - Research best practices and recommendations
  - Fetch documentation from specific URLs
  - Confirm information before making suggestions
  - Max 5 tool calls per analysis to prevent excessive requests

- [x] **Haskell-Specific Features**
  - Detect GHC versions from CI configuration
  - Identify outdated GHC versions
  - Suggest GHC version updates
  - Parse multiple CI file formats (GitHub Actions, Travis, cabal.project)

- [x] **Archive Recommendations**
  - Evaluate repositories for potential archiving
  - Provide reasoning for recommendations
  - Conservative approach (only recommend with strong evidence)
  - Consider: activity level, community interest, obsolescence

- [x] **Export & Reporting**
  - Logseq journal format export
  - Standalone Markdown export
  - Clickable links to issues/PRs
  - Priority indicators (🔴🟡🟢)
  - Group by status (active, archived, should-archive)
  - Prevent duplicate journal entries
  - Logseq-specific syntax (collapsed blocks, TODO syntax, tags)

- [x] **CLI Interface**
  - `check` command - Analyze repositories
  - `export` command - Export results
  - `roundup` command - Combined check+export
  - `status` command - View tracked repositories
  - `init` command - Initialize configuration
  - Help text for all commands
  - Version flag
  - Custom config and state file paths

- [x] **Configuration Management**
  - JSON configuration files
  - Configuration validation with Zod schema
  - Environment variables for secrets
  - Sensible defaults
  - Example configuration included

### Non-Functional Features

- [x] **Performance**
  - Respect GitHub API rate limits
  - Only analyze changed repositories
  - Efficient state management

- [x] **Reliability**
  - Graceful error handling for network failures
  - Validation of LLM responses
  - Meaningful error messages
  - Continue processing on single repository failure

- [x] **Security**
  - Environment variables for secrets (not in config)
  - No logging of API keys/tokens
  - HTTPS for all API calls
  - Minimal required GitHub token scopes

- [x] **Developer Experience**
  - TypeScript with strict mode
  - Type definitions for all APIs
  - Separated concerns (modules for GitHub, LLM, State, Export)
  - Comprehensive README
  - Detailed technical specification

---

## 🚧 Planned Features

### High Priority (Next Release)

- [ ] **Parallel Repository Processing**
  - Process multiple repositories concurrently
  - Configurable concurrency limit
  - Progress indicators for batch operations
  - Estimated time remaining

- [ ] **Incremental Updates**
  - Use GitHub ETags for conditional requests
  - Cache GitHub responses
  - Reduce API call volume
  - Faster execution for unchanged data

- [ ] **Notification System**
  - Email notifications for high-priority items
  - Slack integration
  - Discord webhooks
  - Configurable notification rules
  - Digest mode (daily summary)

- [ ] **Web Dashboard**
  - View repository status in browser
  - Interactive filters and sorting
  - Historical trend visualization
  - Export options from UI
  - Simple authentication

### Medium Priority

- [ ] **Enhanced Haskell Support**
  - Hackage package information
  - Download statistics
  - Deprecation notices
  - Stackage LTS compatibility
  - Suggest Stackage snapshot updates
  - stack.yaml parsing

- [ ] **Dependency Tracking**
  - Monitor upstream dependency updates
  - Track GHC releases automatically
  - Security vulnerability scanning
  - Integration with Dependabot
  - Suggest dependency updates

- [ ] **Custom Templates**
  - User-defined export templates
  - Template variables and helpers
  - Multiple template support
  - Conditional sections
  - Template validation

- [ ] **Multiple LLM Providers**
  - OpenAI (GPT-4) support
  - Google (Gemini) support
  - Local LLM support (Ollama)
  - Provider fallback
  - Cost comparison and selection

- [ ] **Built-in Scheduler**
  - Cron-like scheduling
  - Run as daemon
  - Configurable intervals
  - Log rotation
  - Health checks

- [ ] **Enhanced State Management**
  - SQLite backend option
  - State migration tools
  - State export/import
  - State versioning
  - Backup and restore

### Low Priority / Future

- [ ] **Repository Discovery**
  - Auto-discover user repositories
  - Filter by language, activity, etc.
  - Suggest repositories to monitor
  - Bulk add/remove

- [ ] **Issue Creation**
  - Create GitHub issues from action items
  - Template-based issue creation
  - Assign issues automatically
  - Link to analysis results

- [ ] **PR Review Assistance**
  - AI-powered PR summaries
  - Highlight important changes
  - Suggest reviewers
  - Review checklist generation

- [ ] **Code Quality Metrics**
  - Test coverage tracking
  - Code complexity metrics
  - Documentation coverage
  - Integration with static analysis tools

- [ ] **Multi-Language Support**
  - Python package analyzer
  - Rust crate analyzer
  - Go module analyzer
  - JavaScript/npm analyzer
  - Language detection and routing

- [ ] **Historical Trends**
  - Track metrics over time
  - Generate trend charts
  - Compare periods
  - Identify patterns
  - Export trend data

- [ ] **Team Features**
  - Multi-user support
  - Shared state/configuration
  - User assignments
  - Team notifications
  - Role-based access

- [ ] **GitHub Actions Integration**
  - Run as GitHub Action
  - Automated scheduling
  - PR comments with analysis
  - Issue labeling
  - Status checks

- [ ] **Additional Export Formats**
  - Notion integration
  - Obsidian format
  - Roam Research format
  - HTML reports
  - JSON API
  - RSS feed

- [ ] **Advanced Filtering**
  - Filter by language
  - Filter by activity level
  - Filter by issue count
  - Custom filter expressions
  - Saved filters

- [x] **Testing & Quality** (v0.1.0)
  - Unit test suite with 63 tests
  - Configuration loading and validation tests
  - State management tests
  - LLM web research tools tests
  - Logseq exporter tests
  - Test utilities and mock factories
  - ~90% coverage on tested components
  - Vitest test framework

- [ ] **Additional Testing** (Future)
  - Integration tests with GitHub API mocks
  - End-to-end tests with real services
  - CLI command tests
  - CI/CD pipeline integration
  - Automated coverage reports
  - Performance benchmarks

---

## 📋 Feature Request Process

Have an idea for a feature? Here's how to suggest it:

1. **Check existing features**: Review this document and [SPECIFICATION.md](SPECIFICATION.md)
2. **Search issues**: Check if someone already requested it
3. **Open an issue**: Use the "Feature Request" template
4. **Provide details**:
   - Use case: Why do you need this?
   - Requirements: What should it do?
   - Alternatives: What are you currently doing instead?
   - Examples: Show examples if possible

### Feature Prioritization Criteria

Features are prioritized based on:

1. **User Value**: How many users benefit?
2. **Implementation Cost**: How complex is it?
3. **Maintenance Burden**: Ongoing cost to maintain?
4. **Strategic Fit**: Aligns with project goals?
5. **Dependencies**: Blocks other features?

---

## 🎯 Feature Categories

### Core Features
Features essential to the primary use case (repository monitoring and analysis)

### Enhancement Features
Features that improve existing functionality

### Integration Features
Features that connect to external services

### Developer Features
Features that help developers using or contributing to the project

### Experimental Features
Features that are being tested or may change significantly

---

## 💡 Feature Ideas (Brainstorm)

These are raw ideas that haven't been fully evaluated:

- Repository health score calculation
- Automated PR merging based on criteria
- Integration with project management tools (Jira, Linear)
- Mobile app or notifications
- Repository comparison and benchmarking
- AI-powered commit message analysis
- Contributor activity tracking
- License compliance checking
- Documentation quality assessment
- API endpoint monitoring for web projects
- Database migration tracking
- Security best practices audit
- Performance regression detection
- Broken link detection in documentation
- Stale branch detection
- Release notes generation
- Changelog automation
- Automated semantic versioning
- Integration testing success rate tracking
- Dependency vulnerability timeline

---

## 📝 Notes

### On Scope

Repo Roundup focuses on **repository-level health and maintenance**, not:
- Code-level quality analysis (use linters/static analyzers)
- Runtime monitoring (use APM tools)
- Deployment automation (use CI/CD platforms)
- Project management (use GitHub Projects, Jira, etc.)

### On Philosophy

Features should:
- **Reduce noise**: Only alert on meaningful changes
- **Be actionable**: Focus on what users can do
- **Save time**: Automate repetitive tasks
- **Respect costs**: Minimize API usage and costs
- **Stay simple**: Prefer simple solutions

### On Maintenance

Features should be:
- **Well-documented**: Clear README and spec
- **Well-tested**: Automated tests where possible
- **Well-typed**: Strong TypeScript types
- **Well-structured**: Clean code organization
- **Well-maintained**: Regular updates and bug fixes

---

## 🔗 Related Documents

- [README.md](README.md) - User documentation and quick start
- [SPECIFICATION.md](SPECIFICATION.md) - Detailed technical specification
- [CHANGELOG.md](CHANGELOG.md) - Version history and changes (to be created)
- [CONTRIBUTING.md](CONTRIBUTING.md) - Contribution guidelines (to be created)

# Getting Started with Repo Roundup

Quick guide to get up and running with your repository monitoring system.

## Prerequisites

Before you begin, ensure you have:

- **Node.js 18+** installed
- **GitHub account** with repositories to monitor
- **Anthropic API account** for Claude access

## Step 1: Installation

```bash
cd repo-roundup
npm install
npm run build
```

## Step 2: Get Your API Keys

### GitHub Personal Access Token

1. Go to https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Give it a descriptive name: "Repo Roundup"
4. Select scopes:
   - ✅ `repo` (Full control of private repositories)
   - ✅ `read:org` (Read org membership)
5. Click "Generate token"
6. **Copy the token** - you won't see it again!

### Anthropic API Key

1. Go to https://console.anthropic.com/
2. Sign up or log in
3. Go to API Keys section
4. Click "Create Key"
5. Give it a name: "Repo Roundup"
6. **Copy the API key**

## Step 3: Configure Environment

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Edit `.env` and add your keys:

```bash
# Required
GITHUB_TOKEN=ghp_your_github_token_here
ANTHROPIC_API_KEY=sk-ant-your_anthropic_key_here

# Optional
LOGSEQ_PATH=/Users/yourname/Documents/logseq
GITHUB_USERNAME=yourusername
```

## Step 4: Create Configuration

Initialize your configuration:

```bash
node dist/cli/index.js init
```

This creates `config/config.json`. Edit it to add your repositories:

```json
{
  "repositories": [
    "octocat/Hello-World",
    "yourusername/your-repo",
    "yourusername/another-repo"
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
    "graphPath": "/Users/yourname/Documents/logseq"
  },
  "haskell": {
    "trackGHCVersions": true,
    "preferredGHCVersion": "9.12.1"
  }
}
```

**Tips**:
- Start with 3-5 repositories to test
- Use format `owner/repo` for each repository
- Set `logseq.enabled: false` if not using Logseq
- You can add more repositories later

## Step 5: First Run

Run your first analysis with the force flag (analyzes all repos):

```bash
node dist/cli/index.js roundup --force
```

This will:
1. ✅ Fetch data from GitHub for each repository
2. 🤖 Analyze each repository with Claude (may use web research)
3. 💾 Save state to `config/state.json`
4. 📝 Export to Logseq (if configured) or display summary

**Expected output**:
```
🤠 Starting daily roundup...

Loading configuration...
Checking 3 repositories...

Processing octocat/Hello-World...
  Changes detected, analyzing...
  Tool use iteration 1/5
  Executing tool: web_search
  Analysis complete

Processing yourusername/your-repo...
  Changes detected, analyzing...
  Analysis complete

Processing yourusername/another-repo...
  Changes detected, analyzing...
  Analysis complete

✓ Analysis complete!

Exported to Logseq: /Users/yourname/Documents/logseq/journals/2025_01_21.md

🎉 Daily roundup complete!
```

## Step 6: Review Results

### Option A: Logseq (Recommended)

Open Logseq and navigate to today's journal page. You'll see:

```markdown
## Repository Roundup
Generated on January 21, 2025 at 10:30 AM

### Active Repositories (3)

- **[octocat/Hello-World](https://github.com/octocat/Hello-World)**
  - This is a simple example repository for testing.
  - Last commit: January 15, 2025
  - Open: 42 issues, 7 PRs
  - Action items:
    - 🔴 TODO Review security vulnerability in dependency #bug
    - 🟡 TODO Update README with new examples #documentation
    - 🟢 TODO Consider adding GitHub Actions for CI #maintenance
```

### Option B: Markdown File

If not using Logseq, export to a file:

```bash
node dist/cli/index.js export --output roundup-$(date +%Y-%m-%d).md
```

View the file:
```bash
cat roundup-2025-01-21.md
```

### Option C: Terminal Status

Check status without exporting:

```bash
node dist/cli/index.js status
```

## Step 7: Set Up Daily Automation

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
        <string>/Users/yourname/path/to/repo-roundup/dist/cli/index.js</string>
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
    <key>WorkingDirectory</key>
    <string>/Users/yourname/path/to/repo-roundup</string>
    <key>EnvironmentVariables</key>
    <dict>
        <key>PATH</key>
        <string>/usr/local/bin:/usr/bin:/bin</string>
    </dict>
</dict>
</plist>
```

Load it:
```bash
launchctl load ~/Library/LaunchAgents/com.user.repo-roundup.plist
```

Verify it's loaded:
```bash
launchctl list | grep repo-roundup
```

### Linux (cron)

Add to crontab (`crontab -e`):

```bash
0 9 * * * cd /home/yourname/repo-roundup && /usr/bin/node dist/cli/index.js roundup >> /tmp/repo-roundup.log 2>&1
```

Verify:
```bash
crontab -l
```

## Step 8: Optional - Global Installation

Install globally so you can run from anywhere:

```bash
npm link
```

Now you can use:
```bash
repo-roundup roundup
repo-roundup status
repo-roundup check --force
```

## Common Workflows

### Daily Use

```bash
# Morning: Check your repositories
repo-roundup roundup

# Review in Logseq or terminal
repo-roundup status
```

### Add New Repository

1. Edit `config/config.json`
2. Add repository to the `repositories` array
3. Run: `repo-roundup check --force` to analyze immediately

### Force Re-Analysis

```bash
# Re-analyze all repositories (ignores change detection)
repo-roundup check --force
```

### Export Only

```bash
# Export existing state without re-analyzing
repo-roundup export
```

## Troubleshooting

### "Missing required environment variable"

**Problem**: `.env` file not found or incomplete

**Solution**:
```bash
cp .env.example .env
# Edit .env with your keys
```

### "Configuration file not found"

**Problem**: No `config/config.json` file

**Solution**:
```bash
node dist/cli/index.js init
# Edit config/config.json with your repositories
```

### "GitHub API rate limit"

**Problem**: Too many requests to GitHub

**Solution**:
- Check remaining: `curl -H "Authorization: token YOUR_TOKEN" https://api.github.com/rate_limit`
- Wait for reset (shown in response)
- Reduce number of repositories if hitting limits frequently

### "Repository Roundup section already exists"

**Problem**: Trying to export to same Logseq journal twice

**Solution**:
- Remove existing section from journal, or
- Export to a file instead: `--output file.md`
- This is expected behavior to prevent duplicates

### Logs Not Appearing

**Problem**: Automated runs not working

**Solution**:
- Check log files: `/tmp/repo-roundup.log` and `/tmp/repo-roundup.error.log`
- Verify paths in launchd/cron configuration
- Test manually first: `node dist/cli/index.js roundup`
- Ensure `.env` is in correct location

## Next Steps

- Read [README.md](README.md) for detailed features
- Check [SPECIFICATION.md](SPECIFICATION.md) for technical details
- Review [FEATURES.md](FEATURES.md) for roadmap
- Browse [CHANGELOG.md](CHANGELOG.md) for updates

## Tips for Success

1. **Start Small**: Begin with 3-5 repositories, expand later
2. **Review Regularly**: Make it part of your daily routine
3. **Customize**: Adjust priorities and categories to your workflow
4. **Act on Insights**: Use action items to drive improvements
5. **Monitor Costs**: Check Anthropic usage dashboard monthly
6. **Keep Updated**: Watch for new features and improvements

## Support

- **Issues**: https://github.com/username/repo-roundup/issues
- **Documentation**: Check docs/ folder for more guides
- **Community**: Join discussions on GitHub

---

🎉 **You're all set!** Your daily repository roundup is ready to go.

Start monitoring your repositories with:
```bash
repo-roundup roundup
```

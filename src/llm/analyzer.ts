import Anthropic from '@anthropic-ai/sdk';
import { AnalysisContext, AnalysisResult, Config } from '../types.js';
import { ENV } from '../config.js';
import { tools, executeTool } from './tools.js';

export class LLMAnalyzer {
  private client: Anthropic;
  private model: string;
  private maxTokens: number;

  constructor(config: Config) {
    this.client = new Anthropic({
      apiKey: ENV.ANTHROPIC_API_KEY(),
    });
    this.model = config.llm?.model || 'claude-sonnet-4.0-20250514';
    this.maxTokens = config.llm?.maxTokens || 8192;
  }

  async analyzeRepository(context: AnalysisContext): Promise<AnalysisResult> {
    const prompt = this.buildAnalysisPrompt(context);

    // Initialize conversation with tools
    const messages: Anthropic.MessageParam[] = [
      {
        role: 'user',
        content: prompt,
      },
    ];

    // Tool use loop - allow Claude to make web requests to research recommendations
    let response = await this.client.messages.create({
      model: this.model,
      max_tokens: this.maxTokens,
      messages,
      tools,
    });

    // Handle tool use loop (max 5 iterations to prevent infinite loops)
    let iterations = 0;
    const maxIterations = 5;

    while (response.stop_reason === 'tool_use' && iterations < maxIterations) {
      iterations++;
      console.log(`    Tool use iteration ${iterations}/${maxIterations}`);

      // Add assistant's response to messages
      messages.push({
        role: 'assistant',
        content: response.content,
      });

      // Execute all tool calls
      const toolResults: Anthropic.ToolResultBlockParam[] = [];

      for (const block of response.content) {
        if (block.type === 'tool_use') {
          console.log(`    Executing tool: ${block.name}`);

          const result = await executeTool(block.name, block.input as Record<string, unknown>);

          toolResults.push({
            type: 'tool_result',
            tool_use_id: block.id,
            content: result,
          });
        }
      }

      // Send tool results back to Claude
      messages.push({
        role: 'user',
        content: toolResults,
      });

      // Get next response
      response = await this.client.messages.create({
        model: this.model,
        max_tokens: this.maxTokens,
        messages,
        tools,
      });
    }

    // Extract final text response
    const responseText = response.content
      .filter((block): block is Anthropic.TextBlock => block.type === 'text')
      .map(block => block.text)
      .join('\n');

    return this.parseAnalysisResponse(responseText, context);
  }

  private buildAnalysisPrompt(context: AnalysisContext): string {
    const { repo, recentCommits, issues, prs, previousState, ghcInfo } = context;

    let prompt = `You are analyzing a GitHub repository to provide maintenance insights and actionable recommendations.

Repository: ${repo.full_name}
Description: ${repo.description || 'No description'}
Language: ${repo.language || 'Unknown'}
Topics: ${repo.topics?.join(', ') || 'None'}
Archived: ${repo.archived}
Last Push: ${repo.pushed_at}
Open Issues: ${repo.open_issues_count}
`;

    if (ghcInfo) {
      prompt += `\nHaskell Project - GHC Info:
- GHC versions in CI: ${ghcInfo.versionsInCI.join(', ')}
- Latest stable GHC: ${ghcInfo.latestStableGHC}
- Has outdated GHC: ${ghcInfo.hasOutdatedGHC}
`;
    }

    if (recentCommits.length > 0) {
      prompt += `\nRecent Commits (${recentCommits.length}):
`;
      recentCommits.slice(0, 5).forEach(commit => {
        prompt += `- ${commit.commit.author.date}: ${commit.commit.message.split('\n')[0]}\n`;
      });
    } else {
      prompt += '\nNo recent commits found.\n';
    }

    if (issues.length > 0) {
      prompt += `\nOpen Issues (${issues.length} total):
`;
      issues.slice(0, 10).forEach(issue => {
        prompt += `- #${issue.number}: ${issue.title} (${issue.user.login}, ${issue.created_at})\n`;
        if (issue.labels.length > 0) {
          prompt += `  Labels: ${issue.labels.map(l => l.name).join(', ')}\n`;
        }
      });
    } else {
      prompt += '\nNo open issues.\n';
    }

    if (prs.length > 0) {
      prompt += `\nOpen Pull Requests (${prs.length} total):
`;
      prs.slice(0, 10).forEach(pr => {
        prompt += `- #${pr.number}: ${pr.title} (${pr.user.login}, ${pr.created_at})${pr.draft ? ' [DRAFT]' : ''}\n`;
        if (pr.labels.length > 0) {
          prompt += `  Labels: ${pr.labels.map(l => l.name).join(', ')}\n`;
        }
      });
    } else {
      prompt += '\nNo open pull requests.\n';
    }

    if (previousState) {
      prompt += `\nPrevious Analysis (from ${previousState.lastChecked}):
${previousState.notes}
`;
    }

    prompt += `\nPlease provide a comprehensive analysis in the following JSON format:

{
  "notes": "A concise summary of the repository's current state and any notable changes since the last check. Focus on activity level, maintenance needs, and overall health.",
  "suggestions": [
    "Suggestion 1",
    "Suggestion 2",
    "..."
  ],
  "actionItems": [
    {
      "priority": "high|medium|low",
      "description": "Clear, actionable item",
      "category": "maintenance|feature|bug|documentation|dependency|deprecation"
    }
  ],
  "importantIssues": [
    {
      "number": 123,
      "title": "Issue title",
      "url": "https://github.com/owner/repo/issues/123",
      "createdAt": "ISO date",
      "author": "username",
      "labels": ["label1", "label2"],
      "reason": "Why this issue is important"
    }
  ],
  "importantPRs": [
    {
      "number": 456,
      "title": "PR title",
      "url": "https://github.com/owner/repo/pull/456",
      "createdAt": "ISO date",
      "author": "username",
      "labels": ["label1"],
      "reason": "Why this PR is important"
    }
  ],
  "shouldArchive": false,
  "archivedReason": null
}

Guidelines:
1. Provide 3-5 actionable items prioritized by importance
2. Identify issues and PRs that need attention (security, bugs, community engagement, stale but valuable contributions)
3. For Haskell projects, consider GHC version compatibility and suggest updates if needed
4. Suggest archiving only if the project appears truly abandoned or obsolete (no commits in 2+ years, no community interest, superseded by better alternatives)
5. Focus on practical, incremental improvements
6. Consider the repository's purpose and activity level when making recommendations
7. **You have access to web search tools** - use them to:
   - Verify latest versions (e.g., current stable GHC version)
   - Check if packages are deprecated or superseded
   - Look up best practices and recommendations
   - Research alternatives when suggesting replacements
   - Confirm information before making recommendations

Return ONLY the JSON object, no additional text.`;

    return prompt;
  }

  private parseAnalysisResponse(response: string, context: AnalysisContext): AnalysisResult {
    try {
      // Try to extract JSON from the response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const parsed = JSON.parse(jsonMatch[0]);

      // Validate and return
      return {
        notes: parsed.notes || '',
        suggestions: parsed.suggestions || [],
        actionItems: parsed.actionItems || [],
        importantIssues: parsed.importantIssues || [],
        importantPRs: parsed.importantPRs || [],
        shouldArchive: parsed.shouldArchive || false,
        archivedReason: parsed.archivedReason || null,
      };
    } catch (error) {
      console.error('Error parsing LLM response:', error);
      console.error('Response:', response);

      // Return a fallback result
      return {
        notes: `Analysis for ${context.repo.full_name}. Error parsing structured response.`,
        suggestions: ['Review repository manually'],
        actionItems: [
          {
            priority: 'medium',
            description: 'Manual review needed',
            category: 'maintenance',
          },
        ],
        importantIssues: [],
        importantPRs: [],
        shouldArchive: false,
        archivedReason: null,
      };
    }
  }
}

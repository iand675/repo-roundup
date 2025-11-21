import Anthropic from '@anthropic-ai/sdk';

/**
 * Web search tool for LLM to research recommendations
 */
export async function webSearch(query: string): Promise<string> {
  try {
    // For now, use a simple fetch to search
    // In production, you might want to use a proper search API like Brave, SerpAPI, etc.
    const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;

    const response = await fetch(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; RepoRoundup/0.1.0)',
      },
    });

    if (!response.ok) {
      return `Error: Failed to fetch search results (${response.status})`;
    }

    const html = await response.text();

    // Extract snippets from HTML (basic parsing)
    // This is a simple implementation - could be improved with a proper HTML parser
    const snippets: string[] = [];
    const resultRegex = /<a class="result__snippet"[^>]*>([^<]+)<\/a>/g;
    let match;

    while ((match = resultRegex.exec(html)) !== null && snippets.length < 5) {
      snippets.push(match[1].trim());
    }

    if (snippets.length === 0) {
      return `No search results found for: ${query}`;
    }

    return `Search results for "${query}":\n\n${snippets.map((s, i) => `${i + 1}. ${s}`).join('\n\n')}`;
  } catch (error) {
    return `Error performing web search: ${error instanceof Error ? error.message : String(error)}`;
  }
}

/**
 * Fetch a specific URL and return its content
 */
export async function fetchUrl(url: string): Promise<string> {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; RepoRoundup/0.1.0)',
      },
      redirect: 'follow',
    });

    if (!response.ok) {
      return `Error: Failed to fetch URL (${response.status})`;
    }

    const html = await response.text();

    // Extract text content (remove HTML tags)
    const text = html
      .replace(/<script[^>]*>.*?<\/script>/gs, '')
      .replace(/<style[^>]*>.*?<\/style>/gs, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    // Limit length to avoid token bloat
    return text.slice(0, 5000);
  } catch (error) {
    return `Error fetching URL: ${error instanceof Error ? error.message : String(error)}`;
  }
}

/**
 * Tool definitions for Claude
 */
export const tools: Anthropic.Tool[] = [
  {
    name: 'web_search',
    description: 'Search the web for information. Use this when you need to verify current information, check latest versions, find documentation, or research best practices. Returns top search result snippets.',
    input_schema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'The search query. Be specific and include relevant keywords.',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'fetch_url',
    description: 'Fetch and read the content of a specific URL. Use this to read documentation, release notes, or specific web pages you need information from. Returns the text content of the page.',
    input_schema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'The full URL to fetch (must start with http:// or https://)',
        },
      },
      required: ['url'],
    },
  },
];

/**
 * Execute a tool call
 */
export async function executeTool(toolName: string, toolInput: Record<string, unknown>): Promise<string> {
  switch (toolName) {
    case 'web_search':
      if (typeof toolInput.query !== 'string') {
        return 'Error: query must be a string';
      }
      return await webSearch(toolInput.query);

    case 'fetch_url':
      if (typeof toolInput.url !== 'string') {
        return 'Error: url must be a string';
      }
      if (!toolInput.url.startsWith('http://') && !toolInput.url.startsWith('https://')) {
        return 'Error: url must start with http:// or https://';
      }
      return await fetchUrl(toolInput.url);

    default:
      return `Error: Unknown tool: ${toolName}`;
  }
}

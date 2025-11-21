import { describe, it, expect, vi, beforeEach } from 'vitest';
import { webSearch, fetchUrl, executeTool, tools } from './tools.js';

// Mock global fetch
global.fetch = vi.fn();

describe('LLM Tools', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('webSearch', () => {
    it('should return search results on success', async () => {
      const mockHTML = `
        <html>
          <body>
            <a class="result__snippet">First search result snippet</a>
            <a class="result__snippet">Second search result snippet</a>
            <a class="result__snippet">Third search result snippet</a>
          </body>
        </html>
      `;

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () => mockHTML,
      });

      const result = await webSearch('test query');

      expect(result).toContain('Search results for "test query"');
      expect(result).toContain('First search result snippet');
      expect(result).toContain('Second search result snippet');
      expect(result).toContain('Third search result snippet');
    });

    it('should handle no search results', async () => {
      const mockHTML = '<html><body>No results</body></html>';

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () => mockHTML,
      });

      const result = await webSearch('nonexistent query');

      expect(result).toContain('No search results found');
    });

    it('should handle fetch errors', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      const result = await webSearch('test query');

      expect(result).toContain('Error: Failed to fetch search results (500)');
    });

    it('should handle network errors', async () => {
      (global.fetch as any).mockRejectedValueOnce(new Error('Network error'));

      const result = await webSearch('test query');

      expect(result).toContain('Error performing web search');
      expect(result).toContain('Network error');
    });

    it('should limit results to 5 snippets', async () => {
      const mockHTML = `
        <html>
          <body>
            ${Array(10)
              .fill(0)
              .map((_, i) => `<a class="result__snippet">Result ${i + 1}</a>`)
              .join('\n')}
          </body>
        </html>
      `;

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () => mockHTML,
      });

      const result = await webSearch('test query');

      // Should contain results 1-5 but not 6-10
      expect(result).toContain('Result 1');
      expect(result).toContain('Result 5');
      expect(result).not.toContain('Result 6');
    });
  });

  describe('fetchUrl', () => {
    it('should fetch and return text content', async () => {
      const mockHTML = `
        <html>
          <head><title>Test Page</title></head>
          <body>
            <h1>Main Content</h1>
            <p>This is some test content.</p>
          </body>
        </html>
      `;

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () => mockHTML,
      });

      const result = await fetchUrl('https://example.com');

      expect(result).toContain('Main Content');
      expect(result).toContain('This is some test content');
      expect(result).not.toContain('<html>');
      expect(result).not.toContain('<body>');
    });

    it('should strip script and style tags', async () => {
      const mockHTML = `
        <html>
          <head>
            <script>console.log('test');</script>
            <style>body { color: red; }</style>
          </head>
          <body>
            <h1>Content</h1>
            <script>alert('test');</script>
          </body>
        </html>
      `;

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () => mockHTML,
      });

      const result = await fetchUrl('https://example.com');

      expect(result).toContain('Content');
      expect(result).not.toContain('console.log');
      expect(result).not.toContain('color: red');
      expect(result).not.toContain('alert');
    });

    it('should limit content to 5000 characters', async () => {
      const longContent = 'a'.repeat(10000);
      const mockHTML = `<html><body>${longContent}</body></html>`;

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () => mockHTML,
      });

      const result = await fetchUrl('https://example.com');

      expect(result.length).toBeLessThanOrEqual(5000);
    });

    it('should handle fetch errors', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 404,
      });

      const result = await fetchUrl('https://example.com/notfound');

      expect(result).toContain('Error: Failed to fetch URL (404)');
    });

    it('should handle network errors', async () => {
      (global.fetch as any).mockRejectedValueOnce(new Error('Network error'));

      const result = await fetchUrl('https://example.com');

      expect(result).toContain('Error fetching URL');
      expect(result).toContain('Network error');
    });
  });

  describe('executeTool', () => {
    it('should execute web_search tool', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () => '<html><a class="result__snippet">Result</a></html>',
      });

      const result = await executeTool('web_search', { query: 'test' });

      expect(result).toContain('Search results');
    });

    it('should execute fetch_url tool', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () => '<html><body>Content</body></html>',
      });

      const result = await executeTool('fetch_url', { url: 'https://example.com' });

      expect(result).toContain('Content');
    });

    it('should return error for invalid tool name', async () => {
      const result = await executeTool('invalid_tool', {});

      expect(result).toContain('Error: Unknown tool');
    });

    it('should validate web_search query parameter', async () => {
      const result = await executeTool('web_search', { query: 123 });

      expect(result).toContain('Error: query must be a string');
    });

    it('should validate fetch_url url parameter', async () => {
      const result = await executeTool('fetch_url', { url: 123 });

      expect(result).toContain('Error: url must be a string');
    });

    it('should validate URL protocol', async () => {
      const result = await executeTool('fetch_url', { url: 'ftp://example.com' });

      expect(result).toContain('Error: url must start with http:// or https://');
    });
  });

  describe('Tool Definitions', () => {
    it('should have web_search tool definition', () => {
      const webSearchTool = tools.find(t => t.name === 'web_search');

      expect(webSearchTool).toBeDefined();
      expect(webSearchTool?.description).toContain('Search the web');
      expect(webSearchTool?.input_schema.properties).toHaveProperty('query');
      expect(webSearchTool?.input_schema.required).toContain('query');
    });

    it('should have fetch_url tool definition', () => {
      const fetchUrlTool = tools.find(t => t.name === 'fetch_url');

      expect(fetchUrlTool).toBeDefined();
      expect(fetchUrlTool?.description).toContain('Fetch and read');
      expect(fetchUrlTool?.input_schema.properties).toHaveProperty('url');
      expect(fetchUrlTool?.input_schema.required).toContain('url');
    });

    it('should have exactly 2 tools defined', () => {
      expect(tools).toHaveLength(2);
    });
  });
});

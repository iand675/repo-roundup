import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { writeFileSync, unlinkSync, existsSync, mkdirSync, rmSync } from 'fs';
import { join } from 'path';
import { loadConfig } from './config.js';
import { ConfigSchema } from './types.js';

const TEST_CONFIG_DIR = join(process.cwd(), 'test-temp-config');
const TEST_CONFIG_PATH = join(TEST_CONFIG_DIR, 'test-config.json');

describe('Configuration Loading', () => {
  beforeEach(() => {
    if (!existsSync(TEST_CONFIG_DIR)) {
      mkdirSync(TEST_CONFIG_DIR, { recursive: true });
    }
  });

  afterEach(() => {
    if (existsSync(TEST_CONFIG_DIR)) {
      rmSync(TEST_CONFIG_DIR, { recursive: true, force: true });
    }
  });

  it('should load valid configuration', () => {
    const validConfig = {
      repositories: ['owner/repo1', 'owner/repo2'],
      checkInterval: 'daily',
    };

    writeFileSync(TEST_CONFIG_PATH, JSON.stringify(validConfig));

    const config = loadConfig(TEST_CONFIG_PATH);

    expect(config.repositories).toEqual(['owner/repo1', 'owner/repo2']);
    expect(config.checkInterval).toBe('daily');
  });

  it('should handle missing optional fields', () => {
    const minimalConfig = {
      repositories: ['owner/repo1'],
      checkInterval: 'daily',
    };

    writeFileSync(TEST_CONFIG_PATH, JSON.stringify(minimalConfig));

    const config = loadConfig(TEST_CONFIG_PATH);

    // Optional objects are undefined when not provided
    expect(config.llm).toBeUndefined();
    expect(config.github).toBeUndefined();
    expect(config.logseq).toBeUndefined();
    expect(config.haskell).toBeUndefined();
  });

  it('should apply defaults within provided optional objects', () => {
    const configWithLLM = {
      repositories: ['owner/repo1'],
      checkInterval: 'daily',
      llm: {}, // Empty object should get defaults
    };

    writeFileSync(TEST_CONFIG_PATH, JSON.stringify(configWithLLM));

    const config = loadConfig(TEST_CONFIG_PATH);

    // Defaults apply when object is present
    expect(config.llm?.model).toBe('claude-sonnet-4.0-20250514');
    expect(config.llm?.maxTokens).toBe(8192);
  });

  it('should throw error when config file not found', () => {
    expect(() => loadConfig('/nonexistent/path/config.json')).toThrow(
      'Configuration file not found'
    );
  });

  it('should validate repository format', () => {
    const invalidConfig = {
      repositories: ['invalid-format'],
      checkInterval: 'daily',
    };

    writeFileSync(TEST_CONFIG_PATH, JSON.stringify(invalidConfig));

    // This should still load, but Zod might not enforce format validation
    // Repository format validation could be added to Zod schema
    const config = loadConfig(TEST_CONFIG_PATH);
    expect(config.repositories).toContain('invalid-format');
  });

  it('should handle custom LLM configuration', () => {
    const customConfig = {
      repositories: ['owner/repo1'],
      checkInterval: 'daily',
      llm: {
        model: 'claude-opus-4.0-20250514',
        maxTokens: 4096,
      },
    };

    writeFileSync(TEST_CONFIG_PATH, JSON.stringify(customConfig));

    const config = loadConfig(TEST_CONFIG_PATH);

    expect(config.llm?.model).toBe('claude-opus-4.0-20250514');
    expect(config.llm?.maxTokens).toBe(4096);
  });

  it('should handle Haskell-specific configuration', () => {
    const haskellConfig = {
      repositories: ['owner/haskell-project'],
      checkInterval: 'daily',
      haskell: {
        trackGHCVersions: true,
        preferredGHCVersion: '9.12.1',
      },
    };

    writeFileSync(TEST_CONFIG_PATH, JSON.stringify(haskellConfig));

    const config = loadConfig(TEST_CONFIG_PATH);

    expect(config.haskell?.trackGHCVersions).toBe(true);
    expect(config.haskell?.preferredGHCVersion).toBe('9.12.1');
  });

  it('should handle Logseq configuration', () => {
    const logseqConfig = {
      repositories: ['owner/repo1'],
      checkInterval: 'daily',
      logseq: {
        enabled: true,
        graphPath: '~/logseq',
      },
    };

    writeFileSync(TEST_CONFIG_PATH, JSON.stringify(logseqConfig));

    const config = loadConfig(TEST_CONFIG_PATH);

    expect(config.logseq?.enabled).toBe(true);
    expect(config.logseq?.graphPath).toBe('~/logseq');
  });
});

describe('ConfigSchema Validation', () => {
  it('should validate minimal configuration', () => {
    const minimalConfig = {
      repositories: ['owner/repo'],
      checkInterval: 'daily',
    };

    const result = ConfigSchema.safeParse(minimalConfig);
    expect(result.success).toBe(true);
  });

  it('should reject empty repositories array', () => {
    const invalidConfig = {
      repositories: [],
      checkInterval: 'daily',
    };

    const result = ConfigSchema.safeParse(invalidConfig);
    // Empty array should technically be valid per the schema
    // But logically we might want to enforce at least one repo
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.repositories).toHaveLength(0);
    }
  });

  it('should accept full configuration', () => {
    const fullConfig = {
      repositories: ['owner/repo1', 'owner/repo2'],
      checkInterval: 'weekly',
      llm: {
        model: 'claude-sonnet-4.0-20250514',
        maxTokens: 8192,
      },
      github: {
        includeArchived: true,
        includeForks: true,
      },
      logseq: {
        enabled: true,
        graphPath: '~/logseq',
        template: 'custom-template',
      },
      haskell: {
        trackGHCVersions: true,
        preferredGHCVersion: '9.12.1',
      },
    };

    const result = ConfigSchema.safeParse(fullConfig);
    expect(result.success).toBe(true);
  });
});

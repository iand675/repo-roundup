import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { Config, ConfigSchema } from './types.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export function loadConfig(configPath?: string): Config {
  const defaultPath = join(process.cwd(), 'config', 'config.json');
  const path = configPath || process.env.CONFIG_PATH || defaultPath;

  if (!existsSync(path)) {
    throw new Error(
      `Configuration file not found at: ${path}\n` +
      'Please create a config.json file. See README for example.'
    );
  }

  const rawConfig = JSON.parse(readFileSync(path, 'utf-8'));
  return ConfigSchema.parse(rawConfig);
}

export function getEnvVar(name: string, required: boolean = true): string {
  const value = process.env[name];
  if (required && !value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value || '';
}

export const ENV = {
  GITHUB_TOKEN: () => getEnvVar('GITHUB_TOKEN'),
  ANTHROPIC_API_KEY: () => getEnvVar('ANTHROPIC_API_KEY'),
  GITHUB_USERNAME: () => getEnvVar('GITHUB_USERNAME', false),
  LOGSEQ_PATH: () => getEnvVar('LOGSEQ_PATH', false),
};

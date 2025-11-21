import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { RepoState } from '../types.js';

export class StateManager {
  private statePath: string;
  private state: Map<string, RepoState>;

  constructor(statePath?: string) {
    this.statePath = statePath || join(process.cwd(), 'config', 'state.json');
    this.state = new Map();
    this.load();
  }

  private load(): void {
    if (existsSync(this.statePath)) {
      try {
        const data = JSON.parse(readFileSync(this.statePath, 'utf-8'));
        this.state = new Map(Object.entries(data));
      } catch (error) {
        console.error('Error loading state:', error);
        this.state = new Map();
      }
    }
  }

  save(): void {
    try {
      // Ensure directory exists
      const dir = dirname(this.statePath);
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
      }

      const data = Object.fromEntries(this.state);
      writeFileSync(this.statePath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (error) {
      console.error('Error saving state:', error);
      throw error;
    }
  }

  getRepoState(fullName: string): RepoState | null {
    return this.state.get(fullName) || null;
  }

  setRepoState(fullName: string, state: RepoState): void {
    this.state.set(fullName, state);
  }

  getAllRepoStates(): RepoState[] {
    return Array.from(this.state.values());
  }

  hasChanges(fullName: string, currentCommitSha: string | null): boolean {
    const previousState = this.getRepoState(fullName);
    if (!previousState) {
      return true; // First time checking this repo
    }
    return previousState.lastCommitSha !== currentCommitSha;
  }

  deleteRepoState(fullName: string): void {
    this.state.delete(fullName);
  }

  clear(): void {
    this.state.clear();
  }

  getRepoCount(): number {
    return this.state.size;
  }
}

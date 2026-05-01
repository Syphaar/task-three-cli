import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import * as fs from 'fs/promises';
import * as path from 'path';
import os from 'os';
import { saveCredentials, loadCredentials, clearCredentials, isAuthenticated } from '../../src/auth/credentials';

// Mock config
jest.mock('../../src/config/index.js', () => ({
  config: {
    CREDENTIALS_DIR: path.join(os.tmpdir(), 'test-insighta'),
    CREDENTIALS_FILE: path.join(os.tmpdir(), 'test-insighta', 'credentials.json'),
  },
  ensureCredentialsDir: jest.fn(async () => {
    await fs.mkdir(path.join(os.tmpdir(), 'test-insighta'), { recursive: true });
  }),
}));

describe('Credentials Management', () => {
  beforeEach(async () => {
    // Create test directory
    const testDir = path.join(os.tmpdir(), 'test-insighta');
    await fs.mkdir(testDir, { recursive: true });
  });

  afterEach(async () => {
    // Clean up test directory
    const testDir = path.join(os.tmpdir(), 'test-insighta');
    try {
      await fs.rm(testDir, { recursive: true, force: true });
    } catch (error) {
      // Ignore cleanup errors
    }
  });

  it('should save credentials to file', async () => {
    const testCredentials = {
      access_token: 'test-access-token',
      refresh_token: 'test-refresh-token',
      username: 'testuser',
      email: 'test@example.com',
      role: 'analyst',
    };

    await saveCredentials(testCredentials);

    // Read file and verify
    const filePath = path.join(os.tmpdir(), 'test-insighta', 'credentials.json');
    const content = await fs.readFile(filePath, 'utf-8');
    const saved = JSON.parse(content);

    expect(saved.username).toBe('testuser');
    expect(saved.email).toBe('test@example.com');
  });

  it('should load credentials from file', async () => {
    const testCredentials = {
      access_token: 'test-token',
      username: 'testuser',
      email: 'test@example.com',
    };

    await saveCredentials(testCredentials);
    const loaded = await loadCredentials();

    expect(loaded.username).toBe('testuser');
    expect(loaded.access_token).toBe('test-token');
  });

  it('should return empty object when credentials file does not exist', async () => {
    const loaded = await loadCredentials();
    expect(loaded).toEqual({});
  });

  it('should clear credentials', async () => {
    const testCredentials = {
      access_token: 'test-token',
      username: 'testuser',
    };

    await saveCredentials(testCredentials);
    await clearCredentials();

    const loaded = await loadCredentials();
    expect(loaded).toEqual({});
  });

  it('should return false when not authenticated', async () => {
    const authenticated = await isAuthenticated();
    expect(authenticated).toBe(false);
  });

  it('should return true when authenticated', async () => {
    await saveCredentials({
      access_token: 'test-token',
      username: 'testuser',
    });

    const authenticated = await isAuthenticated();
    expect(authenticated).toBe(true);
  });
});

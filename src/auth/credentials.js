import fs from 'fs/promises';
import path from 'path';
import { config, ensureCredentialsDir } from '../config/index.js';
import chalk from 'chalk';

export async function saveCredentials(credentials) {
  try {
    await ensureCredentialsDir();
    const data = JSON.stringify(credentials, null, 2);
    await fs.writeFile(config.CREDENTIALS_FILE, data, {
      mode: 0o600, // Read/write for owner only
    });
  } catch (error) {
    throw new Error(`Failed to save credentials: ${error.message}`);
  }
}

export async function loadCredentials() {
  try {
    const data = await fs.readFile(config.CREDENTIALS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return {};
    }
    throw new Error(`Failed to load credentials: ${error.message}`);
  }
}

export async function clearCredentials() {
  try {
    await fs.unlink(config.CREDENTIALS_FILE);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw new Error(`Failed to clear credentials: ${error.message}`);
    }
  }
}

export async function isAuthenticated() {
  const credentials = await loadCredentials();
  return !!(credentials.access_token && credentials.username);
}

export async function getCurrentUser() {
  const credentials = await loadCredentials();
  if (!credentials.username) {
    throw new Error('Not authenticated');
  }
  return {
    username: credentials.username,
    email: credentials.email || 'unknown',
    role: credentials.role || 'analyst',
  };
}

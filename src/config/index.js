import os from 'os';
import path from 'path';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Configuration
export const config = {
  // Backend API
  API_BASE_URL: process.env.INSIGHTA_API_URL || 'http://localhost:5000',
  
  // GitHub OAuth
  GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID_CLI,
  GITHUB_OAUTH_URL: 'https://github.com/login/oauth/authorize',
  GITHUB_TOKEN_URL: 'https://github.com/login/oauth/access_token',
  
  // CLI Configuration
  CLI_PORT: parseInt(process.env.CLI_PORT || '3000', 10),
  CLI_CALLBACK_HOST: 'localhost',
  
  // Paths
  CREDENTIALS_DIR: path.join(os.homedir(), '.insighta'),
  CREDENTIALS_FILE: path.join(os.homedir(), '.insighta', 'credentials.json'),
  
  // Token expiry (in seconds)
  TOKEN_EXPIRY: 3 * 60, // 3 minutes
  REFRESH_TOKEN_EXPIRY: 5 * 60, // 5 minutes
};

// Ensure credentials directory exists
export async function ensureCredentialsDir() {
  try {
    await fs.mkdir(config.CREDENTIALS_DIR, { recursive: true });
  } catch (error) {
    // Directory might already exist
  }
}

export async function getRandomPort() {
  return new Promise((resolve) => {
    const { createServer } = require('http');
    const server = createServer();
    server.listen(0, () => {
      const port = server.address().port;
      server.close(() => resolve(port));
    });
  });
}

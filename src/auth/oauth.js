import crypto from 'crypto';
import { promisify } from 'util';
import http from 'http';
import url from 'url';
import chalk from 'chalk';
import ora from 'ora';
import { config } from '../config/index.js';
import axios from 'axios';

const randomBytes = promisify(crypto.randomBytes);

let openModule;
try {
  openModule = await import('open');
} catch (e) {
  // 'open' package might not be available
}

export function createCallbackServer(port) {
  return new Promise((resolve, reject) => {
    let callbackResolve;
    let callbackReject;
    const callbackPromise = new Promise((res, rej) => {
      callbackResolve = res;
      callbackReject = rej;
    });

    const server = http.createServer((req, res) => {
      if (req.url && req.url.startsWith('/callback')) {
        const parsedUrl = url.parse(req.url, true);
        const { code, state, error } = parsedUrl.query;

        if (error) {
          res.writeHead(400, { 'Content-Type': 'text/html' });
          res.end(
            '<h1>Authentication Failed</h1><p>Check your terminal for details.</p>'
          );
          server.close();
          callbackReject(new Error(`OAuth error: ${error}`));
          return;
        }

        if (code && state) {
          res.writeHead(200, { 'Content-Type': 'text/html' });
          res.end(
            '<h1>Authentication Successful</h1><p>You can close this window and return to your terminal.</p>'
          );
          server.close();
          callbackResolve({ code, state });
          return;
        }

        res.writeHead(400, { 'Content-Type': 'text/html' });
        res.end('<h1>Invalid Callback</h1>');
        server.close();
        callbackReject(new Error('Invalid callback parameters'));
      } else {
        res.writeHead(404);
        res.end('Not Found');
      }
    });

    server.on('error', (error) => {
      callbackReject(error);
    });

    server.listen(port, 'localhost', () => {
      resolve({ server, callbackPromise });
    });

    setTimeout(() => {
      server.close();
      callbackReject(new Error('Authentication timed out. Please try again.'));
    }, 5 * 60 * 1000);
  });
}

export async function getAuthUrlFromBackend() {
  const response = await axios.get(
    `${config.API_BASE_URL}/auth/github`,
    {
      params: {
        mode: 'cli',
        interface: 'cli',
      },
      headers: {
        Accept: 'application/json',
      },
    }
  );

  const { authUrl, codeVerifier } = response.data;
  return { authUrl, codeVerifier };
}

export function rewriteRedirectUri(authUrl, newRedirectUri) {
  const parsed = new URL(authUrl);
  parsed.searchParams.set('redirect_uri', newRedirectUri);
  return parsed.toString();
}

export async function openBrowser(authUrl) {
  try {
    if (openModule && openModule.default) {
      await openModule.default(authUrl);
    }
  } catch {
    console.log(chalk.yellow('Could not open browser automatically.'));
    console.log(chalk.cyan('Please visit this URL to authenticate:\n'));
    console.log(chalk.blue.underline(authUrl) + '\n');
  }
}

export async function exchangeCodeForTokens(code, codeVerifier) {
  const response = await axios.post(
    `${config.API_BASE_URL}/auth/github/token`,
    {
      code,
      code_verifier: codeVerifier,
      mode: 'cli',
    },
    {
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );

  const { accessToken, refreshToken, user } = response.data;

  return {
    access_token: accessToken,
    refresh_token: refreshToken,
    user,
  };
}

export async function refreshAccessToken(refreshToken) {
  try {
    const response = await axios.post(
      `${config.API_BASE_URL}/auth/refresh`,
      {
        refresh_token: refreshToken,
      }
    );

    const { access_token, refresh_token } = response.data;
    return { access_token, refresh_token };
  } catch (error) {
    throw new Error('Failed to refresh token. Please login again.');
  }
}

export async function logoutRequest(accessToken) {
  try {
    await axios.post(
      `${config.API_BASE_URL}/auth/logout`,
      {},
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
  } catch (error) {
    // Ignore errors for logout
  }
}

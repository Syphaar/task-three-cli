import { Command } from 'commander';
import ora from 'ora';
import chalk from 'chalk';
import { config, ensureCredentialsDir } from '../config/index.js';
import {
  createCallbackServer,
  getAuthUrlFromBackend,
  rewriteRedirectUri,
  openBrowser,
  exchangeCodeForTokens,
  logoutRequest,
} from '../auth/oauth.js';
import {
  loadCredentials,
  saveCredentials,
  clearCredentials,
  getCurrentUser,
} from '../auth/credentials.js';
import { displayError, displaySuccess } from '../utils/formatters.js';

async function handleLogin() {
  try {
    const existingCredentials = await loadCredentials();
    if (existingCredentials.access_token && existingCredentials.username) {
      const now = Math.floor(Date.now() / 1000);
      if (existingCredentials.expires_at && existingCredentials.expires_at < now) {
        console.log(chalk.yellow('\n Session expired. Please login again.\n'));
        await clearCredentials();
      } else {
        console.log(
          chalk.yellow(
            `\n Already logged in as @${existingCredentials.username}`
          )
        );
        console.log(chalk.gray('Run `insighta logout` to switch accounts\n'));
        return;
      }
    }

    await ensureCredentialsDir();

    // Start callback server first
    const callbackSpinner = ora('Starting OAuth callback server...').start();
    const { callbackPromise } = await createCallbackServer(config.CLI_PORT);
    callbackSpinner.succeed('Callback server ready');

    // Get auth URL from backend
    const authSpinner = ora('Preparing authentication...').start();
    const { authUrl, codeVerifier } = await getAuthUrlFromBackend();
    authSpinner.succeed('Auth URL received');

    // Rewrite redirect to point to CLI callback server
    const cliCallbackUrl = `http://localhost:${config.CLI_PORT}/callback`;
    const finalAuthUrl = rewriteRedirectUri(authUrl, cliCallbackUrl);

    // Open browser
    await openBrowser(finalAuthUrl);
    console.log(chalk.cyan('\nComplete login in browser...\n'));

    // Wait for callback
    const waitForCallback = ora('Waiting for authentication...').start();
    const { code } = await callbackPromise;
    waitForCallback.succeed('Authentication received');

    // Exchange code for tokens via backend
    const exchangeSpinner = ora('Exchanging code for tokens...').start();
    const { access_token, refresh_token, user } =
      await exchangeCodeForTokens(code, codeVerifier);
    exchangeSpinner.succeed('Tokens received');

    // Save credentials
    const saveSpinner = ora('Saving credentials...').start();
    const now = Math.floor(Date.now() / 1000);
    const username = user.username || user.login || user.name || 'user';
    await saveCredentials({
      access_token,
      refresh_token,
      username,
      email: user.email || '',
      avatar_url: user.avatar_url || '',
      role: user.role || 'analyst',
      expires_at: now + config.TOKEN_EXPIRY,
      refresh_expires_at: now + config.REFRESH_TOKEN_EXPIRY,
    });
    saveSpinner.succeed('Credentials saved');

    displaySuccess(
      `Logged in as ${chalk.cyan('@' + username)}`
    );
    console.log(chalk.gray(`Email: ${user.email || ''}`));
    console.log(chalk.gray(`Role: ${user.role || 'analyst'}\n`));
  } catch (error) {
    displayError(error.message || 'Failed to authenticate');
    process.exit(1);
  }
}

async function handleLogout() {
  try {
    const spinner = ora('Logging out...').start();

    const credentials = await loadCredentials();

    if (credentials.access_token) {
      try {
        await logoutRequest(credentials.access_token);
      } catch (error) {
        // Ignore server errors for logout
      }
    }

    await clearCredentials();
    spinner.succeed('Logged out');

    displaySuccess('Successfully logged out');
  } catch (error) {
    displayError(error.message || 'Failed to logout');
    process.exit(1);
  }
}

async function handleWhoami() {
  try {
    const user = await getCurrentUser();

    console.log('');
    console.log(chalk.bold('Current User:'));
    console.log(chalk.cyan(`  @${user.username}`));
    console.log(chalk.gray(`  Role: ${chalk.yellow(user.role)}`));
    console.log('');
  } catch (error) {
    displayError('Not logged in. Run: insighta login');
    process.exit(1);
  }
}

export function authCommand(program) {
  const auth = new Command('auth').description(
    'Authentication commands'
  );

  auth
    .command('login')
    .description('Authenticate with GitHub')
    .action(handleLogin);

  auth
    .command('logout')
    .description('Logout and clear local credentials')
    .action(handleLogout);

  auth
    .command('whoami')
    .description('Display current user information')
    .action(handleWhoami);

  program.addCommand(auth);

  // Top-level aliases
  program
    .command('login')
    .description('Authenticate with GitHub')
    .action(handleLogin);

  program
    .command('logout')
    .description('Logout and clear local credentials')
    .action(handleLogout);

  program
    .command('whoami')
    .description('Display current user information')
    .action(handleWhoami);
}

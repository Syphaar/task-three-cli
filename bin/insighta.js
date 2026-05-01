#!/usr/bin/env node

import { program } from 'commander';
import { authCommand } from '../src/commands/auth.js';
import { profilesCommand } from '../src/commands/profiles.js';
import { loadCredentials } from '../src/auth/credentials.js';
import chalk from 'chalk';

const VERSION = '1.0.0';

program
  .name('insighta')
  .description('Insighta Labs+ - Secure Profile Intelligence System CLI')
  .version(VERSION);

// Register commands
authCommand(program);
profilesCommand(program);

// Global error handling
program
  .hook('preAction', async () => {
    // Optionally check if user is authenticated for non-auth commands
    const command = program.args[0];
    if (command && !['login', 'help', '--version', '-V'].includes(command)) {
      try {
        const credentials = await loadCredentials();
        if (!credentials.access_token) {
          console.error(
            chalk.red('\n✗ Not logged in. Run:'),
            chalk.cyan('insighta login')
          );
          process.exit(1);
        }
      } catch (error) {
        // Credentials might not exist, which is ok for some commands
        if (command === 'login') return;
      }
    }
  });

program
  .on('--help', () => {
    console.log('\n' + chalk.bold('Examples:'));
    console.log(
      '  ' + chalk.cyan('insighta login') + '                    Authenticate with GitHub'
    );
    console.log(
      '  ' +
        chalk.cyan('insighta profiles list') +
        '          List all profiles'
    );
    console.log(
      '  ' +
        chalk.cyan('insighta profiles search "query"') +
        '  Search profiles'
    );
    console.log(
      '  ' +
        chalk.cyan('insighta profiles get <id>') +
        '        Get a specific profile'
    );
    console.log(
      '  ' +
        chalk.cyan('insighta profiles export --format csv') +
        ' Export profiles'
    );
    console.log('');
  });

program.parse(process.argv);

if (!process.argv.slice(2).length) {
  program.outputHelp();
}

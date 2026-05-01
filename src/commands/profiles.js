import { Command } from 'commander';
import ora from 'ora';
import chalk from 'chalk';
import { apiClient } from '../api/client.js';
import {
  formatTable,
  formatProfile,
  exportToCSV,
  displayError,
  displaySuccess,
  displayInfo,
  parseFilterOptions,
  parseSortOptions,
  validatePageOptions,
} from '../utils/formatters.js';

export function profilesCommand(program) {
  const profiles = new Command('profiles').description('Manage profiles');

  // insighta profiles list
  profiles
    .command('list')
    .description('List all profiles with filters')
    .option('--gender <value>', 'Filter by gender (male/female)')
    .option('--country <code>', 'Filter by country code (e.g., NG, US)')
    .option('--age-group <value>', 'Filter by age group (adult/young/senior)')
    .option('--min-age <value>', 'Filter by minimum age')
    .option('--max-age <value>', 'Filter by maximum age')
    .option('--sort-by <field>', 'Sort by field (name, age, created_at)')
    .option('--order <direction>', 'Sort direction (asc/desc)')
    .option('--page <number>', 'Page number (default: 1)')
    .option('--limit <number>', 'Results per page (default: 10)')
    .action(async (options) => {
      try {
        const spinner = ora('Fetching profiles...').start();

        const filters = parseFilterOptions(options);
        const sort = parseSortOptions(options);
        const { page, limit } = validatePageOptions(options);

        const queryParams = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
          ...filters,
          ...sort,
        });

        const response = await apiClient.get(
          `/api/profiles?${queryParams.toString()}`
        );

        spinner.stop();

        const { data, total, total_pages, links } = response;

        if (data.length === 0) {
          displayInfo('No profiles found');
          return;
        }

        // Format and display table
        const headers = [
          'ID',
          'Name',
          'Gender',
          'Gender %',
          'Age',
          'Age Group',
          'Country',
          'Country Name',
          'Country %',
          'Created',
        ];

        const rows = data.map((profile) => formatProfile(profile));

        console.log('\n' + formatTable(headers, rows) + '\n');

        // Display pagination info
        console.log(
          chalk.gray(
            `Page ${page} of ${total_pages} • Total: ${total} profiles`
          )
        );

        if (links.next) {
          console.log(chalk.gray(`Next page: insighta profiles list --page ${page + 1}\n`));
        } else {
          console.log('');
        }
      } catch (error) {
        displayError(error.message || 'Failed to fetch profiles');
        process.exit(1);
      }
    });

  // insighta profiles get <id>
  profiles
    .command('get <id>')
    .description('Get a specific profile by ID')
    .action(async (id) => {
      try {
        const spinner = ora('Fetching profile...').start();

        const response = await apiClient.get(`/api/profiles/${id}`);
        const profile = response.data;

        spinner.succeed('Profile loaded');

        console.log('');
        console.log(chalk.bold.cyan(`Profile: ${profile.name}`));
        console.log(chalk.gray('─'.repeat(50)));
        console.log(chalk.gray(`ID:                   ${profile.id}`));
        console.log(chalk.gray(`Name:                 ${profile.name}`));
        console.log(
          chalk.gray(
            `Gender:               ${profile.gender} (${(profile.gender_probability * 100).toFixed(1)}%)`
          )
        );
        console.log(
          chalk.gray(
            `Age:                  ${profile.age} (${profile.age_group})`
          )
        );
        console.log(
          chalk.gray(
            `Country:              ${profile.country_name} (${profile.country_id}) (${(profile.country_probability * 100).toFixed(1)}%)`
          )
        );
        console.log(
          chalk.gray(
            `Created:              ${new Date(profile.created_at).toLocaleString()}`
          )
        );
        console.log(chalk.gray('─'.repeat(50)) + '\n');
      } catch (error) {
        displayError(error.message || 'Failed to fetch profile');
        process.exit(1);
      }
    });

  // insighta profiles search
  profiles
    .command('search <query>')
    .description('Search profiles using natural language')
    .option('--page <number>', 'Page number (default: 1)')
    .option('--limit <number>', 'Results per page (default: 10)')
    .action(async (query, options) => {
      try {
        const spinner = ora('Searching profiles...').start();

        const { page, limit } = validatePageOptions(options);

        const queryParams = new URLSearchParams({
          q: query,
          page: page.toString(),
          limit: limit.toString(),
        });

        const response = await apiClient.get(
          `/api/profiles/search?${queryParams.toString()}`
        );

        spinner.stop();

        const { data, total, total_pages, links } = response;

        if (data.length === 0) {
          displayInfo(`No profiles found matching: "${query}"`);
          return;
        }

        // Format and display table
        const headers = [
          'ID',
          'Name',
          'Gender',
          'Gender %',
          'Age',
          'Age Group',
          'Country',
          'Country Name',
          'Country %',
          'Created',
        ];

        const rows = data.map((profile) => formatProfile(profile));

        console.log('\n' + formatTable(headers, rows) + '\n');

        // Display pagination info
        console.log(
          chalk.gray(
            `Page ${page} of ${total_pages} • Total: ${total} results`
          )
        );

        if (links.next) {
          console.log(
            chalk.gray(
              `Next page: insighta profiles search "${query}" --page ${page + 1}\n`
            )
          );
        } else {
          console.log('');
        }
      } catch (error) {
        displayError(error.message || 'Failed to search profiles');
        process.exit(1);
      }
    });

  // insighta profiles create (admin only)
  profiles
    .command('create')
    .description('Create a new profile (admin only)')
    .option('--name <name>', 'Profile name (required)')
    .action(async (options) => {
      try {
        if (!options.name) {
          displayError('--name is required');
          process.exit(1);
        }

        const spinner = ora('Creating profile...').start();

        const response = await apiClient.post('/api/profiles', {
          name: options.name,
        });

        spinner.succeed('Profile created');

        const profile = response.data;

        console.log('');
        console.log(chalk.bold.green(`✓ Profile created successfully`));
        console.log(chalk.gray('─'.repeat(50)));
        console.log(chalk.gray(`ID:                   ${profile.id}`));
        console.log(chalk.gray(`Name:                 ${profile.name}`));
        console.log(
          chalk.gray(
            `Gender:               ${profile.gender} (${(profile.gender_probability * 100).toFixed(1)}%)`
          )
        );
        console.log(
          chalk.gray(
            `Age:                  ${profile.age} (${profile.age_group})`
          )
        );
        console.log(
          chalk.gray(
            `Country:              ${profile.country_name} (${profile.country_id}) (${(profile.country_probability * 100).toFixed(1)}%)`
          )
        );
        console.log(chalk.gray('─'.repeat(50)) + '\n');
      } catch (error) {
        displayError(
          error.response?.status === 403
            ? 'Only admins can create profiles'
            : error.message || 'Failed to create profile'
        );
        process.exit(1);
      }
    });

  // insighta profiles export
  profiles
    .command('export')
    .description('Export profiles to CSV')
    .option('--format <type>', 'Export format (default: csv)', 'csv')
    .option('--gender <value>', 'Filter by gender')
    .option('--country <code>', 'Filter by country')
    .option('--age-group <value>', 'Filter by age group')
    .option('--min-age <value>', 'Filter by minimum age')
    .option('--max-age <value>', 'Filter by maximum age')
    .option('--sort-by <field>', 'Sort by field')
    .option('--order <direction>', 'Sort direction')
    .action(async (options) => {
      try {
        const spinner = ora('Exporting profiles...').start();

        const filters = parseFilterOptions(options);
        const sort = parseSortOptions(options);

        // Fetch all profiles with filters (paginate if needed)
        const queryParams = new URLSearchParams({
          limit: '100', // Fetch in batches
          ...filters,
          ...sort,
        });

        const response = await apiClient.get(
          `/api/profiles?${queryParams.toString()}`
        );

        const allProfiles = [...response.data];
        let page = 2;

        // If there are more pages, fetch them all
        while (response.links?.next && page <= 100) {
          const nextParams = new URLSearchParams({
            page: page.toString(),
            limit: '100',
            ...filters,
            ...sort,
          });

          const nextResponse = await apiClient.get(
            `/api/profiles?${nextParams.toString()}`
          );

          allProfiles.push(...nextResponse.data);
          page++;

          if (!nextResponse.links?.next) break;
        }

        spinner.text = 'Writing CSV file...';

        const filepath = await exportToCSV(allProfiles, filters);

        spinner.succeed('Export complete');

        displaySuccess(`Profiles exported to ${chalk.cyan(filepath)}`);
        console.log(chalk.gray(`Total profiles: ${allProfiles.length}\n`));
      } catch (error) {
        displayError(error.message || 'Failed to export profiles');
        process.exit(1);
      }
    });

  program.addCommand(profiles);
}

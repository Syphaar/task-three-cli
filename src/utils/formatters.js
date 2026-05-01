import { table as tableGen, getBorderCharacters } from 'table';
import chalk from 'chalk';
import fs from 'fs/promises';
import path from 'path';

export function formatTable(headers, rows, options) {
  const formattedHeaders = headers.map((h) => chalk.bold.cyan(h));

  const config = {
    border: getBorderCharacters('norc'),
    columnDefault: { paddingLeft: 1, paddingRight: 1 },
  };

  const tableData = [formattedHeaders, ...rows];
  return tableGen(tableData, config);
}

export function formatProfile(profile) {
  return [
    profile.id || 'N/A',
    profile.name || 'N/A',
    profile.gender || 'N/A',
    `${(profile.gender_probability * 100).toFixed(1)}%` || 'N/A',
    profile.age || 'N/A',
    profile.age_group || 'N/A',
    profile.country_id || 'N/A',
    profile.country_name || 'N/A',
    `${(profile.country_probability * 100).toFixed(1)}%` || 'N/A',
    new Date(profile.created_at).toLocaleDateString() || 'N/A',
  ];
}

export async function exportToCSV(profiles, filters) {
  const timestamp = new Date().toISOString().slice(0, 10);
  const filename = `profiles_${timestamp}.csv`;

  const headers = [
    'id',
    'name',
    'gender',
    'gender_probability',
    'age',
    'age_group',
    'country_id',
    'country_name',
    'country_probability',
    'created_at',
  ];

  // Create CSV content
  const csvContent = [
    headers.join(','),
    ...profiles.map((profile) =>
      [
        `"${profile.id}"`,
        `"${profile.name}"`,
        `"${profile.gender}"`,
        profile.gender_probability,
        profile.age,
        `"${profile.age_group}"`,
        `"${profile.country_id}"`,
        `"${profile.country_name}"`,
        profile.country_probability,
        `"${profile.created_at}"`,
      ].join(',')
    ),
  ].join('\n');

  // Write to current working directory
  const filepath = path.join(process.cwd(), filename);
  await fs.writeFile(filepath, csvContent, 'utf-8');

  return filepath;
}

export function displayError(message) {
  console.error(chalk.red(`\n✗ Error: ${message}\n`));
}

export function displaySuccess(message) {
  console.log(chalk.green(`\n✓ ${message}\n`));
}

export function displayInfo(message) {
  console.log(chalk.blue(`\nℹ ${message}\n`));
}

export function displayWarning(message) {
  console.log(chalk.yellow(`\n⚠ ${message}\n`));
}

export function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

export function parseFilterOptions(options) {
  const filters = {};

  if (options.gender) filters.gender = options.gender;
  if (options.country) filters.country_id = options.country;
  if (options.ageGroup) filters.age_group = options.ageGroup;
  if (options.minAge) filters.min_age = parseInt(options.minAge, 10);
  if (options.maxAge) filters.max_age = parseInt(options.maxAge, 10);

  return filters;
}

export function parseSortOptions(options) {
  const sort = {};

  if (options.sortBy) {
    sort.sort_by = options.sortBy;
    if (options.order) {
      sort.order = options.order.toLowerCase();
    }
  }

  return sort;
}

export function validatePageOptions(options) {
  const page = Math.max(1, parseInt(options.page || '1', 10));
  const limit = Math.max(1, Math.min(100, parseInt(options.limit || '10', 10)));

  return { page, limit };
}

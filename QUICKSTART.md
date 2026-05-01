# Insighta CLI - Quick Reference

## Installation

```bash
npm install -g insighta-cli
```

## Authentication

```bash
insighta login              # Authenticate with GitHub
insighta logout             # Logout and clear credentials
insighta whoami              # Show current user info
insighta auth --help        # Show all auth commands
```

## Profile Commands

### List Profiles

```bash
insighta profiles list                                      # All profiles
insighta profiles list --page 2 --limit 20                 # Paginate
insighta profiles list --gender female                      # Filter by gender
insighta profiles list --country NG                         # Filter by country
insighta profiles list --age-group adult                    # Filter by age group
insighta profiles list --min-age 25 --max-age 40           # Filter by age range
insighta profiles list --sort-by age --order desc          # Sort results
```

### Get Single Profile

```bash
insighta profiles get <uuid>                               # Get profile details
```

### Search Profiles

```bash
insighta profiles search "young females from Nigeria"       # Natural language search
insighta profiles search "males over 30"                   # Age range search
insighta profiles search "adult professionals" --page 2    # With pagination
```

### Create Profile

```bash
insighta profiles create --name "John Doe"                 # Admin only
```

### Export Profiles

```bash
insighta profiles export                                   # Export all to CSV
insighta profiles export --gender female                   # Export with filters
insighta profiles export --country US --sort-by age        # Export and sort
```

## Common Filters

| Filter | Values | Example |
|--------|--------|---------|
| `--gender` | male, female | `--gender female` |
| `--country` | ISO country codes | `--country NG` |
| `--age-group` | young, adult, senior | `--age-group adult` |
| `--min-age` | number | `--min-age 25` |
| `--max-age` | number | `--max-age 40` |
| `--sort-by` | name, age, created_at | `--sort-by age` |
| `--order` | asc, desc | `--order desc` |
| `--page` | number | `--page 2` |
| `--limit` | number (1-100) | `--limit 50` |

## Status Codes

| Status | Meaning |
|--------|---------|
| ✓ | Success |
| ✗ | Error |
| ℹ | Information |
| ⚠ | Warning |

## Error Messages & Solutions

| Error | Solution |
|-------|----------|
| `Not logged in` | Run: `insighta login` |
| `Session expired` | Run: `insighta login` |
| `Only admins can create` | Use an admin account |
| `Failed to connect` | Verify backend is running |
| `Invalid country code` | Use ISO country codes (NG, US, etc.) |

## Advanced Examples

```bash
# Export all young females from Nigeria
insighta profiles export --gender female --country NG --age-group young

# Search and paginate results
insighta profiles search "professionals" --page 2 --limit 50

# List adults, sorted by age, 20 per page
insighta profiles list --age-group adult --sort-by age --limit 20

# Get user info
insighta auth whoami
```

## Environment Variables

```bash
# Set backend URL
export INSIGHTA_API_URL=https://api.example.com

# Set GitHub client ID
export GITHUB_CLIENT_ID=your_client_id

# Set CLI port for OAuth callback
export CLI_PORT=3000
```

## Credential Storage

Credentials are stored at: `~/.insighta/credentials.json`

**Never commit this file or share its contents!**

## Help

```bash
insighta --help                    # Show all commands
insighta --version                 # Show version
insighta login --help             # Show login help
insighta profiles --help          # Show profiles subcommands
insighta profiles list --help     # Show list options
```

## Troubleshooting

```bash
# Check if logged in
insighta whoami

# Clear credentials and re-login
insighta logout
insighta login

# Verify backend URL
echo $INSIGHTA_API_URL

# Check Node version
node --version    # Should be 16.0.0+
```

## Performance Tips

1. **Use pagination** for large datasets: `--limit 10`
2. **Filter early**: Use filters to reduce data fetched
3. **Export in batches**: Don't export all at once
4. **Reuse tokens**: Don't logout/login frequently

## Security Reminders

✓ Never commit `.env` files  
✓ Never share `~/.insighta/credentials.json`  
✓ Use HTTPS URLs in production  
✓ Keep Node.js updated  
✓ Rotate credentials periodically  

## Support

- Issues: https://github.com/insighta/cli/issues
- Discussions: https://github.com/insighta/cli/discussions
- Email: support@insighta.com

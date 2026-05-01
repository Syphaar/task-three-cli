# Insighta CLI - Usage Examples

This document provides real-world examples of using the Insighta CLI.

## Scenario 1: New User Onboarding

### Step 1: Install the CLI

```bash
npm install -g insighta-cli
```

### Step 2: Login with GitHub

```bash
insighta login
# ✓ Opening GitHub authentication in your browser...
# → Browser opens automatically
# → User clicks "Authorize" in GitHub
# → Returns to terminal
# ✓ Successfully authenticated
# ✓ Logged in as @john.doe
# Email: john@example.com
# Role: analyst
```

### Step 3: Verify Authentication

```bash
insighta whoami
# Current User:
#   @john.doe
#   Email: john@example.com
#   Role: analyst
```

### Step 4: Explore Profiles

```bash
insighta profiles list
# ┌──────────────────────┬─────────┬────────┬──────────┬─────┬──────────┬─────────┬──────────────┬──────────┬────────────┐
# │ ID                   │ Name    │ Gender │ Gender % │ Age │ Age Grp  │ Country │ Country Name │ Country% │ Created    │
# ├──────────────────────┼─────────┼────────┼──────────┼─────┼──────────┼─────────┼──────────────┼──────────┼────────────┤
# │ 550e8400-e29b-41d4   │ Alice   │ female │ 95.3%    │ 28  │ adult    │ NG      │ Nigeria      │ 87.2%    │ 2024-01-15 │
# │ 550e8400-e29b-41d5   │ Bob     │ male   │ 98.1%    │ 35  │ adult    │ US      │ United States│ 92.1%    │ 2024-01-14 │
# └──────────────────────┴─────────┴────────┴──────────┴─────┴──────────┴─────────┴──────────────┴──────────┴────────────┘
# 
# Page 1 of 203 • Total: 2026 profiles
# Next page: insighta profiles list --page 2
```

---

## Scenario 2: Market Research - Young Females in Nigeria

### Task: Find all young females from Nigeria

```bash
# Option 1: Use filters
insighta profiles list --gender female --country NG --age-group young --sort-by age

# Option 2: Use natural language search
insighta profiles search "young females from Nigeria"
```

### Output

```
✓ Fetching profiles...

┌──────────────────────┬──────────┬────────┬──────────┬─────┬──────────┬─────────┬──────────────┬──────────┬────────────┐
│ ID                   │ Name     │ Gender │ Gender % │ Age │ Age Grp  │ Country │ Country Name │ Country% │ Created    │
├──────────────────────┼──────────┼────────┼──────────┼─────┼──────────┼─────────┼──────────────┼──────────┼────────────┤
│ 550e8400-e29b-41d4   │ Zainab   │ female │ 94.1%    │ 24  │ young    │ NG      │ Nigeria      │ 89.3%    │ 2024-01-10 │
│ 550e8400-e29b-41d5   │ Aisha    │ female │ 96.2%    │ 27  │ young    │ NG      │ Nigeria      │ 85.7%    │ 2024-01-12 │
│ 550e8400-e29b-41d6   │ Nneka    │ female │ 93.8%    │ 22  │ young    │ NG      │ Nigeria      │ 91.2%    │ 2024-01-11 │
│ 550e8400-e29b-41d7   │ Amara    │ female │ 95.5%    │ 25  │ young    │ NG      │ Nigeria      │ 88.9%    │ 2024-01-13 │
└──────────────────────┴──────────┴────────┴──────────┴─────┴──────────┴─────────┴──────────────┴──────────┴────────────┘

Page 1 of 2 • Total: 8 results
Next page: insighta profiles list --gender female --country NG --age-group young --page 2
```

---

## Scenario 3: Export Data for Analysis

### Task: Export all adult professionals from West Africa

```bash
# Export with filters
insighta profiles export \
  --age-group adult \
  --country SN \
  --country CI \
  --sort-by age

# Alternative: Export all and filter externally
insighta profiles export
```

### Output

```
✓ Exporting profiles...
✓ Export complete

✓ Profiles exported to /Users/john/profiles_2024-01-15.csv

Total profiles: 156
```

### CSV File Contents

```csv
id,name,gender,gender_probability,age,age_group,country_id,country_name,country_probability,created_at
"550e8400-e29b-41d4","Alice Johnson","female",0.953,28,"adult","SN","Senegal",0.872,"2024-01-15T10:30:00Z"
"550e8400-e29b-41d5","Bob Smith","male",0.981,35,"adult","CI","Côte d'Ivoire",0.921,"2024-01-14T09:15:00Z"
...
```

---

## Scenario 4: Deep Dive into a Profile

### Task: Get detailed information about a specific profile

```bash
# Get the profile
insighta profiles get 550e8400-e29b-41d4

# Or search first to find the ID
insighta profiles search "Alice Johnson"
# Then use the ID from results
insighta profiles get 550e8400-e29b-41d4
```

### Output

```
Profile: Alice Johnson
──────────────────────────────────────────────────
ID:                   550e8400-e29b-41d4-a226-111111111111
Name:                 Alice Johnson
Gender:               female (95.3%)
Age:                  28 (adult)
Country:              Nigeria (NG) (87.2%)
Created:              1/15/2024, 2:30:45 PM
──────────────────────────────────────────────────
```

---

## Scenario 5: Creating Profiles (Admin Only)

### Task: Add new profile to the system

```bash
# Create a new profile
insighta profiles create --name "Jane Doe"
```

### Output

```
✓ Creating profile...
✓ Profile created successfully
──────────────────────────────────────────────────
ID:                   550e8400-e29b-41d8-a226-222222222222
Name:                 Jane Doe
Gender:               female (96.7%)
Age:                  31 (adult)
Country:              United States (US) (94.3%)
──────────────────────────────────────────────────
```

---

## Scenario 6: Pagination for Large Datasets

### Task: Process all 2026 profiles in batches

```bash
# First page
insighta profiles list --page 1 --limit 50

# Get page count from response
# Response shows: Page 1 of 41 • Total: 2026 profiles

# Iterate through pages
for page in {1..41}; do
  insighta profiles list --page $page --limit 50
done

# Or export all at once
insighta profiles export
```

### Processing Example

```bash
#!/bin/bash

# Download all profiles in batches
for page in {1..41}; do
  echo "Fetching page $page..."
  insighta profiles list --page $page --limit 50 > page_$page.txt
  sleep 1  # Rate limiting consideration
done

# Export all
insighta profiles export --format csv

# Process with other tools
wc -l profiles_*.csv
```

---

## Scenario 7: Advanced Filtering

### Task: Find adult males from Nigeria between 25-40 years old

```bash
# Using filters
insighta profiles list \
  --gender male \
  --country NG \
  --age-group adult \
  --min-age 25 \
  --max-age 40 \
  --sort-by age \
  --order asc

# Using natural language
insighta profiles search "adult males from Nigeria age 25-40"
```

### Results

```
┌──────────────────────┬────────────┬────────┬──────────┬─────┬──────────┬─────────┬──────────────┬──────────┬────────────┐
│ ID                   │ Name       │ Gender │ Gender % │ Age │ Age Grp  │ Country │ Country Name │ Country% │ Created    │
├──────────────────────┼────────────┼────────┼──────────┼─────┼──────────┼─────────┼──────────────┼──────────┼────────────┤
│ 550e8400-e29b-41d4   │ Chukwu     │ male   │ 97.2%    │ 25  │ adult    │ NG      │ Nigeria      │ 89.1%    │ 2024-01-15 │
│ 550e8400-e29b-41d5   │ Osama      │ male   │ 96.8%    │ 28  │ adult    │ NG      │ Nigeria      │ 87.5%    │ 2024-01-14 │
│ 550e8400-e29b-41d6   │ Emeka      │ male   │ 98.1%    │ 35  │ adult    │ NG      │ Nigeria      │ 91.3%    │ 2024-01-13 │
│ 550e8400-e29b-41d7   │ Tunde      │ male   │ 97.5%    │ 40  │ adult    │ NG      │ Nigeria      │ 88.7%    │ 2024-01-12 │
└──────────────────────┴────────────┴────────┴──────────┴─────┴──────────┴─────────┴──────────────┴──────────┴────────────┘

Page 1 of 1 • Total: 4 results
```

---

## Scenario 8: Session Management

### Task: Switch user accounts

```bash
# Check current user
insighta whoami
# Current User:
#   @john.doe

# Logout
insighta logout
# ✓ Successfully logged out

# Login as different user
insighta login
# → Browser opens
# → Authenticate with different GitHub account
# ✓ Logged in as @jane.smith

# Verify
insighta whoami
# Current User:
#   @jane.smith
```

---

## Scenario 9: Handling Errors

### Invalid Credentials

```bash
$ insighta profiles list
# ✗ Not logged in. Run:
# insighta login
```

### Permission Denied

```bash
$ insighta profiles create --name "Test"
# ✗ Error: Only admins can create profiles
```

### Invalid Filter

```bash
$ insighta profiles list --country XYZ
# ✗ Error: Invalid country code: XYZ
```

### Network Issues

```bash
$ insighta profiles list
# ✗ Error: Failed to connect to backend. Check URL: http://localhost:5000
```

---

## Scenario 10: CI/CD Integration

### Automated Profile Export in Pipeline

```bash
#!/bin/bash
set -e

# Set credentials from environment
export INSIGHTA_API_URL=$API_URL
export GITHUB_CLIENT_ID=$CLIENT_ID

# Login (using token from credentials)
echo "$CREDENTIALS_JSON" > ~/.insighta/credentials.json

# Export profiles
insighta profiles export --format csv

# Upload to S3
aws s3 cp profiles_*.csv s3://my-bucket/profiles/

# Clean up
rm profiles_*.csv
```

### GitHub Actions Example

```yaml
name: Export Profiles Daily

on:
  schedule:
    - cron: '0 2 * * *'  # 2 AM daily

jobs:
  export:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      
      - run: npm install -g insighta-cli
      
      - run: |
          mkdir -p ~/.insighta
          echo '${{ secrets.INSIGHTA_CREDENTIALS }}' > ~/.insighta/credentials.json
      
      - run: insighta profiles export
      
      - uses: actions/upload-artifact@v4
        with:
          name: profiles-export
          path: profiles_*.csv
```

---

## Tips and Tricks

### Create Aliases

```bash
# ~/.bashrc or ~/.zshrc

alias insighta-young="insighta profiles list --age-group young"
alias insighta-adults="insighta profiles list --age-group adult"
alias insighta-ng="insighta profiles list --country NG"
alias insighta-us="insighta profiles list --country US"
alias insighta-female="insighta profiles list --gender female"
alias insighta-male="insighta profiles list --gender male"

# Usage
insighta-young --country NG  # Young people from Nigeria
insighta-female --country US # Females from US
```

### Batch Operations

```bash
# Export from multiple regions
for country in NG GH KE; do
  echo "Exporting $country..."
  insighta profiles export --country $country
done

# Process with Unix tools
insighta profiles list --limit 100 | grep "female" | wc -l

# Pipe to CSV
insighta profiles export > all_profiles.csv
```

### Monitor Credentials

```bash
# Check when credentials expire
cat ~/.insighta/credentials.json | jq '.expires_at'

# Pretty print
cat ~/.insighta/credentials.json | jq '.'
```

---

## Troubleshooting Examples

### "Not logged in" after closing terminal

```bash
# Credentials are persistent in ~/.insighta/credentials.json
# If you get "not logged in", check the file exists
ls -la ~/.insighta/credentials.json

# If missing, login again
insighta login
```

### OAuth callback timeout

```bash
# If browser doesn't auto-open, manually open the URL shown in terminal
# Make sure CLI_PORT (default 3000) is not blocked by firewall

# Check if port is available
lsof -i :3000

# If needed, use a different port
export CLI_PORT=3001
insighta login
```

### Slow API responses

```bash
# Use pagination with smaller limits
insighta profiles list --limit 10 --page 1

# Use filters to reduce data
insighta profiles list --country NG --gender female

# Consider exporting and processing locally
insighta profiles export
# Then process the CSV file
```

---

For more help, see:
- [README.md](./README.md) - Full documentation
- [QUICKSTART.md](./QUICKSTART.md) - Quick reference
- [DEVELOPMENT.md](./DEVELOPMENT.md) - Development guide

# Insighta CLI

A secure, feature-rich command-line interface for Insighta Labs+ - the Profile Intelligence System.

## Quick Start

### Installation

```bash
npm install -g insighta-cli
```

Or for development:

```bash
git clone <repo-url>
cd insighta-cli
npm install
npm link  # Makes `insighta` available globally
```

### Authentication

```bash
# Login with GitHub
insighta login

# Check who you're logged in as
insighta whoami

# Logout
insighta logout
```

## System Architecture

### Overview

The Insighta Labs+ platform is a **three-tier system**:

```
┌─────────────────────────────────────────────────────────────┐
│                       Frontend Layer                        │
├──────────────────────┬──────────────────────────────────────┤
│   CLI Application    │      Web Portal                       │
│   (This Package)     │   (React/Vue App)                    │
└──────────────────────┴──────────────────────────────────────┘
                            ↓ HTTPS
┌─────────────────────────────────────────────────────────────┐
│                      Backend API                            │
│   (Node.js/Express)                                         │
│   - OAuth Endpoints                                         │
│   - Profile APIs                                            │
│   - Role-Based Access Control                               │
│   - Rate Limiting & Logging                                 │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                   Data & Services                           │
│   - Database (PostgreSQL/MongoDB)                           │
│   - External APIs (Gender, Age, Country Prediction)         │
│   - GitHub OAuth Integration                                │
└─────────────────────────────────────────────────────────────┘
```

### Key Components

#### 1. **CLI Application** (This Package)
- **Language**: JavaScript/Node.js
- **Purpose**: Provide developers with command-line access to the platform
- **Features**:
  - OAuth authentication with PKCE
  - Token management and refresh
  - Profile CRUD operations
  - Advanced filtering and search
  - CSV export
  - Rich terminal UI with tables and spinners

#### 2. **Backend API**
- **Endpoints**: `/auth/*` and `/api/*`
- **Security**: Access tokens + Refresh tokens, Role-based access control
- **Versioning**: `X-API-Version: 1` header required
- **Rate Limiting**: 10 req/min for auth, 60 req/min for other endpoints

#### 3. **Web Portal**
- **Purpose**: User-friendly interface for non-technical users
- **Security**: HTTP-only cookies, CSRF protection
- **Features**: OAuth login, dashboard, profile search, exports

---

## Authentication Flow

### How CLI Authentication Works

The CLI uses **GitHub OAuth 2.0 with PKCE** (Proof Key for Code Exchange) for secure, passwordless authentication.

#### Step-by-Step Flow

```
User                      CLI                    GitHub              Backend
  │                        │                        │                   │
  └──> insighta login ────>│                        │                   │
       (browser opens)     │                        │                   │
                           │                        │                   │
                  [1] Generate PKCE Challenge     │                   │
                  - code_verifier (43-128 chars) │                   │
                  - code_challenge (SHA256)       │                   │
                  - state (CSRF token)            │                   │
                           │                        │                   │
       [2] Start OAuth ────>│───────────────────────>│                   │
           Flow            │ Authorization Request  │                   │
                           │ (code_challenge in     │                   │
                           │  code_challenge_method)│                   │
                           │<───────────────────────│                   │
                           │ Redirect to Callback   │                   │
                           │                        │                   │
       [3] User grants     │                        │                   │
           permissions in  │                        │                   │
           browser         │                        │                   │
                           │                        │                   │
                           │<───────────────────────│                   │
                           │ Redirect with code+state                   │
                           │                        │                   │
       [4] Capture code ────────────────────────────────────────────────>│
           Exchange at     │                        │                   │
           backend         │                        │                   │
                           │                        │                   │
                           │                        │                   │
                           │───────────────code_verifier──────────────>│
                           │   code_challenge_method=S256              │
                           │                        │                   │
                           │                        │                   │
                           │                        │<────────────────│
                           │                        │  access_token   │
                           │                        │  refresh_token  │
                           │                        │  user info      │
                           │                        │                 │
       [5] Tokens saved    │<───────────────────────────────────────────│
           locally         │                        │                   │
                           │                        │                   │
                  Display: "Logged in as @username"
                           │                        │                   │
```

#### Security Features

1. **PKCE (Proof Key for Code Exchange)**
   - Prevents authorization code interception attacks
   - `code_verifier` never sent to browser
   - `code_challenge` (SHA256 hash) sent to GitHub

2. **State Parameter**
   - Prevents CSRF attacks
   - Generated randomly on each login
   - Validated on callback

3. **Token Expiry**
   - **Access Token**: 3 minutes (short-lived)
   - **Refresh Token**: 5 minutes (used to get new access tokens)
   - Auto-refresh on 401 responses

### Token Lifecycle

```
                  ┌─────────────────────────────────┐
                  │  User Runs: insighta login      │
                  └────────────┬────────────────────┘
                               │
                               ├─> OAuth Flow (PKCE)
                               │
                               ↓
                  ┌─────────────────────────────────┐
                  │  Receive Tokens                 │
                  │  - access_token (3min)          │
                  │  - refresh_token (5min)         │
                  └────────────┬────────────────────┘
                               │
                               ├─> Save to ~/.insighta/credentials.json
                               │
                               ↓
                  ┌─────────────────────────────────┐
                  │  API Request with access_token  │
                  └────────────┬────────────────────┘
                               │
                   ┌───────────┴──────────────┐
                   │                          │
          ✓ Valid  │                ✗ Expired/Invalid
                   │                          │
                   ↓                          ↓
        ┌──────────────────┐      ┌──────────────────────┐
        │ Use Token        │      │ Use Refresh Token    │
        │ Proceed          │      │ Get New Access Token │
        └──────────────────┘      └──────────────────────┘
                                            │
                                            ├─> Valid
                                            │
                                            ↓
                                  ┌──────────────────┐
                                  │ Save New Tokens  │
                                  │ Retry Request    │
                                  └──────────────────┘
```

---

## CLI Usage

### Installation & Setup

```bash
# Install globally
npm install -g insighta-cli

# Or develop locally
npm link

# Verify installation
insighta --version
insighta --help
```

### Commands

#### Authentication Commands

```bash
# Login with GitHub
insighta login
# Opens browser → User authenticates → Tokens saved locally

# Show current user
insighta whoami
# Output:
# Current User:
#   @john.doe
#   Email: john@example.com
#   Role: analyst

# Logout
insighta logout
# Invalidates tokens and clears local credentials
```

#### Profile Listing

```bash
# List all profiles (paginated)
insighta profiles list

# With pagination
insighta profiles list --page 2 --limit 20

# Filter by gender
insighta profiles list --gender female

# Filter by country
insighta profiles list --country NG

# Filter by age group
insighta profiles list --age-group adult

# Filter by age range
insighta profiles list --min-age 25 --max-age 40

# Sort results
insighta profiles list --sort-by age --order desc

# Combine filters
insighta profiles list --gender male --country NG --age-group adult --sort-by age --order desc
```

#### Profile Operations

```bash
# Get a specific profile by ID
insighta profiles get <uuid>

# Search profiles (natural language)
insighta profiles search "young females from Nigeria"
insighta profiles search "males over 30"

# Search with pagination
insighta profiles search "adult males" --page 1 --limit 50

# Create a new profile (admin only)
insighta profiles create --name "John Doe"

# Export to CSV
insighta profiles export
# Saves to: profiles_2024-01-15.csv in current directory

# Export with filters
insighta profiles export --gender female --country US
insighta profiles export --age-group adult --sort-by age --order desc
```

### Output Examples

#### List Command
```
┌──────────────────────┬─────────┬────────┬──────────┬─────┬──────────┬─────────┬──────────────┬──────────┬────────────┐
│ ID                   │ Name    │ Gender │ Gender % │ Age │ Age Grp  │ Country │ Country Name │ Country% │ Created    │
├──────────────────────┼─────────┼────────┼──────────┼─────┼──────────┼─────────┼──────────────┼──────────┼────────────┤
│ 550e8400-e29b-41d4   │ Alice   │ female │ 95.3%    │ 28  │ adult    │ NG      │ Nigeria      │ 87.2%    │ 2024-01-15 │
│ 550e8400-e29b-41d5   │ Bob     │ male   │ 98.1%    │ 35  │ adult    │ US      │ United States│ 92.1%    │ 2024-01-14 │
└──────────────────────┴─────────┴────────┴──────────┴─────┴──────────┴─────────┴──────────────┴──────────┴────────────┘

Page 1 of 203 • Total: 2026 profiles
Next page: insighta profiles list --page 2
```

#### Get Command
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

#### Search Command
```
✓ Searching profiles...

┌──────────────────────┬──────────┬────────┬──────────┬─────┬──────────┬─────────┬──────────────┬──────────┬────────────┐
│ ID                   │ Name     │ Gender │ Gender % │ Age │ Age Grp  │ Country │ Country Name │ Country% │ Created    │
├──────────────────────┼──────────┼────────┼──────────┼─────┼──────────┼─────────┼──────────────┼──────────┼────────────┤
│ 550e8400-e29b-41d4   │ Zainab   │ female │ 94.1%    │ 24  │ young    │ NG      │ Nigeria      │ 89.3%    │ 2024-01-10 │
│ 550e8400-e29b-41d5   │ Aisha    │ female │ 96.2%    │ 27  │ young    │ NG      │ Nigeria      │ 85.7%    │ 2024-01-12 │
└──────────────────────┴──────────┴────────┴──────────┴─────┴──────────┴─────────┴──────────────┴──────────┴────────────┘

Page 1 of 5 • Total: 42 results
```

#### Export Command
```
✓ Exporting profiles...
✓ Export complete

✓ Profiles exported to /Users/john/profiles_2024-01-15.csv

Total profiles: 456
```

---

## Token Handling Approach

### Storage

Tokens are stored in a **secure location** on the user's machine:

```
~/.insighta/credentials.json
```

**File permissions**: `600` (read/write for owner only)

**Content structure**:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "username": "john.doe",
  "email": "john@example.com",
  "avatar_url": "https://avatars.githubusercontent.com/u/1234567?v=4",
  "role": "analyst",
  "expires_at": 1705338645,
  "refresh_expires_at": 1705338745
}
```

### Refresh Strategy

The CLI automatically handles token refresh:

1. **Before each API request**: Check if access token has expired
2. **On 401 response**: Automatically attempt refresh using refresh token
3. **On successful refresh**: Update stored credentials and retry original request
4. **On refresh failure**: Prompt user to login again

```javascript
// Automatic refresh flow
if (accessToken.isExpired()) {
  const newTokens = await refreshAccessToken(refreshToken);
  saveCredentials(newTokens);
}

// On 401 error
if (error.status === 401) {
  try {
    const newTokens = await refreshAccessToken(refreshToken);
    saveCredentials(newTokens);
    return retryRequest(); // Retry with new token
  } catch {
    console.error('Session expired. Please login again.');
  }
}
```

### Security Measures

1. **No Token in Memory**: Tokens only stored on disk (in credentials file)
2. **No Token in Logs**: Never logged or printed to console
3. **File Permissions**: Credentials file is readable/writable by owner only
4. **No Hardcoded Credentials**: All sensitive data from environment variables
5. **PKCE Protection**: Code verifier never exposed to browser

---

## Role Enforcement Logic

### Role-Based Access Control (RBAC)

The system supports two roles:

| Role | Permissions | Access |
|------|------------|--------|
| **Admin** | - Create profiles<br/>- Delete profiles<br/>- List/Search/Export<br/>- View all profiles | `POST /api/profiles`<br/>`DELETE /api/profiles/:id`<br/>`GET /api/profiles`<br/>`GET /api/profiles/search` |
| **Analyst** | - List profiles<br/>- Search profiles<br/>- View details<br/>- Export data | `GET /api/profiles`<br/>`GET /api/profiles/:id`<br/>`GET /api/profiles/search`<br/>`GET /api/profiles/export` |

### Enforcement at API Level

Every endpoint validates user role:

```javascript
// Backend: Role check middleware
async function checkRole(requiredRole) {
  return async (req, res, next) => {
    const user = req.user; // Set by auth middleware
    
    if (user.role !== requiredRole) {
      return res.status(403).json({
        status: 'error',
        message: `Requires ${requiredRole} role`
      });
    }
    
    next();
  };
}

// Example: Admin-only endpoint
router.post('/api/profiles', 
  authenticate,
  checkRole('admin'),
  createProfile
);
```

### CLI Level Handling

The CLI gracefully handles role restrictions:

```bash
# Admin-only command attempt by analyst
$ insighta profiles create --name "New Profile"

✗ Error: Only admins can create profiles

# Analyst trying to view own role
$ insighta whoami

Current User:
  @analyst.user
  Email: analyst@example.com
  Role: analyst  # Shows their actual role
```

---

## Natural Language Parsing Approach

### Search Endpoint

The `/api/profiles/search` endpoint accepts **natural language queries**:

```bash
# Examples of supported queries
insighta profiles search "young females from Nigeria"
insighta profiles search "males over 30 from United States"
insighta profiles search "adult women in Africa"
insighta profiles search "people age 25-35 from Asia"
```

### Backend Processing

The backend parses natural language using **keyword extraction** and **NLP techniques**:

```javascript
// Example parsing logic (backend)
const parseQuery = (query) => {
  // Extract patterns:
  // - Age: "young" (18-25), "adult" (25-50), "senior" (50+)
  // - Gender: "male/female/man/woman"
  // - Location: Country names, region names
  
  const filters = {
    age_group: extractAgeGroup(query), // "young" → age_group: "young"
    gender: extractGender(query),       // "female" → gender: "female"
    country_name: extractLocation(query) // "Nigeria" → country_name: "Nigeria"
  };
  
  return filters;
};
```

### Example Flow

```
User Query: "young females from Nigeria"
             │
             ├─> Extract age: "young" → age_group = "young"
             ├─> Extract gender: "females" → gender = "female"
             ├─> Extract location: "Nigeria" → country_name = "Nigeria"
             │
             ↓
Database Query:
  SELECT * FROM profiles
  WHERE age_group = 'young'
    AND gender = 'female'
    AND country_name = 'Nigeria'
  ORDER BY created_at DESC
  LIMIT 10;
  
             │
             ↓
Display results in CLI table format
```

### Supported Query Types

```javascript
// Age extraction
"young" → age_group: "young"
"adult" → age_group: "adult"
"senior" → age_group: "senior"
"under 25" → min_age: null, max_age: 25
"over 30" → min_age: 30, max_age: null
"25-35" → min_age: 25, max_age: 35

// Gender extraction
"male" | "man" | "boy" → gender: "male"
"female" | "woman" | "girl" → gender: "female"

// Location extraction
Any country name or code (Nigeria, US, NG, etc.)
```

---

## Configuration

### Environment Variables

Create a `.env` file (or use defaults):

```bash
# Backend API URL
INSIGHTA_API_URL=http://localhost:5000

# GitHub OAuth credentials
GITHUB_CLIENT_ID=your_github_client_id

# CLI configuration
CLI_PORT=3000
```

### Development

```bash
# Install dependencies
npm install

# Watch mode
npm run dev

# Test
npm test

# Lint
npm run lint

# Format code
npm run format
```

---

## Error Handling

### Common Errors & Solutions

#### 401 Unauthorized
```
✗ Error: Session expired. Please login again.
```
**Solution**: Run `insighta login`

#### 403 Forbidden
```
✗ Error: Only admins can create profiles
```
**Solution**: Use an admin account or request admin access

#### Network Errors
```
✗ Error: Failed to connect to backend. Check URL: http://localhost:5000
```
**Solution**: Ensure backend is running, verify `INSIGHTA_API_URL`

#### Invalid Filters
```
✗ Error: Invalid country code: XY
```
**Solution**: Use valid ISO country codes (NG, US, etc.)

---

## Security Best Practices

1. **Never commit credentials**
   ```bash
   # .gitignore
   .env
   ~/.insighta/
   ```

2. **Use HTTPS in production**
   ```
   INSIGHTA_API_URL=https://api.insighta.com
   ```

3. **Keep dependencies updated**
   ```bash
   npm audit
   npm update
   ```

4. **Rotate credentials periodically**
   - Run `insighta logout` and `insighta login` regularly
   - GitHub revokes old refresh tokens

---

## Contributing

```bash
# Create a feature branch
git checkout -b feat(feature-name)

# Commit with conventional commits
git commit -m "feat(cli): add new command"

# Push and create PR
git push origin feat(feature-name)
```

---

## License

MIT

## Support

For issues or questions, open an issue on GitHub or contact the Insighta team.

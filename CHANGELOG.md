# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-01-15

### Added

#### Authentication
- GitHub OAuth 2.0 authentication with PKCE support
- Token refresh mechanism with automatic retry
- Credential storage at `~/.insighta/credentials.json`
- `insighta login` - Authenticate with GitHub
- `insighta logout` - Clear local credentials
- `insighta whoami` - Show current user information
- Session management with access and refresh tokens

#### Profile Management
- `insighta profiles list` - List profiles with pagination
  - Filtering: `--gender`, `--country`, `--age-group`, `--min-age`, `--max-age`
  - Sorting: `--sort-by`, `--order`
  - Pagination: `--page`, `--limit`
- `insighta profiles get <id>` - Get detailed profile information
- `insighta profiles search <query>` - Natural language search
- `insighta profiles create --name <name>` - Create new profile (admin only)
- `insighta profiles export` - Export profiles to CSV
  - Supports all filtering and sorting options
  - Exports to current working directory

#### Features
- Rich terminal UI with formatted tables
- Colored output with chalk
- Loading spinners during operations
- Comprehensive error messages
- Auto-refresh tokens on 401 responses
- Global CLI installation support

#### Documentation
- README with complete system architecture
- DEVELOPMENT.md with setup and contribution guide
- CONTRIBUTING.md with contribution guidelines
- QUICKSTART.md with quick reference
- EXAMPLES.md with real-world usage scenarios
- API client with proper error handling
- Type definitions for better IDE support

#### Testing & Quality
- Jest test suite setup
- ESLint configuration
- Prettier code formatting
- GitHub Actions CI/CD pipeline
- Unit test examples

#### Configuration
- Environment variable support via `.env`
- TypeScript compilation configuration
- NPM scripts for development workflow
- Build and distribution configuration

### Security
- PKCE (Proof Key for Code Exchange) for OAuth
- File permission 600 for credentials file
- No tokens logged or printed to console
- Automatic session refresh with token rotation
- State parameter validation for CSRF protection

### Changed
- N/A (Initial release)

### Deprecated
- N/A (Initial release)

### Removed
- N/A (Initial release)

### Fixed
- N/A (Initial release)

### Security
- PKCE flow prevents authorization code interception
- Tokens stored only on disk, not in memory
- Credentials file readable by owner only

## Unreleased

### Planned Features
- [ ] Multi-user support
- [ ] Credential encryption at rest
- [ ] Two-factor authentication support
- [ ] Webhook support for profile updates
- [ ] GraphQL API option
- [ ] Advanced reporting features
- [ ] Batch operations
- [ ] Profile versioning
- [ ] Audit logging
- [ ] Custom field support

### Upcoming Improvements
- [ ] Faster API responses with caching
- [ ] Offline mode support
- [ ] Progress bars for long operations
- [ ] JSON output format option
- [ ] API rate limit display
- [ ] Token expiry warnings
- [ ] Auto-update mechanism

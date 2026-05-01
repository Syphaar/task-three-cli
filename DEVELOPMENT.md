# Development Guide

This guide covers setting up the development environment and contributing to the Insighta CLI.

## Prerequisites

- **Node.js**: 16.0.0 or higher
- **npm**: 7.0.0 or higher
- **Git**: Latest version
- **GitHub Account**: For OAuth testing

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd insighta-cli
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
INSIGHTA_API_URL=http://localhost:5000
GITHUB_CLIENT_ID=your_github_client_id
CLI_PORT=3000
```

### 4. Run in Development Mode

```bash
npm run dev
```

Or directly:

```bash
node bin/insighta.js login
```

## Available Commands

### Development

```bash
# Watch mode (recompiles on changes)
npm run dev

# Run specific command
npm run dev -- profiles list

# Build TypeScript
npm run build

# Watch TypeScript compilation
npm run build -- --watch
```

### Code Quality

```bash
# Lint code
npm run lint

# Fix linting issues
npm run lint -- --fix

# Format code
npm run format

# Run tests
npm test

# Run tests in watch mode
npm test -- --watch

# Check test coverage
npm test -- --coverage
```

## Project Structure

```
insighta-cli/
├── bin/                          # Executable entry point
│   └── insighta.js              # CLI main file
├── src/
│   ├── commands/                 # Command implementations
│   │   ├── auth.js              # Authentication commands
│   │   └── profiles.js          # Profile commands
│   ├── auth/                     # Authentication logic
│   │   ├── credentials.js       # Credential storage
│   │   ├── oauth.js             # OAuth 2.0 + PKCE
│   │   └── __tests__/           # Auth tests
│   ├── api/
│   │   └── client.js            # API client with auto-refresh
│   ├── config/
│   │   └── index.js             # Configuration & constants
│   ├── utils/
│   │   └── formatters.js        # Output formatting utilities
│   └── types/
│       └── index.ts             # TypeScript type definitions
├── .github/
│   └── workflows/               # GitHub Actions CI/CD
├── package.json                 # Dependencies and scripts
├── tsconfig.json               # TypeScript configuration
├── jest.config.js              # Jest test configuration
├── .eslintrc.js               # ESLint configuration
├── .prettierrc.json           # Prettier formatting rules
├── .gitignore                 # Git ignore patterns
├── .env.example               # Environment variables template
└── README.md                  # User documentation
```

## Development Workflow

### Creating a New Command

1. **Create the command file** in `src/commands/`:

```javascript
// src/commands/mycommand.js
import { Command } from 'commander';
import chalk from 'chalk';

export function myCommand(program) {
  const cmd = new Command('mycommand')
    .description('My new command')
    .action(async () => {
      console.log(chalk.green('Command executed!'));
    });

  program.addCommand(cmd);
}
```

2. **Register in CLI** (`bin/insighta.js`):

```javascript
import { myCommand } from '../src/commands/mycommand.js';

// ... in the init section
myCommand(program);
```

3. **Test the command**:

```bash
npm run dev mycommand
```

### Adding Tests

1. **Create test file** at `src/component/__tests__/component.test.ts`

```typescript
import { describe, it, expect } from '@jest/globals';
import { myFunction } from '../component';

describe('myComponent', () => {
  it('should do something', () => {
    const result = myFunction();
    expect(result).toBe(expectedValue);
  });
});
```

2. **Run tests**:

```bash
npm test
npm test -- --watch
npm test -- --coverage
```

### Debugging

#### Debug in VS Code

Create `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug CLI",
      "program": "${workspaceFolder}/bin/insighta.js",
      "args": ["profiles", "list"],
      "cwd": "${workspaceFolder}",
      "env": {
        "NODE_ENV": "development"
      }
    }
  ]
}
```

#### CLI Debugging

```bash
# Enable Node debug logs
NODE_DEBUG=http npm run dev profiles list

# Enable verbose output
DEBUG=* npm run dev profiles list
```

## Testing Strategy

### Unit Tests
- Test individual functions in isolation
- Location: `src/**/__tests__/*.test.ts`
- Run: `npm test`

### Integration Tests
- Test CLI commands end-to-end
- Mock API responses
- Location: `src/**/__tests__/*.integration.test.ts`

### Manual Testing

```bash
# Test login flow
npm run dev login

# Test profile list
npm run dev profiles list

# Test with filters
npm run dev profiles list --gender female --country NG

# Test search
npm run dev profiles search "young males from Nigeria"

# Test logout
npm run dev logout
```

## Code Style

The project uses:

- **ESLint**: JavaScript linting
- **Prettier**: Code formatting
- **TypeScript**: Type safety (optional but recommended)

```bash
# Check code style
npm run lint

# Auto-fix issues
npm run lint -- --fix

# Format code
npm run format
```

## Git Workflow

### Branching Strategy

```
main (stable)
  ├── feat/feature-name      (new features)
  ├── fix/bug-description    (bug fixes)
  ├── docs/update-readme     (documentation)
  └── chore/dependency-update (maintenance)
```

### Commit Messages

Follow Conventional Commits:

```
feat(scope): description
fix(scope): description
docs(scope): description
test(scope): description
chore(scope): description
refactor(scope): description
```

Examples:

```bash
git commit -m "feat(auth): add token refresh on 401"
git commit -m "fix(cli): handle missing credentials directory"
git commit -m "docs(readme): add PKCE flow diagram"
git commit -m "test(profiles): add list command tests"
```

### Pull Request Process

1. **Create a feature branch**:
   ```bash
   git checkout -b feat/my-feature
   ```

2. **Make changes** and commit:
   ```bash
   git add src/...
   git commit -m "feat(auth): add something"
   ```

3. **Push to remote**:
   ```bash
   git push origin feat/my-feature
   ```

4. **Create Pull Request** on GitHub with:
   - Clear description of changes
   - Link to related issues
   - Screenshots/examples if applicable

5. **Address review comments** and push updates:
   ```bash
   git commit -m "refactor(auth): address review comments"
   git push origin feat/my-feature
   ```

6. **Merge** after approval:
   ```bash
   git merge --no-ff feat/my-feature
   ```

## Performance Testing

### Profile Large Operations

```bash
# Test large export
time npm run dev profiles export

# Test pagination with large limit
npm run dev profiles list --limit 100 --page 1

# Test search with complex queries
npm run dev profiles search "adult males from West Africa age 25-40"
```

## Troubleshooting

### Issue: "Cannot find module"

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Issue: OAuth callback not working

- Verify `CLI_PORT` matches GitHub redirect URI
- Check firewall allows localhost connections
- Ensure no other service is running on the port

### Issue: "Credentials not found"

```bash
# Check credentials file
cat ~/.insighta/credentials.json

# Re-authenticate
npm run dev login
```

### Issue: Tests failing

```bash
# Clear Jest cache
npm test -- --clearCache

# Run with verbose output
npm test -- --verbose
```

## Performance Optimization

### Bundle Size

```bash
# Analyze bundle
npm install -g webpack-bundle-analyzer
# (if using webpack)
```

### Memory Usage

```bash
# Profile memory
node --prof bin/insighta.js profiles list
node --prof-process isolate-*.log > profile.txt
```

## Release Checklist

Before releasing a new version:

- [ ] Update version in `package.json`
- [ ] Update `CHANGELOG.md`
- [ ] Run all tests: `npm test`
- [ ] Check code quality: `npm run lint`
- [ ] Build: `npm run build`
- [ ] Test locally: `npm link && insighta --version`
- [ ] Create git tag: `git tag -a v1.0.0 -m "Release v1.0.0"`
- [ ] Push tag: `git push origin v1.0.0`
- [ ] Publish to npm: `npm publish`

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for detailed contribution guidelines.

## Resources

- [Commander.js Documentation](https://github.com/tj/commander.js)
- [Chalk Documentation](https://github.com/chalk/chalk)
- [Axios Documentation](https://axios-http.com/)
- [Jest Testing Documentation](https://jestjs.io/)
- [GitHub OAuth Documentation](https://docs.github.com/en/developers/apps/building-oauth-apps)

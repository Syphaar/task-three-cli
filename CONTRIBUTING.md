# Contributing to Insighta CLI

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to the Insighta CLI project.

## Code of Conduct

- Be respectful and inclusive
- Assume good intentions
- Provide constructive feedback
- Report issues to maintainers privately if needed

## Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally
3. **Follow the setup instructions** in [DEVELOPMENT.md](./DEVELOPMENT.md)
4. **Create a feature branch** from `main`

## Contribution Types

### 🐛 Bug Reports

Found a bug? Please report it by [opening an issue](https://github.com/insighta/cli/issues/new?template=bug_report.md).

**Include:**
- Clear title describing the issue
- Step-by-step reproduction steps
- Expected behavior vs. actual behavior
- Environment (OS, Node version, CLI version)
- Error messages or logs

### ✨ Feature Requests

Have an idea? Open a [feature request issue](https://github.com/insighta/cli/issues/new?template=feature_request.md).

**Include:**
- Clear description of the feature
- Use cases and benefits
- Proposed implementation (optional)
- Alternatives considered

### 📝 Documentation

Documentation improvements are always welcome!

- Update README.md for user-facing changes
- Update DEVELOPMENT.md for development docs
- Add code comments for complex logic
- Create examples in the `examples/` directory

### 💻 Code

Ready to write code? Follow these steps:

1. **Check existing issues and PRs** to avoid duplicate work
2. **Create a feature branch**: `git checkout -b feat(scope): description`
3. **Make your changes**
4. **Follow the code style** (ESLint + Prettier will help)
5. **Write tests** for new functionality
6. **Update documentation**
7. **Submit a pull request**

## Development Workflow

### Before You Start

```bash
# Install dependencies
npm install

# Create feature branch
git checkout -b feat(auth): add mfa-support

# Make sure everything works
npm test
npm run lint
```

### While Developing

```bash
# Watch for changes
npm run dev

# Run tests in watch mode
npm test -- --watch

# Check code style
npm run lint -- --fix

# Format code
npm run format
```

### Before Submitting

```bash
# Run full test suite
npm test

# Run linter
npm run lint

# Build the project
npm run build

# Test the built version
npm link
insighta --version
npm unlink
```

## Commit Guidelines

We use [Conventional Commits](https://www.conventionalcommits.org/) format:

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types
- **feat**: A new feature
- **fix**: A bug fix
- **docs**: Documentation changes
- **style**: Code style changes (formatting, missing semicolons, etc.)
- **refactor**: Code refactoring without feature or bug fix
- **test**: Adding or updating tests
- **chore**: Maintenance, dependencies, etc.
- **perf**: Performance improvements
- **ci**: CI/CD pipeline changes

### Scopes
- **auth**: Authentication features
- **profiles**: Profile management
- **cli**: CLI infrastructure
- **api**: API client
- **config**: Configuration
- **utils**: Utility functions
- **deps**: Dependencies

### Examples

```bash
# Feature
git commit -m "feat(auth): add token refresh mechanism"

# Bug fix
git commit -m "fix(cli): handle missing credentials directory"

# Documentation
git commit -m "docs(readme): add authentication flow diagram"

# With body and footer
git commit -m "feat(profiles): add CSV export

Added support for exporting profiles to CSV with filters.

Closes #123
Relates to #456"
```

## Pull Request Process

### Before Submitting

1. **Rebase** on latest `main`:
   ```bash
   git fetch origin
   git rebase origin/main
   ```

2. **Ensure tests pass**:
   ```bash
   npm test
   ```

3. **Ensure linting passes**:
   ```bash
   npm run lint
   ```

4. **Update documentation** if needed

### PR Title and Description

**Title Format**: Same as commit messages
```
feat(auth): add email verification
```

**Description Template**:
```markdown
## Description
Brief description of what this PR does.

## Motivation and Context
Why are these changes needed? What problem do they solve?

## Type of Change
- [ ] Bug fix (non-breaking)
- [ ] New feature (non-breaking)
- [ ] Breaking change
- [ ] Documentation update

## Testing
How have these changes been tested?
- [ ] Unit tests added/updated
- [ ] Manual testing done

## Checklist
- [ ] Code follows style guidelines (ran `npm run format`)
- [ ] Tests pass (`npm test`)
- [ ] Linting passes (`npm run lint`)
- [ ] Documentation updated
- [ ] No breaking changes, or documented

## Screenshots (if applicable)
Include before/after screenshots for UI changes.

## Related Issues
Closes #123
Related to #456
```

### Review Process

1. **Maintainers review** your PR
2. **Address feedback** by pushing additional commits
3. **Wait for approval** from at least one maintainer
4. **Maintainer merges** the PR

## Code Style Guidelines

### JavaScript/TypeScript

```javascript
// ✅ Good
const fetchProfiles = async (options) => {
  try {
    const response = await apiClient.get('/profiles', options);
    return response.data;
  } catch (error) {
    throw new Error(`Failed to fetch profiles: ${error.message}`);
  }
};

// ❌ Avoid
const fetchProfiles = async (options) => {
  const response = await apiClient.get('/profiles', options);
  return response.data;
};
```

### Error Handling

```javascript
// ✅ Good - meaningful error messages
if (!credentials.access_token) {
  throw new Error('Not authenticated. Run: insighta login');
}

// ❌ Avoid - vague errors
if (!credentials.access_token) {
  throw new Error('Error');
}
```

### Comments and Documentation

```javascript
/**
 * Fetch profiles with optional filtering and pagination
 * @param {Object} options - Query options
 * @param {string} [options.gender] - Filter by gender
 * @param {number} [options.page=1] - Page number
 * @returns {Promise<Object>} Profiles response with pagination
 */
async function fetchProfiles(options) {
  // Implementation
}
```

### Testing

```javascript
// ✅ Good
describe('ProfileAPI', () => {
  it('should fetch profiles with filters', async () => {
    const profiles = await api.getProfiles({ gender: 'female' });
    expect(profiles).toHaveLength(5);
    expect(profiles[0].gender).toBe('female');
  });
});

// ❌ Avoid - unclear test
describe('ProfileAPI', () => {
  it('should work', async () => {
    const result = await api.getProfiles({});
    expect(result).toBeDefined();
  });
});
```

## Testing Requirements

- **New features** must include unit tests
- **Bug fixes** should include tests that verify the fix
- **Minimum coverage**: 50% line coverage
- **Run tests**: `npm test`
- **Coverage report**: `npm test -- --coverage`

## Documentation Requirements

- Update README.md for user-facing features
- Update DEVELOPMENT.md for developer-facing features
- Add JSDoc comments for exported functions
- Include examples in the code comments for complex logic

## Performance Considerations

- Avoid blocking operations in CLI
- Use pagination for large data sets
- Cache credentials to minimize API calls
- Stream large files instead of loading into memory

### Before/After Performance

If your change affects performance, include before/after metrics:

```markdown
## Performance Impact

### Before
- List command: 2.5s for 1000 profiles
- Export: 5.2s

### After
- List command: 1.8s for 1000 profiles (28% improvement)
- Export: 3.1s (40% improvement)
```

## Release Cycle

- **Patch releases** (1.0.1): Bug fixes, minor improvements
  - Published weekly
  - Semantic versioning: `v<major>.<minor>.<patch>`
  
- **Minor releases** (1.1.0): New features, non-breaking
  - Published monthly
  
- **Major releases** (2.0.0): Breaking changes
  - Published as needed
  - Requires changelog entry

## Help and Support

- **Questions?** Open a [discussion](https://github.com/insighta/cli/discussions)
- **Need help?** Check [DEVELOPMENT.md](./DEVELOPMENT.md)
- **Found docs issue?** Update and submit a PR
- **Security issue?** Email security@insighta.com (don't open public issue)

## Recognition

Contributors are recognized in:
- Release notes
- CONTRIBUTORS.md file
- GitHub contributors page

## Final Checklist

Before submitting your PR:

- [ ] I have read the CONTRIBUTING.md
- [ ] I have updated the documentation
- [ ] I have added tests for new functionality
- [ ] My changes pass all tests (`npm test`)
- [ ] My changes pass linting (`npm run lint`)
- [ ] My commits use conventional commit messages
- [ ] I have not introduced breaking changes (or documented them)
- [ ] I have tested my changes locally

Thank you for contributing! 🚀

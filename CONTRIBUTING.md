# Contributing

## Getting started

```sh
git clone https://github.com/EmanueleMinotto/playwright-skip-aftereach-plugin.git
cd playwright-skip-aftereach-plugin
npm install
npx playwright install --with-deps chromium
```

## Before opening a PR

Run linting and tests locally and make sure they both pass:

```sh
npm run lint  # type check
npm test      # runs the Playwright test suite
```

The CI will run the same checks, but catching issues locally is faster.

## Commit messages

This project follows the [Conventional Commits](https://www.conventionalcommits.org) specification. Every commit message must have the form:

```
<type>(<optional scope>): <short description>
```

Common types:

| Type | When to use |
|---|---|
| `feat` | New feature or new exported API |
| `fix` | Bug fix |
| `test` | Adding or updating tests |
| `refactor` | Code change that is neither a fix nor a feature |
| `docs` | Documentation only |
| `chore` | Maintenance tasks (deps, config, CI) |

Examples:

```
feat: add ifNotSkipped helper
fix: preserve fixture injection when wrapping afterEach
docs: add feature-flag use case to README
chore: update @playwright/test to 1.51
```

Breaking changes must include `!` after the type and a `BREAKING CHANGE:` footer:

```
feat!: rename skipAfterEach to ifNotSkipped

BREAKING CHANGE: the skipAfterEach export has been removed, use ifNotSkipped instead.
```

The version on npm is derived automatically from commit history, so following this convention is what drives releases.

# Repository Guidelines

## Project Structure & Module Organization
This repository is currently in an initialization state (only Git metadata is present). Use the structure below as the default when adding code:

- `src/`: application or library source code
- `tests/`: automated tests mirroring `src/`
- `assets/`: static resources (images, fixtures, sample data)
- `docs/`: design notes, architecture decisions, and onboarding docs

Keep modules small and cohesive. Prefer feature-focused folders (for example, `src/todo/`, `src/auth/`) over large shared utility files.

## Build, Test, and Development Commands
No build or test toolchain is configured yet. When setting one up, expose consistent entry points:

- `npm run dev` (or equivalent): run locally with fast feedback
- `npm run test`: execute the full test suite
- `npm run lint`: enforce style and static checks
- `npm run build`: produce production artifacts

If you use a different stack, provide equivalent commands in `README.md` and keep naming consistent.

## Coding Style & Naming Conventions
- Use 2 or 4 spaces consistently; do not mix indentation styles.
- Use descriptive names: `todoService.ts`, `create_task.py`, `UserRepository`.
- Prefer `camelCase` for variables/functions, `PascalCase` for classes/components, and `kebab-case` for filenames unless the language ecosystem requires otherwise.
- Add formatting/linting config early (for example, ESLint/Prettier, Ruff/Black) and run it before committing.

## Testing Guidelines
- Place tests under `tests/` with paths matching source modules.
- Use explicit names like `tests/todo/test_create_task.py` or `todo.service.test.ts`.
- Cover core logic and edge cases first; add regression tests for every bug fix.
- Keep tests deterministic and runnable in CI without local-only dependencies.

## Commit & Pull Request Guidelines
This repo has no commit history yet, so use a clear convention from the start:

- Commit format: `type(scope): summary` (for example, `feat(todo): add task creation endpoint`).
- Keep commits focused and atomic.
- PRs should include: purpose, key changes, test evidence, and linked issue (`Closes #123`) when applicable.
- Add screenshots or sample output when UI or CLI behavior changes.

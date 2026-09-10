<!-- intent-skills:start -->

## Skill Loading

Before editing files for a substantial task:

- Run `bunx @tanstack/intent@latest list` from the workspace root to see available local skills.
- If a listed skill matches the task, run `bunx @tanstack/intent@latest load <package>#<skill>` before changing files.
- Use the loaded `SKILL.md` guidance while making the change.
- Monorepos: when working across packages, run the skill check from the workspace root and prefer the local skill for the package being changed.
- Multiple matches: prefer the most specific local skill for the package or concern you are changing; load additional skills only when the task spans multiple packages or concerns.

<!-- intent-skills:end -->

## Project Conventions

- Prefer Tailwind CSS utility classes over new custom CSS. Add custom styles
  only when utilities cannot express the needed result.
- Build small, reusable components when behavior or presentation is likely to
  be shared; avoid premature abstraction for one-off UI.
- Use explicit, descriptive names for functions, variables, props, and types.
- For every new Supabase table, use least-privilege grants, enable Row Level
  Security (RLS), add appropriate policies, and cover them with database/RLS
  tests.
- Run `bun run format` after every task.

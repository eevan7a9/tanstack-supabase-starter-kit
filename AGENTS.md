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
- Reuse existing functions and helpers from `src/lib` before adding new
  implementations. Extend the relevant domain module when the behavior belongs
  there.
- Use existing shadcn/ui components from `src/components/ui` when developing UI
  components, where applicable. Add or customize a shadcn/ui component before
  creating a competing primitive.
- Use explicit, descriptive names for functions, variables, props, and types.

## Verification

- Run `bun run format` after every task.
- Run `bun run lint`, `bun run test`, and `bun run build` when relevant to the
  change.
- For database, migration, policy, or RLS changes, run
  `bunx supabase test db` against the local Supabase stack.
- Review the final diff and do not retain unrelated formatting changes.

## Supabase Conventions

- Make schema changes through migrations rather than dashboard-only changes.
- For every new Supabase table, use least-privilege grants, enable Row Level
  Security (RLS), add appropriate policies, and cover them with database/RLS
  tests.
- Regenerate checked-in database types after schema changes; do not edit
  generated database types manually.
- Never expose `SUPABASE_SECRET_KEY`, a service-role key, or other server-only
  credentials to browser code.

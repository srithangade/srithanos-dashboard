# GitHub Setup

## Status

This app is prepared for a private GitHub repository named `srithanos-dashboard`.

No remote push should happen until:

- the repository is confirmed private
- `.env.local` is ignored
- secret scan is clean
- lint, tests, build, and sync dry-run pass

## Recommended Repository

- Owner: `srithangade`
- Repository: `srithanos-dashboard`
- Visibility: private
- Default branch: `main`

## Local Commands

Run these from the app folder:

```powershell
cd "C:\Users\srith\OneDrive\Srithan's vault\srithanos-dashboard"
git status
git remote -v
```

After the private GitHub repository exists:

```powershell
git remote add origin https://github.com/srithangade/srithanos-dashboard.git
git push -u origin main
```

If `origin` already exists, inspect it first:

```powershell
git remote -v
```

Do not force-push unless you intentionally want to replace remote history.

## Branch Strategy

- `main`: stable working dashboard
- `cloud-mode`: Supabase/Auth work before public hosting
- `agent-actions`: future Gmail, Calendar, AI, and approval execution work
- feature branches: short-lived branches for focused changes

## Files That Must Stay Out Of Git

- `.env`
- `.env.local`
- `.env.*.local`
- `.next`
- `node_modules`
- logs, coverage, and test output

## Files That Should Be Committed

- `.env.example`
- `README.md`
- `docs/`
- `supabase/schema.sql`
- `scripts/`
- `test/`
- `package.json`
- `package-lock.json`

## Pre-Push Checklist

```powershell
npm run lint
npm run test
npm run build
npm run sync:vault:dry
git status --ignored --short
```

Confirm `.env.local` appears only as ignored, never staged.

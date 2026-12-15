---
name: goltex-dev-workflow
description: >-
  Use this skill when working on dependencies, typechecking, building, or
  preparing commits in the goltex-uy-store Next.js + pnpm repository.
---

# GOLTEX.uy Development & Maintenance Workflow

## 1. Dependency Management (`pnpm`)
- Use `pnpm install` or `pnpm update` instead of `npm` or `bun`.
- `pnpm-workspace.yaml` syncs dependency skills only into `.agents/skills` (which git-ignores `dotenv` and `dotenvx` via `.agents/skills/.gitignore`).
- If `pnpm` warns about `storeDir` on Windows `D:\`, verify with:
  ```powershell
  pnpm config get store-dir
  ```
  It should point to `D:\.pnpm-store\v11`.

## 2. Verification Before Finishing Changes
Run these checks in order:
1. **Typecheck**:
   ```powershell
   pnpm lint
   ```
2. **Production build** (when changing routes, config, or components):
   ```powershell
   pnpm build
   ```
3. **Repository cleanliness**:
   ```powershell
   git status --short
   ```
   Confirm no duplicate agent directories (`.agent/`, `.claude/`, `.cursor/`, `.gemini/`, `.github/`) or `.next/` artifacts are untracked.

---
name: test-and-fix
description: Run the available IFinance build, test, and static checks for an approved task, then fix implementation defects without weakening requirements or checks.
---

# Test and Fix

Use after the implementation plan is approved and the task change has been made. The student authorizes implementation through the active OpenSpec Apply workflow; use that workflow for task execution rather than treating this skill as a replacement. Inspect the repository's actual toolchain and documented commands before running checks. IFinance context commonly lives in `context/docs/` and task specifications in `openspec/changes/`.

## Procedure

1. Confirm the task ID, approved plan, acceptance criteria, current branch, and changed-file scope. Do not start implementation if plan approval is absent.
2. Read project instructions and identify available build, unit-test, integration-test, and static-analysis commands from repository configuration and documentation. Do not assume a platform or command is available.
3. Run relevant checks in a useful order: formatting or static analysis, targeted tests, full tests where practical, and build. Run acceptance checks that can be performed in the available environment.
4. When a check fails, inspect the complete failure output and trace it to the task. Fix only defects within the approved scope. If the failure reveals an ambiguity or requires a scope change, stop and request a decision.
5. Never delete or skip a failing test to obtain a pass, weaken an assertion or validator without a requirement change, change acceptance criteria to fit the implementation, or add unrequested behavior. Never conceal or relabel a failed check.
6. Re-run each affected check after a fix. Preserve a clear record of commands, exit results, and remaining failures or environment limits.

## Evidence Format

Report task ID; checks run with exact commands and pass/fail/unavailable status; fixes and files changed; acceptance criteria verified; known failures and platform limits; and any decision needed. A task is not complete solely because a build succeeds. Do not claim a criterion or task is complete without direct evidence for its full stated scope.

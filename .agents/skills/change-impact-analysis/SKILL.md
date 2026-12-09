---
name: change-impact-analysis
description: Analyze the likely effects of a planned IFinance task before implementation, identifying affected components, contracts, files, tests, and applicable project decisions.
---

# Change Impact Analysis

Use this skill before changing code for a prepared IFinance task. Read the source task and its acceptance criteria first. In the project copy, useful context is usually under `context/docs/` (`architecture.md`, `policies.md`, `data-model.md`, `requirements-mapping.md`, and `adr/`) and source task cards are under `context/lab3/tasks/`. Confirm actual paths before relying on them.

## Procedure

1. Read the requested task, its parent OpenSpec change (`proposal.md`, `design.md`, `specs/`, `tasks.md`), and all direct dependencies. Trace dependency results needed by this task.
2. Inspect relevant source, configuration, interfaces, and nearby tests. Use repository evidence; label assumptions and unknowns rather than treating guesses as facts.
3. Identify:
   - affected components and neighboring components;
   - public or internal interfaces, data contracts, and compatibility effects;
   - likely files to change, clearly marked as candidates until implementation confirms them;
   - tests to add or update, mapped to acceptance criteria;
   - applicable ADRs, project policies, and security/data-handling constraints;
   - risks, unresolved questions, and out-of-scope areas.
4. Compare the proposed scope with the task and acceptance criteria. Call out missing prerequisites, hidden dependencies, or scope expansion.
5. Present a concise impact report and a proposed sequence of changes before implementation. Stop before editing any file, generating code, or running mutating commands. Wait for the student's explicit plan approval before proceeding.

## Evidence Format

For each finding, cite a repository-relative path and section, symbol, or line when available. Mark each item as observed, inferred, or unknown. End with:

- task ID and acceptance criteria covered;
- affected components and candidate files;
- interfaces and tests affected;
- applicable ADRs and policy IDs;
- risks and unresolved questions;
- proposed plan;
- approval state: `waiting for student approval`.

Do not treat this analysis as implementation, policy approval, or evidence that an acceptance criterion passed.

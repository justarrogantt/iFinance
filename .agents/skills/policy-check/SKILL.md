---
name: policy-check
description: Check an IFinance task's implementation against applicable architecture, security, data-handling, dependency, testing, and project rules, with evidence for each finding.
---

# Policy Check

Use after implementation and automatic checks, before independent code review and acceptance. Read the changed files and compare them with the current project rules. In the IFinance project copy, begin with `context/docs/policies.md`, then consult relevant `architecture.md`, `data-model.md`, `requirements-mapping.md`, and `adr/` files. Verify paths and project-specific instructions rather than assuming this layout is present.

## Procedure

1. Establish the task ID, approved scope, acceptance criteria, and changed-file list. Check the diff, not only the implementer's summary.
2. Read the applicable rules and ADRs, including architecture boundaries, data ownership, authentication and authorization, secrets, logging of personal data, API contract changes, money types, synchronization, external integrations, and dependency constraints as relevant to the change.
3. For each applicable rule, inspect concrete code, tests, configuration, or API documentation. Check neighboring modules when a boundary or shared contract is affected.
4. Record each result as `PASS`, `FAIL`, or `NOT APPLICABLE`, with the policy/ADR ID and a repository-relative evidence path plus symbol, section, or line where available. Explain why any rule is not applicable.
5. Report scope drift, missing required tests, unsupported claims, and unresolved evidence gaps. Do not infer compliance from a passing build or from the absence of an obvious issue.
6. Do not modify files as part of this check. Send findings for resolution by the implementation workflow; do not mark the task accepted while a material failure remains.

## Safety Boundaries

This is a defensive review of the submitted change. Do not develop or run exploit payloads, access data outside the authorized project, probe external systems, expose secrets, or reproduce a vulnerability against a live service. If sensitive data appears in a diff or logs, avoid copying it into the report and identify only its location and type.

## Evidence Format

Return a compact table with rule/ADR, status, evidence, and finding. End with the changed files reviewed, criteria with evidence gaps, material failures that block acceptance, and the decision `ready for independent review` or `changes required`. This skill does not replace the separate code-review step.

<!--
Sync Impact Report
- Version change: (template/unratified) → 1.0.0
- Modified principles: N/A (initial ratification — all 5 principle slots filled for the first time)
- Added sections:
  - Core Principles I–V (Semantic Branching & Commits, Test Coverage Discipline, End-to-End
    Testing with Playwright MCP, Build & Run Verification Gate, Documentation as Part of Done)
  - Delivery Workflow (Section 2)
  - Quality Gates / Definition of Done (Section 3)
  - Governance
- Removed sections: none (template placeholders replaced)
- Templates requiring updates:
  - ✅ .specify/templates/plan-template.md (Constitution Check section is generic and already
    references "Gates determined based on constitution file" — no edit required)
  - ✅ .specify/templates/spec-template.md (no constitution-specific placeholders found)
  - ✅ .specify/templates/tasks-template.md (no constitution-specific placeholders found)
  - ✅ .claude/skills/* command files (no agent-specific naming conflicts found)
- Follow-up TODOs: none
-->

# HortiExpress Constitution

## Core Principles

### I. Semantic Branching & Commits (NON-NEGOTIABLE)
All branches and commit messages MUST follow Conventional Commits / semantic naming
conventions (e.g., `feat/`, `fix/`, `chore/` branch prefixes; `feat:`, `fix:`, `docs:`,
`refactor:`, `test:` commit prefixes). A commit MUST be created immediately after each
task is completed — work MUST NOT be batched into a single end-of-feature commit.
Direct commits to `main` are FORBIDDEN under all circumstances; all changes MUST land via
a Pull Request opened against `main` once the implementation is finished.

**Rationale**: Semantic history makes the project's evolution auditable and enables
automated changelog/versioning. Per-task commits create safe rollback points and make
code review tractable. Branch protection on `main` prevents unreviewed or unverified
code from reaching the trunk.

### II. Test Coverage Discipline with Jest (NON-NEGOTIABLE)
Every unit of implemented logic (components, services, pipes, utilities, models) MUST
have corresponding unit test cases authored exclusively with **Jest** — no other unit
testing framework MAY be introduced. Unit test coverage MUST reach 100% (statements,
branches, functions, lines) before a task or feature is considered complete.

**Rationale**: A single, consistent test runner avoids tooling fragmentation and
conflicting configurations. A 100% coverage target forces every conditional branch
(e.g., optional product badges, empty cart states, category filters) to be deliberately
exercised and verified, catching regressions early.

### III. End-to-End Verification via Playwright MCP
User-facing flows (e.g., category selection updates the product grid, add-to-cart
updates the cart badge, responsive layout at defined breakpoints) MUST be covered by
end-to-end tests authored using the **Playwright MCP** tooling. E2E tests are written
for every feature that introduces or changes a user-observable flow.

**Rationale**: Unit tests verify isolated logic; only end-to-end tests confirm that
components are wired together correctly and that the application behaves as expected
from a real user's perspective in a browser.

### IV. Build & Run Verification Gate (NON-NEGOTIABLE)
Before any implementation is declared finished or successful, the project's production
**build** command and **start/serve** command MUST both be executed and MUST succeed
without errors. A feature is NOT "done" until it has been proven to build and run.

**Rationale**: Passing unit/e2e tests does not guarantee the application compiles or
boots correctly (e.g., missing imports, broken module configuration, locale
registration issues). A build+run check is the final, cheapest gate against shipping
a non-functional application.

### V. Documentation as Part of Done
Upon finishing an implementation, the project's `README.md` MUST be created or updated
to reflect the current state of the application — setup instructions, available scripts
(build, start, test), architecture overview, and any new features delivered.

**Rationale**: Documentation that lags behind the code becomes a liability. Treating
README updates as part of "done" (not a separate follow-up task) keeps onboarding and
handoff costs low.

## Delivery Workflow

Every implementation task MUST follow this sequence, in order:

1. Create or switch to a semantically-named feature branch (Principle I).
2. Implement the task's code changes.
3. Write/update Jest unit tests for the changed code until 100% coverage is reached
   (Principle II).
4. Where the change affects a user-facing flow, write/update Playwright MCP e2e tests
   (Principle III).
5. Commit the completed task with a semantic commit message (Principle I).
6. Repeat steps 2–5 for each remaining task in the feature.
7. After the last task of the feature, run the production build and start/serve commands
   and confirm both succeed (Principle IV).
8. Update `README.md` to document the delivered feature (Principle V).
9. Open a Pull Request against `main` (Principle I). Direct pushes to `main` are
   rejected.

## Quality Gates / Definition of Done

A feature or task MUST NOT be reported as complete unless ALL of the following hold:

- [ ] Branch and all commits follow semantic naming conventions.
- [ ] No commits exist directly on `main`.
- [ ] Jest unit tests exist for all new/changed code and overall coverage is 100%.
- [ ] No unit testing framework other than Jest is present in the dependency tree.
- [ ] Playwright MCP e2e tests exist for new/changed user-facing flows.
- [ ] Production build (`build`) completes with zero errors.
- [ ] Application start/serve command runs successfully.
- [ ] `README.md` reflects the current setup, scripts, and feature set.
- [ ] A Pull Request targeting `main` has been opened for the completed work.

## Governance

This constitution supersedes any conflicting practice, instruction, or convention used
elsewhere in the project (including ad-hoc agent prompts). Any deviation from a
principle, the Delivery Workflow, or the Quality Gates MUST be explicitly justified in
the relevant plan/PR description, including the reason the deviation is necessary and
the plan to return to compliance.

**Amendment procedure**: Amendments are made by editing this file. Each amendment MUST
update the `Sync Impact Report` HTML comment at the top of the file, summarizing what
changed, and MUST bump `CONSTITUTION_VERSION` according to semantic versioning:
- **MAJOR**: Backward-incompatible removal or redefinition of a principle or gate.
- **MINOR**: A new principle, section, or materially expanded guidance is added.
- **PATCH**: Wording clarifications, typo fixes, or non-semantic refinements.

**Compliance review**: All plans (`/speckit-plan`) MUST include a "Constitution Check"
that verifies the proposed approach against the Core Principles before proceeding to
implementation, and again after the design phase. Any unresolved violation must be
documented in the plan's complexity-tracking section with justification.

**Version**: 1.0.0 | **Ratified**: 2026-06-10 | **Last Amended**: 2026-06-10

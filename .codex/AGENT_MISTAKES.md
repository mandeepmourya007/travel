## 2026-12-12 — Patch context mismatch
Mistake: Submitted a combined patch that expected an error-message block in the wrong file.
Impact: The patch was rejected before making changes.
Prevention: Re-read exact target context and keep unrelated file edits in separate patches.

## 2026-12-12 — Narrow inferred state type
Mistake: Initialized the active-account state from a literal constant without widening the state type.
Impact: TypeScript rejected account-switch selections.
Prevention: Explicitly type state when it may transition beyond its initial literal value.

## 2026-12-12 — Generated file not ignored by lint
Mistake: The standalone ESLint config included Next.js's generated `next-env.d.ts`.
Impact: The scoped lint command failed on a framework-generated triple-slash directive.
Prevention: Exclude generated framework declaration files in the module's ESLint configuration.

## 2026-12-12 — Assumed UI direction without confirmation
Mistake: Began preparing a Traveler-theme restyle before asking which Traveler reference and level of visual fidelity the user wanted.
Impact: Spent time on an unconfirmed direction and broke the user's preferred decision flow.
Prevention: Pause at the first UI preference instruction and request the reference page, desired fidelity, and any non-negotiable layout choices before implementation.

## 2026-12-12 — Test resolver omitted
Mistake: Added a Vitest test without configuring the POC's existing `@/` import alias for Vitest.
Impact: The test runner could not resolve an application module.
Prevention: Add a test-runner resolver configuration whenever an app uses TypeScript path aliases.

## 2026-12-12 — Locale-dependent hydration text
Mistake: Used locale-formatted time directly in SSR and client rendering without normalizing its output.
Impact: The browser emitted a hydration mismatch because the AM/PM casing differed between runtimes.
Prevention: Normalize locale-derived display text, or use fully deterministic formatting for SSR/client-shared output.

## 2026-12-16 — Agent spawn parameter mismatch
Mistake: Passed `fork_context: true` together with an explicit `agent_type` to the agent tool.
Impact: The delegation call failed before starting the infrastructure specialist.
Prevention: Omit `fork_context` when selecting a specialized agent type.

## 2026-12-16 — Repeated agent spawn parameter mismatch
Mistake: Repeated the incompatible `fork_context` and specialized `agent_type` combination while delegating the seed audit.
Impact: The second delegation call also failed before the audit agent started.
Prevention: Use either a full-history fork without an explicit role or a specialized role without `fork_context`.

## 2026-12-12 — Ambiguous browser selector
Mistake: Used a non-exact accessibility label that matched both a section and its nested select control.
Impact: The browser validation action was rejected by strict locator matching.
Prevention: Use an exact label or a role-scoped locator when both container and input use similar accessible names.
1. Context: CORS debugging task in the travel repository.
2. Mistake: attempted to spawn a specialized agent with both `agent_type` and `fork_context: true`.
3. Correction: respawned the debugger without full-history fork, then dispatched the infra review separately.
4. Prevention: follow the spawn tool constraint that full-history forks inherit the parent agent type.

## 2026-12-17 — Noisy shell separator
Mistake: Used `printf` separators in a diagnostic shell command despite the repository interaction guidance.
Impact: The command still ran, but produced unnecessary output noise.
Prevention: Keep diagnostic commands direct and omit decorative separator commands.

## 2026-12-23 — Invalid specialized-agent fork
Mistake: Tried to spawn specialized agents with `agent_type` and `fork_context: true` together.
Impact: The first delegation attempt failed before an agent started.
Prevention: Use specialized `agent_type` without `fork_context`, or use a full-history fork without a role override.

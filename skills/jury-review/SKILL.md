---
name: jury-review
description: Run a multi-agent review jury over any pure-mathematics research claim or computation: parallel independent reviewers (logic, adversarial counterexamples, independent recomputation, foundations-ladder, citation) vote PASS/REJECT with role-scoped scores, the orchestrator rejects and bounces the claim back with anchored issue lists, the author revises under a pre-commitment contract, and the loop repeats up to a round cap before a SHA-256-bound verdict is frozen. Use when a lemma, theorem, computation, or report needs robustness review before it is accepted into the permanent project record.
---

# Jury Review (multi-agent review loop)

Turn any research claim into a **reviewed, revision-bounded, frozen artifact**.
The design borrows from open-multi-agent's `runConsensus` (proposer -> judge
roster -> quorum), VeryMath/co-mathematician (reviewer roles, report-bound
reviews, SHA-256 completion manifests), and ARS reviewer hardening
(claim-strength ladder, role-scoped scoring, evidence anchors, coverage
receipts, arithmetic receipts, empty-dissent rule).

## When to use

- A lemma/theorem is about to be marked "established".
- A computation (decomposition numbers, q,t-generating functions, path-model
  counts) is about to be treated as an anchor for further work.
- A report or memory entry is about to become the permanent project record.
- The user explicitly asks for "评审团 / 打回 / 逻辑循环 / robustness review".

## Roles (one independent agent per review)

1. `logic-verifier` — hypotheses, definitions, proof flow, dependencies,
   overclaims.  (Equivalent to the system `math-verifier` role.)
2. `adversarial-checker` — counterexamples, boundary/degenerate cases, hidden
   assumptions, invalid shortcuts.
3. `computation-checker` — independent recomputation, numeric anchors,
   cross-checking against paper examples, exact polynomial identities.
4. `foundations-checker` — decompose the claim down the
   `math-foundations-ladder`; check that every concept used has a complete
   definition chain and that no silent prerequisite is missing.
5. `citation-checker` — verify references actually exist and support the
   claims; flag fabricated or mismatched citations (use `math-material-hunter`
   and `research-log-miner` when available).

The **jury orchestrator** (main thread or a dedicated agent) runs the loop.

## Protocol

### Round 0 — submission

Write `Reviews/<claim-id>/claim.md`:

- claim (one statement, tagged with its epistemic status and its position on
  the **claim-strength ladder**):
  `observation` < `verified-computation (small n)` <
  `theorem (proven in stated scope)` < `known-result (cited)`;
  the tag is part of the review surface and must not be stronger than the
  evidence supports;
- precise hypotheses and conventions (including any normalization choices);
- evidence artifacts (script paths, report paths, paper examples) with their
  SHA-256 digests;
- expected verdict threshold.

### Each round

1. Orchestrator dispatches all five reviewers **independently** (parallel when
   possible).  Each reviewer reads the claim and the evidence and returns a
   review record:

   ```json
   {
     "reviewer": "logic-verifier",
     "verdict": "PASS" | "REJECT",
     "severity": "blocker" | "major" | "minor",
     "score": 0 | 1 | 2,
     "abstain": false,
     "coverage": ["claim.md", "evidence/script.py", "report §2, §5"],
     "coverage-gaps": ["zeta inverse not re-derived"],
     "issues": [{"type": "logic|computation|citation|foundations|convention",
                 "claim-ref": "…",
                 "anchor": "file:line | formula id | sha256:<digest> | independent-run output",
                 "description": "…", "suggested-fix": "…"}],
     "checked-artifacts": ["sha256:…"]
   }
   ```

   Hardening rules (adapted from ARS reviewer hardening + open-multi-agent):
   - **Role-scoped scoring with abstention**: score 2 = pass, 1 = minor
     concerns, 0 = reject.  A reviewer whose role does not cover the claim may
     `abstain: true` (excluded from the quorum denominator); at least 3
     non-abstaining reviewers are required for a verdict.
   - **Typed evidence anchors**: every issue must name an anchor (file + line,
     formula id, script output, or artifact hash).  Unanchored objections are
     recorded but do not count toward REJECT.
   - **Coverage receipts**: each reviewer lists what they actually checked and
     what they did not.  A `coverage-gap` touching the core claim counts as a
     `major` issue until closed.
   - **Empty-dissent rule**: REJECT or blocker requires at least one anchored
     issue; a bare "not convinced" vote is treated as abstention.
   - **Arithmetic receipts**: any numeric assertion (counts, polynomial
     identities, coefficients) must come with a deterministic, re-runnable
     receipt (independent script output or exact symbolic check), not prose.

2. Orchestrator rules:
   - any `blocker` issue -> REJECT;
   - PASS count < ceil(2/3 × reviewers) -> REJECT;
   - otherwise PASS.

3. On REJECT: write `round-N/verdict-N.md` (verdict + consolidated issue
   list), bounce the claim back to the author with the issue list.  The
   author must answer **each** issue in `round-N/revision-N.md` with a
   **pre-commitment contract** (`fixed` + anchor of the fix /
   `rejected-with-reason` / `moved-to-caveats`), updating `claim.md` and
   evidence.  Round N+1 reviewers re-check exactly those commitments first,
   then the full claim again (three-gate re-review: commitments -> claim ->
   downstream use).

4. Round cap: `MAX_ROUNDS = 3` (configurable).  If the cap is reached without
   PASS, the claim is recorded as `BLOCKED` and may not enter the permanent
   record.

### Final — freeze

On PASS, write:

- `final-verdict.md`: final reviewers, scores, round count, verdict, SHA-256
  of `claim.md`, list of frozen artifacts;
- freeze a snapshot: copy claim + evidence digests into
  `Reviews/<claim-id>/frozen/`.

Only a frozen verdict may be cited by later project work.

## Integration

- **Moonshine**: reviewers should use the built-in verification tooling where
  relevant (`verify_overall`, `verify_correctness_*`, `pessimistic_verify`,
  `assess_problem_quality`) and the installed `jury-verifier` /
  `jury-orchestrator` agents; the loop output can be attached to
  `memory/verification.jsonl`.
- **co-mathematician**: a jury PASS is the `workstream_readiness` gate; each
  review record maps to `co-math submit-review` fields
  (`approved`, `severity`, `issue_type`, `comment`, `suggested_fix`,
  `resolves`, `--checked-artifact`).
- **ARS-Codex** (local skill `academic-research-suite`): use its
  `academic-paper-reviewer` workflow for journal-style review of finished
  papers, upstream of the jury's math-verification role.
- **This project's anchors**: every verified computation (e.g. the type-C Dyck
  path model) gets a `Reviews/<claim-id>/` folder; subsequent rank-2 work must
  cite the frozen verdict, not the raw script.

## Boundaries

- Reviewers never edit the author's artifacts; they only report.
- The orchestrator never overrides a blocker without a written revision.
- Do not mark a claim PASS on plausibility alone; each reviewer must name
  concrete evidence or a concrete issue.
- Keep the epistemic-status tag honest: computations are
  `verified-computation` for small n, not theorems.

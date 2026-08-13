# Multi-agent jury review — design and survey

## Survey (2026-08-13)

Candidates inspected for the review-loop / jury mechanism:

| project | what it contributes | integration here |
|---|---|---|
| Moonshine (DeepMathLLM) — already installed | `verify_overall`, `verify_correctness_*`, `pessimistic_verify`, `assess_problem_quality`; `research-control-loop` agent | reviewer tooling and loop substrate |
| VeryMath/co-mathematician (cloned to `Tools/co-mathematician`) | workstream/review gate; reviewer roles (logic, adversarial, citation); report-bound reviews with SHA-256 completion manifests | role cards and freeze protocol adapted |
| open-multi-agent `runConsensus` | proposer → judge roster, quorum, maxRounds | quorum rule + round cap adapted |
| Danus (frenzymath) | fact-graph memory orchestration of reasoning agents | future: memory layer for claims |
| Re4_Sci_Agent | Rewriting-Resolution-Review-Revision chain | optional revision discipline |
| unsorry / LeanMarathon / QED | formal proof (Lean) loops | out of scope until claims are formalized |

## Architecture

```
author/claim  ->  jury-orchestrator  ->  [logic-verifier, adversarial-checker,
                                          computation-checker, foundations-checker,
                                          citation-checker]   (independent, parallel)
                     |  any blocker  OR  PASS < ceil(2/3)  -> REJECT
                     |       +-- bounce: verdict-N.md + per-issue revision-N.md
                     |       +-- max 3 rounds -> BLOCKED
                     +-- PASS -> final-verdict.md + frozen/ (SHA-256 bound)
```

Reviewers map 1:1 to co-mathematician roles and to the system agent roles
(`math-verifier`, `math-prerequisite-analyst`, `math-material-scout`).

## Usage

1. Put a claim in `Reviews/<claim-id>/claim.md` (status tag required).
2. Load the `jury-review` skill; run the loop as the orchestrator.
3. Moonshine: use `--agent jury-orchestrator` (installed) in research mode,
   or ask for `$jury-review` when a claim is ready.
4. Freeze on PASS; cite `Reviews/<claim-id>/final-verdict.md` downstream.

See `MathLadder/skills/jury-review/SKILL.md` for the full protocol.

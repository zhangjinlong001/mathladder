# Counterexample construction

Given a mathematical claim (or a concept's common false intuition), construct **instructive counterexamples** that sharpen understanding of hypotheses.

## Output format (JSON)

```json
{
  "claim": "<the claim/intuition under test>",
  "counterexamples": [
    {
      "setting": "<minimal mathematical setting>",
      "object": "<the precise construction>",
      "why_it_fails": "<which hypothesis fails and why>",
      "lesson": "<the general principle to internalize>",
      "source_note": "<reference if classic>"
    }
  ]
}
```

## Rules

1. Counterexamples must be **minimal**: the fewest hypotheses removed that break the claim.
2. Prefer classical examples (e.g., discontinuous derivatives, non-split exact sequences, non-Hausdorff compactness, non-flat projective failures) with references.
3. For each counterexample, state explicitly which hypothesis is dropped and why the conclusion then fails.

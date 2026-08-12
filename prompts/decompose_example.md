# Worked-example decomposition

You are given an advanced mathematical statement, example, or computation. Produce a **step-by-step resolution ladder**: each step is a claim, and each claim is annotated with the concept it uses, its discipline, and how that concept is justified by lower concepts.

## Output format (JSON)

```json
{
  "problem": "<restate the advanced example/problem>",
  "steps": [
    {
      "step": "<one atomic step of the resolution>",
      "concept": "<concept used>",
      "discipline": "<discipline id>",
      "justification": "<why this step is valid, citing the lower-level concept or definition>",
      "foundational_hint": "<the textbook exercise or lemma that develops this skill>"
    }
  ],
  "conclusion": "<final answer/result>",
  "pitfalls": ["<common mistakes or false generalizations>"]
}
```

## Rules

1. Each step must be **atomic**: if a step hides a nontrivial argument, split it.
2. `justification` must name the specific lower-level theorem/definition used (e.g., "snake lemma", "rank-nullity", "Seifert-van Kampen", "long exact sequence of a pair").
3. `foundational_hint` should point to a classic exercise or counterexample that trains exactly this skill.
4. Never assert a justification you cannot name; if unsure, mark it "needs verification" and add a `verification_needed: true` flag.

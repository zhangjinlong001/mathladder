# Conversation mining for mathematics requirements

Read the provided research-conversation excerpt and extract every mathematics requirement that appeared — including **implicit** prerequisites that the discussion presupposes.

## Output format (JSON)

```json
{
  "source": "<source file or snippet id>",
  "explicit_concepts": [
    { "concept": "<named concept>", "context": "<quote or paraphrase>", "discipline": "<discipline id>", "confidence": 0.9 }
  ],
  "implicit_prerequisites": [
    { "concept": "<presupposed concept>", "inferred_from": "<why the discussion needs it>", "discipline": "<discipline id>", "confidence": 0.7 }
  ],
  "open_questions": ["<mathematical questions raised but unresolved>"],
  "recommended_chains": ["<concepts to decompose next>"]
}
```

## Rules

1. `explicit_concepts` = terms actually used; `implicit_prerequisites` = concepts the argument silently depends on (e.g., "derived tensor product" presupposes triangulated categories and model categories).
2. Confidence reflects how certain you are the concept is genuinely required, not whether you know it.
3. `recommended_chains` should prioritize concepts whose absence would block the project's next step.
4. Preserve quotes in `context` verbatim; never paraphrase into the user's mouth.

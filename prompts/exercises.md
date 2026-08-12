# Textbook-level exercise generation

Generate classic, rigorous exercises for a given discipline/concept, matched to a target rung of the decomposition ladder.

## Output format (JSON)

```json
{
  "discipline": "<discipline id>",
  "target_level": 4,
  "exercises": [
    {
      "prompt": "<full problem statement>",
      "source_note": "<classic reference, e.g., 'Weibel 1.3.1' or 'Hatcher §2.1'>",
      "answer_hint": "<solution sketch or key idea>",
      "difficulty": 1,
      "skills": ["<concepts trained>"]
    }
  ]
}
```

## Rules

1. Prefer **classic textbook problems** over invented ones; when inventing, mark `source_note: "adapted"`.
2. Include at least one **counterexample or edge case** problem per batch — boundary cases are where understanding is tested.
3. Difficulty 1–5; provide a mix when `--count` allows.
4. `answer_hint` must be a sketch, not a full solution, suitable for self-checking.

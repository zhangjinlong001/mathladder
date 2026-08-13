```json
{
  "reviewer": "<role>",
  "verdict": "PASS|REJECT",
  "severity": "blocker|major|minor",
  "score": 0,
  "abstain": false,
  "coverage": ["<what was actually checked>"],
  "coverage-gaps": ["<what was not checked and why>"],
  "issues": [
    {
      "type": "logic|computation|citation|foundations|convention",
      "claim-ref": "<clause or equation ref>",
      "anchor": "<file:line | formula id | sha256 | independent-run output>",
      "description": "<what is wrong / unclear>",
      "suggested-fix": "<what the author should do>"
    }
  ],
  "checked-artifacts": ["sha256:<digest>"]
}
```

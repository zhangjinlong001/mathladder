```json
{
  "reviewer": "<role>",
  "verdict": "PASS|REJECT",
  "severity": "blocker|major|minor",
  "issues": [
    {
      "type": "logic|computation|citation|foundations|convention",
      "claim-ref": "<clause or equation ref>",
      "description": "<what is wrong / unclear>",
      "suggested-fix": "<what the author should do>"
    }
  ],
  "checked-artifacts": ["sha256:<digest>"]
}
```

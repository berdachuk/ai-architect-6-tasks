---
name: create-skill
description: Add or update Agent Skills under docu-rag/.claude/skills. Use when documenting new DocuRAG patterns for AI
  agents.
---

# Creating DocuRAG Agent Skills

DocuRAG **agent** skills (for Cursor / Claude Code) live in:

**`docu-rag/.claude/skills/<skill-name>/SKILL.md`**

They are **not** runtime-loaded from the Spring JAR unless you add a separate mechanism (out of scope for v1).

## When to add a skill

- A repeated workflow (e.g. “add eval case JSON”, “run full-flow IT”) is not covered by existing skills
- PRD introduces a new cross-cutting rule agents must follow

## SKILL.md format

```markdown
---
name: skill-name
description: One line — when an agent should load this skill.
---

# Skill Title

## When to use
...

## Instructions
...

## Boundaries
What not to change.

## References
Links to PRD sections or other skills.
```

## After adding a skill

1. Register it in **[`index.md`](../index.md)** (table + quick navigation).
2. Optionally link from **[`../../AGENTS.md`](../../AGENTS.md)** quick-start table.

## References

- [code-style](../code-style/SKILL.md)
- [`../../../../docs/DocuRAG-PRD.md`](../../../../docs/DocuRAG-PRD.md)

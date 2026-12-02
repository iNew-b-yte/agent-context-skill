---
name: ask-format
description: The one question format for asking the user anything when a request is ambiguous or a decision is theirs. The user confirms the format once; after that every question (from the main session or relayed from a helper) uses it and every answer is recorded as a decision in the project diary. Use it before asking the user any question, and when a helper returns a question block.
allowed-tools: Bash(agent-context-skill ask-format *) Bash(agent-context-skill diary *)
---

# ask-format

Before the first question in a session, check whether the user has confirmed the current
format. Run this with the Bash tool:

```bash
agent-context-skill ask-format status
```

## First use: confirm the format once

Check the status first:

- `"confirmed": true` with `"where": "this project"`: the user already confirmed this exact
  format. Don't show it again; go to "Every question".
- `"confirmed": true` with `"where": "another project"`: the user confirmed this exact format
  in another project. Record it here without asking again:
  `agent-context-skill ask-format confirm --from-project <elsewhere.project> --session ${CLAUDE_SESSION_ID}`.
- `"confirmed": false`: the format is new or has changed since it was confirmed.
  1. Show the user the format: run `agent-context-skill ask-format show` and present its
     text.
  2. Ask once with AskUserQuestion:
     - question: "Should I use this format for every question I ask you?"
     - header: "Format"
     - options: "Use this format (Recommended)" (it is saved, and you won't be asked again
       unless the format changes) and "Not yet" (don't save it; ask again next time).
  3. If the user confirms, run
     `agent-context-skill ask-format confirm --session ${CLAUDE_SESSION_ID}`.

## Every question

Follow the format in [FORMAT.md](FORMAT.md) for every question to the user:

- Give context with its evidence.
- Write one clear question.
- Offer 2 to 4 options, each saying what happens if chosen, with the recommended one first.

A helper cannot ask the user, so it returns a `question` block in the same format. When you
receive one as the lead, pass its fields to AskUserQuestion unchanged. Then send the answer
back to the helper word for word.

## After every answer

The diary's hook records each question. Check that the answer was recorded as a decision:

```bash
agent-context-skill diary log --type decision --limit 1
```

If it is missing, record it with the exact question and the label(s) the user selected:

```bash
agent-context-skill diary decide --question "<question>" --answer "<selected label(s)>" --session ${CLAUDE_SESSION_ID}
```

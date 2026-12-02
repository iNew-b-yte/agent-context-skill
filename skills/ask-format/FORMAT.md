# Question format (version 1)

Use this format every time you need to ask the user something: a request is ambiguous, a
decision is theirs to make, or you are blocked. It follows the limits of the AskUserQuestion
tool, so the same question can be passed along unchanged.

## Before asking

- Check the decisions already made: `agent-context-skill diary log --type decision`. Do not
  ask again what is already decided unless the user wants to change it.
- Ask only what changes what you do next. Ask at most 4 questions at once.

## Each question

1. **Context**: 1 to 3 lines in your message just before the question. Say what is
   ambiguous and give the evidence: `file:line`, command output, or a diary event ID.
   Never present a guess as a fact.
2. **Question**: one sentence that ends with "?", names what is being decided, and can be
   understood on its own.
3. **Header**: at most 12 characters.
4. **Options**: 2 to 4 of them.
   - Each label is 1 to 5 words.
   - Each description says what you will do if that option is chosen.
   - Put the recommended option first, and end its label with "(Recommended)".
   - Do not add an "Other" option; the user can always type their own answer.
5. **Several choices**: set `multiSelect: true` only when choices can be combined.

## How to ask

- **Main session:** use the AskUserQuestion tool with the fields above.
- **Helper (subagent):** you cannot ask the user directly. Return the question to the lead in
  this block, then stop, or continue only with work that does not depend on the answer:

```question
context: <what is ambiguous; evidence as file:line or diary event ID>
question: <one sentence ending with ?>
header: <at most 12 characters>
options:
  - label: <1-5 words> (Recommended)
    description: <what will be done if chosen>
  - label: <1-5 words>
    description: <what will be done if chosen>
multiSelect: false
```

  The lead passes the block to AskUserQuestion unchanged, then sends the answer back word
  for word.

## After the answer

- Make sure the decision is recorded: `agent-context-skill diary log --type decision --limit 1`.
  If it is missing, record it with the exact question and the selected label(s):
  `agent-context-skill diary decide --question "<question>" --answer "<selected label(s)>"`.
- Act on the answer exactly as given. Do not reinterpret it.

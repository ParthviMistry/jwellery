---
name: commit-message
description: Suggest a Conventional Commit message for the current staged and unstaged Git changes. Never stages or commits.
argument-hint: "[optional: staged only, or extra context]"
context: fork
agent: commit-message
disable-model-invocation: true
---

Analyze the current Git changes in this repository and suggest a commit message, following your workflow and rules.

If there are staged changes, base the recommended message on those only, because they are what the next commit will contain. Mention unstaged or untracked changes separately.

Extra instructions from the user (may be empty): $ARGUMENTS

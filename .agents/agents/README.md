# Agents

Agent definitions live here. OpenCode only discovers agents under `.opencode/agents/`, so each file here needs a symlink adapter:

```sh
ln -sfn ../../.agents/agents/<name>.md .opencode/agents/<name>.md
```

`.opencode/` is gitignored, so the symlink stays local and this folder holds the content.

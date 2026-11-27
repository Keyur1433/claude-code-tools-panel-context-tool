# tools-view

A Claude Code plugin that adds a **Tools** chip above the prompt. Click it to open a small panel. Its **Context** tab shows how the context window is filled: one bar split by category, with tokens and % for each. ↻ refreshes it, and it updates by itself after each turn while open.

It uses no tokens. It registers no commands or tools and makes no model calls. The breakdown comes from Claude Code's own local estimate.

Built and tested on Claude Code 2.1.300.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install tools-view --marketplace Keyur1433/claude-code-tools-panel-context-tool
```

Answer `y` to add the marketplace, then press Enter for the user scope.

From a shell:

```
claude plugin install tools-view --marketplace Keyur1433/claude-code-tools-panel-context-tool
```

## Update

After a new version is pushed:

```
claude plugin update tools-view@tools-view
```

Then run `/reload-plugins` in any open session, or start a new one.

## Develop

Run it straight from a local folder. Edits then reload on their own, with no install step:

```
claude --plugin-dir <path-to-this-folder>
```

To release a change:

1. Raise `version` in `.claude-plugin/plugin.json`.
2. Commit and push.
3. Run the update command above.

Checks:

```
claude plugin validate .
claude plugin test .
```

Adding a tab: add one entry to `SECTIONS` and one case to `loadSection` in `hooks/register.tsx`.

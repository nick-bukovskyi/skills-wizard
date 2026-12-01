# Skills Wizard

A small desktop app for macOS and Windows that sets up Claude Code and Codex with a shared set of skills, subagents, global rules, and a coding standard, in a few clicks.

![Skills Wizard](docs/screenshot.png)

## What it does

- **Finds your tools.** It detects Claude Code and Codex and installs into the right folders for each one, even when a tool is not installed yet.
- **Lets you pick.** Every item has a plain description. Picking an item also picks the items it needs, and the app warns you when something is missing.
- **Respects your files.** For files you already have, you choose to replace them, keep a numbered copy, or merge new rules into your own.
- **Shows the plan first.** Nothing is written until you review the changes and click Install.
- **Can undo.** Every replaced or merged file is backed up first, and Restore last backup undoes the most recent run.

## Download and Run

Get the latest version from the [Releases page](https://github.com/nick-bukovskyi/skills-wizard/releases/latest). The app is not signed, so the first launch shows a security warning. This is expected.

**macOS** (Apple silicon and Intel)

1. Download `Skills-Wizard-<version>-mac.zip` and unzip it.
2. Open Skills Wizard. macOS blocks it the first time.
3. Go to System Settings > Privacy & Security, scroll down, and click Open Anyway.

**Windows**

1. Download `Skills-Wizard-<version>-windows.exe`. It runs without an install step.
2. Open it. When SmartScreen shows "Windows protected your PC", click More info, then Run anyway.

When the install is done, start a new Claude Code or Codex session to use the changes.

## Building it

The app bundles the skills from your own `~/.claude`, `~/.agents/skills`, and `~/.codex` folders at build time. The items to include are listed in `scripts/snapshot/manifest.ts`.

```bash
npm install
npm run dist
```

This builds `dist/Skills Wizard-<version>-universal-mac.zip` and `dist/Skills Wizard <version>.exe`.

To try the app without touching your own folders, run it with a temporary home folder:

```bash
HOME="$(mktemp -d)" npm run dev
```

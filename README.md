# Skills Wizard

Desktop app that installs your Claude Code and Codex skills, subagents, global rules, and coding standard on macOS and Windows.

The project stores no skill content. At build time it reads the items listed in `scripts/snapshot/manifest.ts` from your live `~/.claude`, `~/.agents/skills`, and `~/.codex`, and bundles them into the app.

## Build

```bash
npm install
npm run dist
```

- `npm run snapshot` collects the items into `snapshot/` and validates them. It fails on a missing file, an empty summary, an unknown dependency, or a file it cannot parse. It warns about folders that are not in the manifest.
- `npm run dist:mac` builds `dist/Skills Wizard-<version>-universal-mac.zip`.
- `npm run dist:win` builds `dist/Skills Wizard <version>.exe`, a portable app with no installer.

To add a skill, add a line to `scripts/snapshot/manifest.ts` with its tools, a one-line summary, and any `requires` or `suggests`.

## Develop

```bash
npm run snapshot
npm run dev
```

Run the app with a temporary `HOME` when you test installs, so it does not change your own folders:

```bash
HOME="$(mktemp -d)" npm run dev
```

`npm test` runs the install engine and snapshot tests. `npm run typecheck` checks types.

## Opening the app

The app is not signed, so the first launch shows a warning.

- **macOS:** unzip the app and open it. When macOS blocks it, go to System Settings > Privacy & Security and click Open Anyway. Or run `xattr -dr com.apple.quarantine "/path/to/Skills Wizard.app"`.
- **Windows:** when SmartScreen shows "Windows protected your PC", click More info, then Run anyway.

## What the app changes

- It writes only into the Claude and Codex folders, plus `~/.skills-wizard/` for backups, run logs, and `installed.json`.
- Every file it replaces or merges is backed up first. Restore last backup undoes the most recent run.
- Changes take effect in new Claude Code or Codex sessions.

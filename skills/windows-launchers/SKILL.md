---
name: windows-launchers
description: Create or repair native Windows setup and launch scripts, desktop shortcuts and local server lifecycle tooling. Use for working-directory drift, pinned toolchains, encoding errors and port ownership problems.
disable-model-invocation: true
---

# Windows launchers

Use the repository's runtime requirements and existing commands as the source
of truth. Prefer a small native wrapper over introducing a new runtime just to
launch another program.

## Paths and command execution

Anchor batch scripts with `cd /d "%~dp0"` and check that it succeeds. In
PowerShell, resolve paths from `$PSScriptRoot` or pass `-WorkingDirectory` to the
child process. Quote paths containing spaces and use literal-path APIs for file
operations. Verify the final absolute target before recursive moves or cleanup.

Use `call` for npm/pnpm command shims inside batch files. Check each prerequisite
and child exit code immediately; abort on failure and propagate it. Read engine
and package-manager versions from current project metadata. Detect a mismatched
installed version as well as a missing executable. Keep global installation or
upgrades within the user's authorized setup scope.

Pass user tasks as data through argument-safe APIs or stdin. Arbitrary prompts
interpolated into batch variables can contain shell metacharacters; quotation
alone is not a general shell-escaping scheme.

## Shortcuts and services

Resolve the actual Desktop known folder with
`[Environment]::GetFolderPath('Desktop')`, respecting redirection. Set a shortcut's
target and working directory independently. Use a fallback only when resolution
fails; avoid duplicating shortcuts across physical Desktop directories.

Separate setup from ordinary launch so each launch does not reinstall or rebuild
everything. For background helpers use hidden windows when the host requires
them, retain useful logs and provide a matching stop/removal path for any
authorized autostart setup.

Before stopping a listener, inspect its PID, executable and command line to
establish project ownership. Use the owned process's shutdown path where
available. For `WinError 10013` without an owned listener, inspect Windows
excluded port ranges before changing privileges or network settings.

## Encoding and verification

Keep command files compatible with their intended interpreter. Use explicit
UTF-8 for durable text and match console encoding at both ends; do not strip
Unicode from stored user data to fix a display problem.

Verify from a different working directory and a path containing spaces. Exercise
missing/mismatched dependencies, a failed build, occupied port and redirected
Desktop when relevant. A parser check cannot prove Explorer launch behavior;
state which execution paths were actually tested. Leave machine-wide settings,
startup entries and unrelated processes outside the requested change.

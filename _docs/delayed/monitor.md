---
title: Delayed Monitor
description: The Delayed Monitor Editor window shows every scope, chain and action live in Play Mode - filters, search, controls, details and a jump to the line that created each action.
---

# Delayed Monitor

**Tools ▸ PahutyakV ▸ Delayed ▸ Monitor** opens a window that shows all scopes, chains and actions live in Play Mode and lets you control them.

Outside Play Mode the window shows a hint and stays open: data appears as soon as the game starts.

## Toolbar

- **Pause All / Resume All / Cancel All** - affect all scopes (`PauseEverything`, `ResumeEverything`, `CancelEverything`).
- **Processing** - the master processing switch (`Delayed.SetUpdateEnabled`).
- **Time.timeScale** - a slider for the global time scale. Handy for testing `ignoreTimeScale` and scope `TimeScale`.
- State filters (`All`, `Active`, `Paused`, `Suspended`, `Finished`) and phase filters (`All`, `Update`, `FixedUpdate`, `LateUpdate`).
- **Search** by ID, tag, action type, scope name or owner name.
- **Options menu** (☰): creation stack trace capture, refresh rate, collapse or expand all scopes.

Below the toolbar there is a summary: the number of scopes, and of active, paused, suspended and finished actions and chains.

## List

The list is virtualized, so the window stays fast even with thousands of actions.

- **Scope row**: collapse toggle, name, badges (`Disabled` - the scope's processing is turned off, `Suspended` - the owner is inactive), owner (click to highlight the object in the Hierarchy), action and chain counts, the scope `TimeScale` slider, the `Update` toggle and buttons to pause, resume, cancel and release.
- **Chain row**: the current step and loop, progress; the current step's action is shown below it.
- **Action row**: a colored state bar, type, ID and tag, progress with a description (for example, `12 / 60 frames` or `1.40s left of 2.00s`), firing count, priority and phase, owner, control buttons.

State colors: green - active, yellow - paused, blue - suspended (object inactive), gray - completed, red - canceled or timed out.

**Double-click** opens the place where the action was created in your code editor. **Right-click** opens a menu: copy ID, pause, resume, cancel, highlight owner, open creation site, copy stack trace.

## Details panel

Select a row to see all its fields at the bottom of the window: state, progress, repeats, timeout, start delay, phase, priority, owner, scope. The panel height can be changed by dragging.

### Creation stack traces

In the Editor every action, chain and scope remembers where it was created. In the details panel this is a list of clickable stack frames: a click opens the file at the right line. The same information is added to exception messages from callbacks (the **Created at** block).

- Capturing stack traces costs a few microseconds per action. It can be turned off in the options menu (**Capture Creation Stack Traces**). The setting is stored in the EditorPrefs of this computer.
- Stack traces are never captured in builds.

## Refresh rate

By default the window repaints 10 times per second. The rate can be changed in the options menu. **Every Editor Update** gives the smoothest progress but puts more load on the Editor.

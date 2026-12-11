---
title: Overview
description: Delayed is an action scheduler for Unity - timers, frame delays, conditions, sequences, tweening and async/await in one line of code, with automatic cleanup and a live debugging window.
---

# Delayed

Delayed is a scheduler for delayed and conditional actions in Unity. It replaces coroutines, `Invoke` and hand-written timers in `Update` with one readable API: "run in 2 seconds", "every 10 frames", "when all enemies are dead", "after an event", "in order: wait, do, wait".

## Features

- A single static entry point, `Delayed`, and component extensions (`this.Delay(...)`, `this.Every(...)`). No coroutines and no scene setup required.
- Actions by time (respecting or ignoring `Time.timeScale`), by frames, by condition, by UnityEvent or C# event, by platform or build type, and immediate actions.
- Interpolation with easing (`Ease`: `Linear` and 30 functions) or your own `AnimationCurve`.
- Drift-free repeats and infinite loops, start delay, timeouts, execution priority.
- Cooldowns and buffs: time left (`Remaining`), restarting, extending or shortening an action that is already running.
- `Debounce` and `Throttle` for bursts of calls: autosave, spam protection, pacing sounds and shots.
- Processing in `Update`, `FixedUpdate` or `LateUpdate`.
- IDs and tags to find, pause, resume and cancel actions in groups.
- Chains (`DelayedChain`): sequential steps without skipped frames, parallel steps, branches, animations, repeats.
- Scopes: independent groups of actions with their own `TimeScale`, pause and controls, released together with a GameObject.
- Safe lifecycle: an action is canceled when its owner or the target of its callback is destroyed, and optionally (`pauseWhenInactive`) suspended while the object is inactive.
- `async`/`await` built on `UnityEngine.Awaitable` with `CancellationToken` support, plus waiting from coroutines.
- The **Delayed Event** component: `UnityEvent` timers without code, including random delays and intervals.
- The **Delayed Monitor** window: every scope, chain and action live, with filters, controls and the creation site of each action.
- Exceptions in callbacks do not break the system and show where the action was created.
- Six sample scenes with real-world scenarios.

## Requirements

- Unity 6.0 or newer.
- Works with any render pipeline and any input system.
- No package dependencies. The asset does not change project settings.

## Contents

### Basics
1. [Getting Started](getting-started.md) - installation, assembly setup and a quick start.
2. [Component Extensions](extensions.md) - `this.Delay`, `this.Every`, `this.Interpolate`, the object's own scope.

### Core
3. [Actions](actions.md) - Immediate, Time, Frames, Condition, Event, Define; easing, Debounce and Throttle, timeouts, phases, automatic cancellation, settings, events, control, cooldowns and time left.
4. [Chains](chains.md) - sequential, parallel and conditional steps, repeats, pause and cancellation.
5. [Scopes and Lifecycle](scopes.md) - independent groups of actions, `TimeScale`, binding to GameObjects, global control, state queries.
6. [Async / Await and Coroutines](async.md) - `Wait`, `WaitUntil`, `ToAwaitable`, cancellation, `WaitForCompletion`.

### No-code and Editor
7. [Delayed Event](delayed-event.md) - code-free timers in the Inspector.
8. [Delayed Monitor](monitor.md) - a debugging window for all scopes and actions.

### Reference
9. [Samples](samples.md) - six example scenes.
10. [Troubleshooting](troubleshooting.md) - common questions and limitations.
11. [Changelog](changelog.md)

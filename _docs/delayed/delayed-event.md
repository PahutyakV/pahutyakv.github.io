---
title: Delayed Event
description: The Delayed Event component invokes a UnityEvent after a delay or repeatedly - code-free timers configured entirely in the Inspector.
---

# Delayed Event

`DelayedEvent` is a component that invokes a `UnityEvent` after a delay or repeatedly. It is configured in the Inspector, so designers can build timers without a single line of code: blinking lights, spawn waves, traps, self-destructing objects, hints after N seconds.

Add the component: **Add Component ▸ PahutyakV ▸ Delayed ▸ Delayed Event**.

## Settings

| Field | Description |
|---|---|
| **Start Mode** | `Manual` - only through `Play()`; `On Start` - in `Start` (default); `On Enable` - every time the component is enabled. |
| **Unit** | The delay in `Seconds` or `Frames`. |
| **Random Range** | Pick a random delay and interval between **Min** and **Max** for each firing. Good for flickering lights, ambient sounds, spawning without a "mechanical" rhythm. |
| **Delay** / **Delay Frames** | Time before the first invocation. With **Random Range**, a Min/Max range. |
| **Repeat** | Invoke more than once. |
| **Interval** / **Interval Frames** | The pause between repeats. With **Random Range**, a Min/Max range: each interval is picked again. |
| **Infinite** | Repeat until stopped. |
| **Invoke Count** | How many times to invoke in total (including the first). |
| **Ignore Time Scale** | Count unscaled time (works while paused with `Time.timeScale = 0`). |
| **On Disable** | What to do with the timer when the component is disabled: `Stop` - stop it; `Pause` - suspend it and continue after re-enabling; `Continue` - keep running. With `On Enable` the timer is always stopped. |
| **On Invoke** | The `UnityEvent` invoked on every firing. |
| **On Completed** | Invoked after the last firing (not when stopped). |

Fields are shown only when they are needed for the selected mode. If Max is less than Min, Min is used (the Inspector warns about it). For frames both bounds are inclusive.

## Runtime block in the Inspector

In Play Mode a **Runtime** block appears under the settings: state, invocation count, progress and the `Play`/`Restart`, `Pause`/`Resume`, `Stop` and `Invoke Now` buttons.

## API

| Member | Description |
|---|---|
| `Play()` | Starts the timer from the beginning (restarts it if it is already running). |
| `Stop()` | Stops without invoking events. |
| `Pause()`, `Resume()` | Pause and resume. |
| `InvokeNow()` | Invokes `On Invoke` immediately without touching the timer. |
| `IsPlaying`, `InvocationCount`, `Progress`, `Timer` | State. `Timer` is the current `DelayedAction` or `null`. |
| `Delay`, `Interval` | The delay and interval in seconds (can be changed from code). With `RandomRange`, the lower bounds. |
| `RandomRange`, `DelayMax`, `IntervalMax` | The random range and the upper bounds in seconds. Changes apply from the next scheduled firing. |
| `OnInvoke`, `OnCompleted` | Events to subscribe to from code. |

An `On Invoke` handler can call `Play()` or `Stop()` itself, and the timer takes it into account.

## Behavior

- The timer belongs to the component: it is canceled when the component or the object is destroyed.
- The timer runs in the global scope, so it is affected by `Delayed.PauseAll()` and `CancelAll()`.
- The **06 No-Code Delayed Event** scene in the [samples](samples.md) shows all modes.

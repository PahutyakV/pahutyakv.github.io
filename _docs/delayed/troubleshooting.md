---
title: Troubleshooting
description: Common Delayed questions - actions that do not fire, disappear or freeze, scope control, exceptions, duplicate IDs, assembly references - and known limitations.
---

# Troubleshooting

## Common questions

**The `Immediate.Do` callback did not run at the moment of the call.**
All actions, including immediate ones, run during the system's processing once per frame. If code must run synchronously, call it directly.

**An action does not fire when `Time.timeScale = 0`.**
Time actions count scaled time by default. Pass `ignoreTimeScale: true`. Frames and Condition actions do not depend on `timeScale`. The `WithStartDelay` delay always counts scaled time. Also check the `TimeScale` of the action's scope: `0` freezes the scope's time.

**An action disappeared although I did not cancel it.**
Most likely the callback target, the bound object or the scope was destroyed (see [Automatic cancellation](actions.md#automatic-cancellation)). Also check `WithTimeout`. In the [Delayed Monitor](monitor.md), the `Finished` filter shows canceled and timed-out actions if `AutoRemoveCompleted` is turned off in the scope.

**An action is "frozen" and does not count time.**
An action with `BindTo(..., pauseWhenInactive: true)` or an action of a scope with `PauseWhenOwnerInactive` is not processed while the object is inactive (`IsSuspended`). In the Monitor such rows are blue.

**`Delayed.CancelAll()` did not cancel the actions of my scope.**
The static `PauseAll`, `ResumeAll`, `CancelAll` and `...WithID`/`...WithTag` affect only the global scope. Use the methods of the scope itself or `Delayed.PauseEverything()`, `ResumeEverything()`, `CancelEverything()`.

**The console shows `[DELAYED] Exception in the callback of …`.**
An exception in your callback. The system caught it, and other actions keep running. The **Created at** block in the message shows where the action was created (Editor only).

**Warning "ID '…' is already taken, default used".**
An ID must be unique within a scope. The action kept its automatic ID. Choose another ID or cancel the old action first.

**My code in its own Assembly Definition does not see `PahutyakV.Delayed`.**
Add a reference to the `PahutyakV.Delayed` assembly in Assembly Definition References.

**`Define.OS.OnWindows` (or `Device.OnDesktop`) does not fire in the Editor.**
These methods check the player platform. In the Editor use `Define.Environment.OnEditor`.

**`Every` with a short interval fires several times per frame.**
This is by design: if the interval is shorter than a frame, the action catches up on missed firings to keep the requested rate (for example, `Every(0.01f)` gives 100 calls per second at any FPS). If you need one call per frame, use `Frames.Every()` or `Time.Every(0f, ...)`.

**`AddTime`/`SetRemaining`/`Restart` logs "has no effect: the action has already finished".**
The action has already completed or been canceled and cannot be changed. Create a new action (for example, a new cooldown).

**An action with my ID was suddenly canceled.**
Check whether `Debounce` is called with the same ID in this scope: it cancels the pending action with that ID. Give `Debounce`/`Throttle` their own IDs.

## Limitations

- The API can be called only from Unity's main thread.
- Delayed works with Domain Reload disabled (Enter Play Mode Settings). At every Play Mode start, actions and scopes from the previous session are discarded automatically, without invoking their `OnCancel` callbacks. Scopes still referenced from the previous session are treated as released: create new ones.
- `Delayed.Tick` is called only by the service Delayed Runner. Calling it manually doubles the processing.
- Chains are processed only in `Update`.
- Catching up on repeats for actions with `ignoreTimeScale: true` is limited by `Time.maximumDeltaTime` (including the scope's `TimeScale`). After a long stop (a breakpoint, a freeze, a minimized app) the action does not call the callback thousands of times in a row but continues at the normal pace. Unity limits scaled time by itself.

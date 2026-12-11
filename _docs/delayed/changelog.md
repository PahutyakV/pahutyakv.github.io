---
title: Changelog
description: What changed in each Delayed version - new features, behavior changes and fixes.
---

# Changelog

## 1.3.0 - Timer Control

### New

- **Time left:** `Duration`, `Elapsed`, `Remaining` (seconds for Time, frames for Frames) - for cooldown and timer UI without your own math. See [Cooldowns, buffs and time left](actions.md#cooldowns-buffs-and-time-left).
- **Controlling a running action:** `Restart()`, `AddTime(amount)`, `SetRemaining(remaining)`. Refresh a buff, extend it, cut or reset a cooldown without canceling the action and creating it again. Calling them from the action's own callback keeps it from completing.
- **Debounce and Throttle:** `Delayed.Time.Debounce(id, seconds, callback)`, `Delayed.Time.Throttle(id, seconds, callback)` and the `this.Debounce`, `this.Throttle` extensions. See [Debounce and Throttle](actions.md#debounce-and-throttle).
- **Delayed Event: Random Range.** The delay and interval are picked randomly between Min and Max for each firing (in seconds and frames). API: `RandomRange`, `DelayMax`, `IntervalMax`.
- The **02 Abilities** sample shows `Remaining`, `Restart`, `AddTime` and `this.Throttle`.

### Behavior changes

- **Drift-free repeats.** `Time.Every` carries the frame's excess time over into the next interval. Previously each repeat was late by part of a frame, and over a minute `Every(1f)` noticeably fell behind real time. If the interval is shorter than a frame, the action now fires several times per frame to keep the requested rate (previously at most once per frame). `Every(0f)` still fires once per frame. For actions with `ignoreTimeScale: true` catching up is limited by `Time.maximumDeltaTime`.

## 1.2.0

### New

- **Component extensions:** `this.Delay`, `this.DelayFrames`, `this.Every`, `this.EveryFrame`, `this.When`, `this.Interpolate`, `this.Chain`, `this.Wait`, `this.WaitFrames`, `this.WaitUntil` and `GetDelayedScope()` - the GameObject's own scope, released together with it. See [Component Extensions](extensions.md).
- **Async/await** built on `UnityEngine.Awaitable`: `Time.Wait`, `Frames.Wait`, `Condition.WaitUntil`, `ToAwaitable(cancellationToken)` for actions and chains. Cancellation throws `OperationCanceledException`. For coroutines there is `WaitForCompletion()`. See [Async / Await](async.md).
- **Easing:** `Ease` (`Linear` and 30 functions), `Easing.Evaluate`/`Easing.Lerp`, `Interpolate` with an `Ease` or an `AnimationCurve` for Time and Frames.
- **Scope `TimeScale`:** slow down, speed up or freeze all actions of one scope.
- **Timeouts:** `WithTimeout(seconds, onTimeout, ignoreTimeScale)`, `IsTimedOut`.
- **Phases:** `InPhase`, `InFixedUpdate`, `InLateUpdate`, the `Phase` property.
- **Chains:** `Interpolate`, `Parallel`, `If`, `DoIf` steps; `BindTo`; `IsCanceled`; `ToAwaitable` and `WaitForCompletion`.
- **Suspending inactive objects:** `BindTo(gameObject/component, pauseWhenInactive)`, `scope.BindTo(gameObject, pauseWhenInactive)`, `PauseWhenOwnerInactive`, `IsSuspended`, `Owner`.
- `BindTo(Component)`, `IsCanceled`, `Delayed.IsUpdateEnabled`.
- **The Delayed Event component**: `UnityEvent` timers without code, with a runtime block in the Inspector. See [Delayed Event](delayed-event.md).
- **The Delayed Monitor window** (Tools ▸ PahutyakV ▸ Delayed ▸ Monitor): all scopes, chains and actions live, filters, search, controls, scope `TimeScale`, details, a jump to the place where an action was created. See [Delayed Monitor](monitor.md).
- **Clearer errors:** in the Editor, actions, chains and scopes remember where they were created; exception messages contain a **Created at** block.
- **Six sample scenes** (Basics, Abilities, Enemies and Scopes, Chains Cutscene, Async Await, No-Code Delayed Event). See [Samples](samples.md).
- The documentation moved to [pahutyakv.github.io/assets/delayed](https://pahutyakv.github.io/assets/delayed/).

### Behavior changes

- **Chains without skipped frames.** The next step starts in the frame in which the previous one completed, and the first step counts the frame in which the chain started processing. `.Frames(3).Do(x)` now runs `x` 3 frames later, not 4. Several consecutive `Do` steps run in the same frame.
- **Automatic cancellation.** An action is canceled if the component that owns its callback (a method or a lambda that accesses its members) is destroyed. Previously such a callback was invoked on the destroyed object and usually threw `MissingReferenceException`.
- **A canceled step cancels the chain.** Previously a chain with a step canceled by `CancelAll` was left hanging.
- **Exceptions in handlers are caught.** An exception in `OnTick`, `OnComplete`, `OnCancel`, the timeout callback or a `Disposed` handler no longer interrupts processing of other actions. It is logged as `[DELAYED] Exception in …` (previously `[DELAYED | Action] Exception`, and only for the callback).
- `IsActive` is now `false` for a suspended action (`IsSuspended`) as well. An action is also considered suspended when its scope is suspended, so such actions are not counted in `ActiveActionsCount` and `GetActiveActions`, and in the Monitor they fall under the **Suspended** counter and filter.
- `DelayedRunner` and the service binders are hidden from the Add Component menu.
- **The Delayed Runner inspector was removed.** Everything it showed (counters, action lists, control buttons) is now in the Delayed Monitor window, for all scopes rather than only the global one.

### Fixed

- **Frame counting.** `Frames.After(N)` now fires exactly N frames later, and `Frames.Next` on the next frame, regardless of script execution order. Previously the result depended on whether your code ran before or after the Delayed Runner, and the action could be a frame late. `Frames.Every()` ("every frame") previously fired only every second frame, and `Every(N)` every N+1 frames; both now work as documented. `Frames.Interpolate` and the `Frames(N)` chain step were fixed the same way. If you compensated for the old behavior manually (for example, passed N - 1 frames), remove that compensation.
- Re-binding an action to the same object in the frame in which the previous bound action completed no longer cancels the new action at the end of the frame.
- Destroying an inactive object with bound actions no longer throws `MissingReferenceException`.
- Destroying an object with several bound actions cancels all of them (previously some could be skipped).
- The "Unable to load the icon" error in the Editor tools with the dark theme.

### Other

- **Domain Reload disabled is supported.** If Domain Reload is turned off in Enter Play Mode Settings, actions and scopes from the previous Play Mode session are discarded automatically at the start of the next one, without invoking their callbacks.
- The asset code moved to Assembly Definitions: the runtime assembly `PahutyakV.Delayed` and the Editor assembly `PahutyakV.Delayed.Editor`. Scripts without their own asmdef work unchanged. Code in its own asmdef can now reference `PahutyakV.Delayed`.
- New allocation-free methods: `GetActiveActions(List<DelayedAction>)` and `GetPausedActions(List<DelayedAction>)` in `DelayedScope` and statically in `Delayed`.
- The `Active/Paused Actions/Chains Count` counters, `PauseWithID`, `ResumeWithID`, `CancelWithID`, `PauseAll` and `ResumeAll` no longer allocate memory. The `ActiveActions`, `PausedActions`, `ActiveChains` and `PausedChains` properties still return a new list.
- The XML documentation of the API was unified in English.

## 1.1.1 - Scopes

- `Delayed.CreateScope(name)` and `Delayed.CreateScope(gameObject, name)` create independent scopes; a scope bound to a GameObject is released when it is destroyed.
- `Delayed.Global`, `Delayed.Scopes`.
- `Delayed.PauseEverything()`, `ResumeEverything()`, `CancelEverything()` affect all scopes.
- `DelayedScope` has the same API as `Delayed`, plus `SetUpdateEnabled`, `BindTo` and `Dispose`.
- `DelayedAction.Scope`, `DelayedChain.Scope`.
- Behavior change: the static `CancelAll`, `PauseAll`, `ResumeAll`, `CleanupCompleted`, `...WithID` and `...WithTag` affect only the global scope. `Delayed.SetUpdateEnabled` remains the master switch for all scopes.
- IDs are unique, and priority orders actions within a scope.
- The `Delayed.Time`, `Frames`, `Condition`, `Event`, `Immediate`, `Define` and `Chains` sections became static properties. The call syntax did not change.
- The package moved from `Assets/Plugins/PahutyakV/Delayed` to `Assets/PahutyakV/Delayed`.

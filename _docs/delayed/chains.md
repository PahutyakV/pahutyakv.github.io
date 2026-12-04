---
title: Chains
description: DelayedChain runs steps in order without skipped frames - waits, actions, animations, parallel steps, branches, repeats, pause and cancellation.
---

# Chains

`DelayedChain` runs steps in order: each next step starts as soon as the previous one completes. A chain is created with `Delayed.Chains.Chain()`, `scope.Chains.Chain()` or `this.Chain()` in a component (see [Component Extensions](extensions.md)).

```csharp
DelayedChain chain = Delayed.Chains.Chain()
    .Seconds(3).Do(() => Debug.Log("After 3 seconds!"))
    .Frames(300).Do(() => Debug.Log("After 300 more frames!"))
    .WaitFor(() => player.IsGrounded).Do(() => Debug.Log("Landed!"))
    .OnComplete(() => Debug.Log("Chain completed!"));
```

## Steps

| Method | Step |
|---|---|
| `Do(callback)` | Run the callback. |
| `DoIf(condition, callback)` | Run the callback only if the condition is true when the step is reached. |
| `Seconds(seconds, ignoreTimeScale = false)` | Wait for seconds. |
| `Frames(frames)` | Wait for frames. |
| `WaitFor(params conditions)` | Wait until all conditions are true. |
| `Interpolate(seconds, onTick, ease = Ease.Linear, ignoreTimeScale = false)` | Animation: `onTick(progress)` every frame for `seconds`. |
| `Parallel(params Func<DelayedAction>[] steps)` | Start several actions at once and continue when **all** of them complete. |
| `If(condition, thenStep, elseStep = null)` | Branch: choose a step by the condition at the moment the step is reached. A missing branch is skipped. |
| `AddStep(Func<DelayedAction> factory)` | A custom step: a factory that creates any action. |

A step's factory is called when the step is reached, not when the chain is built. So values are read at execution time:

```csharp
Delayed.Chains.Chain()
    .AddStep(() => Delayed.Time.Interpolate(1f, t => door.localScale = Vector3.one * t))
    .Do(() => Debug.Log("Door opened"));
```

In `AddStep`, `Parallel` and `If`, create actions through the same scope the chain belongs to.

### No skipped frames

The next step starts in the same frame in which the previous one completed. So a chain lasts exactly as long as the equivalent separate actions: `.Frames(3).Do(x)` runs `x` 3 frames later, and several consecutive `Do` steps run in the same frame.

### Parallel and If

```csharp
Delayed.Chains.Chain()
    .Parallel(
        () => Delayed.Time.Interpolate(0.8f, t => left.position = Vector3.Lerp(a, b, t), Ease.OutBack),
        () => Delayed.Time.Interpolate(1.6f, t => right.position = Vector3.Lerp(c, d, t), Ease.OutBounce))
    .If(() => player.HasKey,
        () => Delayed.Time.Interpolate(1f, OpenDoor),
        () => Delayed.Immediate.Do(ShowLockedMessage))
    .Do(() => Debug.Log("Done"));
```

- `Parallel` completes in the same frame as the slowest action. If any of the actions is canceled, the others are canceled too, and the chain with them.
- `If` evaluates the condition when the step is reached, not when the chain is built.

## Repeats

`Loop(times = -1)` repeats the whole chain `times` times (`-1` means forever). `Completed` is raised after the last pass.

## Lifecycle

- `BindTo(gameObject)` / `BindTo(component)` cancels the chain when the object is destroyed.
- If the action of the current step is canceled (manually, by `CancelAll`, by a timeout or by a destroyed owner), the whole chain is canceled and `Canceled` is raised.
- Releasing a scope cancels its chains.

## Control and state

| Member | Description |
|---|---|
| `Pause()`, `Resume()` | Pause and resume the current step. |
| `Cancel()` | Cancels the current step and all following ones, raises `Canceled`. Calling it again does nothing. |
| `OnComplete(...)`, `OnCancel(...)` | Completion and cancellation callbacks (with or without a `DelayedChain` argument). |
| `IsActive`, `IsPaused` | State of the current step. Both are `false` until the first step starts. |
| `IsCompleted` | The chain has completed or was canceled. |
| `IsCanceled` | The chain was canceled. |
| `CurrentActionId` | The ID of the current step's action, or an empty string. |
| `Scope` | The chain's scope. |
| `ToAwaitable(cancellationToken = default)` | An `Awaitable` that completes together with the chain (see [Async / Await](async.md)). |
| `WaitForCompletion()` | A coroutine instruction. |

Chain steps are ordinary actions of the chain's scope. So they are visible in the active action lists and react to `PauseAll`, `CancelAll` and similar methods. A pause set this way stops the chain at the current step.

---
title: Scopes and Lifecycle
description: DelayedScope groups actions and chains - own TimeScale, pause and cancel per system, binding to GameObjects, suspending while inactive, global control and state queries.
---

# Scopes and Lifecycle

A scope (`DelayedScope`) is an independent group of actions and chains. It has the same API as the static `Delayed` (`Time`, `Frames`, `Condition`, `Event`, `Immediate`, `Define`, `Chains`, `...WithID`, `...WithTag`, `PauseAll`, `ResumeAll`, `CancelAll`, `CleanupCompleted`), but it affects only its own actions.

The static `Delayed` works with the **global scope** (`Delayed.Global`).

## Why scopes

- Pause, slow down or cancel all actions of one system (UI, AI, a level) without touching the rest.
- Automatically clean up all of an object's actions when it is destroyed.
- Independent IDs: the same ID in different scopes does not conflict.

## Creating a scope

```csharp
// An independent scope; you call Dispose() yourself
DelayedScope uiScope = Delayed.CreateScope("UI");

// A scope bound to a GameObject: Dispose() is called automatically when it is destroyed
DelayedScope enemyScope = Delayed.CreateScope(gameObject, "Enemy");

enemyScope.Time.Every(2f, Shoot);
enemyScope.Condition.When(Flee, () => health < 10);

// The GameObject's own scope, created on first access
DelayedScope objectScope = gameObject.GetDelayedScope();
```

The name is used only for debugging. Without a name the scope is called `Scope 1`, `Scope 2` and so on. For `GetDelayedScope()` see [Component Extensions](extensions.md).

## Scope members

| Member | Description |
|---|---|
| `Name`, `IsGlobal`, `IsDisposed` | Identification and state. |
| `TimeScale` | Time multiplier for all actions of the scope (default `1`, not less than `0`). |
| `SetUpdateEnabled(bool)` / `IsUpdateEnabled` | Freezes or unfreezes processing of the scope. Actions are not paused: they are simply not processed while the scope is disabled. |
| `AutoRemoveCompleted` | Whether completed actions and chains are removed from the lists automatically (default `true`). If `false`, call `CleanupCompleted()`. |
| `BindTo(gameObject, pauseWhenInactive = false)` | Binds the scope to a GameObject. With `pauseWhenInactive: true` the scope is not processed while the object is inactive. |
| `Owner` | The GameObject the scope is bound to, or `null`. |
| `PauseWhenOwnerInactive` | Whether to suspend the scope while its owner is inactive. Can be changed at any time. |
| `IsSuspended` | The scope is currently suspended because its owner is inactive. |
| `Dispose()` | Cancels all actions and chains of the scope and removes the scope from the system. New actions in a released scope are canceled immediately with a warning. |
| `Disposed` | An event raised once during `Dispose()`. |

The global scope cannot be released or bound to a GameObject: such calls only log a warning.

## Scope TimeScale

`TimeScale` scales the time of all actions of the scope: Time actions (including those with `ignoreTimeScale: true`), start delays and timeouts. `0` freezes the scope's time, `0.5` slows it down by half, `2` speeds it up. Frames and Condition actions do not depend on it.

```csharp
// Bullet time for enemies only: the player and the UI run as usual
enemiesScope.TimeScale = 0.2f;
```

`TimeScale` is multiplied by `Time.timeScale`, and for actions with `ignoreTimeScale: true` by the unscaled time.

## Global control

| Method | Affects |
|---|---|
| `Delayed.PauseAll()`, `ResumeAll()`, `CancelAll()`, `CleanupCompleted()` | the global scope only |
| `Delayed.PauseEverything()`, `ResumeEverything()`, `CancelEverything()` | all scopes, including the global one |
| `Delayed.SetUpdateEnabled(bool)` / `Delayed.IsUpdateEnabled` | the master switch for processing all scopes |
| `Delayed.AutoRemoveCompleted` | the global scope's setting |
| `Delayed.Scopes` | the list of all living scopes (the first one is global) |

## Binding individual actions

If you do not need a separate scope, an action can be bound directly:

```csharp
Delayed.Time.After(5f, Explode).BindTo(gameObject); // canceled if the object is destroyed earlier
```

Binding adds a service component (`DelayedActionBinder` or `DelayedScopeBinder`) to the GameObject. The component removes itself when no bound actions or scopes remain. For more on automatic cancellation, see [Actions](actions.md#automatic-cancellation).

## State queries

| Member | Returns |
|---|---|
| `ActiveActionsCount`, `PausedActionsCount`, `ActiveChainsCount`, `PausedChainsCount` | A count (no allocations). |
| `GetActiveActions(list)`, `GetPausedActions(list)` | Clears and fills your list (no allocations). Convenient for frequent queries. |
| `ActiveActions`, `PausedActions`, `ActiveChains`, `PausedChains` | A **new** snapshot list on every access. |

The same members are available statically in `Delayed` for the global scope. An action that is suspended by an inactive object (`IsSuspended`) but not paused is included neither in the active nor in the paused lists.

```csharp
private readonly List<DelayedAction> _buffer = new();

private void Update()
{
    Delayed.GetActiveActions(_buffer);
    // ...
}
```

All scopes together are convenient to inspect in the [Delayed Monitor](monitor.md) window.

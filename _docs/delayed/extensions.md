---
title: Component Extensions
description: Schedule delays, repeats, conditions, animations, chains and awaits directly from a MonoBehaviour with this.Delay, this.Every and the object's own scope.
---

# Component Extensions

The most common actions can be created right from a component, without `Delayed.` and without cleanup code:

```csharp
using PahutyakV.Delayed;
using UnityEngine;

public class Turret : MonoBehaviour
{
    private void Start()
    {
        this.Every(1.5f, Fire);                       // every 1.5 s
        this.Delay(10f, Overheat);                    // once, in 10 s
        this.When(() => ammo == 0, Reload);           // when out of ammo
        this.Interpolate(0.5f, t => transform.localScale = Vector3.one * t, Ease.OutBack);
    }
}
```

## Methods

| Method | What it does |
|---|---|
| `this.Delay(seconds, callback, ignoreTimeScale = false)` | Once, after the given seconds. |
| `this.DelayFrames(frames, callback)` | Once, after the given frames. |
| `this.Every(seconds, callback, repeats = -1, ignoreTimeScale = false)` | Repeats every `seconds` seconds. |
| `this.EveryFrame(callback, repeats = -1)` | Every frame. |
| `this.When(condition, callback)` | Once, when the condition becomes true. |
| `this.Interpolate(seconds, onTick, ease = Ease.Linear, ignoreTimeScale = false)` | Animates progress 0..1 with easing. |
| `this.Debounce(id, seconds, callback, ignoreTimeScale = false)` | Once, `seconds` after the last call with this `id` (see [Debounce and Throttle](actions.md#debounce-and-throttle)). The ID applies within the GameObject. |
| `this.Throttle(id, seconds, callback, ignoreTimeScale = false)` | Right away, then ignores calls with this `id` for `seconds`. |
| `this.Chain()` | A chain of steps. |
| `this.Wait(seconds, ignoreTimeScale = false)`, `this.WaitFrames(frames)`, `this.WaitUntil(condition)` | `Awaitable` for `await` (see [Async / Await](async.md)). |
| `gameObject.GetDelayedScope()` / `component.GetDelayedScope()` | The GameObject's own scope. |

The methods return ordinary `DelayedAction` and `DelayedChain` objects, so all settings are available: `.WithTag(...)`, `.WithTimeout(...)`, `.OnComplete(...)` and so on.

## Lifecycle

- Everything created through the extensions belongs to the **GameObject's own scope**. It is created on first access and released together with the object.
- An action is also canceled when the component it was created from is destroyed (even if the GameObject lives on).
- `await this.Wait(...)` throws `OperationCanceledException` if the component was destroyed earlier. So the rest of the async method does not run on a destroyed object.

The object's own scope lets you control everything scheduled for that object:

```csharp
DelayedScope scope = this.GetDelayedScope();

scope.TimeScale = 0.5f;   // slow down all of the object's timers
scope.PauseAll();         // freeze (for example, a "stun" effect)
scope.CancelAll();        // cancel everything
```

If an action must outlive the object (for example, a respawn 3 seconds after death), create it through the global `Delayed.Time.After(...)` with a callback that does not belong to the component being destroyed. A method or lambda that accesses members of that component binds the action to it (see [Automatic cancellation](actions.md#automatic-cancellation)):

```csharp
Vector3 position = transform.position;
Delayed.Time.After(3f, () => spawner.Spawn(position)); // spawner is another, living object
Destroy(gameObject);
```

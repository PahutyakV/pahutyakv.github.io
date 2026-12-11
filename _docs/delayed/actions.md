---
title: Actions
description: Immediate, Time, Frames, Condition, Event and Define actions in Delayed - easing, timeouts, phases, automatic cancellation, settings, events, IDs and tags.
---

# Actions

An action (`DelayedAction`) is a scheduled callback. Actions are created through the API sections `Delayed.Immediate`, `Delayed.Time`, `Delayed.Frames`, `Delayed.Condition`, `Delayed.Event` and `Delayed.Define`. Every scope has the same sections (see [Scopes](scopes.md)), and the most common calls are available as component extensions: `this.Delay(...)` (see [Component Extensions](extensions.md)).

By default, actions are processed once per frame in the service Runner's `Update`. The phase can be changed to `FixedUpdate` or `LateUpdate` (see [Phases](#phases-update-fixedupdate-lateupdate)). Callbacks run on the main thread.

An exception inside a callback or handler (`OnTick`, `OnComplete`, `OnCancel`, the timeout callback) does not stop the system and does not break other actions. It is logged to the console as `[DELAYED] Exception in …` together with a description of the action. In the Editor the message also contains a **Created at** block: the place in code where the action was created (see [Delayed Monitor](monitor.md#creation-stack-traces)).

## Immediate

| Method | What it does |
|---|---|
| `Do(callback)` | Runs the callback. |
| `If(condition, callback)` | Runs the callback if `condition()` returns `true`. |
| `WithChance(probability, callback)` | Runs the callback with probability `probability` (0..1). |

> "Immediate" means "without waiting", not "synchronously". The callback runs at the next processing of the system: in the same frame if this frame has not been processed yet, otherwise in the next one. The `If` condition is checked at execution time.

## Time

| Method | What it does |
|---|---|
| `After(seconds, callback, ignoreTimeScale = false)` | Once, after `seconds` seconds. |
| `Next(callback, ignoreTimeScale = false)` | Once, after 1 second. |
| `Every(seconds, callback, repeats = -1, ignoreTimeScale = false)` | Every `seconds` seconds, `repeats` times (`-1` means forever). |
| `Every(callback, repeats = -1, ignoreTimeScale = false)` | Every second. |
| `Interpolate(seconds, onTick, ignoreTimeScale = false)` | Calls `onTick(progress)` every frame for `seconds`, with `progress` going from 0 to 1. |
| `Interpolate(seconds, onTick, ease, ignoreTimeScale = false)` | The same, but `progress` is passed through the `Ease` easing function. |
| `Interpolate(seconds, onTick, curve, ignoreTimeScale = false)` | The same, but the value is `curve.Evaluate(progress)` (`AnimationCurve`). |
| `Wait(seconds, ignoreTimeScale = false, cancellationToken = default)` | `Awaitable` for `await` (see [Async / Await](async.md)). |
| `Debounce(id, seconds, callback, ignoreTimeScale = false)` | Once, `seconds` after the **last** call with this `id` (see [Debounce and Throttle](#debounce-and-throttle)). |
| `Throttle(id, seconds, callback, ignoreTimeScale = false)` | Right away, then ignores calls with this `id` for `seconds`. |

`ignoreTimeScale: true` counts time without `Time.timeScale`, so the action keeps running even when the game is paused with `timeScale = 0`. The scope's own `TimeScale` still affects such actions (see [Scope TimeScale](scopes.md#scope-timescale)).

`Every` does not accumulate drift: the time that overshoots the interval boundary in the frame it fires is carried into the next interval. So `Every(1f)` fires 60 times per minute regardless of frame rate. If the interval is shorter than a frame (for example, `Every(0.01f)` at 60 FPS), the action fires several times per frame to keep the requested rate. `Every(0f)` fires exactly once per frame.

```csharp
Delayed.Time.Interpolate(3f, progress => value = Mathf.Lerp(0, 100, progress));

// With easing. LerpUnclamped keeps the overshoot of Back, Elastic and Bounce.
Delayed.Time.Interpolate(0.4f, t => panel.localScale = Vector3.one * Mathf.LerpUnclamped(0.6f, 1f, t), Ease.OutBack);
```

### Easing

`Ease` contains `Linear` and the functions `Sine`, `Quad`, `Cubic`, `Quart`, `Quint`, `Expo`, `Circ`, `Back`, `Elastic` and `Bounce`, each in `In`, `Out` and `InOut` variants (for example, `Ease.OutCubic`, `Ease.InOutSine`). At the edges all functions return exactly 0 and 1. `Back` and `Elastic` may go outside 0..1 between the edges.

The same functions can be called directly:

| Method | What it does |
|---|---|
| `Easing.Evaluate(ease, t)` | The function value for `t` from 0 to 1. |
| `Easing.Lerp(from, to, t, ease)` | `Mathf.LerpUnclamped(from, to, Evaluate(ease, t))`. |

### Debounce and Throttle

Both methods work with a series of calls grouped by `id`. The ID must not be empty and applies within a scope, like `WithID` (for `this.Debounce`/`this.Throttle`, within the GameObject).

- **`Debounce`** postpones the call until the calls stop. Each new call cancels the previous action (its `OnCancel` fires) and starts waiting again with the new callback. Only the last callback runs, `seconds` after the last call. Good for autosaving after changes, search while typing, recalculating after a burst of events.
- **`Throttle`** runs the callback right away (synchronously, at the moment of the call) and starts a cooldown. While the cooldown runs, calls with the same `id` are ignored. Good for hit sounds, button spam protection, fire rate.

Both methods return a `DelayedAction` with this `id`: for `Debounce`, the pending action; for `Throttle`, the cooldown (also when the call was ignored). Its `Remaining` is handy to show in UI.

```csharp
// Save settings 0.5 s after the last change
void OnSettingChanged() => Delayed.Time.Debounce("SaveSettings", 0.5f, SaveSettings);

// Hit sound at most once every 0.1 s
void OnHit() => this.Throttle("HitSound", 0.1f, () => audioSource.PlayOneShot(hitClip));
```

Do not give other actions in the same scope the IDs used by `Debounce` or `Throttle`: `Debounce` will cancel such an action.

## Frames

| Method | What it does |
|---|---|
| `After(frames, callback)` | Once, after `frames` frames. |
| `Next(callback)` | On the next frame. |
| `Every(frames, callback, repeats = -1)` | Every `frames` frames, `repeats` times. |
| `Every(callback, repeats = -1)` | Every frame. |
| `Interpolate(frames, onTick)` | Calls `onTick(progress)` every frame for `frames` frames. |
| `Interpolate(frames, onTick, ease)` / `Interpolate(frames, onTick, curve)` | The same with easing or a curve. |
| `Wait(frames, cancellationToken = default)` | `Awaitable` for `await`. |

`After(N)` fires exactly N frames later, and `Every(N)` fires on frames N, 2N, 3N… after creation, regardless of script execution order.

## Condition

| Method | What it does |
|---|---|
| `When(callback, condition, repeats = 0)` | Runs the callback when `condition()` becomes `true`. |
| `When(callback, params conditions)` / `When(callback, repeats, params conditions)` | When **all** conditions are true. |
| `WhenAny(callback, params conditions)` / `WhenAny(callback, repeats, params conditions)` | When **at least one** condition is true. |
| `While(callback, params conditions)` / `While(callback, cancelIfFalse, params conditions)` | Every frame while **all** conditions are true. |
| `WhileAny(callback, params conditions)` / `WhileAny(callback, cancelIfFalse, params conditions)` | Every frame while **at least one** condition is true. |
| `WaitUntil(condition, cancellationToken = default)` | An `Awaitable` that completes when the condition becomes true. |

- Conditions are checked every frame.
- `repeats`: `0` or `1` means one firing, `N` means N firings, `-1` means forever.
- `While*` without `cancelIfFalse` waits for the condition to become true again and never completes on its own. With `cancelIfFalse: true` the action is canceled as soon as the condition becomes false.
- The `params` variants require at least one condition, otherwise an `ArgumentException` is thrown during the check.

```csharp
Delayed.Condition.When(() => Debug.Log("All enemies dead!"),
    () => enemy1.IsDead,
    () => enemy2.IsDead);
```

## Event

| Method | What it does |
|---|---|
| `Delayed.Event.On(unityEvent, callback)` | Once, after the `UnityEvent` is invoked. |
| `Delayed.On(getEvent, setEvent, callback)` | Once, after a C# event of type `Action` is raised. |

```csharp
public event Action LevelCompleted;

Delayed.On(() => LevelCompleted, e => LevelCompleted = e, () => Debug.Log("Level completed!"));
```

- The subscription is removed automatically when the action completes or is canceled.
- The callback runs at the next processing of the system after the event, not inside the event invocation. Several invocations of the event between two processings produce one firing.
- C# events use the `getEvent`/`setEvent` variant because an event cannot be passed as a parameter. On a scope this method is called as `scope.On(...)`.

## Define

Immediate actions that run only under certain environment conditions. The condition is checked at execution time.

| Section | Methods |
|---|---|
| `Define.OS` | `OnAndroid`, `OniOS`, `OnWindows`, `OnMac`, `OnLinux`, `OnWebGL` |
| `Define.Device` | `OnMobile` (Android, iOS), `OnDesktop` (Windows, macOS, Linux), `OnConsole` (PS4, PS5, Xbox One, Xbox Series, Switch) |
| `Define.Environment` | `OnEditor`, `OnRuntime` (not in the Editor) |
| `Define.ScreenOrientation` | `OnPortraitOrientation`, `OnLandscapeOrientation` |
| `Define.BuildType` | `OnDevelopmentBuild`, `OnReleaseBuild` |
| `Define.Network` | `OnNetworkAvailable`, `OnNetworkNotAvailable` |

The `OS` and `Device` platforms are determined by the player (`Application.platform`). These methods do not fire in the Editor: the Editor is not a Windows, macOS or Linux player.

## Action settings

The methods return the same action, so they can be combined.

| Method | What it does |
|---|---|
| `Loop(times = -1)` | Sets the number of repeats (`-1` means forever). Overrides `repeats`. |
| `WithID(id)` | A custom identifier instead of the generated GUID. Must be unique within the scope. If the ID is taken, the GUID is kept and a warning is logged. |
| `WithTag(tag)` | A tag for group control. Several actions can share a tag. |
| `WithPriority(priority)` | Execution order within a frame: a higher number runs earlier. Default is `0`. A negative value throws `ArgumentOutOfRangeException`. |
| `WithStartDelay(seconds)` | A delay before the start. Counted with `Time.timeScale`. |
| `WithTimeout(seconds, onTimeout = null, ignoreTimeScale = false)` | A time limit: if the action has not completed within `seconds`, `onTimeout` is called and the action is canceled. |
| `InPhase(phase)`, `InFixedUpdate()`, `InLateUpdate()` | The loop in which the action is processed (see [Phases](#phases-update-fixedupdate-lateupdate)). |
| `BindTo(gameObject, pauseWhenInactive = false)` | Cancels the action when the GameObject is destroyed. With `pauseWhenInactive: true` the action also stops while the object is inactive. |
| `BindTo(component, pauseWhenInactive = false)` | Cancels the action when the component or its GameObject is destroyed. With `pauseWhenInactive: true` the action stops while the component is disabled or the object is inactive. |

### Timeout

```csharp
Delayed.Condition.When(StartMatch, () => allPlayersReady)
    .WithTimeout(30f, () => ShowMessage("Not everyone is ready"));
```

- The timeout counts time from the start of the action (after `WithStartDelay`). It does not count while paused or suspended.
- It is a limit on the whole life of the action, not on a single repeat.
- After a timeout, `IsTimedOut` and `IsCanceled` are `true`. `onTimeout` is called first, then the regular `Canceled` event. Awaiting such an action throws `OperationCanceledException`.

### Suspending while inactive

```csharp
// The enemy shoots every 2 s, but not while it is disabled (for example, returned to a pool)
Delayed.Time.Every(2f, Shoot).BindTo(this, pauseWhenInactive: true);
```

While the object is inactive (or the component is disabled), the action is not processed: time, frames and the timeout do not count. `IsSuspended` is `true`, and `IsPaused` does not change, so a manual pause and suspension do not interfere with each other. `IsSuspended` is also `true` for every action of a scope that is suspended by its inactive owner.

## Automatic cancellation

An action cancels itself, with no cleanup code, when:

- the object it is bound to with `BindTo` is destroyed (even if the object is inactive);
- the **target of the callback** is destroyed. If the callback is a method or lambda of a component (`Delayed.Time.After(2f, Fire)` inside a MonoBehaviour), the action is canceled after that component is destroyed. So the callback is never invoked on a destroyed object;
- the scope it belongs to is released.

A lambda that does not access members of a component (for example, it only changes static data) is not bound to it, and such an action lives on. To tie it to an object explicitly, use `BindTo`.

## Phases (Update, FixedUpdate, LateUpdate)

| Phase | When it is processed | Time for Time actions |
|---|---|---|
| `Update` (default) | The Runner's `Update` | `Time.deltaTime` |
| `FixedUpdate` | The Runner's `FixedUpdate` | `Time.fixedDeltaTime` |
| `LateUpdate` | The Runner's `LateUpdate` | `Time.deltaTime` |

```csharp
// Push a Rigidbody together with physics
Delayed.Time.Interpolate(0.5f, t => body.AddForce(Vector3.up * 10f)).InFixedUpdate();

// The camera after the character moves
Delayed.Frames.Every(() => cameraRig.Follow(target)).InLateUpdate();
```

A Frames action in `FixedUpdate` counts physics steps, not frames. Chains are always processed in `Update`.

## Action events and callbacks

| Event | Fluent method | When |
|---|---|---|
| `Ticked(float progress)` | `OnTick(Action)` / `OnTick(Action<float>)` | Every frame while the action is active. |
| `Completed(DelayedAction)` | `OnComplete(Action)` / `OnComplete(Action<DelayedAction>)` | After the last firing. |
| `Canceled(DelayedAction)` | `OnCancel(Action)` / `OnCancel(Action<DelayedAction>)` | After cancellation (manual, by timeout, by destruction of the owner or the scope). |

Progress values (`progress`, `CurrentProgress`):

- Time - from 0 to 1 over the interval;
- Frames - from 0 to 1 over the frame count;
- Condition - `1` if the condition is met, otherwise `0`;
- Immediate - always `1`.

## Action state and control

| Member | Description |
|---|---|
| `ID`, `Tag`, `Priority`, `Phase` | Identifier, tag, priority, processing phase. |
| `IsActive` | Not completed, not paused and not suspended. |
| `IsPaused` | Paused (`Pause()`). |
| `IsSuspended` | Suspended: the bound object with `pauseWhenInactive` is inactive, or its whole scope is suspended (`DelayedScope.IsSuspended`). |
| `IsCompleted` | Completed or canceled. |
| `IsCanceled` | Canceled (including by timeout or by a destroyed owner). |
| `IsTimedOut` | Canceled by `WithTimeout`. |
| `CurrentProgress` | The latest progress (0..1). |
| `Duration` | The length of the current cycle: seconds for Time, frames for Frames, `0` for other actions. For a repeating action this is one interval. |
| `Elapsed` | How much of the current cycle has passed (from 0 to `Duration`). |
| `Remaining` | How much is left until the next firing: `Duration - Elapsed`. |
| `Scope` | The scope the action belongs to. |
| `Pause()`, `Resume()` | Pause and resume. Time and frames do not count while paused. |
| `Cancel()` | Cancels the action and raises `Canceled`. Calling it again does nothing. |
| `Restart()` | Starts the action over: the current cycle, the repeat counter, the start delay and the timeout are reset. Pause is kept. |
| `AddTime(amount)` | Adds time to the current cycle (a negative value subtracts). Seconds for Time, frames (rounded) for Frames. |
| `SetRemaining(remaining)` | Sets how much is left in the current cycle. |
| `ToAwaitable(cancellationToken = default)` | An `Awaitable` that completes together with the action (see [Async / Await](async.md)). |
| `WaitForCompletion()` | A coroutine instruction: `yield return action.WaitForCompletion();`. |

### Cooldowns, buffs and time left

`Duration`, `Elapsed` and `Remaining` give you everything for a cooldown UI without your own math, and `Restart`, `AddTime` and `SetRemaining` change an action that is already running, without canceling it and creating a new one with callbacks subscribed again.

```csharp
DelayedAction cooldown = this.Delay(5f, null);

// UI
cooldownText.text = cooldown.IsCompleted ? "Ready" : $"{cooldown.Remaining:0.0}s";
cooldownFill.fillAmount = cooldown.IsCompleted ? 1f : cooldown.Elapsed / cooldown.Duration;

buff.Restart();         // recasting refreshes the buff
buff.AddTime(3f);       // extend the buff by 3 seconds
cooldown.AddTime(-1f);  // cut the cooldown by a second
cooldown.SetRemaining(0f); // reset the cooldown: the action fires on the next tick
```

- The values are counted in the action's time: including its scope's `TimeScale` and excluding the start delay (`WithStartDelay`).
- `AddTime` and `SetRemaining` change only the current cycle: the next `Every` repeat has the original interval again. The time left never goes below zero; zero means firing on the next tick.
- Calling `Restart`, `AddTime` or `SetRemaining` from the action's own callback keeps it from completing: the action keeps running with the new time. This way, for example, an `After` can "extend itself" until a condition is met.
- On a finished action these methods do nothing and log a warning: create a new action.
- Condition, Immediate and Event actions have no duration: `Duration` and `Remaining` are `0`, `AddTime`/`SetRemaining` log a warning, and `Restart` resets the repeat counter and the timeout.

## Control by ID and tag

`PauseWithID`, `ResumeWithID`, `CancelWithID`, `GetWithID`, `HasWithID`, as well as `PauseWithTag`, `ResumeWithTag`, `CancelWithTag`, `GetWithTag`, `HasWithTag`.

```csharp
Delayed.Time.Every(() => Debug.Log("Every second!")).WithID("Heartbeat");
Delayed.PauseWithID("Heartbeat");

Delayed.Frames.Every(SpawnParticle).WithTag("FX");
Delayed.CancelWithTag("FX");
```

The static `Delayed.*WithID/*WithTag` methods search only the global scope. For a custom scope, call the same methods on it (see [Scopes](scopes.md)).

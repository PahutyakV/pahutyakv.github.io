---
title: Async / Await and Coroutines
description: Await Delayed actions and chains with Unity's Awaitable - Wait, WaitUntil, ToAwaitable, CancellationToken, timeouts and WaitForCompletion for coroutines.
---

# Async / Await and Coroutines

Actions and chains can be awaited with `await` (built on Unity's own `UnityEngine.Awaitable`, no third-party packages) or from a coroutine.

## await

```csharp
using PahutyakV.Delayed;
using UnityEngine;

public class Intro : MonoBehaviour
{
    private async void Start()
    {
        await Delayed.Time.Wait(1f, cancellationToken: destroyCancellationToken);
        ShowLogo();

        await Delayed.Time.Interpolate(0.5f, t => logo.alpha = t, Ease.OutSine).ToAwaitable();
        await Delayed.Condition.WaitUntil(() => assetsLoaded, destroyCancellationToken);

        await this.Wait(0.5f); // canceled if the component is destroyed
        StartGame();
    }
}
```

| Method | Returns an `Awaitable` that completes… |
|---|---|
| `Delayed.Time.Wait(seconds, ignoreTimeScale = false, cancellationToken = default)` | after the given seconds |
| `Delayed.Frames.Wait(frames, cancellationToken = default)` | after the given frames |
| `Delayed.Condition.WaitUntil(condition, cancellationToken = default)` | when the condition becomes true |
| `action.ToAwaitable(cancellationToken = default)` | together with any action |
| `chain.ToAwaitable(cancellationToken = default)` | together with a chain |
| `this.Wait(...)`, `this.WaitFrames(...)`, `this.WaitUntil(...)` | the same, but bound to the component |

Every scope has the same `Wait`/`WaitUntil` methods.

## Cancellation

If an action or chain is canceled (manually, through a `CancellationToken`, by a timeout, a destroyed object or a released scope), `await` throws `OperationCanceledException`, just like Unity's built-in `Awaitable` methods.

- `cancellationToken` cancels the action itself, so it does not stay hanging in the scope. Cancel the token on the main thread.
- For a MonoBehaviour it is convenient to pass `destroyCancellationToken`.
- In `async void`, wrap the code in `try/catch` so that cancellation does not show up in the console as an error:

```csharp
private async void Countdown()
{
    try
    {
        for (int i = 3; i > 0; i--)
            await Delayed.Time.Wait(1f, cancellationToken: destroyCancellationToken);

        Launch();
    }
    catch (OperationCanceledException) { }
}
```

### Timeout with await

```csharp
DelayedAction wait = Delayed.Condition.When(null, () => response != null).WithTimeout(5f);

try
{
    await wait.ToAwaitable();
    Handle(response);
}
catch (OperationCanceledException) when (wait.IsTimedOut)
{
    ShowRetryButton();
}
```

## Coroutines

`WaitForCompletion()` returns an instruction for `yield return`. It waits until the action or chain completes or is canceled:

```csharp
private IEnumerator Cutscene()
{
    yield return Delayed.Chains.Chain().Seconds(1f).Do(ShowTitle).Seconds(2f).WaitForCompletion();
    yield return Delayed.Time.Interpolate(1f, FadeOut).WaitForCompletion();
}
```

## Why there is no `await action` without `ToAwaitable()`

Actions intentionally have no `GetAwaiter()` method. Otherwise every `Delayed.Time.After(...)` call inside an async method without `await` would produce the CS4014 compiler warning. To wait, use the `Wait*` methods or `.ToAwaitable()`.

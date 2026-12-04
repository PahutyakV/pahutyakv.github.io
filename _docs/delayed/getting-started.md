---
title: Getting Started
description: Install Delayed, reference its assembly and schedule your first timers, frame delays, conditions, chains and awaits.
---

# Getting Started

## Installation

1. Import the package. All files go to `Assets/PahutyakV/Delayed`.
2. Nothing else is required. When Play Mode starts (and in a build), the system creates the service object `[PahutyakV] Delayed Runner` in the `DontDestroyOnLoad` section. It processes all actions in `Update`, `FixedUpdate` and `LateUpdate` and persists between scenes. You do not need to add, disable or delete it: if it is destroyed, actions stop being processed until the next game launch.

## Assemblies

The asset code is compiled into the `PahutyakV.Delayed` assembly:

- scripts without their own asmdef (`Assembly-CSharp`) see the API automatically;
- if your code lives in its own Assembly Definition, add a reference to `PahutyakV.Delayed` to it.

The `Samples` folder is optional. You can delete it if you do not need the samples.

## Quick start

```csharp
using PahutyakV.Delayed;
using UnityEngine;

public class Example : MonoBehaviour
{
    private async void Start()
    {
        // In 2 seconds. Canceled automatically if this component is destroyed earlier.
        this.Delay(2f, () => Debug.Log("2 seconds passed!"));

        // Every 3 seconds, 5 times
        Delayed.Time.Every(3f, () => Debug.Log("Tick!"), 5);

        // In 60 frames
        Delayed.Frames.After(60, () => Debug.Log("60 frames passed!"));

        // Animation with easing
        this.Interpolate(0.5f, t => transform.localScale = Vector3.one * t, Ease.OutBack);

        // When Space is pressed, but no longer than 10 seconds
        Delayed.Condition.When(() => Debug.Log("Space!"), () => Input.GetKeyDown(KeyCode.Space))
            .WithTimeout(10f, () => Debug.Log("Too slow"))
            .BindTo(gameObject);

        // A sequence of steps
        Delayed.Chains.Chain()
            .Seconds(1f).Do(() => Debug.Log("Step 1"))
            .Frames(30).Do(() => Debug.Log("Step 2"))
            .OnComplete(() => Debug.Log("Chain completed"));

        // await
        await this.Wait(1f);
        Debug.Log("Awaited 1 second");
    }
}
```

Every call returns a `DelayedAction` (or a `DelayedChain`), so settings and callbacks can be chained: `.WithID("Spawn").WithTag("Enemies").Loop().OnComplete(...)`.

## Next steps

- [Component Extensions](extensions.md) - the shortest way to schedule work from a MonoBehaviour.
- [Actions](actions.md) - every action type and setting.
- [Samples](samples.md) - open a sample scene and press Play.

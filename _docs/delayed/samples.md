---
title: Samples
description: Six ready-to-run Delayed sample scenes - basics, abilities, enemies and scopes, a chain cutscene, async/await and the no-code Delayed Event.
---

# Samples

The samples are located in `Assets/PahutyakV/Delayed/Samples`. Each scene is a separate, ready-to-run example with an on-screen interface. The scenes need no prefabs, materials, specific render pipeline or input system: everything is built from primitives and controlled with IMGUI buttons.

Open a scene from `Samples/Scenes` and press Play. The code of each example is short and commented, a good place to look for ready-made recipes.

| Scene | What it shows | Files |
|---|---|---|
| **01 Basics** | `Time.After`, `Frames.After`, `Time.Every` with a tag (pausing and canceling a group), `Condition.When` with a timeout, `Interpolate` with an `Ease` picker, `Time.timeScale` and a race of scaled vs `ignoreTimeScale` time, global control. | `BasicsDemo.cs` |
| **02 Abilities** | Ability cooldowns as actions without a callback with a `Remaining` timer, a buff refreshed by recasting (`Restart`), cooldown reduction (`AddTime`), a spammable attack (`this.Throttle`), damage over time (`Every` with a repeat count), healing with a curve, time slowdown. Destroying the hero cancels all of its timers without cleanup code; the training dummy's respawn is a global action that outlives it. | `AbilitiesDemo.cs`, `AbilityCaster.cs`, `TrainingDummy.cs` |
| **03 Enemies and Scopes** | Each enemy has a scope with `pauseWhenInactive`: a patrol as a chain with `Loop()`, shooting with `Every`. Scope `TimeScale` slows down only the enemies (bullets fly as usual), "freeze" through `PauseAll`, disabling and destroying enemies, spawn waves as a chain. The best scene to explore the [Delayed Monitor](monitor.md). | `EnemiesDemo.cs`, `EnemyBrain.cs` |
| **04 Chains Cutscene** | An interactive tutorial as one chain: typewriter text, camera movement, waiting for the "Next" button (`WaitFor`), `Parallel`, a player choice (`If`), pause and skip (`Cancel`). | `ChainsDemo.cs` |
| **05 Async Await** | A loading screen with `await`, a request with a timeout (`WithTimeout` and `IsTimedOut`), a countdown canceled through `CancellationTokenSource`, waiting for the player's decision (`WaitUntil`), a coroutine with `WaitForCompletion()`. | `AsyncDemo.cs` |
| **06 No-Code Delayed Event** | Timers built with the [Delayed Event](delayed-event.md) component and configured only in the Inspector: infinite blinking, spawning 5 times with `On Completed`, a frame timer that pauses when disabled, a manually started trap, hiding an object with the built-in `GameObject.SetActive`. | `DelayedEventDemo.cs`, `SampleReactions.cs` |

The shared helper classes (`SampleKit`, `SampleLog`) only build the scene and draw the interface; they are not part of working with Delayed.

## Samples assembly

The sample scripts are compiled into a separate `PahutyakV.Delayed.Samples` assembly that nothing references. If you do not need the samples, you can delete the `Samples` folder: the asset is not affected.

The samples change `Time.timeScale` only while the scene is running and restore it to `1` on exit.

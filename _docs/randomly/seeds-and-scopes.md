---
title: Seeds and Scopes
description: Make Randomly results repeatable with seeds, use independent and child scopes, save and restore the generator state, and plug in a custom generator.
---

# Seeds and Scopes

## Seed

A seed defines the sequence of random values. With the same seed and the same calls, the results repeat.

```csharp
Randomly.SetSeed(12345);   // all Randomly calls are now repeatable
Randomly.SetRandomSeed();  // a new random seed
```

At startup the global stream gets a random seed.

### Determinism guarantees

- The same seed and the same order of calls give the same results in all modules.
- `SetSeed(s)` on an existing scope gives the same sequence as a new `Randomly.CreateScope(s)`.
- `Noise` depends only on the seed. Noise calls do not change the sequence of other values, and vice versa.
- The default generator (Xoshiro256\*\*) behaves the same on all platforms and does not depend on `UnityEngine.Random`.

### What breaks repeatability

- Every call advances the sequence. If one more call appears between `SetSeed` and the place you care about, all following values change.
- Several systems that share one stream affect each other. Give such systems separate scopes.
- `DateTime.DatePast` / `DateFuture` depend on the current time.

## Scopes - independent streams

A scope has its own seed and its own set of modules. It does not affect the global stream, and the global stream does not affect it.

```csharp
RandomlyScope levelRandom = Randomly.CreateScope(levelSeed);

int rooms = levelRandom.Int(5, 12);
Vector2 pos = levelRandom.Spatial.InsideCircle(50f);
float height = levelRandom.Noise.FractalPerlin2D(x * 0.05f, y * 0.05f);
```

| Member | Description |
|---|---|
| `Randomly.Global` | The global scope that all static `Randomly` members use |
| `Randomly.CreateScope()` | A scope with a random seed |
| `Randomly.CreateScope(seed)` | A scope with a fixed seed |
| `scope.Seed` | The last applied seed |
| `scope.SetSeed(seed)`, `scope.SetRandomSeed()` | Change the scope's seed |
| `scope.Int(...)`, `scope.Collection`, `scope.Noise`, … | The same methods and modules as `Randomly` |

> A scope is not thread-safe. Create a separate scope for each thread (Thread, Job).

### Typical scenarios

- **Level generation from a seed.** Create a scope with the level's seed, and the same seed always gives the same level.
- **Separate systems.** Separate scopes for loot, AI or effects keep changes in one system from affecting the repeatability of another.
- **Tests.** A fixed seed in a test makes the result stable.

## Child scopes

`CreateChild` creates an independent scope whose seed is derived from the parent's seed and a key. The same parent seed and the same key always give the same child, no matter how many values the parent has already generated or in which order the children are created.

```csharp
RandomlyScope world = Randomly.CreateScope(worldSeed);

RandomlyScope terrain = world.CreateChild("Terrain");
RandomlyScope loot    = world.CreateChild("Loot");
RandomlyScope level3  = world.CreateChild(3);          // an integer key
RandomlyScope chunk   = world.CreateChild(chunkX, chunkY);
```

| Member | Description |
|---|---|
| `scope.CreateChild(int key)` | A child scope for an integer key (level, room or wave number) |
| `scope.CreateChild(int keyX, int keyY)` | A child scope for a pair of keys, for example chunk coordinates |
| `scope.CreateChild(string key)` | A child scope for a text key; `null` throws `ArgumentNullException` |
| `Randomly.CreateChild(...)` | The same for the global scope |

- A text key is hashed with a stable hash (FNV-1a) that is the same on all platforms and between runs. `string.GetHashCode` is not used.
- Neighbouring keys (0, 1, 2…) give unrelated seeds.
- A child does not affect its parent: its calls do not advance the parent's sequence.

This way a game can have one world seed and a separate stream for each system. Changing the number of calls in the loot code does not change the terrain, and chunk (10, 4) is generated the same way whatever order the player explores the map in.

## Saving and restoring state

`GetState()` captures the seed and the exact position in the sequence. `SetState(state)` continues the sequence from exactly that point, for example after loading a game save.

```csharp
[Serializable]
public class SaveData
{
    public RandomlyState LootRandom;
}

save.LootRandom = lootScope.GetState();   // saving
lootScope.SetState(save.LootRandom);      // loading: the next values are the same as without the break
```

| Member | Description |
|---|---|
| `scope.GetState()` | Returns the `RandomlyState` of the scope |
| `scope.SetState(state)` | Restores the state; `Seed` and `Noise` also return to the saved seed |
| `Randomly.GetState()`, `Randomly.SetState(state)` | The same for the global scope |
| `state.Seed` | The seed at the moment of saving |
| `state.IsValid` | `false` for `default(RandomlyState)` |

- `RandomlyState` is serialized by Unity and `JsonUtility`, so you can store it in component fields, ScriptableObjects and save files.
- A state can be applied to any scope that uses the default generator, not only to the one it came from.
- `SetState(default)` throws an `ArgumentException`.
- `GetState` and `SetState` work only with the default generator. For a scope with a custom `IRandomProvider` they throw `NotSupportedException`.

## Methods that take a scope

All helper types have overloads with a `RandomlyScope` as the last parameter. Without it, `Randomly.Global` is used.

```csharp
int amount = _amountRange.Random(levelRandom);          // MinMaxInt / MinMaxFloat
Item drop = _lootTable.Choice(levelRandom);             // WeightedList<T> / CurveWeightedList<T>
List<Item> drops = _lootTable.Sample(3, levelRandom);

// using PahutyakV.Randomly.Extensions;
enemy = enemies.Choice(levelRandom);
spawnPoints.Shuffle(levelRandom);
List<int> picked = numbers.Sample(5, levelRandom);
```

Passing `null` instead of a scope throws an `ArgumentNullException`.

## Custom generator

To plug in your own algorithm, implement `PahutyakV.Randomly.Providers.IRandomProvider`:

| Method | Requirement |
|---|---|
| `Seed(int seed)` | The same seed must give the same sequence |
| `NextInt(min, max)` | A uniform integer in [min, max] |
| `NextFloat(min, max)`, `NextDouble(min, max)` | A value in [min, max] |

- The bounds are always finite and `min <= max`.
- The range can span the whole type, so the implementation must not overflow on `max - min`.

```csharp
var scope = new RandomlyScope(new MyProvider());
```

- The provider is used as is: the scope does not reseed it until you call `scope.SetSeed`.
- The `Noise` of such a scope starts with seed 0 until `SetSeed` is called.

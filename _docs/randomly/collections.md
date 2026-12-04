---
title: Collections
description: Pick random elements, sample without repeats, shuffle and make weighted choices from lists and arrays with Randomly.
---

# Collections

The `Randomly.Collection` module (or `scope.Collection`) picks random elements from lists and shuffles them. It accepts any `IReadOnlyList<T>`: arrays, `List<T>` and so on. Methods that modify the list take an `IList<T>`.

## Picking one element

| Method | Description |
|---|---|
| `Choice(list)` | A random element, all equally likely |
| `Choice(list, weights)` | Weighted choice; the number of weights must equal the number of elements |
| `Choice(list, curve)` | The weights come from an `AnimationCurve` (see [weights from a curve](#weights-from-a-curve)) |
| `ChoiceIndex(list)` | A random index |
| `ChoicePop(list)` | A random element that is immediately removed from the list |

```csharp
string weapon = Randomly.Collection.Choice(weapons);
Rarity rarity = Randomly.Collection.Choice(rarities, new[] { 70f, 25f, 5f });
```

## Sampling several elements

All `Sample` methods pick **without repeats**: each element of the list can appear in the result at most once.

| Method | Description |
|---|---|
| `Sample(list, count)` | `count` different elements, equally likely |
| `Sample(list, weights, count)` | Weighted sampling |
| `Sample(list, curve, count)` | Weighted sampling with weights from a curve |
| `SampleIndexes(list, count)` | `count` different indexes |
| `SamplePop(list, count)` | Sampling that removes the elements from the list |

`count` must be between 1 and the size of the list, otherwise an `ArgumentException` is thrown.

## Shuffling

| Method | Description |
|---|---|
| `Shuffle(list)` | Shuffles the list in place (Fisher–Yates) |
| `ShuffleSection(list, start, end)` | Shuffles in place only the elements with indexes [start, end] |
| `Shuffled(list)` | Returns a shuffled copy; the original is unchanged |

## Weight rules

- The probability of an element equals its weight divided by the sum of the weights. Weights do not have to be normalized: `1, 2, 7` works the same as `0.1, 0.2, 0.7`.
- Negative, NaN or infinite weights count as 0.
- An element with weight 0 is never picked.
- If all weights are zero, an `ArgumentException` is thrown.
- Weighted `Sample` throws an `ArgumentException` if `count` is greater than the number of elements with a positive weight.

### Weights from a curve

The element with index i gets the weight `curve.Evaluate(i / (count - 1))`. The first element corresponds to point 0 of the curve and the last one to point 1; for a single element `Evaluate(0)` is used. This is a convenient way to set a smooth distribution, for example "rare items at the end of the list".

## Extension methods

With `using PahutyakV.Randomly.Extensions;` the same operations are called directly on the list:

```csharp
using PahutyakV.Randomly.Extensions;

Enemy e = enemies.Choice();
List<Enemy> squad = enemies.Sample(3);
spawnPoints.Shuffle();
int index = enemies.ChoiceIndex();
```

Available: `Choice`, `ChoicePop`, `ChoiceIndex`, `Sample`, `SamplePop`, `SampleIndexes`, `Shuffle`, `ShuffleSection`, `Shuffled`. Each has an overload with a `RandomlyScope` as the last parameter:

```csharp
Enemy e = enemies.Choice(levelRandom);
```

> The sampling methods are called `Sample`, not `Take`, so Randomly's extensions do not conflict with LINQ: `list.Take(n)` from `System.Linq` still returns the first n elements.

## Performance

The module reuses internal buffers, so choosing and shuffling create almost no garbage. Memory is allocated only for results (`Sample`, `Shuffled`). Because of these buffers, one scope must not be used from several threads at the same time.

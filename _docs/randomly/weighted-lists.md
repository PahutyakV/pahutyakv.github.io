---
title: Weighted Lists
description: Set up loot tables, enemy spawns and event variants in the Inspector with WeightedList and CurveWeightedList.
---

# Weighted Lists

Weighted lists are serializable types where elements and their probabilities are set right in the Inspector. They work well for loot tables, enemy spawns and event variants.

## WeightedList<T>

Each element has its own weight. The probability of an element equals its weight divided by the sum of the weights.

```csharp
[SerializeField] private WeightedList<GameObject> _loot;

GameObject drop = _loot.Choice();
List<GameObject> drops = _loot.Sample(2);        // without repeats

GameObject seeded = _loot.Choice(levelRandom); // with a specific scope
```

### API

| Member | Description |
|---|---|
| `Choice()`, `Choice(scope)` | Weighted choice of one element |
| `Sample(count)`, `Sample(count, scope)` | Weighted sampling without repeats |
| `Add(item, weight = 1)` | Add an element |
| `Remove(item)` | Remove the first matching element |
| `Contains(item)`, `Clear()` | Check and clear |
| `Count`, `TotalWeight` | The number of elements and the sum of weights |
| `this[index]` | The `WeightedItem<T>` at the index (`Item`, `Weight`) |
| `Items`, `Weights` | Read-only views of the elements and weights, without copying |
| `WeightedItems` | A read-only list of `WeightedItem<T>` |

The `WeightedItem<T>.Weight` setter replaces negative, NaN and infinite values with 0.

### Inspector

- the **+** button adds an element with weight 1, and the **×** button removes it;
- rows can be dragged to reorder them;
- each element shows a bar and its chance in percent, and the header shows the number of elements and the sum of weights;
- **Normalize** scales the weights so that they sum to 1 (the probabilities do not change);
- if the element is a class or struct with a non-empty string field `Name` or `name`, that field becomes the row label.

```csharp
[Serializable]
public class Reward
{
    public string Name;        // row label in the Inspector
    public MinMaxInt Amount;
}

[SerializeField] private WeightedList<Reward> _rewards;
```

## CurveWeightedList<T>

Here the weights come from an `AnimationCurve` instead of separate numbers:
- the element with index i gets the weight `curve.Evaluate(i / (Count - 1))`;
- the first element corresponds to point 0 of the curve and the last one to point 1;
- for a list with one element `Evaluate(0)` is used.

This is handy when the elements are ordered, for example from weak to strong, and you want a smooth distribution without tuning each weight.

```csharp
[SerializeField] private CurveWeightedList<EnemyData> _enemies; // the default curve is flat: equal chances

EnemyData e = _enemies.Choice();
List<EnemyData> wave = _enemies.Sample(3, levelRandom);
```

### API

| Member | Description |
|---|---|
| `Choice()`, `Choice(scope)` | Choice of one element |
| `Sample(count)`, `Sample(count, scope)` | Sampling without repeats |
| `WeightCurve` | The weight curve; `null` is not allowed |
| `Add`, `Remove`, `Contains`, `Clear`, `Count`, `Items`, `this[index]` | Working with the list |

### Inspector

The curve editor sits in the list header, and each element shows its chance in percent for the current curve. Adding, removing and dragging work the same as in `WeightedList<T>`.

## Weight rules

Both types follow [the same rules as collections](collections.md#weight-rules):
- zero and invalid weights are never picked;
- if all weights are zero, an exception is thrown;
- `Sample(count)` throws an exception if fewer than `count` elements have a positive weight.

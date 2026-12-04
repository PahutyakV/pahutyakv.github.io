---
title: Min-Max Ranges
description: Use MinMaxFloat and MinMaxInt to set ranges like "damage 10-20" in one Inspector field, with an optional slider.
---

# Min-Max Ranges

`MinMaxFloat` and `MinMaxInt` are serializable ranges. In the Inspector they take one row with two fields. They are handy for settings such as "delay 0.5–2 s" or "count 1–3".

```csharp
[SerializeField] private MinMaxFloat _delay = new MinMaxFloat(0.5f, 2f);
[SerializeField] private MinMaxInt _count = new MinMaxInt(1, 3);

float d = _delay.Random();
int n = _count.Random(levelRandom);
```

## API

| Member | Description |
|---|---|
| `Min`, `Max` | The bounds of the range |
| `Random()` | A random value in [Min, Max] (global stream) |
| `Random(scope)` | The same with a specific scope |
| `Set(min, max)` | Set the bounds |
| `Clamp(value)` | Clamp a value to the range |
| `Contains(value)` | Whether the value lies in the range (bounds included) |

## Behavior

- Both bounds are included: `MinMaxInt(1, 3).Random()` returns 1, 2 or 3.
- In code, `min > max` are swapped automatically (constructor and `Set`).
- In the Inspector, Max follows Min if Min becomes larger.
- The default value (a field without an initializer) is the range [0, 0].

## The `[MinMaxRange]` slider

The `[MinMaxRange(min, max)]` attribute sets the limits within which the range can be edited and adds a two-handle slider between the Min and Max fields in the Inspector.

```csharp
[SerializeField, MinMaxRange(0f, 100f)] private MinMaxFloat _damage = new MinMaxFloat(10f, 20f);
[SerializeField, MinMaxRange(1, 10)] private MinMaxInt _enemyCount = new MinMaxInt(2, 5);
```

- Works with `MinMaxFloat` and `MinMaxInt`, including elements of arrays and lists.
- Values typed into the fields or set with the slider are clamped to the attribute's limits. For `MinMaxInt` the slider rounds values to integers.
- If the attribute's limits are given in reverse order, they are swapped.
- The attribute affects only editing in the Inspector. Values set from code (`Set`, constructor) are not clamped.
- Without the attribute the field looks as before: two number fields without a slider.

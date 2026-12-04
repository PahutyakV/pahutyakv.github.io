---
title: Getting Started
description: Install Randomly, learn its namespaces and entry points, and generate basic random values and ranges.
---

# Getting Started

## Installation

1. Import the package. The asset is placed in `Assets/PahutyakV/Randomly`.
2. Add `using PahutyakV.Randomly;` to your scripts.
3. For list extension methods, also add `using PahutyakV.Randomly.Extensions;` (optional, see [Collections](collections.md#extension-methods)).

If your code lives in its own assembly definition, add a reference to `PahutyakV.Randomly`.

The asset does not change project settings, tags, layers or scripting defines. It needs no scene objects and no setup.

## Namespaces

| Namespace | Contents |
|---|---|
| `PahutyakV.Randomly` | Main API: `Randomly`, `RandomlyScope`, modules, `MinMax*`, `WeightedList<T>` |
| `PahutyakV.Randomly.Extensions` | Extension methods for lists |
| `PahutyakV.Randomly.Providers` | `IRandomProvider` and the default generator |

## Quick start

```csharp
using PahutyakV.Randomly;

float f = Randomly.Float(25f);                       // [0, 25]
int i = Randomly.Int(1, 6);                          // [1, 6], both bounds included
bool crit = Randomly.Bool(0.25f);                    // true with a 25% chance
Vector3 p = Randomly.Spatial.InsideSphere(10f);
Color c = Randomly.Color.Get(RandomlyColor.ColorTone.Pastel);
string nick = Randomly.Name.Nickname();
```

## Entry points

`Randomly` is a static class that gives access to the whole API. Basic values are called directly (`Randomly.Int(...)`), and everything else is grouped into modules:

| Module | Purpose | Page |
|---|---|---|
| `Randomly.Collection` | Choosing, sampling and shuffling lists | [Collections](collections.md) |
| `Randomly.Spatial` | Vectors, directions, rotations, points in shapes | [Spatial](spatial.md) |
| `Randomly.Noise` | Coherent noise | [Noise](noise.md) |
| `Randomly.Math` | Distributions and sign | [Utility Modules](utilities.md#math) |
| `Randomly.Enum` | Enum values | [Utility Modules](utilities.md#enum) |
| `Randomly.DateTime` | Dates, weekdays, time | [Utility Modules](utilities.md#datetime) |
| `Randomly.Color` | Colors | [Utility Modules](utilities.md#color) |
| `Randomly.String` | Strings, passwords, Lorem Ipsum | [Utility Modules](utilities.md#string) |
| `Randomly.Name` | Names and nicknames | [Utility Modules](utilities.md#name) |

All `Randomly.*` calls share one global stream. For independent streams use `RandomlyScope`: it has the same methods and modules (see [Seeds and Scopes](seeds-and-scopes.md)).

## Basic values

| Method | Result |
|---|---|
| `Byte()`, `Byte(max)`, `Byte(min, max)` | byte |
| `Short()`, `Short(max)`, `Short(min, max)` | short |
| `Int()`, `Int(max)`, `Int(min, max)` | int |
| `Float()`, `Float(max)`, `Float(min, max)` | float |
| `Double()`, `Double(max)`, `Double(min, max)` | double |
| `Bool()` | true or false with equal probability |
| `Bool(chance)` | true with probability `chance` (clamped to 0..1) |

### Range rules

- All ranges **include both bounds**: `Int(1, 6)` can return both 1 and 6.
- The single-argument form gives [0, max].
- **Without arguments** the value comes from the type's whole range: from `MinValue` to `MaxValue`, and for float and double from the smallest to the largest finite value.
- If `min > max`, an `ArgumentException` is thrown.
- If `min == max`, `min` is returned.
- For `Float` and `Double` the bounds must be finite: NaN or infinity throw an `ArgumentException`.

> `Float()` and `Double()` without arguments are distributed uniformly by value. Because of that the result is almost always very large in magnitude (around 10³⁸ for float). For ordinary values such as speed or delay, always pass a range.

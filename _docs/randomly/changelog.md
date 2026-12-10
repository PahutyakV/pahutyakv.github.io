---
title: Changelog
description: What changed in each Randomly version - new features, breaking changes, behavior changes and fixes.
---

# Changelog

## 1.2.0

### Toolkit

- **Scatter Brush** (new): the Scatter tab has a new **Brush** mode - paint prefabs with a brush in the Scene view, keeping a minimum distance between them, including from objects painted earlier. Shift erases, `[` / `]` change the radius, Strength sets the density of a stroke, and one stroke is one Undo step. See [Brush](toolkit.md#brush).
- An **Area | Brush** switch at the top of the Scatter tab. Area mode works as before.

## 1.1.0

### New

- **Child scopes:** `CreateChild(int)`, `CreateChild(int, int)` and `CreateChild(string)` create independent streams whose seed is derived from the parent's seed and a key. See [Seeds and Scopes](seeds-and-scopes.md#child-scopes).
- **Saving state:** `GetState()` / `SetState(RandomlyState)` capture and restore the exact position in the sequence. `RandomlyState` is serialized by Unity and `JsonUtility`.
- **Poisson disk sampling:** `Spatial.PoissonDisk(area, minDistance)` spreads points evenly without clumps.
- **New points in shapes:** `Spatial.InsideAnnulus`, `Spatial.InsideRect`, `Spatial.InsideBounds`.
- **1D and 3D fractal noise:** `Noise.FractalPerlin1D`, `Noise.FractalPerlin3D`.
- **Truncated Gaussian distribution:** `Math.Gaussian(mean, deviation, min, max)`.
- **`[MinMaxRange(min, max)]` slider** for `MinMaxFloat` and `MinMaxInt` in the Inspector.
- Overloads with `RandomlyScope` for `MinMaxFloat/Int.Random`, `WeightedList.Choice/Sample`, `CurveWeightedList.Choice/Sample` and all extension methods.
- `Spatial.Vector2Int(Vector2Int, Vector2Int)` and `Spatial.Vector3Int(Vector3Int, Vector3Int)`.
- XML documentation for the whole public API: tooltips in your IDE.
- The documentation moved to [pahutyakv.github.io/assets/randomly](https://pahutyakv.github.io/assets/randomly/).

### Toolkit

The [Randomly Toolkit](toolkit.md) window was redesigned:

- Tabs instead of foldout blocks: Transform, Scatter, Selection, Color, Names.
- Settings are saved in `UserSettings/` and survive recompilation and Editor restarts.
- Seed bar: with Use Seed the results are repeatable, and each tool has its own stream.
- **Scatter** (new): scatters weighted prefabs over a rectangular or circular area with a minimum distance; snapping to ground by layers, aligning to the slope, random rotation and scale, the area and its handle in the Scene view.
- **Selection** (new): Shuffle Positions, Select Random, Randomize Active State, Replace With Random Prefab.
- Transform: `Multiply` scale mode and `Random Orientation` for rotation; `Offset` rotation now turns around the object's own axes. New defaults: Position - Offset XZ ±1, Rotation - Y 0…360, Scale - Multiply 0.8…1.2.
- Color: a palette of up to 12 colors, picking a color by clicking, Copy All Hex.
- Names: a list of up to 100 values, Unique mode, Copy All.

### Breaking changes

- **`Take` renamed to `Sample`:** `Take` → `Sample`, `TakePop` → `SamplePop`, `TakeIndexes` → `SampleIndexes`. This applies to `Randomly.Collection`, `WeightedList<T>`, `CurveWeightedList<T>` and the extension methods. Reason: the `Take` extensions hid LINQ `Enumerable.Take` for lists and arrays.
- Removed the obsolete `Spatial.Vector2(Vector2Int, Vector2Int)` and `Spatial.Vector3(Vector3Int, Vector3Int)`. Use `Vector2Int(...)` / `Vector3Int(...)`.
- Module constructors (`RandomlyCollection`, `RandomlySpatial`, `RandomlyNoise` and others) became internal. Modules are available through `Randomly.X` or `scope.X`. The `RandomlyNoise(IRandomProvider)` constructor was removed.
- Editor code moved to the `PahutyakV.Randomly.Editor` namespace, and `RandomlyEditorKit` became internal.

### Behavior changes

Sequences for fixed seeds differ from 1.0.x.

- `Int()`, `Float()` and `Double()` without arguments now cover the whole range of their type, like `Byte()` and `Short()`. Previously it was [-1,000,000, 1,000,000].
- Noise (`Noise`) now depends only on the seed and is reseeded together with the scope.
- `CreateScope(seed)` and `SetSeed(seed)` give identical sequences.
- `ValueNoise2D` was rewritten as true value noise: the result is guaranteed to lie in [0, 1]. Previously it went about ±0.07 outside.
- A duplicate was removed from the nickname adjective list.

### Fixed

- `Float` / `Double` no longer overflow on ranges wider than `MaxValue`. NaN and infinite bounds throw an `ArgumentException`.
- `DateInMonth` now covers the whole last day of the month. `DateInMonth` and `DateInYear` end at the last tick of the day.
- `Nickname` no longer ends with a separator.
- `Password` guarantees both an uppercase letter and a symbol (when the length is ≥ 2).
- Weighted `Sample` no longer returns elements with zero weight.
- NaN or infinite weights count as 0.
- The Hex in the Toolkit matches `RandomlyColor.Hex`.
- Added a `Min <= Max` check to the Transform Randomizer.
- The `WeightedList` / `CurveWeightedList` editors support the light theme.
- The `CurveWeightedList` chance preview for a single element matches the runtime.
- The `MinMaxFloat` / `MinMaxInt` editor immediately writes the corrected range when Min becomes greater than Max.

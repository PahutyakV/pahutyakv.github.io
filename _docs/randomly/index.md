---
title: Overview
description: Randomly is a randomization and generation toolkit for Unity - random values, seeds, weighted loot tables, natural object placement, noise and editor tools.
---

# Randomly

Randomly is a tool for generating random values in Unity. Use it for procedural content, gameplay systems, test data and Editor workflows.

## Features

- A single static entry point, `Randomly`, for numbers, bools, collections, colors, vectors, dates, strings, names and noise.
- Determinism through seeds: the same seed repeats the same sequence.
- Independent streams (scopes) with their own seed, for example for level generation, loot or AI, and child scopes created from a key (level, chunk, system).
- Saving and restoring the exact generator state, for example in a game save file.
- Weighted random selection through weight arrays, `WeightedList<T>` or an `AnimationCurve`.
- Poisson disk sampling for even object placement without clumps.
- Inspector types: `MinMaxFloat`, `MinMaxInt` (with the `[MinMaxRange]` slider), `WeightedList<T>` and `CurveWeightedList<T>`, with convenient editors.
- The **Randomly Toolkit** Editor window: random position, rotation and scale for selected objects, scattering prefabs over an area or painting them with a brush in the Scene view with a minimum distance between them, random operations on the selection, color palettes, and lists of names and nicknames.

## Requirements

- Unity 6.0 or newer.
- Works with any render pipeline and any input system.
- No package dependencies. The asset does not change project settings.

## Contents

### Basics
1. [Getting Started](getting-started.md) - installation, entry points, basic values and ranges.
2. [Seeds and Scopes](seeds-and-scopes.md) - determinism, independent and child streams, saving state, custom generator.

### Picking from collections
3. [Collections](collections.md) - choice, sampling, shuffling, weighted selection, extension methods.
4. [Weighted Lists](weighted-lists.md) - `WeightedList<T>` and `CurveWeightedList<T>` in code and in the Inspector.
5. [Min-Max Ranges](minmax.md) - `MinMaxFloat`, `MinMaxInt` and the `[MinMaxRange]` slider.

### Generator modules
6. [Spatial](spatial.md) - vectors, directions, rotations, points inside and on shapes, Poisson disk.
7. [Noise](noise.md) - Perlin, fractal noise (1D, 2D, 3D), value noise.
8. [Utility Modules](utilities.md) - Math, Enum, DateTime, Color, String, Name.

### Editor
9. [Randomly Toolkit](toolkit.md) - Transform, Scatter (area and brush), Selection, Color and Names tabs; seed and saved settings.

### Reference
10. [Changelog](changelog.md)

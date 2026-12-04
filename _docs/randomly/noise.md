---
title: Noise
description: Seeded Perlin, fractal and value noise in 1D, 2D and 3D for terrain, textures and smooth variation.
---

# Noise

The `Randomly.Noise` module (or `scope.Noise`) generates coherent noise: nearby coordinates give similar values. Use it for terrain, textures, smooth "jitter" and procedural maps.

## Methods

All methods return values in **[0, 1]**.

| Method | Description |
|---|---|
| `Perlin1D(x)` | 1D Perlin noise |
| `Perlin2D(x, y)` | 2D Perlin noise |
| `Perlin3D(x, y, z)` | 3D Perlin noise |
| `FractalPerlin1D(x, octaves = 4, persistence = 0.5, lacunarity = 2)` | Fractal 1D noise, for example for camera shake or smooth oscillation over time |
| `FractalPerlin2D(x, y, octaves = 4, persistence = 0.5, lacunarity = 2)` | Fractal noise: the sum of several layers (octaves) of Perlin noise |
| `FractalPerlin3D(x, y, z, octaves = 4, persistence = 0.5, lacunarity = 2)` | Fractal 3D noise, for example for caves, volumetric clouds or an animated 2D texture (z = time) |
| `ValueNoise2D(x, y)` | Value noise: smooth interpolation of random values at grid nodes, more "blocky" than Perlin |

### Fractal noise parameters

| Parameter | Meaning |
|---|---|
| `octaves` | The number of layers (> 0). More layers give more fine detail and are slower |
| `persistence` | The amplitude multiplier for each next layer (> 0). A smaller value makes fine detail weaker |
| `lacunarity` | The frequency multiplier for each next layer (> 0). Usually 2 |

## Usage

```csharp
RandomlyScope world = Randomly.CreateScope(worldSeed);

for (int x = 0; x < width; x++)
for (int y = 0; y < height; y++)
    heights[x, y] = world.Noise.FractalPerlin2D(x * 0.02f, y * 0.02f);
```

- **Coordinate scale.** The noise changes roughly once per coordinate unit. Multiply coordinates by a scale factor: a smaller one gives smoother, larger features. At integer coordinates Perlin noise equals 0.5, so do not pass indexes without scaling.
- **Seed.** The noise depends only on the scope's seed: the same seed always gives the same noise field. Noise calls do not affect other random values.
- **Period.** The noise repeats every 256 units on each axis.

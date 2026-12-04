---
title: Spatial
description: Random vectors, directions, rotations, points inside and on shapes, and Poisson disk sampling for even object placement.
---

# Spatial

The `Randomly.Spatial` module (or `scope.Spatial`) generates random vectors, directions, rotations, points inside or on the surface of shapes, and evenly spread sets of points (Poisson disk).

## Vectors

Each type has three ways to set the range:
- one range for all components;
- two vectors, `min` and `max`;
- a separate range for each axis.

| Method | Result |
|---|---|
| `Vector2(min, max)` | `Vector2`; `min`/`max` are float or `Vector2` |
| `Vector2(minX, maxX, minY, maxY)` | `Vector2` with separate ranges |
| `Vector2Int(min, max)` | `Vector2Int`; `min`/`max` are int or `Vector2Int` |
| `Vector2Int(minX, maxX, minY, maxY)` | `Vector2Int` with separate ranges |
| `Vector3(...)`, `Vector3Int(...)` | The same for 3D |

```csharp
Vector3 offset = Randomly.Spatial.Vector3(-1f, 1f);
Vector2Int cell = Randomly.Spatial.Vector2Int(Vector2Int.zero, new Vector2Int(9, 9));
```

Ranges include both bounds. If `min > max` on any axis, an `ArgumentException` is thrown.

## Directions and rotations

| Method | Description |
|---|---|
| `Direction2D()` | A unit 2D vector, direction uniform around the circle |
| `Direction3D()` | A unit 3D vector, direction uniform over the sphere |
| `Rotation()` | A uniformly random rotation (`Quaternion`) |
| `Quaternion(min, max)` | A rotation between two quaternions (Slerp) |
| `Quaternion(minAngle, maxAngle)` | Euler angles in degrees, the same range for all axes |
| `Quaternion(minX, maxX, minY, maxY, minZ, maxZ)` | Euler angles with separate ranges |

> For a fully random orientation use `Rotation()`. Random Euler angles `Quaternion(0, 360)` are not uniform and favor some orientations.

## Points inside and on shapes

Shapes without an explicit position are centered at zero. The distribution is uniform.

| Method | Description |
|---|---|
| `InsideCircle()`, `InsideCircle(radius)` | A point inside a circle (radius 1 by default) |
| `OnCircle()`, `OnCircle(radius)` | A point on a circle |
| `InsideSphere()`, `InsideSphere(radius)` | A point inside a sphere |
| `OnSphere()`, `OnSphere(radius)` | A point on a sphere |
| `InsideBox()`, `InsideBox(size)` | A point inside a box of size `size` (1×1×1 by default) |
| `OnBox()`, `OnBox(size)` | A point on the surface of a box |
| `InsideAnnulus(innerRadius, outerRadius)` | A point in the ring between two radii, uniform by area. `innerRadius < 0` or `innerRadius > outerRadius` throw an `ArgumentException` |
| `InsideRect(rect)` | A point inside a `Rect` (in its coordinates) |
| `InsideBounds(bounds)` | A point inside `Bounds`, for example `collider.bounds` or `renderer.bounds` |

```csharp
Vector3 spawn = center + Randomly.Spatial.InsideSphere(5f);
Vector2 ring = Randomly.Spatial.OnCircle(10f);
Vector2 aroundPlayer = Randomly.Spatial.InsideAnnulus(5f, 15f);   // no closer than 5 and no farther than 15
Vector3 inZone = Randomly.Spatial.InsideBounds(zoneCollider.bounds);
```

> `OnBox` first picks one of the 6 faces with equal probability and then a point on it. For non-cubic sizes, points on the smaller faces are denser.

## Poisson disk sampling

`PoissonDisk(area, minDistance, maxAttempts = 30)` fills a rectangular area with points that are at least `minDistance` apart, without large gaps (Bridson's algorithm). Unlike plain random points, they do not clump together. Use it for trees, rocks, grass, enemies or loot in a level.

```csharp
List<Vector2> points = levelRandom.Spatial.PoissonDisk(new Rect(0f, 0f, 100f, 100f), 3f);

foreach (Vector2 p in points)
    Instantiate(treePrefab, new Vector3(p.x, 0f, p.y), Quaternion.identity);
```

| Parameter | Description |
|---|---|
| `area` | The area to fill; width and height must be positive |
| `minDistance` | The minimum distance between any two points; positive |
| `maxAttempts` | How many candidates are tested around each point. A larger value fills the area more densely but is slower; 30 is the standard choice |

- Returns a new `List<Vector2>`. The points lie inside `area`.
- The result is deterministic: the same scope state gives the same set of points.
- The distance is between points. If your objects are larger than `minDistance`, they can still touch or overlap, so choose the distance by object size.
- The running time is proportional to the number of points. If `minDistance` is so small that the grid would exceed ~4 million cells, an `ArgumentException` is thrown. Increase the distance or split the area into parts.
- For different kinds of objects (trees, rocks), call the method separately with different distances, or take part of the points with `Sample`.

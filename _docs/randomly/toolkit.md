---
title: Randomly Toolkit
description: The Randomly Toolkit Editor window - randomize transforms, scatter prefabs over an area, edit the selection, generate color palettes and name lists without code.
---

# Randomly Toolkit

An Editor window with tools that work without code: random transforms, scattering prefabs over an area, operations on the selection, color palettes and name lists.

Open it via **Tools → PahutyakV → Randomly → Toolkit**.

## General

### Tabs

| Tab | What it does |
|---|---|
| Transform | Random position, rotation and scale for the selected objects |
| Scatter | Scatters prefabs over an area with a minimum distance between them |
| Selection | Shuffles, thins out, enables/disables or replaces the selected objects |
| Color | Random colors and palettes |
| Names | Lists of random names and nicknames |

### Seed

The bar at the top of the window controls repeatability.

| Field | Description |
|---|---|
| Use Seed | Off: every click gives a new result. On: the same settings and the same selection always give the same result |
| Seed | The number the results depend on |
| New | Pick a new random seed |

Each tool has its own stream derived from the seed, so actions in one tab do not change the results of another. Without Use Seed the tools use the global `Randomly` stream.

### Saved settings

The settings of all tabs, the selected tab and the seed are saved automatically in your project's `UserSettings/PahutyakV.Randomly.Toolkit.asset` file. They survive recompilation and Editor restarts. The `UserSettings` folder is usually not committed to version control, so each team member has their own settings.

### Undo

Every operation that changes the scene can be undone with **Undo** (Ctrl+Z) in one step.

## Transform

Sets a random position, rotation and scale for all selected objects.

1. Select objects in the scene or the hierarchy.
2. Enable the properties you need (Position, Rotation, Scale) and configure them.
3. Click **Randomize (N)**. Each object gets its own random value.

| Field | Description |
|---|---|
| Position / Rotation / Scale | Enable changing that property |
| Space | `Local` or `World` (Position and Rotation only; Scale is always local) |
| Mode | Position and Rotation: `Set` replaces the value with a random one, `Offset` adds to the current one. Scale: `Set` or `Multiply`, which multiplies the current scale |
| Random Orientation | Rotation only: a uniformly random 3D orientation. Mode, Axis and the range are ignored |
| Axis | The axes that change: X, Y, Z, XY, XZ, YZ, XYZ. Other axes are left untouched |
| Uniform | One random number for all axes (for example, proportional scale) |
| Min / Max | The value range; with Uniform, a single number instead of a vector |

- Rotation is set with Euler angles in degrees. In `Offset` mode the rotation is added around the object's own axes.
- If Min is greater than Max on any axis, the button is disabled and a warning appears.
- The button is inactive if nothing is selected or no property is enabled.

The defaults suit placing decoration: Position - Offset on XZ from −1 to 1, Rotation - Set on Y from 0 to 360, Scale - Multiply (Uniform) from 0.8 to 1.2 (disabled).

## Scatter

Scatters prefabs over a rectangular or circular area with a minimum distance between them: evenly and without clumps. Use it for trees, rocks, grass, enemies and pickups.

1. Add prefabs: the **+ Add** button, or drag them from the Project window onto the **Drop prefabs here** field.
2. Set the area: center and size or radius. The area is shown in the Scene view, and you can drag it with a handle.
3. Configure placement and click **Scatter**.

Objects are created as prefab instances inside a new `Scatter (N)` object, which becomes selected. You can delete or move the whole result through this object.

### Prefabs

Each row is a prefab and its weight. Its chance in percent is shown on the right. Rows without a prefab or with weight 0 are skipped. The **✕** button removes a row.

### Area

| Field | Description |
|---|---|
| Plane | `Ground` - the horizontal XZ plane (3D scenes). `Plane2D` - the XY plane (2D scenes) |
| Shape | `Rectangle` or `Circle` |
| Center | The center of the area in world coordinates |
| Size / Radius | The size of the rectangle or the radius of the circle |
| Center on Selection | Move the center to the midpoint of the selected objects |
| Center on Scene View | Move the center to the point the Scene view is looking at |
| Show in Scene | Show the area and its handle in the Scene view while the Scatter tab is open |

### Placement

| Field | Description |
|---|---|
| Min Distance | The minimum distance between objects (on the plane) |
| Max Count | The maximum number of objects. `0` fills the whole area |
| Snap to Ground | `Ground` only: drop each object onto the first collider below it |
| Ground Layers | The layers that count as ground |
| Ray Height | How far above and below the area's center to look for ground |
| Align to Surface | Tilt objects to follow the slope of the surface |
| Skip Without Ground | On: points with no ground below are skipped. Off: the object stays at the height of the area's center |
| Random Rotation | A random rotation around the vertical axis (around Z for `Plane2D`) |
| Random Scale | A random multiplier of the prefab's scale in the Min…Max range |

Tips:

- The number of objects depends on the area and Min Distance. For sparser placement, increase Min Distance or set Max Count.
- Min Distance is measured between object positions. If your prefabs are wider than Min Distance, they can touch or overlap, so set the distance by object size.
- Previously scattered objects also have colliders and become "ground" for the next Scatter. To avoid that, limit Ground Layers to the layer of your terrain or ground.
- The prefab's own rotation and scale are kept: the random values are added to them.
- If no ground is found under any point, nothing is created and a message appears.

## Selection

Random operations on the current selection.

| Tool | What it does |
|---|---|
| Shuffle Positions | The selected objects swap places. **Include Rotation** - swap rotations too |
| Select Random | Keeps a random part of the objects in the selection (**Keep %**). Handy for thinning out or editing some of the objects |
| Randomize Active State | Each object stays enabled with the **Active Chance**, otherwise it is disabled |
| Replace With Random Prefab | Replaces each selected object with a prefab from the list (picked by weight) at the same place in the hierarchy |

For Replace With Random Prefab:

- the prefab list works the same way as in Scatter;
- the position is taken from the original; **Keep Rotation** and **Keep Scale** decide whether rotation and scale come from the original or from the prefab;
- objects inside prefab instances (non-root) are skipped, because they cannot be deleted without unpacking the prefab; the window reports how many objects were skipped;
- after the replacement the new objects are selected.

## Color

Generates a palette of random colors.

| Field | Description |
|---|---|
| Use Range | Off: colors by tone. On: colors between Min Color and Max Color (per channel) |
| Tone | `Any`, `Warm`, `Cool`, `Neon`, `Pastel`, `Gray` (see [Color](utilities.md#color)) |
| Min Color / Max Color | The range bounds for Use Range mode |
| Colors | The number of colors in the palette (1–12) |

The **Generate Palette** button (or **Generate Color** for a single color) creates a palette. Click a color to see its RGB (0–1) and Hex values and copy them with the **Copy** buttons. **Copy All Hex** copies the whole palette, one Hex per line. The Hex matches the result of `Randomly.Color.Hex` for the same color.

## Names

Generates a list of names or nicknames, for example for test data or NPCs.

| Field | Description |
|---|---|
| Type | `Nickname`, `FullName`, `FirstName`, `LastName` |
| Sex | `Both`, `Male`, `Female` (FullName and FirstName only) |
| Count | The number of values (1–100) |
| Unique | No repeats in the list |

The **Generate** button creates the list. **Copy** next to a row copies one value, **Copy All** copies the whole list, one value per line.

The name set is limited, so with Unique there may be fewer values than Count (especially for `LastName`). The window then shows how many unique values were found. Turn off Unique to allow repeats.

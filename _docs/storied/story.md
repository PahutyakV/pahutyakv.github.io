---
title: Story and Variables
description: Storied story assets, the Story inspector, variables, type conversion, conditions, operations, expressions, speakers and compatibility with updates.
---

# Story, Variables and Conditions

## Story assets

A story is made of several assets:

| Asset | What it is |
|---|---|
| **Story** | The book: a list of chapters (graphs), the start chapter, variables, speakers, languages. |
| **Story Graph** | One chapter of the book: a node graph with a start node. A small story can have a single graph. |
| **Global Variables** | An optional asset with variables that persist between playthroughs and can be shared by several stories. |
| **Story Translation** | A translation of the story into one language. Created in the Languages tab of the graph editor (see [Localization](localization.md)). |

Each chapter is a separate file. Large books stay fast in the Editor, and two people can work on different chapters without merge conflicts in version control.

### Creating

**Assets > Create > Storied**:

- **Story** creates a Story asset and, right next to it, the first chapter `<name> Chapter 1`. The chapter is already set as the start chapter and contains a Start node.
- **Story Graph** creates a new chapter with a Start node. Add it to the story: Story inspector > **Graphs** > **Add Existing**. It is easier to create a chapter with the **New Graph** button in the Story inspector or in the graph editor's [chapter menu](editor.md#chapters): it is added to the story right away.
- **Global Variables** creates a global variables asset. Assign it to the **Global Variables** field of the stories that use it.

### Story inspector

At the top are the **Open in Graph Editor** button and a summary: the number of chapters, nodes, variables and languages.

| Section | Contents |
|---|---|
| **Book** | **Title** is the book title, **Subtitle** is the line below it (author, subtitle; optional), **Cover** is the title screen image (optional). They are shown on the title screen of the **Storied Book** prefab (see [Book View](book-view.md#title-screen)). If the title is empty, the asset name is shown. The title and subtitle are translated like the rest of the story text. |
| **Graphs** | The story's chapters, one row each. ★ marks the start chapter: a new playthrough begins there (click ☆ to make a chapter the start one). The name field renames the asset (**Enter**). **Open** opens the chapter in the graph editor, ▲ ▼ change the order, ✕ removes the chapter from the story or deletes its asset (with confirmation; the last chapter cannot be removed). **New Graph** creates a chapter next to the story, **Add Existing** adds an existing Story Graph asset. |
| **Variables and Speakers** | Variables (name, type, default value) and speakers, read-only. They are edited in the **Story** tab of the graph editor's side panel (the **Edit in Graph Editor** button): renaming a variable there also updates the text that uses it. |
| **Languages** | **Main Language** is the language the text is written in. **Fallback Language** is the language for readers whose language the story does not have, and for untranslated text (appears once there are translations). Both are picked from a list of languages ("UK  Українська"); the **Other code...** item adds a language that is not in the list. Below are the translation languages and the **Open Localization** button. |
| **Reader** | **Theme** is the theme the story is shown with (for the book view, a Book Theme; empty means the view's own theme, see [Book View](book-view.md#themes)). **Path Map** lets readers open the map of the paths they have taken (the **Map** button in the book menu; off by default, see [Saves, Settings and Progress](saves.md#path-map)). **Global Variables** is an optional global variables asset. |

All changes in the inspector can be undone with Undo (except deleting a chapter asset, which moves the file to the system trash).

The **Story Graph** inspector shows the **Open in Graph Editor** button, the story the chapter belongs to and the chapter's contents ("30 nodes: 9 Paragraph, 4 Background..."). Nodes are edited only in the graph editor. If the chapter does not belong to any story or contains [broken nodes](#broken-nodes), the inspector warns about it.

## Variables

Every variable has a **name**, a **type**, a **default value** and a **description** for the author (the reader does not see it).

Types: `Bool`, `Int`, `Float`, `String`.

- **Story variables** are declared in the Story. They are shared by all its chapters, live for one playthrough and are included in saves.
- **Global variables** are declared in a Global Variables asset. They persist between playthroughs, for example "bonus chapter unlocked".

Variables are created, renamed and deleted in the Story tab of the [graph editor](editor.md#story-tab).

Nodes refer to a variable by its internal Id, not by its name. Renaming a variable breaks nothing in nodes. In [text markup](markup.md) a variable is written by name (`{gold}`, case-sensitive): renaming it in the graph editor also updates the text in all chapters. If you rename a global variable in the Global Variables asset, fix the text manually.

To be usable in text, a variable name must consist of letters, digits and `_` and must not start with a digit.

Until a variable is assigned, it has its default value. If you add a new variable after the game is released, it works right away in old saves too, with its default value.

### Type conversion

When a value of one type goes into a variable of another type, simple rules apply:

| From | To | Rule |
|---|---|---|
| Int, Float | Bool | `true` if not zero |
| String | Bool | `true`/`false` (case-insensitive) or a non-zero number |
| Float | Int | the fractional part is dropped: `2.9` → `2`, `-2.9` → `-2` |
| String | Int, Float | a number with a dot as the separator (`1.5`); otherwise `0` |
| Bool | Int, Float | `1` or `0` |
| anything | String | `true`/`false`, a number with a dot as the separator |

## Conditions

Conditions decide whether a choice option is available, which way a Branch node goes and which text fragments to show. A condition is set up with a form, without scripts.

| Condition type | What it checks |
|---|---|
| **Variable** | Compares a variable with a value or another variable: `==`, `!=`, `>`, `<`, `>=`, `<=`. |
| **Node Visited** | The reader has already been at this node in the current playthrough. **Negate**: "has not been yet". |
| **Node Visit Count** | How many times the reader has been at the node, compared with a number (for example, `>= 3`). |
| **Choice Selected** | The reader has already picked this choice option in the current playthrough. **Negate**: "has not picked yet". |
| **Ending Unlocked** | The ending has been reached in any playthrough. **Negate**: "not reached yet". |
| **Expression** | Any [expression](#expressions), for example `(courage >= 3 or hasMap) and not visited(Floor)`. |

A **Variable** condition can compare a variable not only with a value or another variable but also with an expression: **Compare With: Expression**, for example `gold >= price * 2`.

Node visits and choices are counted automatically. You do not need separate flag variables for them.

**How values are compared:**

- numbers are compared as numbers, and `Int` and `Float` can be mixed; floating-point numbers are considered equal within a small tolerance, so `0.1 + 0.2 == 0.3` is true;
- text is compared case-sensitively;
- for `Bool`, use `==` and `!=`.

**If a variable does not exist** (for example, it was deleted), the condition is always false, even for `!=`. An option that depends on it gets locked rather than unlocked by accident.

Several conditions are combined into a group:

- **All**: all of them must be met (AND);
- **Any**: one is enough (OR).

An empty group is always met.

## Operations

The **Set Variable** node runs one or more operations in order:

| Operation | Action |
|---|---|
| **Set** | Assign a value or the value of another variable. |
| **Add** | Add to a number. For text, append to the end. |
| **Subtract** | Subtract from a number. |
| **Toggle** | Toggle a `Bool`. |
| **Random Range** | A random number from **Min** to **Max**. For `Int`, both bounds are inclusive. If Min is greater than Max, the bounds are swapped. |

The value of an operation can be an [expression](#expressions): **Value Source: Expression**, for example `Set gold = gold * 2 + bonus` or `Add seeds += 5 + courage`.

The value is always converted to the variable's type. `Int` + `1.5` gives a fractional result whose fractional part is dropped.

An operation that does not fit the type (Toggle on a number, Subtract on text), or an operation on a variable that does not exist, does nothing.

## Expressions

An expression is a small formula you can write in a condition, in an operation and right in the text (`{gold * 2}`). It is written with variable names, as in the text format.

| What | How |
|---|---|
| Arithmetic | `+ - * / %` and parentheses. `-x` is a minus before a value. |
| Text | `+` joins text: `"Sir " + name`. Text goes in quotes. |
| Comparison | `== != > < >= <=` |
| Logic | `and`, `or`, `not` and parentheses: `(a or b) and not c`. |
| Functions | `min(a, b)`, `max(a, b)`, `abs(x)`, `round(x)`; `random(a, b)` only in operations. |
| Playthrough history | `visited(Node)`, `visits(Node)`, `chosen(Option)`, `ending(Ending)`, as in the [text format](text.md). |

**Evaluation rules:**

- `Int` with `Int` gives `Int`: division drops the fractional part (`7 / 2` = `3`, `-7 / 2` = `-3`). To get a fraction, use at least one floating-point number: `7 / 2.0` = `3.5`;
- `round` rounds to an integer, with halves away from zero (`round(2.5)` = `3`);
- `random(1, 6)` for integers returns a number from 1 to 6 inclusive. `random` is not allowed in conditions: a condition is checked several times (for example, to show an option as unavailable), and a random result would change;
- an expression that cannot be evaluated (division by zero, a missing variable, arithmetic with `Bool`) makes a condition false and an operation empty; a warning appears in the Console.

**How expressions are stored.** In the Inspector you write an expression with variable and node names, and the asset stores it with their identifiers. So renaming a variable or a node does not break the expression: the Inspector simply shows the new name. The Inspector shows an error in the expression (an unknown variable, an extra parenthesis, `random` in a condition) right below the field, and **Validate Story** shows it in the list of problems.

Simple conditions and operations are set up with the form. You only need an expression when the form is not enough.

## Speakers

A speaker is a name above a paragraph in the book's style, with a color and an optional small icon. A paragraph with a speaker is styled as a line of dialogue, without a speaker as regular narration. There are no sprites, emotions or stage positions. A larger portrait can be shown as a regular illustration.

| Field | Description |
|---|---|
| **Name** | The name above the speaker's paragraphs. |
| **Color** | The color of the name. |
| **Icon** | An optional small icon next to the name. |

## Images

Backgrounds, illustrations, chapter covers and speaker icons accept any imported image. You do not need to switch the Texture Type to Sprite.

## Duplicating chapters

A chapter can be duplicated (**Edit > Duplicate** or Ctrl+D). The copy automatically gets new internal identifiers and becomes independent: visit counters, transitions and saves never confuse it with the original. Connections inside the copy are kept. Transitions to nodes in other chapters lead to the same place as in the original. A message about this appears in the Console.

## Compatibility with updates

Every story asset stores its format version. If a Storied update changes the format, old assets are upgraded automatically on load, and the upgraded data is written to disk the next time the project is saved. For example, stories created before the **Book** section existed get an empty title, subtitle and cover.

If an asset was saved with a newer version of Storied than the one installed, a warning appears in the Console. Update the package before editing such an asset.

### Broken nodes

If a node class disappears (for example, you deleted your own node), the node's data is not lost. The node stays in the graph as broken, and Unity logs the warning "Missing types referenced from component StoryGraph" in the Console. Restore the class and the node comes back with all its fields and connections.

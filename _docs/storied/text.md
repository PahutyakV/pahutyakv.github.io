---
title: Writing in Text
description: Write and edit a whole Storied story in a plain text editor - the text format, export, import, live link, tags and common errors.
---

# Writing in Text

You can write and edit the whole story in an ordinary text editor (Notepad, VS Code, Word in plain text mode), and Storied builds the graph from the text by itself. It also works the other way: export a finished graph to text, rewrite paragraphs and options, and import it back. Translations, player saves and node positions stay valid.

## Export, import and live link

The **Text** section of the **Story** tab in the [graph editor](editor.md#story-tab):

| Button | What it does |
|---|---|
| **Export…** | Writes the story to a `.txt` file (UTF-8) and remembers the file for this story. |
| **Import…** | Applies the selected text file to the story and remembers it. |
| **Re-import** | Imports the remembered file again. |
| **Open** | Opens the file in the application assigned to `.txt`. |
| **Live link** | Imports the file every time you save it. |

How import works:

- The whole text is checked first. If there is even one error, nothing changes, and the errors with line numbers are shown above the panel. With live link they also appear in the Console.
- If the text no longer contains some nodes of the imported chapters, Storied lists them and asks whether to delete them.
- The whole import is a single **Undo** step.
- Chapters that are not in the text are not changed. Variables and speakers are only added or updated, never deleted.

The file and the live link are remembered on this computer and are not stored in the story asset.

## First example

```
title: The Letter
language: en
speaker Messenger #8C452F
var courage = 0

=== Chapter 1
# Letter
Rain was drumming on the window when someone knocked at the door.

Messenger: A letter for you. To be handed over in person.
* [once] Take a deep breath
    ~ courage += 1
    You gather your courage.
    -> Letter
* Break the seal
    END Good "Lighthouse": Inside is a map to the old lighthouse.
* [if courage == 0] Burn it unread [disabled: Not brave enough]
    END Neutral "Ashes"

== Letter
The envelope is still lying on the table.
-> stop
```

What happens here:

- `=== Chapter 1` is a chapter, that is, a graph asset;
- `# Letter` is a Chapter node;
- ordinary lines are paragraphs;
- `Messenger:` is a paragraph with a speaker;
- `*` are choice options, each with its branch indented below it;
- `~` changes a variable;
- `END` is an ending;
- `== Letter` is a label that `-> Letter` leads to.

## Header

The lines before the first `===`. All of them are optional.

| Line | Meaning |
|---|---|
| `title: Title` | The book title. |
| `subtitle: Subtitle` | The subtitle. |
| `language: uk` | The main language of the story. |
| `speaker Name #RRGGBB` | A speaker and their color. Without a color, a new speaker is white and an existing one keeps its color. |
| `var gold = 10` | A variable and its initial value. |

The variable type is determined by the value:

| Value | Type |
|---|---|
| `true`, `false` | `Bool` |
| `10` | `Int` |
| `1.5` | `Float` |
| `"text"` | `String` |

For an existing variable, the value is converted to its type; the type itself does not change.

## Chapters, paragraphs, speakers

- `=== Name` starts a chapter. The name is the name of the graph asset. A new chapter is created next to the story asset.
- `# Heading` is a Chapter node (a new chapter in the book, the page heading).
- A paragraph is consecutive lines of text. An empty line ends a paragraph, so several lines with no empty line between them are one paragraph with line breaks. The text markup is the same as in nodes: `{gold}`, `{if hasKey}…{/if}`, `{seq: …}` and so on (see [Text Markup](markup.md)).
- `Name: line` is a paragraph with a speaker, if that name is declared in the header or already exists in the story. Otherwise the colon is just part of the text.
- `\` at the start of a line turns off the special meaning of the first character: `\* this is not an option`, `\Name: not a speaker`. A line with a single `\` is an empty line inside a paragraph.
- `// comment` is a line that import skips.

## Choice options

```
* [once] [if gold >= 5] [name Bribe] Offer a bribe [disabled: Not enough gold]
    ~ gold -= 5
    The guard steps aside.
* Walk away
    -> Gate
The story continues here.
```

Settings in square brackets before the text:

| Setting | Meaning |
|---|---|
| `[once]` | The option disappears after it is picked. |
| `[if condition]` | The option is available only if the condition is met. |
| `[name Name]` | The option name for the `chosen(Name)` condition. |
| `[disabled]` or `[disabled: hint]` at the end | An unavailable option is shown disabled (with a hint) instead of being hidden. |

- An option's branch is the lines indented below it (spaces or Tab). Nested options and conditions work at any depth.
- If a branch does not end with a transition or an ending, the story continues from the first line after the block of options at the same indentation. This way branches merge back without labels.
- An option without a branch leads straight there.

## Variables and conditions

**Operations.** Several consecutive `~` lines make one Set Variable node.

| Line | Action |
|---|---|
| `~ gold = 10` | Assign a value. |
| `~ gold += 5`, `~ gold -= 5` | Add, subtract. |
| `~ hasKey = !hasKey` | Toggle a `Bool`. |
| `~ roll = random(1, 6)` | A random value within a range. |
| `~ best = gold` | Assign the value of another variable. |
| `~ gold = gold * 2 + bonus`, `~ seeds += 5 + courage` | The right side can be any [expression](story.md#expressions). |

**Branching.**

```
? gold >= 10 and not hasKey
    You buy the key.
? else
    You don't have enough money.
The story continues here.
```

The `? else` block is optional: without it, when the condition is false, the story goes straight to the line after the block.

**Conditions.** Parts are joined with `and` or with `or`. You can also mix them, with parentheses: `? courage >= 3 or (hasMap and not goldenSeed)`. Without parentheses, `not` is evaluated first, then `and`, then `or`. A condition with `and` only or with `or` only becomes a regular condition group of the node. A mixed condition or a condition with arithmetic (`gold >= price * 2`) becomes a single [expression](story.md#expressions) condition. The same applies to `[if ...]` in choice options.

| Part | Meaning |
|---|---|
| `gold >= 10` | Comparison: `==`, `!=`, `>`, `<`, `>=`, `<=`. On the right, a value or another variable. |
| `hasKey`, `not hasKey` | A `Bool` variable. |
| `visited(Gate)` | The node with the `Gate` label has been visited. |
| `visits(Gate) >= 2` | The number of visits to the node. |
| `chosen(Bribe)` | The option with `[name Bribe]` has been picked. |
| `ending(Lighthouse)` | The ending with the `Lighthouse` label has been unlocked in any playthrough. |

Any part can be negated with the word `not`. The names in parentheses are node labels (`== Gate`) or node names in chapters that are not in the text. They must be unique within the story. Instead of a name you can write a tag, for example `visited(^3fa9c1)`.

## Transitions, labels, endings

- `== Label` before a line gives the next node a name. Transitions and conditions can refer to it.
- `-> Label` is a connection within the chapter; no separate node is created.
- `-> Chapter` or `-> Chapter/Label` is a Jump node to another chapter: to its start or to the node with the label.
- `-> Label ->` or `-> Chapter/Label ->` is a Call node: play a scene and come back here. After returning, the story continues from the next line.
- `<-` is a Return node: the end of a scene, a return to where it was called from.
- `-> stop`: the story stops here (the output stays unconnected).
- A line that ends a chapter without a transition also leaves the output unconnected.

An example of a scene called from two places:

```
Pip sat on the cool stone and watched the sky.
-> Breather ->
* Stay in the garden with Mo
...

== Breather
Pip stopped to catch his breath. That made {seeds * 2} bites.
<-
```

- `END Good "Title": ending text` is an ending.
- Ending types: `Good`, `Bad`, `Neutral`, or `Custom "Type"`.
- The ending text can continue over several lines, up to an empty line.

## Commands

| Command | Node |
|---|---|
| `@page` | Page Break: the next text goes on a new page. |
| `@wait 1.5` / `@wait tap` | Pause for seconds / until a tap. |
| `@music "Name" [volume 0.6] [fade 2] [noloop]` | Start music. |
| `@music stop [fade 2]` / `@music volume 0.3 [fade 1]` | Stop music / change the volume. |
| `@sound "Name" [volume 0.8] [wait]` | A sound; `wait` waits for it to end. |
| `@background "Name" [fade\|instant\|black] [duration 1.5]` | An image background and a transition. |
| `@background #141A33 …` | A color background. |
| `@illustration "Name"` | An illustration. |
| `@effect shake\|flash\|darken [duration 0.5] [intensity 0.5] [color #000000] [wait]` | Shake, flash, darken. |
| `@effect trigger "key" "Trigger"` | An Animator trigger on the scene object with this key. |
| `@effect theme "Theme name"` | Change the book theme. |
| `@event "key" ["argument"] [wait]` | Call your code. |

The names in quotes are names of assets in the project (audio clips, textures, Book Theme themes). If there is no asset with that name, import reports an error.

## Tags: how the text remembers nodes

Export appends short tags to the end of lines: `Rain was drumming on the window. ^3fa9c1`. A tag is the beginning of the node Id. Thanks to it, importing again updates the same node instead of creating a new one, so the following stay valid:

- translations (text keys are based on the Id);
- player saves and visit statistics;
- positions on the canvas;
- fields the text does not show: the paragraph's illustration and voice-over, the chapter cover and so on.

Rules:

- A tag closes a paragraph: consecutive lines with tags are separate paragraphs.
- A line without a tag becomes a new node. New nodes are laid out on the canvas automatically.
- A deleted line deletes the node (with confirmation).
- A tag copied twice works only for the first line: the copy becomes a new node, like a copied node in the editor.
- A line moved to another chapter becomes a new node: translations stay with the old Id.
- Options have tags too, and chapters have them in the `===` line.
- You can rename a chapter in the `=== Name ^tag` line: the tag indicates which chapter it is.

`@node ^tag` is a node the text cannot describe: your own node type, a Branch in Switch mode, a condition on a deleted variable. Such a line keeps the node as it is, together with its connections. Delete the line to delete the node.

Export puts labels like `== _3fa9c1` on unnamed nodes that several paths lead to. A label that starts with `_` does not change the node name.

## Common errors

| Message | What to do |
|---|---|
| `Unknown variable 'x'` | Declare the variable in the header: `var x = 0`. |
| `No node is named 'X'` | Add a `== X` label above the line you need. |
| `Several nodes are named 'X'` | Rename one of the nodes or use a tag. |
| `Unexpected indentation` | Indentation is allowed only under an option (`*`) or a condition (`?`). Check that the lines of one branch have the same indentation. |
| `No texture named '...'` | The name in quotes must exactly match the asset name. |

## Limitations

- This is not an import from Ink, Twine or other formats, only Storied's own format.
- The text does not change the order of chapters in the story. New chapters are added to the end of the list.
- Groups, comments, node colors and fields without a text form (voice-over, paragraph illustration, text reveal mode) are edited in the graph editor and are preserved on import.
- Trailing spaces at the end of lines are not preserved.

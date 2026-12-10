---
title: Text Markup
description: Storied text markup - variable values, conditional fragments, playthrough history checks and variations for repeat visits in reader-facing text.
---

# Text Markup

Variables and built-in conditions are described in [Story, Variables and Conditions](story.md).

Reader-facing texts (paragraphs, choice options, endings) can contain lightweight markup: variable values, conditional fragments and variations for repeat visits. Text without curly braces is shown as is.

## Variables

```
You have {gold} coins.
Hello, {playerName}!
```

- Inside the braces you write the **name** of a story variable or a global variable. Case matters: `{Gold}` and `{gold}` are different names.
- Spaces around the name do not matter: `{ gold }` = `{gold}`.
- A name in markup can contain letters of any alphabet, digits and `_`, and cannot start with a digit. A variable with other characters in its name (a space, an apostrophe, a hyphen) cannot be used in text.
- `Bool` is shown as `true` / `false`. Decimal numbers are always printed with a dot (`2.5`), regardless of the system language.
- An unknown variable stays in the text as written, for example `{gold}`, so the mistake is visible during testing.
- Inside the braces you can also write an [expression](story.md#expressions): `{gold * 2}`, `{max(hp, 0)}`, `{"Sir " + name}`. An expression that could not be evaluated also stays in the text as written. `random` is not allowed in text: text is rebuilt, for example when the language changes, and the number would change.
- A variable in text is linked by name. If a variable is renamed, fix its name in texts as well.

## Conditional Fragments

```
{if hasKey}The key feels cold in your palm.{else}Your pockets are empty.{/if}
{if gold >= 100}You are rich.{else if gold > 0}You have a little money.{else}Not a single coin.{/if}
```

- `{if condition}…{/if}` shows the text only when the condition is met.
- `{else if condition}` adds another check, and `{else}` adds text for all other cases. `{else}` must be the last branch.
- Blocks can be nested inside each other and inside variations.

### Conditions

| Syntax | Meaning |
|---|---|
| `gold` | A variable on its own: true if it does not have an "empty" value (`true`, not zero, non-empty text). |
| `gold > 10`, `>=`, `<`, `<=` | Comparison. |
| `gold == 10` or `gold = 10`, `gold != 10` | Equality and inequality. |
| `name == "Alice"` | Text is written in quotes. Inside quotes, `\"` is a quote and `\\` is a backslash. |
| `true`, `false`, `10`, `2.5` | Values. Decimals only with a dot. |
| `hasKey and gold > 0`, `&&` | And. |
| `hasKey or hasLockpick` | Or. |
| `not hasKey`, `!hasKey` | Not. |
| `(a or b) and c` | Parentheses set the order. Without parentheses, `not` is evaluated first, then `and`, then `or`. |
| `gold * 2 >= price + 5` | Arithmetic `+ - * / %` and the functions `min`, `max`, `abs`, `round`, as in [expressions](story.md#expressions). |
| `gold > minPrice` | A variable can be compared with another variable. |

Or can also be written as `||`: `hasKey || hasLockpick`.

Comparison works the same way as in node conditions: numbers are compared as numbers (`Int` and `Float` together), `Float` with a small tolerance, text case-sensitively. If the variable does not exist, the condition is false.

### Playthrough History

| Syntax | True when |
|---|---|
| `visited(Gate)` | The reader has already been to the node. |
| `visits(Gate) >= 3` | The number of visits to the node (a number). |
| `chosen(Open)` | The reader has already picked this choice option. |
| `ending(Escape)` | This ending has already been unlocked in any playthrough. |

Inside the parentheses you write the **name** of a node or choice option (the **Name** field, see [Node Types](nodes.md)) or its internal Id. Case and leading/trailing spaces do not matter. The name can be put in quotes: `visited("Old Gate")`. The node can be in any chapter of the story. Function names can be written in any case.

## Variations for Repeat Visits

When the reader returns to the same text (a story can go in circles), variations show a different fragment.

- `{seq: The door is closed.|The door is still closed.|You already know this door.}`: one after another, then the last one stays.
- `{cycle: Morning.|Day.|Evening.}`: in a loop.
- `{shuffle: A crow caws.|The wind rustles.|Silence.}`: at random, but the same fragment never comes up twice in a row.
- `{once: You see the sea for the first time.}`: only on the first showing, then nothing. Several fragments (`{once: A|B}`) are shown one at a time, and then the block disappears.

- Fragments are separated with `|`. Spaces at the start and end of a fragment are trimmed, so put the space between the block and the rest of the text outside the braces: `{once: First time.} Then.`
- An empty fragment is allowed: `{seq: |You again.}` shows nothing the first time.
- Each block remembers its state separately, even if the text contains several identical blocks. The state is part of the playthrough state and is saved with it.
- A fragment can contain variables, conditions and other variations.

## TextMeshPro Rich Text

TextMeshPro tags (`<b>`, `<i>`, `<color=#f00>`, `<size=120%>`…) pass through the markup unchanged and work together with it:

```
<b>{playerName}</b>, {if hasKey}you have the <color=#c9a227>key</color>{else}you have no key{/if}.
```

## Special Characters

To show a character that has a meaning in markup, put `\` in front of it:

- `\{` and `\}` show `{` and `}`;
- `\|` shows `|` inside a variation (outside variations `|` can be written without `\`);
- `\\` shows `\`.

A backslash before any other character stays as is, so `C:\Games` is written unchanged.

## Errors

If the text has a syntax error (an unclosed `{if}`, an extra `}`, an unrecognized condition), the reader sees the text as written, without markup processing, and a single warning describing the error appears in the Console. The game does not stop.

Common mistakes:

- `{if}` without `{/if}`;
- `{else}` that is not the last branch;
- an unmatched `}` (for the brace itself, write `\}`);
- `{if}` without a condition;
- text in a condition without a closing quote;
- `{ something unrecognized }` that is neither a variable name nor a keyword. Keywords are written in lower case: `if`, `else`, `seq:`, `cycle:`, `shuffle:`, `once:`.

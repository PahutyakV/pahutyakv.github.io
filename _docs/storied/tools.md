---
title: Author Tools
description: Storied author tools - story validation, search, statistics, autoplay playthroughs, proofreading export, Play From Here and the Play Mode path in the graph editor.
---

# Author Tools

Part of the [Storied documentation](index.md). Tools that help you find errors and evaluate a story before a player reads it. None of them change the story.

## Where to find them

The tools are built into the [graph editor side panel](editor.md#sidebar): the **Search**, **Problems** and **Stats** tabs (Statistics, Autoplay and Export Text for Proofreading are collapsible sections of the Stats tab). The problem counter in the toolbar (errors and warnings of the whole story, updated automatically) opens the Problems tab. **Ctrl+F** (Cmd+F on macOS) on the graph canvas opens Search.

At the top of the tools is the scope: **Whole Story** or a single chapter (graph). In any tab, clicking a result (a problem row, a search result, the **Show** button) opens the node in the graph editor: the right chapter, with the node selected and visible.

## Problems: story validation

The list of problems in the story or the selected chapter. It updates automatically after every change (the **Auto** toggle; **Refresh** checks manually). Filters: errors, warnings, notes (with counts) and problem kind.

**Errors**: the player gets stuck, sees broken text, or the story stops:

- a choice without options;
- a connection to a node that no longer exists; a Jump or Call to a nonexistent chapter or node;
- a Return that can be reached from the start of the story without a Call;
- an error in an expression: syntax, `random` in a condition, an empty expression;
- a condition, operation or variable field with a nonexistent (deleted) or unselected variable; a Switch without a variable;
- a "visited / chosen / unlocked" condition with a nonexistent node, option or ending;
- a markup error (in any language);
- a chapter without a Start; nodes of a class that no longer exists;
- a custom node without a handler (`StoryNodeHandler`): the story would stop on it.

**Warnings**: looks like an error, but the story works:

- a node that no path from the start of the story leads to; a chapter the story never enters;
- an output that leads nowhere (the story ends without an Ending node);
- an empty paragraph, an option without text, a deleted speaker, an Event without a key;
- translation markup that differs from the main text: different variables, a different number of `{if}`, different variation blocks. Such a translation shows the reader different facts, and `{seq}`/`{cycle}` switch by a position shared by all languages.

**Notes**:

- a story variable is not used anywhere (your code may read it, in which case everything is fine);
- untranslated and outdated texts: one row per node and language, listing the fields;
- an ending without a title.

The check looks at the story structure, not at variable values. What is unreachable because of logic (for example, an option whose condition can never be met) is shown by Autoplay.

## Search

Searches node names, Event node keys, option names and all texts: in the main language and, if the editor shows a translation (the language menu in the graph toolbar), in the translation too. Case-insensitive. The scope is the whole story or the selected chapter. Shows up to 500 results.

## Statistics

Chapters, nodes, paragraphs, choices and options, endings, word count and reading time of all text (200 words per minute). Words are counted as the reader will see them: without rich text tags and markup control constructs; a variable counts as one word. For a story with translations, you can pick a language.

**Shortest and longest path** from the start of the story to an ending, by the number of words read, with the paragraphs and choices along the path; the button with the ending title shows it in the graph. This is an estimate based on structure: conditions are not taken into account, each loop is counted once, and scenes called by a Call node are not included in the path length (their words are included in the total count).

## Autoplay: automatic playthroughs

Plays through the story many times with random choices, without presentation and without Play Mode. Conditions, variables and markup work the same as in the game; backgrounds, music, pauses and Event nodes complete immediately. 500 playthroughs of a small story take a fraction of a second.

| Field | Meaning |
|---|---|
| Playthroughs | The number of playthroughs. |
| Seed | The same seed gives the same playthroughs, so the report can be repeated after a fix. |
| Steps Per Playthrough | How many paragraphs and choices one playthrough can have before it is considered an endless loop. |
| Keep Progress | Off: every playthrough is a first reading. On: playthroughs share unlocked endings and changes to global variables, like one reader rereading the book (for "ending already unlocked" conditions). |

The report:

- **Endings**: each ending and how often it was reached; "never reached" means no playthrough found it. If an ending is connected but not reached, the cause is usually in the conditions.
- **Stuck in a loop**: playthroughs that did not reach an ending within the allowed number of steps, and the nodes they circled through.
- **Errors**: playthroughs that stopped with an error (for example, a choice with no available options).
- **Ended without an Ending node**: the story ended on a node with no continuation.
- **Options never chosen**: options of visited choices that were never chosen; "never available" means the option was never available, so its condition is probably never met.
- **Nodes no playthrough reached**: nodes that no playthrough reached.

Playthroughs are random: a small number of playthroughs may miss a very rare branch. Increase Playthroughs if you suspect such a branch.

## Proofreading: text for a proofreader

A single document with the story text in reading order: paragraphs with speakers, chapter titles, choices with numbered options (and unavailability hints), endings. Where the reader does not continue to the next line, there is a **§N** mark, and options and paragraphs show where they lead (`→ §4`, `→ §5 or §7 (depending on conditions)`). Nodes without text (variables, media, branching, transitions) are skipped. A Call leads into the scene text, and a Return shows "(back to where the scene was called)". Nodes that cannot be reached from the start of the chapter are placed at the end of the chapter under a separate subheading.

Texts are shown as the author wrote them, with markup, so the proofreader sees all variants. Pick a language: untranslated texts are shown in the main language with a mark such as `[UK?]`. The format is Markdown or plain text. **Export...** saves the file (UTF-8), **Copy to Clipboard** copies the text.

## Play From Here: play from any node

Right-click a node > **Play From Here...** opens a window with the story variables and global variables. Set the values to start with (changed values are bold; they are remembered until Unity is closed; **Reset Values** restores the defaults) and click **Play**. Unity enters Play Mode, and the scene's Story Player starts the story from this node. If Play Mode is already running, the story restarts immediately.

- The open scene must contain a Story Player (for example, the **Storied Book** prefab). If there are several, the one with this story plays.
- Visit counters start from zero.
- A test run does not write or delete the autosave, so "Continue" in the game stays as it was. Manual saves and progress (unlocked endings) work as usual.

For a quick text check without a scene, use the [story preview](preview.md) (**Preview From Here**).

## Path in Play Mode

While the story open in the graph editor is playing in Play Mode, the editor shows what is happening: the current node has an orange outline, visited nodes have a dimmer orange border, and traversed connections are drawn as orange lines. A new start of the story begins a new path. The **Follow Play** toggle in the toolbar (visible only in Play Mode) switches the editor to the chapter of the current node and keeps it in view.

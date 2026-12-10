---
title: Story Preview
description: Play through a Storied story right in the Editor without Play Mode or a scene - step back, change variables on the fly and see edits live.
---

# Story Preview in the Editor

Part of the [Storied documentation](index.md).

**Story Preview** lets you play through a story right after editing it: without entering Play Mode and without a scene. It uses the same execution core as the game, so conditions, variables, choices, transitions between chapters and text markup behave exactly the same.

## How to Open

The preview is built into the **Preview** tab of the graph editor's right panel, next to the canvas:

- **Preview** in the graph editor toolbar: the story from the beginning.
- Right-click a node, or **⋯** in the inspector > **Preview From Here**: the story from that node.
- Click the **Preview** tab: the story from the beginning, if the preview is not running yet.
- In the preview itself: **Start From > Story Start** or **Start From > Selected Node** (the node selected in the graph editor).

As a separate window: **⋯ > Open Preview in Window** or **Window > Storied > Story Preview**. The window has a Story field (any story) and a language menu. In the tab, the language comes from the graph editor's language menu.

## What the Window Shows

The text read so far, the actions below it, then the variables: in the graph editor tab the variables are at the bottom (you can drag the border), in the separate window they are on the right.

- **Paragraphs**: text with markup applied, the speaker name in the speaker's color, the paragraph illustration.
- **Choices**: option buttons. Unavailable options with the Show Disabled mode are shown disabled with a hint; hidden ones are not shown. The chosen option stays in the text as "→ text".
- **Chapters and page breaks**: the chapter title and a horizontal line.
- **Media**: text markers in square brackets: `[Background: …]`, `[Music: …]`, `[Sound: …]`, `[Effect: …]`, `[Wait 2 s]`, `[Event 'key']`. Illustrations are shown as images. Sounds, timers and events whose end the story waits for finish immediately in the preview.
- **Variable changes**: a small gray line, for example `gold = 10`.
- **Ending**: the title, type and text. If a node has no next node, the preview reports which node the story stopped at.
- **Errors** (for example, a choice with no available options): a red message with the node name.

Click any entry to open the graph editor on its node.

The language menu in the toolbar replays the story in the selected language with the same choices (see [Localization](localization.md#translation-in-the-editor)).

## Controls

| Action | Button | Key |
|---|---|---|
| Continue | **Continue** | Space or Enter |
| Choose an option | the option button | 1–9 |
| Step back | **Back** | Backspace |
| Start over | **Restart** | — |
| Show the current node in the graph | **Show Node** (in the tab: **Show**) | — |

**Back** returns to the previous paragraph or choice. Variables, visit counters and text variations (`{seq}`, `{cycle}`, `{shuffle}`, `{once}`) become exactly as they were. Random values repeat too.

**Restart** starts from the same place (the beginning of the story or the selected node) with the initial variable values.

## Variables on the Fly

The variables panel shows the current values of the story variables and global variables. A name is shown in bold if its value differs from the initial one. Change a value to test another branch: for example, give yourself more gold before a choice. The change becomes part of the playthrough: a **Back** to a step made before it undoes it.

If you start from a selected node, the variables have their initial values; set the ones you need in the panel.

## Editing During Preview

With **Live** enabled (the default), changes to the story appear in the preview immediately, and you stay at the same place: fix a paragraph's text and you see the new text. If an edit changed the path (for example, you deleted an option you had chosen), the preview stops where the playthrough no longer matches and reports how many steps were discarded.

Without **Live**, the message "The story was edited" appears with the **Replay** (apply the edits and stay at the same place) and **Restart** buttons.

## Highlight in the Graph Editor

While the preview is open, the node the story is currently on is outlined in green in the graph editor. With **Follow** (the default), the graph editor switches to the current node's chapter and scrolls to the node when it is off screen. Closing the preview window removes the highlight.

## Limitations

- Sound, music, backgrounds and effects are not played, only marked with text. The full book presentation with media is in Play Mode with a Story Player.
- Event nodes do not call your handlers from the scene: the preview only marks the event and moves on.
- Endings reached in the preview are not saved to the player's progress.
- Console warnings (for example, about a node with no next node) are repeated when the preview replays the playthrough after an edit or a step back.

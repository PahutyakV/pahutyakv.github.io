---
title: Overview
description: Storied is an interactive book and gamebook builder for Unity - a visual story graph editor plus a ready-made book reader for desktop, mobile and WebGL.
---

# Storied

Storied is an interactive book and gamebook builder for Unity. You assemble a story in a visual graph from paragraphs, choices, backgrounds, music, sounds, illustrations and effects, and a ready-made book reader presents it to the player on desktop, mobile and WebGL.

## Features

- Visual graph editor: create nodes by search or by dragging out a connection, edit text directly on the node, an Inspector with variable and speaker lists, copying between chapters, groups, comments, full Undo.
- The graph as a story tree: vertical and horizontal orientation with separate positions for each, automatic layout of the whole graph or a branch, collapsing branches, a minimap, a separate style for merges and loops. Smooth work with chapters of 1000+ nodes.
- Story preview right in the Editor, without Play Mode: from the start or from any node, step back, change variables on the fly, edits show up immediately, the current node is highlighted in the graph.
- Author tools: checking the whole story in one window (unreachable nodes, dead ends, broken transitions, conditions on deleted variables, markup errors and markup mismatches between languages, untranslated text) with one-click navigation to the problem; hundreds of automatic playthroughs that reveal endings unreachable due to logic and loops with no exit; search, statistics (words, reading time, shortest and longest path), text for a proofreader; playing in Play Mode from any node with preset variables and highlighting the path taken in the graph.
- Writing in text: the whole story is written in an ordinary text editor in a simple format (paragraphs, speakers, indented options, conditions, variables, transitions, endings, media commands), and the graph builds itself. Export the graph to text and import it back without losing Ids, translations, saves or node positions; errors with line numbers; a live link to the file imports it on every save; a single Undo.
- Stories with multiple chapters: each chapter is a separate graph asset.
- 18 node types: text, choices, branching, variables, background, music, sounds, illustrations, effects, pauses, pages, chapters, transitions, scenes with return (Call and Return: one scene can be called from anywhere and return back), calling your code, endings.
- `Bool`, `Int`, `Float` and `String` variables for a playthrough, and global variables shared between playthroughs.
- Expressions without scripts: `gold + 5`, `max(health - damage, 0)`, `courage >= 3 or (hasMap and not goldenSeed)`, `random(1, 6)` in operations, `{gold * 2}` in text. Renaming a variable does not break expressions.
- Conditions without scripts, including built-in ones: "node visited", "visited N times", "option already chosen", "ending already reached".
- Text markup: variable values, conditional fragments (`{if}`), variations for repeat visits (`{seq}`, `{cycle}`, `{shuffle}`, `{once}`), together with TextMeshPro rich text.
- A sample book in the package: "Pip and the Midnight Feast" - three chapters, seven endings, speakers, variables, conditions, markup, backgrounds, music, sounds and illustrations, plus the text source it is built from.
- A new book in a minute: the **New Book** wizard creates a story with a sample chapter and a scene with the book - press Play and read.
- A ready-made book reader (prefab): pages with page turning or a scrolling feed, long paragraphs split across pages, turning back to pages already read (tap the left edge, swipe, arrow key), a drop cap at the start of a chapter, text that appears letter by letter, word by word or with a fade, choices as buttons, a reading log, auto-advance, skipping text already read, a pause menu.
- Progress is never lost: autosave (chapters, choices, app going to the background), slots with date, chapter and a text excerpt, exact restoration together with the log, background and music, safe loading after the story is updated. JSON files by default or your own storage. Works on desktop, mobile and WebGL.
- Reader settings: text size and speed, music, sound and voice-over volume, reading mode, high contrast, turning off screen shake, flashes and the page turn animation - saved between sessions.
- Themes (ScriptableObject): colors, fonts, paper, windows and buttons, spacing, interface sounds. Eight ready-made themes: classic book, dark, minimal, high contrast, parchment, noir, terminal, storybook. The package includes the PT Serif, PT Sans and PT Mono fonts (Cyrillic and Latin, OFL license). A per-story theme and theme changes right in the story with the Effect node.
- Adaptive layout: separate layouts for portrait and landscape with automatic switching on rotation, choices at the bottom within thumb reach on phones, a limited line width on wide screens, an optional book spread with an illustration on the left, a safe area for notches and rounded corners.
- Replayability: an endings gallery ("found 3 of 7") and a map of the paths taken with untried branches.
- Atmosphere: backgrounds with smooth transitions and fades to black, music with smooth crossfades, sounds, paragraph voice-over, screen shake, flashes, fades, Animator triggers on scene objects, chapter covers. The background and audio components can be replaced with your own; sound goes to your Audio Mixer. Keyboard, gamepad, tap and the Android back button with any input system.
- Localization without third-party packages: translations in separate assets, exchange with translators through CSV (UTF-8, Excel), marking of outdated translations, per-language statistics, translating right on the nodes and in the Inspector. The reader switches languages on the fly; the device language is the default, with a fallback language for untranslated text. Voice-over and fonts per language, book interface text in the same tables.
- Speakers: a name with a color and an icon above the line.
- The Story Player component with a simple API (`Play`, `Continue`, `Choose`), events for your code, access to variables and calling your code from the story (UnityEvent or C# by key).
- Extension without changing the package code: custom node types (they appear in the node menu with their own category and color, get the standard Inspector, and work in the preview, automatic playthroughs and the game), custom presentation through `IStoryView`, custom save storage. Ready-made examples in the documentation.
- Clear errors instead of hangs: broken connections, a choice with no available options and infinite loops name the specific node.
- Safe updates: automatic format migration, data of nodes of unknown type is preserved, independent copies of chapters.

## Requirements

- Unity 6.0 or newer.
- Any render pipeline. No external packages required.
- For the book presentation: TextMeshPro Essential Resources (**Window > TextMeshPro > Import TMP Essential Resources**) and an EventSystem in the scene.

## Installation

Import the package from the Asset Store: **Window > Package Manager > My Assets > Storied > Download > Import**. Everything is installed into the `Assets/PahutyakV/Storied` folder. No project setup is needed.

## Quick Start

1. **Assets > Create > Storied > Story** creates a Story and its first chapter.
2. Double-click the Story to open the [graph editor](editor.md).
3. Add nodes (**Space** or right-click > **Create Node...**) and connect them from the Start node's output.
4. Drag the **Storied Book** prefab (`PahutyakV/Storied/Prefabs`) into the scene, select your story in the **Story** field and press Play (see [Book View](book-view.md)). The scene must contain an EventSystem.

To see a finished book first, open the sample scene `PahutyakV/Storied/Samples/Pip the Hamster` and press Play (see [Sample](samples.md)).

## Contents

- [Sample: Pip and the Midnight Feast](samples.md) - the sample book in the package: how to run it, what it demonstrates, how to change it through text.
- [Graph Editor](editor.md) - the window, canvas, nodes and connections, orientations, automatic layout, collapsing branches, minimap, Inspector, variables and speakers, copying, groups, comments, Undo.
- [Story Preview](preview.md) - the Preview tab of the graph editor and the Story Preview window: starting, controls, variables on the fly, edits during preview, the marker in the graph.
- [Author Tools](tools.md) - the Search, Problems and Stats tabs of the graph editor: story check, search, statistics, automatic playthroughs, text for a proofreader; Play From Here and the path in Play Mode.
- [Writing in Text](text.md) - the Storied text format: header, paragraphs and speakers, options, conditions and operations, transitions, endings, commands, tags; export, import and live link.
- [Story, Variables and Conditions](story.md) - assets, creation, variables and type conversion, conditions, operations, speakers, copying chapters, compatibility with updates.
- [Node Types](nodes.md) - the purpose and fields of each node.
- [Text Markup](markup.md) - variables in text, conditional fragments, variations, special characters, errors.
- [Book View](book-view.md) - the Storied Book prefab: how the player reads, reading modes, fields, changing the look, code, troubleshooting.
- [Saves, Settings and Progress](saves.md) - slots, autosave, story updates, reader settings, endings gallery, path map, where files are stored, custom storage, API.
- [Localization](localization.md) - story languages, the Languages tab, CSV, outdated translations, translating in the editor, language selection by the reader, voice-over, book interface text, language fonts, API.
- [Story Playback](player.md) - Story Player, control and events from code, custom presentation (`IStoryView`) with an example, Event nodes, errors, custom nodes: the class, the `[StoryNodeInfo]` attribute, the handler, renaming, code stripping.
- [Changelog](changelog.md) - what is new in each version.

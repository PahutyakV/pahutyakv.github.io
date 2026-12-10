---
title: Node Types
description: Reference for all Storied node types - Paragraph, Choice, Branch, Set Variable, media and effect nodes, Chapter, Jump, Call, Return, Event and Ending.
---

# Node Types

Variables, conditions and operations are described in [Story, Variables and Conditions](story.md).

How nodes run during play is described in [Playing a Story](player.md#how-a-story-runs). Every node has a stable internal identifier. A duplicated or pasted node gets a new one. Node outputs lead to other nodes in the same chapter. Loops are allowed, so the story can go back. A transition to another chapter is done by the **Jump** node.

All text the reader sees is stored in localized fields and is translated later without changes to the graph. Paragraph, option and ending text supports [markup](markup.md): `{gold}`, `{if hasKey}…{/if}`, `{seq: …|…}`.

Every node has an optional **Name** field, a short name for the author. Text uses it to check the playthrough history: `{if visited(Gate)}`. The name is case-insensitive. A choice option has its own **Name** field for `chosen(…)`.

## Start

The start of the chapter. One per graph, created together with the graph. One output.

## Paragraph

A paragraph of text. One output.

| Field | Description |
|---|---|
| **Text** | The paragraph text. Supports [markup](markup.md) and TextMeshPro rich text. |
| **Speaker** | An optional speaker: their name appears above the paragraph, and the text is styled as a line of dialogue. |
| **Illustration** | An optional illustration. |
| **Illustration Placement** | Before or after the text. |
| **Voice Over** | An optional voice-over that starts together with the text. Moving on cuts it off. If a choice comes right after the paragraph, the voice-over plays until the reader chooses. Auto-continue waits for it to end. |
| **Voice Over Translations** | Voice-over clips for other languages: a language and a clip. If there is no clip for the reader's language, the fallback language clip or **Voice Over** plays (see [Localization](localization.md#voice-over)). |
| **Wait For Voice Over** | The reader can continue only after the voice-over ends (for example, for an important line). |
| **Reveal** | How the text appears: **Default** (per the reader's setting), **Instant**, **By Letter**, **By Word**, **Fade In**. |

## Choice

Choice options for the reader. Each option has its own output.

| Option field | Description |
|---|---|
| **Name** | An optional name for the `chosen(…)` condition in markup. |
| **Text** | The option button text. Supports markup. |
| **Condition** | The option is available only when these conditions are met. An empty group means always available. |
| **When Unavailable** | **Hide** hides an unavailable option; **Show Disabled** shows it as inactive. |
| **Unavailable Hint** | A hint next to an inactive option, for example "Key required". |
| **Show Once** | After the option is picked, it is no longer offered in this playthrough. |

A node must keep at least one available option. If all options are hidden by conditions or already picked with **Show Once**, the story stops with an error because the reader has nowhere to go. It helps to have an option without conditions, such as "Move on".

## Branch

Branching without the reader's involvement.

| Mode | Outputs |
|---|---|
| **Condition** | **True** if the condition group is met, otherwise **False**. |
| **Switch** | By the value of **Switch Variable**: the output of the first **Case** whose value equals the variable, otherwise **Default**. |

The settings of the inactive mode are kept, so connections are not lost when you switch the mode back.

## Set Variable

One or more operations on variables, run in order. One output.

## Background

Changes the background. One output.

| Field | Description |
|---|---|
| **Kind** | **Image** or **Color**. |
| **Image** / **Color** | The new background image or color. |
| **Transition** | **Instant**, **Fade** (smoothly from the previous background), **Fade Through Black** (through a fade to black). |
| **Duration** | The transition duration in seconds. |

## Music

Background music. One output.

| Field | Description |
|---|---|
| **Action** | **Play** (smoothly replaces the current music with the new one), **Stop**, **Set Volume**. |
| **Clip** | The music for Play. |
| **Volume** | Volume from 0 to 1. |
| **Fade Duration** | The duration of the smooth transition in seconds. |
| **Loop** | Repeat the music. |

## Sound

A sound that plays once. One output.

| Field | Description |
|---|---|
| **Clip** | The sound. |
| **Volume** | Volume from 0 to 1. |
| **Wait For End** | Continue the story only after the sound ends. |

## Illustration

An illustration in the flow of text. The **Image** field. One output.

## Effect

A visual presentation effect. One output.

| Field | Description |
|---|---|
| **Effect** | **Shake Screen**, **Flash**, **Darken** (a brief darkening), **Animator Trigger**, **Change Theme**. |
| **Duration** | Duration in seconds. For Change Theme, the duration of the page fading in with the new theme. |
| **Intensity** | Effect strength from 0 to 1. |
| **Color** | The color of the flash or darkening. |
| **Animator Key** / **Animator Trigger** | For Animator Trigger: the key the Animator is registered under in the scene, and the trigger name. A story asset cannot reference scene objects directly, so the link goes through a key. |
| **Theme** | For Change Theme: the theme to switch to until the end of the playthrough (or until the next Change Theme). Empty means return to the story's theme. |
| **Wait For End** | For Shake Screen, Flash and Darken: continue the story only after the effect ends. |

Shake, flash and darkening are shown by the book view. The reader can turn off shaking and soften flashes in the settings. Change Theme is saved with the playthrough; if the reader has turned on the high-contrast theme, it stays until the reader turns it off (see [Book View](book-view.md#themes)). The Animator trigger fires in any view: add the **Story Animator Target** component with the same key to the object with the Animator (see [Playing a Story](player.md#background-music-sounds-and-voice-over)).

## Wait

A pause. One output.

| Field | Description |
|---|---|
| **Mode** | **Duration**: for a set time; **Until Continue**: until the reader continues. |
| **Duration** | The pause in seconds. |

## Page Break

A new page: clears the screen in page-by-page mode. One output.

## Chapter

The start of a chapter. One output. The story does not wait for the reader: the title (with the **Cover** image, if set) is shown and the text continues. In the book view, a chapter starts on a new page. To hold the chapter title screen, add a **Wait** node after Chapter.

| Field | Description |
|---|---|
| **Title** | The chapter title. |
| **Cover** | An optional image for the chapter title screen. |
| **Autosave** | Save the game automatically at the start of the chapter. |

## Jump

A transition to another node without a line across the whole graph. No outputs.

| Field | Description |
|---|---|
| **Target Graph** | The target chapter. Empty means the current chapter. |
| **Target Node** | The target node. Empty means the Start node of the target chapter. |

## Call

Play a scene and come back. A scene is an ordinary part of the graph that ends with a **Return** node. The story goes to the scene, and when it reaches Return, it continues from the Call output. This way one scene (a rest, checking your pockets, a dream) can be called from different places without copying it. One output.

| Field | Description |
|---|---|
| **Target Graph** | The scene's chapter. Empty means the current chapter. |
| **Target Node** | The first node of the scene. Empty means the Start node of the target chapter. |

A scene can call another scene. Nesting depth is up to 64 levels. Beyond that (for example, when a scene calls itself endlessly) the story stops with an error. A save inside a scene remembers where to return.

## Return

The end of a scene: the story returns to the **Call** node that called it and continues from its output. No outputs. Reaching a Return without a Call is an error: the story stops, and **Validate Story** warns about it in advance.

## Event

Calls your code. One output.

| Field | Description |
|---|---|
| **Event Key** | The key of a handler registered in the scene or from code. |
| **Argument** | Optional text for the handler, so one handler can serve several cases (for example, the key `achievement` with the argument `first_purchase`). |
| **Wait For Completion** | Continue the story only after your code reports completion, for example after a minigame. |

Handlers are connected with the **Story Event Listener** component or from code, see [Event node](player.md#calling-your-code-event-node). If there is no handler for the key, the story continues with a warning in the Console.

## Ending

The end of the story. Reached endings go to the endings gallery. No outputs.

| Field | Description |
|---|---|
| **Title** | The ending title. |
| **Type** | **Good**, **Bad**, **Neutral** or **Custom**. |
| **Custom Type** | The name of your own type, if Type = Custom. |
| **Text** | The ending text. |

## Groups and comments

Groups (a name and a color around several nodes) and comment notes exist only in the [editor](editor.md#copying-groups-comments) and do not affect the game in any way.

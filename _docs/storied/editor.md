---
title: Graph Editor
description: The Storied graph editor - build an interactive book visually with nodes, connections, chapters, auto layout, the inspector, the sidebar and Undo.
---

# Graph Editor

Part of the [Storied documentation](index.md). This page describes how to build a story in the visual editor. For what each node does, see [Node Types](nodes.md); for variables and conditions, see [Story, Variables and Conditions](story.md).

## Opening

- Double-click a **Story** asset (opens the start chapter) or a **Story Graph** asset (opens that chapter).
- Or click **Open in Graph Editor** in the Story or Story Graph Inspector.
- Or use **Window > Storied > Graph Editor**.

The window remembers the open chapter between Unity restarts.

An empty window (for example, one opened from the Window menu) shows the **start screen**: **New Book…** opens the new book wizard (see below), **Empty Story…** creates just a story with an empty first chapter in the selected folder and opens it right away. Below are the recently opened stories (or the project's stories if you have not opened any yet) and a **Documentation** button.

### New Book

**Window > Storied > New Book...** (or **New Book…** on the start screen) creates everything you need in one step, so you can press Play and read:

| Field | Description |
|---|---|
| **Title**, **Subtitle** | The book's title and subtitle on the title screen. File names are derived from the title. |
| **Cover** | The title screen cover. Optional. |
| **Language** | The language you write in (code: en, uk, de…). Translations are added later on the Languages tab. |
| **Theme** | The book theme. Remembered for the next book. To change it later, use the story's **Theme** field. |
| **Folder** | The folder in Assets for the story, the chapter and the scene. Created if it does not exist. |
| **Sample Chapter** | A first chapter with a short example: a chapter, paragraphs, a speaker, a variable with a condition in the text, a choice with a condition, two endings. When off, the chapter is empty. |
| **Create Scene** | A new scene with a camera (with an Audio Listener), the **Storied Book** prefab (with this story) and an EventSystem, saved next to the story and opened. If the current scene has unsaved changes, the wizard offers to save them first. |

After **Create Book**, the story opens in the graph editor. If the folder already contains a book with that title, the button prompts you to choose a different title or folder.

## Window

| Part | What it does |
|---|---|
| **Toolbar** | **☰** (hide or show the sidebar), the chapter menu (see [Chapters](#chapters)), **Frame All**, **Arrange**, the language menu (shows the translation on nodes and in the inspector, see [Localization](localization.md#translation-in-the-editor)), the problem counter, **Preview** (play through the story in the Preview tab), **▶ Play** (play the story from the beginning in Play Mode) and the **⋯** menu. |
| **⋯ menu** | **Orientation** (Vertical / Horizontal), **Minimap**, **Open Preview in Window** (preview in a separate window), **Select Graph Asset** (selects the chapter asset in the Project window), **Story Settings** (the story Inspector). |
| **Sidebar** (left) | The **Story**, **Search**, **Problems**, **Stats** and **Languages** tabs (see [Sidebar](#sidebar)). |
| **Canvas** | The chapter graph. |
| **Right panel** | The **Inspector** tab (fields of the selected node, comment or group, see [Inspector](#inspector)) and the **Preview** tab (play through the story next to the graph, see [Story Preview](#story-preview)). |

The **problem counter** shows the number of errors and warnings in the whole story, for example ⛔ 2 ⚠ 5, or **✓ No problems**. The story is validated automatically after every change, as soon as you pause for a moment. Clicking the counter opens the list in the sidebar's [Problems](tools.md) tab.

**▶ Play** enters Play Mode and starts the story from the beginning in the open scene. The scene needs a Story Player. If there is none, the editor offers **Add Storied Book**: the Storied Book prefab with this story is added to the scene (plus an EventSystem if the scene has none), and the game starts right away. This can be undone with a single Undo. To start from a specific node, right-click it > **Play From Here...**.

The tools and languages work only inside the graph editor. Only the preview can be opened as a separate window: **⋯ > Open Preview in Window** or **Window > Storied > Story Preview**. It opens as a tab next to the Unity Inspector (or next to the graph editor if the Inspector is closed). Drag the tab wherever you like: Unity remembers the location.

You can resize the panels by dragging their borders. The selected tabs and sidebar visibility are remembered. If the chapter contains nodes whose class no longer exists, a warning with the class name appears above the canvas (see [Broken Nodes](story.md#broken-nodes)).

## Canvas

| Action | How |
|---|---|
| Pan | Drag with the middle mouse button, or with the left button while holding **Alt** |
| Zoom | Mouse wheel (around the cursor) |
| Select | Click; **Shift** or **Ctrl/Cmd** + click to add or remove |
| Box select | Drag from an empty area |
| Move | Drag a node or comment; drag a group by its header, and it moves its nodes |
| Frame selection / graph | **F** / **A** (see below) |
| Go to another part of the graph | Click or drag on the minimap |
| Deselect | **Esc** or click an empty area |

**Frame All** (**A**) fits the graph in the window, but does not zoom out so far that the text becomes unreadable. A large graph is shown from the beginning (from the Start node) at a readable zoom level, and the rest is visible on the minimap. Press **A** again to see the whole graph; the next press returns to the beginning. A chapter is shown the same way when it is opened.

## Nodes

Creating nodes:

- Right-click the canvas > **Create Node...**, or press **Space**. A node search by name and category opens. The node appears under the cursor.
- Drag a line from a port to an empty area. The same search opens, and the new node is connected right away.

Custom node types (see [Custom Nodes](player.md#custom-nodes)) appear in the search automatically if the class is marked `[Serializable]` and has a public parameterless constructor. The category, name, color and description are set by the `[StoryNodeInfo]` attribute; without it, the node goes to the **Custom** category.

A node shows its icon and type, its name (if set) and a short summary: the paragraph text, the choice options, the variable and value, and so on. Markup in the preview is shown as written. A free port is a ring; a connected port is filled with its node's color.

Utility nodes (**Background**, **Music**, **Sound**, **Effect**, **Wait**, **Page Break** and **Set Variable**) are drawn compactly, on a single line: the type and a short summary, for example "Music  Play Music Night". Long chains of media nodes do not push the texts apart, and the graph is easier to read. The full content is visible in the hover tooltip and in the inspector. You can make your own node compact: `[StoryNodeInfo(Compact = true)]`.

**Paragraph text** can be edited directly on the node: double-click, then **Ctrl/Cmd+Enter** or click outside the field to save, **Esc** to cancel. Or use the **Text** field in the inspector.

The Start node is the chapter's entry point. It cannot be deleted or copied.

## Connections

- Drag from a node's output (bottom) to another node to create a connection. Each output leads to one node; a new connection replaces the old one.
- Drag from an input (top) to a node to connect that node's first free output.
- To reconnect a connection, drag it by the end near the input and release it on another node. Release it in an empty area to delete the connection.
- Click a line to select it, then press **Delete** to delete it. Or right-click the line > **Delete Connection**.

Choice has a separate output for each option (the output number matches the option number). Branch has **True**/**False**, or an output for each Switch value plus **Default**.

The line style shows its role in the story tree, reading from Start:

- **Solid**: the main path, by which a node is reached for the first time.
- **Thin, semi-transparent**: a branch merge, another path to a node that can already be reached another way.
- **Dashed**: a loop, a return to a node that came earlier on this path (for example, back to a choice). These lines go around the side of the graph.

## Orientation

**⋯ > Orientation** in the toolbar changes the direction of the story:

- **Vertical**: the tree grows downward. Node inputs are at the top, outputs at the bottom, and choices branch out to the sides.
- **Horizontal**: the story flows from left to right. Inputs are on the left, outputs on the right.

Each orientation has **its own node layout**. Rearranging nodes vertically does not change the horizontal layout, and vice versa. If an orientation has no layout yet, the graph is laid out automatically; nodes added while you were working in the other orientation are placed next to their neighbors. The node you were looking at stays in the same place on the screen.

The selected orientation is your personal editor preference: it is not stored in assets and does not change project files. The layouts themselves are stored in the chapter as soon as you change something in that orientation.

## Auto Layout

**L** or **Arrange** lays out the graph as a story tree in the current orientation:

- The path from Start goes down (or right) in layers, and choice options branch out in option order.
- A branch merge is placed below all the branches that lead into it.
- Loops do not break the tree: they are shown as dashed lines on the side.
- Lines cross as rarely as possible, and nodes do not overlap.
- Parts of the graph that cannot be reached from Start are placed alongside.

Start stays in place. **Shift+L** or the node context menu > **Arrange Branch** lays out only the **branch** of the selected node: the nodes that can be reached only through it. The node itself and the rest of the graph do not move. After laying out, you can move nodes manually; each layout can be undone with a single Undo.

## Collapsing Branches

To hide a part of the story you are not working on right now, collapse a branch: hover over a node or select it and click **−** in its header (or use the context menu > **Collapse Branch**). The nodes that can be reached only through this node are hidden; nodes shared with other branches (for example, an ending that several options lead to) stay visible.

A collapsed node shows **+N**, the number of hidden nodes. Click it to expand, or use the context menu > **Expand Branch** / **Expand All Branches**. Collapsing is stored in the chapter and can be undone. It does not affect the game.

Auto layout takes only visible nodes into account. After expanding, the hidden nodes appear in their places; press **L** to lay out the graph including them.

## Story Preview

**Preview** in the toolbar opens the **Preview** tab of the right panel and starts the story from the beginning; right-click a node or use the **⋯** menu in the inspector > **Preview From Here** to start from that node. Opening the tab when no preview is running also starts the story from the beginning. While the tab is visible, the node the story is currently on is outlined in green; switching back to the Inspector hides the highlight, but the playthrough is kept. Details: [Story Preview](preview.md).

Right-click a node > **Play From Here...** runs the story from that node in Play Mode, in the real scene, with the variable values you set. While Play Mode is running, the current node is outlined in orange and the path taken is highlighted; **Follow Play** in the toolbar keeps the current node in view. Details: [Author Tools](tools.md#play-from-here-play-from-any-node).

## Minimap

The bottom-right corner of the canvas shows an overview of the whole chapter with a frame around the visible area. Click or drag on the minimap to move the view there. The minimap appears only when part of the graph is outside the window; when the whole graph is visible, it hides and does not cover nodes. Turn it off completely with **⋯ > Minimap** in the toolbar.

## Chapters

The menu on the left of the toolbar shows `<Story> / <chapter>`. It contains:

| Item | What it does |
|---|---|
| Chapter names | Go to the chapter. A star ★ marks the start chapter, where a new playthrough begins. |
| **New Graph** | A new chapter `<Story> Chapter N` next to the Story asset, added to the story and opened right away. |
| **This Graph > Rename...** | Rename the current chapter (asset). **Enter** to apply, **Esc** to cancel. |
| **This Graph > Set as Start Graph** | Start new playthroughs from this chapter. |
| **This Graph > Move Up / Move Down** | The order of chapters in the menu and in the Story Inspector. |
| **This Graph > Remove...** | Remove the chapter from the story. The confirmation dialog offers **Remove from Story** (the asset stays and can be added again) or **Delete Asset** (the asset goes to the system trash). If Jump nodes from other chapters lead to this chapter, the dialog warns about it. The last chapter of a story cannot be removed. |
| **Story Settings** | Select the Story asset to open its [Inspector](story.md#story-inspector). |

The same actions are available on the sidebar's **Story** tab (see [Sidebar](#sidebar)) and in the Story Inspector. All of them except deleting the asset can be undone.

## Large Graphs

The editor is designed for chapters with a thousand or more nodes: off-screen nodes are not drawn, and when zoomed far out, only the colored node headers are shown instead of text. Opening a very large chapter may take a few seconds.

## Inspector

The **Inspector** tab of the right panel shows the fields of the selected node. Only the fields needed for the current mode are visible: for example, Branch in Switch mode does not show conditions, and Background with the Color type does not show the image field.

- **Header**: the node type in its header color, with the **Name (optional)** field below it: the node name for the graph, search and markup (`{if visited(Cellar)}`). Below that is a short description of the type. The **⋯** button on the right: **Preview From Here**, **Play From Here...**, **Frame in Graph**, **Duplicate**, **Delete**.
- **Main fields**: at the top, without a header. For a paragraph, these are **Speaker** and a multiline text field; for a choice, the options; for a background, the type and image.
- **Sections**: less frequently needed settings are grouped under headers that collapse on click. A paragraph has **Illustration** (**Image**, **Placement**), **Voice Over** (**Clip**, **Wait Until It Ends**, **Other Languages**) and **Display** (**Text Reveal**); a chapter has **Cover** and **Saving**; a background has **Transition**; music has **Volume**. A section where everything is at its default starts collapsed, and a changed one starts expanded. A collapsed section shows a summary on the right, for example "none", "default" or "lamp · After Text". Your collapsing is remembered until the end of the Editor session. Dependent fields appear only when they make sense: **Placement** when an image is selected, **Wait Until It Ends** when a voice-over is selected.
- **Choice options**: compact cards with a number, a text field and a summary line of the rules, for example "Always available" or "if gold >= 10 · hidden otherwise · once". Click the line to expand the option settings: **Conditions**, **When Unavailable**, **Hint**, **Show Once**, **Name**.
- **Lists** (choice options, operations, Switch cases, voice-over in other languages): cards with a number and a **⋯** menu (**Move Up**, **Move Down**, **Delete**); right-clicking the number opens the same menu. An empty list is a single line with a **+ option**, **+ condition** (and so on) button. A new item starts empty: a new option does not copy the text and connection of the previous one.
- **Conditions and operations**: summary lines, for example `gold >= 10`, `visited Cellar`, `gold += 5`. Click to expand a line for editing, **✕** to delete, right-click to move. If there are several conditions, **Pass When** appears: all or any.
- **Variables** are picked from a searchable list (story variables and global variables). The value field adapts to the type of the selected variable.
- **Speakers, chapters, nodes and options** for the "visited"/"chosen" conditions are also picked from a list.
- **Texts**: in translation mode, a translation field appears below the field, with its status and a **Mark Up To Date** button.
- An option's **Hint** (an explanation of why the option is unavailable) is shown only for the mode where an unavailable option is visible.
- Field labels are aligned in one column, as in the Unity Inspector.

With several objects selected, the **Group Selection** and **Delete** buttons are shown. With nothing selected, a chapter summary and tips are shown.

## Sidebar

The sidebar on the left has five tabs. **☰** in the toolbar hides it to make room for the graph.

| Tab | What it contains |
|---|---|
| **Story** | The story's chapters, variables, speakers and global variables (see below). |
| **Search** | Search by node names and texts. **Ctrl/Cmd+F** on the canvas opens this tab. |
| **Problems** | The story's errors and warnings; click one to open the node. |
| **Stats** | Statistics, automatic playthroughs (Autoplay) and text export for a proofreader, as collapsible sections of one tab. |
| **Languages** | Main and fallback language, translations with progress, adding a language, CSV export and import. |

Search, Problems and Stats are described in [Author Tools](tools.md), Languages in [Localization](localization.md#languages-tab). At the top of these tabs is the scope: **Whole Story** or a single chapter.

### Story Tab

This tab edits the story-wide data shared by all its chapters. The search field at the top filters chapters, variables and speakers to those whose name contains the entered text. The **Chapters**, **Variables**, **Speakers**, **Global Variables** and **Text** sections collapse when you click their header; next to the name is the count, and **+** adds a new item.

**Chapters**: a chapter row with a star (★ is the start chapter, clicking ☆ makes the chapter the start chapter) and the node count. Click to open the chapter, double-click to rename, right-click for **Open**, **Rename**, **Set as Start Chapter**, **Move Up / Move Down**, **Select Asset**, **Remove...** (as in the [Chapters](#chapters) menu).

**Variables**: a variable row shows the type icon (**int**, **bool**, **float**, **text**), the name, the default value and how many times the variable is used (conditions, operations and texts). Click to expand the fields: **Name**, **Type**, **Default**, **Notes** (a description for the author), and the **Find Usages** and **Copy {name}** buttons. Right-click: **Rename**, **Find Usages** (opens the Search tab with the variable name), **Copy {name}** (markup for the text), **Delete...**.

- The name must consist of letters, digits and `_`, must not start with a digit, must not be a markup keyword (`if`, `and`, `visited` and so on), and must not duplicate another story variable or global variable. An invalid name is not applied, and the panel explains why.
- **Renaming updates texts.** All `{oldName}` occurrences and references in `{if …}` in all chapters of the story are rewritten to the new name. Nodes reference the variable by Id, so they keep working even without this. Texts with a markup error are not changed; fix them manually.
- Changing the type converts the default value (see [Type Conversion](story.md#type-conversion)).
- **Deleting** shows how many nodes and texts use the variable. After deletion, those references become missing; the action can be undone.

**Speakers**: a speaker row shows the color, the name and the number of the speaker's lines. Click to expand **Name** and **Color**; right-click for **Rename**, **Find Lines**, **Delete...** (with the number of paragraphs where the speaker talks).

**Global Variables**: the global variables asset field and its variables (type, name, default value). The variables themselves are edited in the asset: clicking a row selects it. Renaming a global variable does not update texts.

**Text**: **Export…**, **Import…**, **Re-import**, **Open** and **Live link**: the story as a text file (see [Writing in Text](text.md)). The import result (the number of new, updated and deleted nodes, or errors with line numbers) is shown above the panel; click the message to hide it.

## Copying, Groups, Comments

| Action | How |
|---|---|
| Copy / Cut / Paste | **Ctrl/Cmd+C / X / V** or the context menu. Pastes under the cursor. |
| Duplicate | **Ctrl/Cmd+D** |
| Delete | **Delete** or **Edit > Delete** |
| Select all | **Ctrl/Cmd+A** |
| Group | Context menu > **Group Selection** |
| Remove from group | Context menu > **Remove From Group** |
| Comment | Context menu > **Create Comment** |
| Play through the story | **Preview** in the toolbar / node context menu > **Preview From Here** (Preview tab) |
| Play from a node in Play Mode | Node context menu > **Play From Here...** |
| Find in the story | **Ctrl/Cmd+F** (Search tab) |
| Validate the story | The problem counter in the toolbar or the **Problems** tab |
| Lay out everything / a branch | **L** or **Arrange** / **Shift+L** or **Arrange Branch** |
| Collapse / expand a branch | The **−** / **+N** button in the node header, or the context menu |

- Copied nodes get new Ids. Connections between the copied nodes are kept; connections to the rest of the graph are not. You can copy between chapters and stories.
- A group is a frame with a name and a color around several nodes; it moves together with them. Deleting a group does not delete its nodes. Change the name and color in the inspector or the context menu.
- A comment is a note on the canvas with text and a color; you can resize it by dragging the bottom-right corner.
- Groups and comments do not affect the game.

## Undo

Every action in the editor (creating, moving, connections, field changes, copying, groups, layout, collapsing branches, renaming variables) can be undone with a single **Ctrl/Cmd+Z** and marks the asset as changed. Save the project (**Ctrl/Cmd+S**) to write the changes to disk.

## Limitations of the Current Version

- Lines are drawn as smooth curves directly between ports: in a dense graph or after moving nodes manually, a curve may pass over a node.
- If a node's text got longer after layout, the node may overlap its neighbor; press **L**.
- Markup errors in texts are not yet highlighted in the editor; invalid text is shown to the reader as written, with a warning in the Console.

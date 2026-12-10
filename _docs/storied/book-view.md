---
title: Book View
description: The Storied Book prefab - a ready-made book reader with a title screen, page turning, themes, portrait and landscape layouts, a reading log, auto-advance and skip.
---

# Book View

The component that plays the story is described in [Story Playback](player.md).

The ready-made reader presents the story as a book on any screen, from a phone in portrait to an ultrawide monitor: a title screen with the title and cover, pages with a page number and a "next" marker or a scrolling feed, smoothly appearing text, choices as buttons, speakers above their lines, illustrations in the text, backgrounds with smooth transitions, music, sounds and voice-over, screen shake, flashes and fades, a reading log, auto-advance, skipping text already read, and a pause menu with save slots, reader settings, an endings gallery and a path map. Themes define the look, and portrait and landscape layouts define the arrangement. It works on desktop, mobile and WebGL, with any render pipeline and any input system.

## Requirements

- **TextMeshPro Essential Resources.** If you have not used TextMeshPro in the project yet, import them: **Window > TextMeshPro > Import TMP Essential Resources**. Without them the book text is not displayed, and a hint appears in the Console.
- An **EventSystem** in the scene (**GameObject > UI > Event System**). Both the Input Manager module and the Input System module work. Without an EventSystem the book does not react to clicks and keys, and a warning appears in the Console.

## Quick Start

The fastest way: **Window > Storied > New Book...** (or the **New Book…** button on the start screen of the graph editor). Enter a title, optionally a subtitle, a cover and a language, choose a theme and click **Create Book**. This creates a story with its first chapter (with **Sample Chapter** enabled, a short example: paragraphs, a speaker, a variable, a choice with a condition, two endings) and a new scene with the book prefab and an EventSystem. Press Play and the book is ready to read. Then rewrite the chapter in the graph editor, which opens automatically.

Manually:

1. Drag the **Storied Book** prefab (`PahutyakV/Storied/Prefabs`) into the scene.
2. On it, select your story in the **Story** field of the **Story Player** component.
3. Make sure the scene has an EventSystem and press Play.

The game opens with a title screen: the book title, the cover and the **Continue**, **New Game**, **Load**, **Settings** and **Endings** buttons. Set the title, subtitle and cover in the story Inspector, **Book** section (see [Story](story.md)). This is enough to build a gamebook from the prefab without a menu of your own.

The prefab already contains a Canvas, Story Player, Story Book View, Story Background Image (background), Story Audio Player (music, sounds, voice-over) and Story Screen Effects (effects), all connected. To control the story from code, use Story Player as usual (see [Story Playback](player.md)).

## How the Player Reads

| Action | Result |
|---|---|
| Click or tap on the page, **Enter**, **Space**, gamepad A button | If text is still appearing, show all of it. If the text is shown, continue. |
| Tap during voice-over | Interrupts it and continues. A paragraph with **Wait For Voice Over** waits for the voice-over to finish. |
| Option button | Makes the choice. Options appear right after the text that leads to them. With a keyboard or gamepad you can move between them with the arrow keys. |
| **Log** | The reading log of this playthrough: paragraphs with speakers, chapters, choices made, the ending. |
| **Auto** | Auto-advance. The pause after a paragraph depends on its length, and a voiced paragraph waits for the voice-over to finish. Stops at choices. |
| **Skip** | Fast-skips text the player has already read (including in previous playthroughs). Interrupts voice-over and does not wait for effects. Stops at new text, a choice or an ending. Any tap stops skipping. |
| Tap near the left edge of the page, swipe right, **←**, left on the gamepad | Turn back to previous pages (Pages mode). On the first page, a tap near the edge simply continues. At a choice, **←** from an option button also turns back. |
| Tap, swipe left, **→** on a previous page | Turn forward, up to the current page. |
| **Menu**, **Escape**, Android back button, gamepad B button | Pause menu. Pressing it again closes the topmost panel, the log or the menu. On a previous page, returns to the current page immediately. |

Pause menu: **Continue**, **Save**, **Load**, **Settings**, **Endings**, **Map** (if the author enabled the map), **Main Menu** (back to the title screen), **Exit** (if set). Saves, settings, the gallery and the map are described in [Saves, Settings and Progress](saves.md).

At an ending, the title, the ending text and a **Play Again** button for a new playthrough are shown.

At the bottom of the page there is its number (in Pages mode; counted from 1 from the start of the playthrough or from loading), an arrow that pulses gently when the story is waiting for a tap, and a "‹" marker on the left when there are previous pages. There is no arrow before choices, while text is appearing, during skipping or while a menu is open.

**Turning back.** Previous pages are read-only: they have no choice buttons and no "next" arrow, and the story waits until the reader returns (auto-advance and timers are paused). Pages are rebuilt from the reading log, together with illustrations, chapter title cards and the choices made, exactly as the reader saw them. Pages read before a save was loaded are also available: the book lays them out again from the nearest chapter. They have no page number at the bottom. Anything further back than the log holds (1000 lines by default, `player.Log.Capacity`) can no longer be opened. Scroll mode has no page turning: scrolling is enough there.

## Title Screen

When the scene starts, the book shows a title screen instead of starting the story right away.

| Button | What it does | When visible |
|---|---|---|
| **Continue** | Returns to the current playthrough or continues from the autosave (if the story has changed, from the start of the saved chapter). | There is a playthrough or an autosave. |
| **New Game** | A new playthrough. If there is progress, asks for confirmation first. | Always. |
| **Load** | Save slots to load from. | There is at least one save. |
| **Settings**, **Endings** | Reader settings and the endings gallery. | The corresponding panel exists; Endings only if the story has endings. |
| **Exit** | The same as **Exit** in the pause menu (**On Exit**). | **On Exit** has listeners. |

The title is the story's **Title** (if empty, the asset name), with an ornament and the **Subtitle** below it (author or subtitle; hidden if empty). The story's **Cover** fills the screen behind the card, preserving its aspect ratio; without a cover, the theme's **Background** color is visible. The reading buttons (Log, Auto, Skip, Menu) and the empty page are hidden on the title screen. Taps do not reach the story, and **Escape** returns to the playthrough if there is one.

The **Main Menu** button of the pause menu first writes an autosave (if the player's **Autosave** is enabled), so **Continue** resumes from the same place even after the game is restarted.

To turn off the title screen, clear **Show Title Screen** in Story Book View. The story is then started by the player's **Play On Start**, as before. If you start the story yourself (your own code, **Play From Here** in the graph editor), the title screen is not shown.

## Reading Modes

- **Pages** (default): text fills the page. A new page starts at a Page Break node, at a Chapter node and when the next paragraph does not fit. A paragraph longer than a page (or the first paragraph under a chapter title, if at least three lines are left below it) is split by lines: the part that does not fit moves to the next page, and a tap turns to it. The old page turns over: the sheet folds toward the spine and reveals the new one. The reader can replace page turning with a smooth fade by turning off **Page Turn** in the settings.
- **Scroll**: text accumulates in a single scrolling feed. Page Break and Chapter draw a separator. Up to **Max Scroll Entries** items stay on screen; older ones are available in the log.

## Background, Sound and Effects

- The **background** fills the whole screen behind the page and preserves the image's aspect ratio (cropping the edges). Transitions: instant, a smooth crossfade from the previous background, through a fade to black. Until the first Background node, the theme's **Background** color is visible. The sheet under the text is slightly transparent, so the background shows through only a little and the text stays readable.
- **Music, sounds, voice-over**: the **Story Audio Player** component on the prefab. To route sound to your Audio Mixer, fill in its **Music Output**, **Sound Output** and **Voice Output** fields (see [Story Playback](player.md#background-music-sounds-and-voice-over)).
- **Screen shake** moves the whole "table" (the background and the page), while a **flash** and a **fade** cover the screen beneath the buttons and menus.
- A **chapter cover** (**Cover** of the Chapter node) is shown above the chapter title.

You can substitute your own background and audio components for the standard ones in the **Background** and **Audio** fields of the Story Player component.

## Field by Field: Story Book View

At the top of the component's Inspector are the settings the author changes (the fields below). References to the prefab parts are grouped in the collapsed **Prefab Parts** section; its header shows how many of them are empty.

| Field | Description |
|---|---|
| **Player** | The Story Player whose story the book shows. If empty, the player on this object or higher in the hierarchy, otherwise the first one in the scene. If the player has no View set, the book assigns itself. |
| **Reading Mode** | Pages or Scroll (see above). |
| **Reveal Style** | How text appears: **Instant**, **By Letter**, **By Word**, **Fade In**. A Paragraph node can set its own style in the **Reveal** field; **Default** on the node means this setting. |
| **Letters Per Second**, **Words Per Second** | Reveal speed by letter and by word. |
| **Fade Duration** | Duration of the paragraph fade-in, in seconds. |
| **Auto Advance** | Auto-advance from the first paragraph. The player toggles it with the **Auto** button. |
| **Auto Advance Delay**, **Auto Advance Per Character** | The auto-advance pause: a base value plus a value per character of the paragraph, in seconds. |
| **Skip Unread Text** | Skipping also goes through unread text (up to a choice or an ending). If off, skipping stops at new text. |
| **Skip Interval** | The pause between paragraphs while skipping, in seconds. |
| **Max Scroll Entries** | How many items remain in Scroll mode. |
| **Page Turn Duration** | Duration of the page turn (or fade-in) of a new page, in seconds. 0 means no animation. |
| **Page Back** | The reader can turn back to previous pages (Pages mode). Enabled by default. |
| **Theme** | The book theme (see [Themes](#themes)). The story theme and the Change Theme effect take precedence. |
| **High Contrast Theme** | The theme the reader enables with the **High Contrast** toggle in the settings. It overrides any other theme. If empty, the toggle is hidden. |
| **Portrait Layout**, **Landscape Layout** | Layouts for a screen taller than it is wide and wider than it is tall (see [Portrait and Landscape](#portrait-and-landscape)). |
| **Show Title Screen** | Show the title screen when the scene starts (see [Title Screen](#title-screen)). If off, the story is started by the player's **Play On Start**. |
| **On Exit** | What the **Exit** button of the pause menu does, for example loading your main menu scene. With no listeners the button is hidden. |

The **Prefab Parts** section contains references to the parts of the prefab: **Layout** (the column, the left page of the spread, the choice dock, **Effects** - the screen shake, flash and fade component, if empty these effects are skipped; **Continue Indicator**, **Page Number** and **Page Back Indicator** - the "next" arrow, the number and the "‹" marker in the page footer), **Title Screen** (the **Story Title Screen** component; if empty, there is no title screen), **Templates**, **Controls**, **Log**, **Pause Menu** (including **Title Screen Button**, the **Main Menu** button) and **Panels**. In the ready-made prefab they are already set; change them only when you build your own book layout. Any panel can be removed from the **Panels** field: its button in the menu is then hidden (Save and Load depend on **Slots Panel**).

## Themes

A theme is a **Book Theme** asset (**Assets > Create > Storied > Book Theme**). It defines:

| Group | Fields |
|---|---|
| **Fonts** | **Body Font** (book text), **Heading Font** (chapter, ending and panel titles), **Interface Font** (button labels). If empty, the template font is used. **Language Fonts**: custom fonts for specific languages (see [Localization](localization.md#language-fonts)). |
| **Colors** | **Paper** (the sheet under the text; lower opacity lets the background show through more), **Panel** (windows), **Text**, **Secondary Text** (hints, separators), **Heading**, **Accent** (a choice made, slider fill, the mark of an enabled toggle), **Button**, **Button Text**, **Shade** (dimming under windows), **Background** (the screen color before the story's first background). |
| **Shapes** | **Paper**, **Panel** and **Button** sprites. A sprite with a border stretches like a frame; without a border it tiles like a paper texture. If empty, a rectangle. Ready-made sprites are in `PahutyakV/Storied/Sprites` (see below). |
| **Spacing** | **Paragraph Spacing**, **Page Padding** (text margins from the edges of the sheet), **Choice Spacing**. |
| **Chapter Start** | **Initial Letter**: the first letter of the first paragraph after a chapter title is larger, bold and in the **Accent** color (a drop cap); **Initial Letter Size**: how many times larger. |
| **Sounds** | **Button Sound** (pressing buttons and toggles), **Page Turn Sound** (a new page in Pages mode), **Sound Volume**. They play through the sound channel of Story Audio Player at the reader's **Sounds** volume. |

Ready-made themes in `PahutyakV/Storied/Themes`:

| Theme | Look | Fonts |
|---|---|---|
| **Classic Book** | Default in the prefab: a cream sheet on a warm background, drop cap. | PT Serif |
| **Dark** | A dark sheet, light text, drop cap. | PT Serif, buttons PT Sans |
| **Minimal** | No rounding or shadows, a white sheet. | PT Sans |
| **High Contrast** | Black background, white text, yellow buttons. | PT Sans |
| **Parchment** | Old parchment with ragged edges and stains on a dark brown background, drop cap. | PT Serif |
| **Noir** | A light sheet with a double frame on a black background, red accent, sharp corners, drop cap. | PT Serif, headings and buttons PT Sans |
| **Terminal** | Green text on a black screen with a glowing frame, amber accent. | PT Mono |
| **Storybook** | A children's book: large rounding, yellow outlined buttons on a light blue background, drop cap. | PT Sans |

The fonts are in `PahutyakV/Storied/Fonts`: PT Serif (regular, bold, italic), PT Sans (regular, bold) and PT Mono, all with Cyrillic and Latin, under the SIL Open Font License (`OFL` files next to them; the fonts can be used and shipped in commercial games). Their TextMeshPro assets are dynamic: glyphs are added to the atlas when they first appear in text, and the atlas is cleared before a build, so nothing unnecessary ends up in the build. For languages with other scripts (Japanese, Chinese, Arabic…) assign your own font in the theme's **Language Fonts**.

The sprites in `PahutyakV/Storied/Sprites` are white and gray, and the theme gives them color, so they fit any palette:

| Sprite | Where |
|---|---|
| **Page** | The sheet under the text, the left page of the spread, the title screen card, the page turn sheet. Rounded corners, slightly darker edges and a soft shadow. The shadow lies in a transparent margin around the edges (20 units), so the page content is inset by this width. |
| **Parchment Page**, **Noir Page**, **Noir Button**, **Terminal Page**, **Terminal Button**, **Storybook Page**, **Storybook Button** | Sheets and buttons of the Parchment, Noir, Terminal and Storybook themes (with the same 20-unit margin). |
| **Panel** | Menu and panel windows: like Page, with a thin inner frame. |
| **Button** | Buttons, choice options, slots. A light gradient, an outline and a small shadow. |
| **Ornament** | The separator under chapter, window and book titles; the Scroll mode separator. |
| **Icon Log**, **Icon Auto**, **Icon Skip**, **Icon Menu**, **Icon Continue** | Icons of the top buttons and the "next" arrow. |

To replace a shape, assign your own sprites in the theme (**Shapes**) or on the corresponding Images in a Prefab Variant.

Which theme applies:

1. **High Contrast Theme**, if the reader enabled **High Contrast** in the settings;
2. otherwise the theme of the last Effect node with **Change Theme** in this playthrough;
3. otherwise the story's **Theme** field;
4. otherwise the **Theme** field of Story Book View.

A theme changes the look immediately, including the text already on the page. A theme change made by an effect is saved with the playthrough and restored on load.

Which parts of the book the theme colors is decided by the **Story Theme Element** component with the **Role** field (Paper, Panel, Text, Secondary Text, Heading, Accent, Button, Button Text, Shade). In the prefab it is already on all the relevant graphics. Add it to your own templates or panels so the theme colors them too. Without it, a graphic keeps its own color (this is done, for example, with the speaker name: it has the speaker's color).

## Portrait and Landscape

The book picks a layout based on the screen's aspect ratio and switches it when the device is rotated or the window is resized. A layout is a **Book Layout** asset (**Assets > Create > Storied > Book Layout**):

| Field | Description |
|---|---|
| **Reference Resolution**, **Match Width Or Height** | Canvas Scaler settings for this orientation. |
| **Font Scale** | A multiplier for the book text size (the reader's text size is applied on top). |
| **Max Column Width** | The maximum width of the text column: on a wide screen, lines are not stretched. |
| **Column Margin** | The minimum margin of the column from the left and right edges of the safe area. |
| **Top Margin**, **Bottom Margin** | Column margins at the top (room for the Log, Auto, Skip and Menu buttons) and at the bottom. |
| **Dock Choices** | Choice buttons at the bottom of the page, within thumb reach, with the text scrolling above them. If off, choices appear right below the text. |
| **Spread** | A spread: two pages side by side, illustrations and chapter covers on the left, text on the right. It opens only when both pages fit with a width of at least **Min Page Width**; otherwise a single column is used. |
| **Min Page Width**, **Spread Gap** | The minimum width of a spread page and the gap between the pages. |

Ready-made layouts in `PahutyakV/Storied/Layouts`:

- **Portrait**: full-width text, 25% larger, choices at the bottom;
- **Landscape**: a centered column up to 1000 units wide, background at the sides;
- **Landscape Spread**: like Landscape, but with a spread when there is room. Assign it to **Landscape Layout** if your book has many illustrations.

**Safe area.** Pages, the top buttons and windows stay clear of camera notches, rounded corners and the gesture bar (the **Story Safe Area** component on the **Safe Area** and **HUD** objects). The background and dimming still fill the whole screen. Menu and panel windows (the **Story Fit Width** component) keep their width and narrow down on a narrow screen.

## Accessibility

In the reader settings (see [Saves, Settings and Progress](saves.md#reader-settings)):

- **High Contrast**: a high-contrast theme over any story theme;
- **Screen Shake**: when off, screen shake effects are skipped;
- **Flashes**: when off, flashes are replaced with a faint, slow glow;
- **Text Size** up to 140%: the page and choices are re-laid out rather than cut off.

## Customizing the Look

Colors, fonts, sprites and spacing are easiest to change with a theme (see above). The rest of the look is defined by templates in the prefab's **Templates** object (disabled): **Narration** (a paragraph), **Speech** (a speaker's line), **Chapter** (cover, title and ornament), **Image**, **Separator** (ornament), **Choice Made**, **Ending**, **Message**, **Choice** (an option button with an accent bar on the left), **Log Entry**, **Save Slot**, **Ending Entry**, **Map Node**, **Map Label**. The panels (**Title Screen**, **Slots Panel**, **Settings Panel**, **Endings Panel**, **Map Panel**, **Dialog**) are ordinary uGUI objects on the root Canvas. The page footer (**Footer**: **Page Number**, **Continue Mark** and **Page Back Mark**) is in the column below the text. Change sizes, alignment and structure as in any uGUI; the colors of graphics with **Story Theme Element** are set by the theme. The **Book Entry** component on each template specifies which text, image or button the book fills in. Any of its references can be left empty, and the book skips it.

To change the look without modifying the file from the asset, create a Prefab Variant of **Storied Book** and edit it. Asset updates then will not overwrite your changes.

A speaker is shown above their line: the name in the speaker's color, an icon (if set) and a colored bar next to the text. The color and icon are set in the story's speaker list.

## Code

```csharp
using PahutyakV.Storied.UI;

book.ReadingMode = ReadingMode.Scroll;
book.Theme = darkTheme;         // book theme; the story theme and effects take precedence
StoryBookTheme shown = book.ActiveTheme;
bool portrait = book.IsPortrait; bool spread = book.IsSpread;
book.RevealStyle = RevealStyle.ByWord;
book.AutoAdvance = true;
book.Skipping = true;           // does not turn on at a choice or an ending
book.OpenMenu(); book.OpenLog();
book.ShowTitleScreen();         // title screen over the page (with autosave); HideTitleScreen() to go back
bool onTitle = book.IsTitleScreenOpen; int page = book.PageNumber;   // page number on screen
book.PageBack(); book.PageForward(); // false when there is nowhere to turn
bool earlier = book.IsPagedBack;     // a previous page is on screen
book.PageBackEnabled = false;        // disallow turning back
book.ExitRequested += () => SceneManager.LoadScene("Main Menu");

foreach (StoryLogEntry line in book.Log.Entries) { … }   // log of the current playthrough (kept by Story Player)
// line.Kind: Paragraph, Choice, Chapter, Ending or Illustration (an image without text; line.NodeId is the node that showed it)
book.SlotsPanel.Open(saving: true);  // or SettingsPanel.Open(), EndingsPanel.Open(), PathMapPanel.Open()
book.Dialog("Quit to menu?", "Quit", QuitToMenu, "Cancel");
book.CloseAll();
```

`Tap()` and `Cancel()` do the same as a tap on the page and Escape. You can call them, for example, from your own button. `IsOverlayOpen` means the title screen, the menu, the log or a panel is open (taps then do not reach the page).

Language: `book.Language` is the language currently shown; `book.GetInterfaceText(key)` and `book.FormatInterfaceText(key, args)` return interface text in the current language; `book.ApplyLanguage()` refreshes all **Story Interface Label** components (for example, after you have added your own panel from code). The language is changed by the **Language** button in the settings or by `player.SetLanguage` (see [Localization](localization.md)).

Custom panel: inherit from `StoryBookPanel`, put it on the book's Canvas and open it with `book.OpenPanel(panel)`. Cancel closes it, just like the standard panels.

## Current Limitations

- Turning back re-lays out pages using the current column size. If the text size or screen orientation changed between reading and turning back, a previous page may turn out longer than the screen.
- Continuing from a save shows the place where the reader stopped (for example, a choice) and above it up to six of the latest log lines from the same segment (after the last choice, not above the chapter title), as many as fit on the page. A paragraph longer than the free space is not restored; it is in the log.
- A long paragraph is split into pages only in Pages mode; in Scroll mode it scrolls.
- The reader's text size and the layout's Font Scale change the text of the page and choices, but not the labels of menus and panels.
- Path map colors are set in the **Story Path Map Panel** component, not by the theme.
- A theme change made by an effect shows the page with a fade-in rather than a smooth color transition.

## Troubleshooting

| Symptom | Cause and solution |
|---|---|
| Text is not visible, the Console shows "TextMeshPro Essential Resources are not imported" | Import **Window > TextMeshPro > Import TMP Essential Resources** or assign your own font to the template texts. |
| The book does not react to clicks and keys, the Console shows "The scene has no EventSystem" | Add **GameObject > UI > Event System**. |
| Escape or Android back does not open the menu | If you assigned your own actions asset to the Input System module, make sure the UI **Cancel** action is bound to Escape (it is by default). |
| The book does not fill the whole screen or the page is offset | **Story Safe Area** is designed for a full-screen Canvas in **Screen Space** mode. |
| The theme does not change the color of my graphic | Add **Story Theme Element** with the needed role to it. To have the theme change only the text font while keeping your color, enable **Font Only** on it. |
| There is no High Contrast toggle | Fill in **High Contrast Theme** in Story Book View. |
| The story does not start | Check the **Story** field and **Play On Start** in Story Player, or call `player.Play()`. |

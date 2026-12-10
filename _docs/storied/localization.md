---
title: Localization
description: Translate a Storied story into several languages without changing the graph - translation assets, CSV exchange with translators, voice-over, interface labels and fonts per language.
---

# Localization

Part of the [documentation](index.md). A story can be translated into several languages without changes to the graph. You write text in the main language as usual. Translations live in separate assets, one per language. Exchange with translators goes through CSV. The reader picks a language in the book settings and can change it at any time, even in the middle of a scene.

No third-party packages are required: Storied does not use the Unity Localization package.

## What gets translated

- The book title and subtitle (the **Book** section of the story Inspector), paragraph texts, choice options and their hints, chapter titles, ending titles, texts and custom types, speaker names.
- Paragraph voice-over: a separate clip for each language.
- Book presentation labels: buttons, settings, slots, the endings gallery, the path map, dialogs.
- Fonts: a separate TextMeshPro font per language is set in the theme.

Nothing needs to be registered manually. Every text field automatically gets a key bound to the Id of the node, option, speaker or the story itself (the book title). The key does not change when you edit the text, rename the node or move it. A copy of a node (duplicate, paste) gets new keys, so its translation starts from scratch.

## Quick start

1. Open the **Languages** tab of the graph editor side panel (or use the **Open Languages in Graph Editor** button in the Story Inspector).
2. Check **Main Language**, the language the texts in the editor are written in. The language is picked from a list ("UK  Українська", "DE  Deutsch"…); a language not in the list is added with the **Other code...** item, where you can enter any code (`pt-br`, `sr-latn`…).
3. Pick a language in the list next to **Add Language** and click the button. A translation asset appears next to the story, for example `My Story DE.asset`.
4. **Export CSV...**: save the file and give it to the translator. It can be opened in Excel, Google Sheets or LibreOffice.
5. Load the returned file with the **Import CSV...** button. The window shows a report.
6. Run the book and switch the language in **Settings > Language**.

## Languages tab

These fields are in the **Languages** tab of the graph editor side panel (for the story open in the editor). The preview language in the editor is chosen with the language menu in the toolbar (see [Translation in the editor](#translation-in-the-editor)).

| Part | What it does |
|---|---|
| Summary | The number of texts and the translation percentage of each language: "120 texts. EN 100%, DE 82%". |
| **Main Language** | The language of the texts in the graph. |
| **Fallback Language** | The language the reader sees when a translation is missing (see [Which language the reader sees](#which-language-the-reader-sees)). The list contains the main language and the translation languages. |
| **Translations** | Translation languages with the percentage, the number of translated texts and the number of outdated ones. **Select** selects the translation asset. **Remove** removes the language from the story; the asset stays in the project and can be added again. |
| **Add Language** | A language from the list (or **Other code...**). The button creates a translation asset next to the story and adds the language. A language the story already has cannot be added twice. |
| **Export CSV...**, **Import CSV...** | Exchange with translators (see below). |

A translation asset (**Story Translation**) can be renamed or moved to another folder: the story references the asset, not its path. The language is stored in the asset itself.

## CSV

### Format

```
key,context,uk,en
3f2a…/text,"Chapter 1 / Paragraph / text / speaker: Оповідач",Ніч була тиха.,The night was quiet.
8c1d…/text,"Chapter 1 / Choice / option 1",Чекати ранку,Wait for morning
ui/menu,Top bar button that opens the pause menu,Меню,Menu
```

- **key**: the text key. Do not change it.
- **context**: where the text is: the chapter, node type and name, field, speaker, option number. An outdated translation is marked, for example "[outdated: en]".
- **Main language column**: the text from the graph, for reference.
- **One column per translation language.**
- Rows with `ui/…` keys come next: the book presentation labels.

The file is saved in UTF-8 with BOM, so Cyrillic, CJK and other scripts open correctly in Excel. Commas, quotes and line breaks in the text are escaped according to the CSV standard. The translator must leave markup (`{gold}`, `{if …}`, `<b>`) as is. Empty texts are not exported.

### Import

- Columns are recognized by their header; order does not matter. Remove a column to leave that language unchanged.
- A column for a new language creates a translation asset and adds the language to the story.
- An empty cell does not erase an existing translation: you can import a partially translated file.
- The main language column does **not change** the story texts: those are edited in the graph. For `ui/…` rows it replaces the built-in English labels (see [Book labels](#book-labels)).
- Files saved by Excel with a semicolon as the separator are read too.
- Import is a single Undo step.

The report after import:

- **Changed**: rows where the translation changed (with context).
- **Unknown keys**: keys that are not in the story: the node was deleted or the file belongs to another story. Such rows are skipped. `ui/…` keys are always accepted, so you can add your own rows for your own labels.
- **Missing keys**: story keys that are not in the file: texts added after the export.

## Outdated translations

A translation remembers which main text it was made from. If you change the text in the graph, the translation is marked as outdated:

- in the Languages tab: the "outdated" counter;
- in the CSV: "[outdated: de]" in the context;
- in the editor: the `[DE outdated]` mark.

The reader keeps seeing the outdated translation until it is updated. The mark is cleared when the translation changes (by import, in the Inspector or on the node). If a change to the main text does not affect the translation (for example, a typo was fixed), click **Mark Up To Date** in the Inspector. Importing the same translation again does not clear the mark.

## Translation in the editor

The language menu (**EN**, **UK**…) is in the graph editor toolbar and in Story Preview. The selected language is shared by all windows.

- **Nodes** show the translation. `[DE?] text`: there is no translation, the main text is shown. `[DE outdated] text`: the translation is outdated.
- **The Inspector** shows a translation field under each text field, with its state and a **Mark Up To Date** button.
- **Double-clicking a paragraph** edits the translation, not the main text.
- **Story Preview** plays the story in the selected language. After a language change, the playthrough is replayed with the same choices.

All translation edits go through Undo.

## Which language the reader sees

1. The language selected in **Settings > Language**. Until the reader selects anything, the device language.
2. If the story does not have that language, its regional variant (`pt-br` → `pt` and vice versa), otherwise the **Fallback Language**.
3. An individual text without a translation is shown in the **Fallback Language**, and if it is missing there too, in the main language.

Example: a story in Ukrainian with an English translation, Fallback Language `en`. A German reader sees English, a Ukrainian reader sees Ukrainian.

The **Language** button in the book settings cycles through the story languages and shows their names in their own language ("Deutsch", "Українська"). A single-language story has no such button. The reader's choice is saved together with the other settings.

After a language change, the current paragraph, choice options or ending are redrawn in the new language immediately. The story does not shift: text variations (`{seq}`, `{shuffle}`) stay the same. The log keeps text in the language it was read in. The voice-over of the current paragraph switches to the clip for the new language. A save made in one language continues in another.

## Voice-over

The Paragraph node has a **Voice Over Translations** list: a language and a clip. **Voice Over** is the main language clip. If there is no clip for the reader's language, the Fallback Language clip plays, and without it, the main one.

## Book labels

The labels of the Storied Book prefab (Log, Menu, Settings, Save, New Game, Main Menu…) have `ui/…` keys and are translated in the same tables and CSV. The built-in texts are in English.

- To translate the labels, fill in the `ui/…` rows in the language column.
- If the main language of the story is not English, enter the labels in the main language column. Readers of the main language then see them in their language, and English readers in English.
- Your own label on your own button: add the **Story Interface Label** component to a TextMeshPro text and set the **Key**, for example `ui/credits`. Add a row with this key to the CSV. Until a translation exists, the text entered in TextMeshPro is shown.

## Language fonts

The theme (**Book Theme**) has a **Language Fonts** list: a language and the **Body**, **Heading** and **Interface** fonts. An empty field means the theme's general font for that role. An entry for `zh` also applies to `zh-hans` and `zh-tw`. Example: a font with ideographs for `ja`, and the theme font for all other languages.

Storied does not ship fonts. For languages your font does not cover (CJK, Arabic, Devanagari), create a TMP Font Asset with the required characters or add fallback fonts.

## Code

```csharp
player.SetLanguage("de");      // reader language; "" means the device language
string shown = player.Language;            // the language currently shown (taking Fallback Language into account)
string asked = player.RequestedLanguage;   // the language that was requested
player.LanguageChanged += OnLanguageChanged;
AudioClip clip = player.GetVoiceOver(paragraphNode);

story.MainLanguage; story.FallbackLanguage;
var languages = new List<string>(); story.GetLanguages(languages);   // main + translations
story.ResolveLanguage("pt-BR");            // which language such a reader will see

book.GetInterfaceText(StoryInterfaceText.MENU);   // book label in the current language
```

The book presentation passes the language from the reader's settings to the player by itself. If you build your own presentation (`IStoryView`), texts already arrive translated. On `LanguageChanged`, the player shows the current page again (`ClearPage`, the paragraph, choices or ending).

A custom node with text: override `CollectTexts` and show the text through `runner.GetText(text, Id, "field")` with the same field name. The text then goes into the CSV and gets translated (see [Custom nodes](player.md#custom-nodes)).

## Limitations

- Per-language illustrations are not supported.
- Right-to-left languages: texts and fonts work, but the book layout is not mirrored.
- A translation must keep the number of variants in `{seq}`, `{cycle}`, `{shuffle}`: the variant is picked by an index shared by all languages.
- A copy of a chapter or node starts without a translation.
- Label sizes in windows do not adapt to the translation length. Check long languages (German, Ukrainian) in your panels.

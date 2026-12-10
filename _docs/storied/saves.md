---
title: Saves and Progress
description: How Storied books save automatically and to slots, remember reader settings, keep endings and taken paths between playthroughs, and how to use custom save storage.
---

# Saves, Settings and Progress

Book presentation: [Book View](book-view.md). Story Player: [Story Playback](player.md).

The reader never loses progress: the book saves automatically and to slots, reading settings are remembered between sessions, and unlocked endings and taken paths persist across new playthroughs. All of this works out of the box in the **Storied Book** prefab, with no code.

## Saving and Loading

In the pause menu:

- **Save**: six slots. Each shows the date, the chapter and the beginning of the text where the reader stopped. Overwriting an occupied slot asks for confirmation. The button is disabled after an ending.
- **Load**: the same slots, with **Autosave** at the top. Empty slots are disabled. The button is disabled until at least one save exists.

Loading restores exactly the state that was saved: the same text (even if it contains random `{shuffle}` variations), the same choice options, variable values, visit counters, log, background, music and theme. `{seq}` and `{cycle}` variations continue from where they were.

The number of slots is set by the **Slot Count** field of the **Story Slots Panel** component (the prefab's **Slots Panel** object).

### Autosave

The book saves itself:

- at the start of each chapter (Chapter node);
- before each choice;
- when the game is minimized, loses focus (in WebGL, switching to another tab) or is closed.

After an ending the autosave is deleted. On the next launch, a book with **Play On Start** continues from the autosave, so a game closed in the middle of reading opens where the reader stopped. You can turn this off with the **Autosave** and **Continue From Autosave** fields of the Story Player. Starting from the Editor with **Play From Here** does not change the autosave.

### If the Story Was Updated

Saves survive story changes: new nodes, chapters, variables, text edits. If, however, the very node a save stopped at has been deleted, the book explains this and offers to **restart the chapter**: the reader returns to the start of the last chapter with their variables and log. For the autosave on startup this happens automatically, with a message.

If a save was made inside a scene (Call node) and the Call node itself has been deleted, the book likewise offers to restart the chapter: there is nowhere left to return to from the scene.

Saves from older versions of Storied load as they are: they simply have an empty call stack and a log without illustrations.

Other cases are shown with a clear message:

- a save from a newer version of the game;
- a save of another story;
- a corrupted save.

## Reader Settings

**Settings** in the pause menu:

| Setting | What it does |
|---|---|
| **Text Size** | Book text size, from 80 to 140%. The page is re-laid out immediately. |
| **Text Speed** | Text reveal speed, from 0.5× to 3× relative to the book's settings. |
| **Music**, **Sounds**, **Voice** | Volume of music, sounds and voice-over. |
| **Reading** | Switches the reading mode: pages or scroll. |
| **Language** | Cycles through the story's languages. Until the reader picks one, the device language is used. There is no button if the story has a single language (see [Localization](localization.md#which-language-the-reader-sees)). |
| **High Contrast** | A high-contrast theme on top of any story theme. There is no toggle if the book has no High Contrast Theme set. |
| **Screen Shake** | Off: shake effects are skipped. |
| **Flashes** | Off: flashes are replaced with a weak, slow glow. |
| **Page Turn** | Off: a new page fades in instead of turning. |

Changes take effect immediately and are saved when the panel closes. Settings are shared by all stories in the game. If enlarged text no longer fits on the page, the book turns to the current paragraph (the previous text is in the log).

## Endings Gallery

**Endings** in the pause menu shows all endings of the story: unlocked ones with their title and type (Good, Bad, Neutral or your own type), ones not yet found as "???". At the top: "Found 3 of 7". The button is hidden if the story has no endings.

## Path Map

The map shows what the reader has already gone through: chapters, choices and endings, connected by lines. The chosen option is labeled under the taken lines. Options not yet tried lead to "?", so you can see where there is still something to discover. Names of endings not yet found and the rest of the story stay hidden.

The map is enabled by the author: the **Path Map** checkbox in the Story asset inspector (off by default). A **Map** button then appears in the pause menu. Taken paths are always recorded, so a map enabled later also shows earlier playthroughs.

## Progress Between Playthroughs

Stored separately from slots:

- unlocked endings (the gallery and the "ending already unlocked" condition);
- global variables;
- read text (for skipping read text);
- taken paths (for the map).

Loading or overwriting a slot does not change progress.

## Where Data Is Stored

By default, JSON files in the `Application.persistentDataPath/Storied` folder:

| File | Contents |
|---|---|
| `<Story Id>.autosave.json` | autosave |
| `<Story Id>.slot1.json` … | slots |
| `<Story Id>.progress.json` | progress between playthroughs |
| `storied.settings.json` | reader settings |

`Story Id` is the story's permanent identifier: renaming the Story asset does not lose saves. Writes go through a temporary file, so an interrupted write does not corrupt the previous save. In WebGL, files are written to browser storage immediately.

In the Editor outside Play Mode (tests, tools), saves are kept in memory and no files are created. To start from a clean slate in Play Mode, delete the `Storied` folder in `Application.persistentDataPath` (on Windows it is `%USERPROFILE%\AppData\LocalLow\<Company>\<Product>`).

## Code

```csharp
using PahutyakV.Storied;

player.Save(1);                                  // slot 1; false = cannot save right now
StoryLoadStatus status = player.Load(1);
if (status == StoryLoadStatus.PositionMissing)
    player.RestartChapter(1);                    // restart the save's chapter

if (player.TryGetSave(1, out StorySaveData save))
    Debug.Log($"{save.SavedAt} {save.ChapterTitle}: {save.Excerpt}");
player.DeleteSave(1);
bool canSave = player.CanSave;                   // false during an ending

player.Saved += slot => { };
player.Loaded += slot => { };
player.ChapterRestarted += slot => { };
```

`StoryPlayer.AUTOSAVE_SLOT` (0) is the autosave slot; manual slots start from 1.

`StoryLoadStatus`: **Loaded**, **Empty** (the slot is empty), **NoStory** (the player has no story), **Corrupted**, **NewerVersion**, **OtherStory**, **PositionMissing**.

### Custom Storage

To save to the cloud, to `PlayerPrefs` or with encryption, implement `IStorySaveStorage` (three methods) and assign it before the first `Play`. An example of storing in `PlayerPrefs`:

```csharp
using PahutyakV.Storied;
using UnityEngine;

public sealed class PlayerPrefsStorySaveStorage : IStorySaveStorage
{
    private const string PREFIX = "Storied.";

    public bool TryRead(string key, out string data)
    {
        data = PlayerPrefs.GetString(PREFIX + key, null);
        return PlayerPrefs.HasKey(PREFIX + key);
    }

    public void Write(string key, string data)
    {
        PlayerPrefs.SetString(PREFIX + key, data);
        PlayerPrefs.Save(); // Straight to disk: a mobile game may be closed right after an autosave.
    }

    public void Delete(string key)
    {
        PlayerPrefs.DeleteKey(PREFIX + key);
        PlayerPrefs.Save();
    }
}

public sealed class UsePlayerPrefsSaves : MonoBehaviour
{
    [SerializeField] private StoryPlayer _player;

    // Awake runs before the player's Play On Start.
    private void Awake() => _player.Storage = new PlayerPrefsStorySaveStorage();
}
```

What the storage must do:

- `TryRead` returns `false` if the key does not exist. The slot is then considered empty.
- `Write` must store the data before returning: the player writes during autosave and when the application pauses. If the write throws an exception, `Save` returns `false`, an error appears in the Console, and the game continues.
- Keys contain only Latin letters, digits, `.`, `-` and `_`. The same storage holds slots, progress and reader settings.
- For a cloud with an asynchronous API, keep a local copy: read and write it synchronously, and sync with the cloud in the background.

`MemoryStorySaveStorage` keeps everything in memory (handy for tests); `FileStorySaveStorage` is the default storage, files in `Application.persistentDataPath/Storied`.

### Progress and Map from Code

```csharp
GlobalState progress = player.GlobalState;
progress.IsEndingUnlocked(endingId);
progress.IsNodeVisited(nodeId);
progress.WasOptionChosen(optionId);
player.SaveProgress();

var endings = new List<EndingNode>();
player.Story.GetEndings(endings);                // for your own gallery

StoryPathMap map = StoryPathMap.Build(player.Story, player.GlobalState);   // for your own map
foreach (StoryPathMap.Node node in map.Nodes) { /* node.Label, node.State, node.Layer, node.Column */ }
foreach (StoryPathMap.Edge edge in map.Edges) { /* edge.From, edge.To, edge.IsTaken, edge.Label */ }
```

If you assign `player.GlobalState` from your own code, progress is not loaded from the file: your game manages it.

### Settings from Code

```csharp
using PahutyakV.Storied.UI;

book.Settings.FontScale = 1.2f;
book.Settings.MusicVolume = 0.5f;
book.Settings.HighContrast = true;
book.Settings.ScreenShake = false;
book.Settings.Flashes = false;
book.ApplySettings();
book.SaveSettings();
```

## Limitations of the Current Version

- After loading, the page starts with the paragraph the save stopped at. The previous text is in the log, and in Pages mode you can page back to it.
- The map is laid out in layers from the start of the story. In very branchy books, lines may cross.

## Troubleshooting

| Symptom | Cause and solution |
|---|---|
| Play in the Editor continues from last time | This is the autosave. Turn off **Continue From Autosave** in the Story Player or delete the `Storied` folder in `persistentDataPath`. |
| "This save belongs to another story" | The save was made by another story in the same slot. Each story has its own Id, so in a normal game this does not happen; check whether the Story asset was replaced with another one. |
| The Save button is disabled | The story has finished (an ending) or stopped because of an error. |
| No Map button | Enable **Path Map** in the Story inspector. |
| No Endings button | The story has no Ending nodes. |

---
title: Story Playback
description: Play a Storied story in a scene with the Story Player component, control it from code, build a custom presentation with IStoryView and add your own node types.
---

# Story Playback

Node types are described in [Node Types](nodes.md).

## Story Player

The **Story Player** component (**Add Component > Storied > Story Player**) plays a story in the scene.

| Field | Description |
|---|---|
| **Story** | The story to play. |
| **View** | The component that presents the story (implements `IStoryView`). Empty: the first such component on this object or its children. |
| **Background** | The component that shows the backgrounds of Background nodes (**Story Background Image** or your own). Empty: the first such component on this object or its children. |
| **Audio** | The component that plays music, sounds and voice-over (**Story Audio Player** or your own). Empty: the first such component on this object or its children. |
| **Play On Start** | Start the story automatically when the scene starts. A book with a title screen turns this off at startup and starts the story from the title screen buttons. |
| **Continue From Autosave** | Together with **Play On Start**: if an autosave exists, continue from it instead of starting a new playthrough. |
| **Autosave** | Save automatically at the start of chapters, before choices, and when the game is minimized or closed. |

> The ready-made book presentation is the **Storied Book** prefab, with the Story Player already set up (see [Book View](book-view.md)). You can build your own presentation with `IStoryView` (see below).

### Control from Code

```csharp
using PahutyakV.Storied;

player.Play();                      // new playthrough of the assigned story
player.Play(story);                 // of another story
player.Play(story, chapter2);       // from the start of the selected graph
player.Play(story, chapter2, nodeId); // from a specific node (for testing)
player.PlayOrContinue();            // continue from the autosave (its chapter again if the story changed) or start a new one
player.PlayOnStart = false;         // in Awake: do not start the story with the scene (e.g. to show your own menu)
player.Continue();                  // proceed after a paragraph
player.Choose(index);               // pick an option
player.Stop();
player.Save(1); player.Load(1);    // slots, see "Saves, Settings and Progress"
player.SetLanguage("de");          // reader language, "" = device language; takes effect immediately (see "Localization")
```

`Continue` and `Choose` return `false` if they cannot be performed right now: the story is not waiting to continue, the index is out of range, the option is unavailable, or a paragraph with **Wait For Voice Over** is still being voiced. Every `Play` starts a new playthrough with default variable values. Unlocked endings, global variables, read-paragraph marks and taken paths (`player.GlobalState`: `IsEndingUnlocked`, `IsParagraphRead`, `IsNodeVisited`, `WasOptionChosen`) persist between playthroughs and between game sessions. Saves, slots and storage are described in [Saves, Settings and Progress](saves.md).

`player.State` shows what is happening: `WaitingForContinue`, `WaitingForChoice`, `WaitingForCompletion` (waiting for a timer, a sound or your code), `Ended`, `Failed`, `Idle`.

### Events

| Event | When |
|---|---|
| `Started` | A playthrough has started (every `Play`, as well as `Load` and `RestartChapter`), before the first paragraph. |
| `Saved(int)`, `Loaded(int)`, `ChapterRestarted(int)` | A slot was written; a slot was loaded; the save's chapter was restarted (the saved node disappeared after a story update). |
| `ParagraphShown(StoryParagraph)` | A paragraph was shown: text with markup applied, speaker, node. `IsRead`: the paragraph has been shown before (including in previous playthroughs). `IsFollowedByChoice`: a choice comes right after it. |
| `ChoicesShown(IReadOnlyList<StoryChoice>)` | Options were shown. |
| `ChoiceMade(StoryChoice)` | The reader made a choice. |
| `VariableChanged(StoryVariable, VariableValue)` | A variable changed: by a node or by your code. |
| `GraphEntered(StoryGraph)` | The story entered a chapter graph: at the start and after a Jump to another graph. |
| `ChapterStarted(StoryChapter)` | A Chapter node fired. |
| `Ended(StoryEnding)` | The story ended. `IsEnding`: an Ending node was reached (title, text, type); otherwise the story reached a node with no continuation. |
| `Failed(string)` | The story stopped because of an error in it. |
| `ThemeChanged(StoryTheme, float)` | The playthrough theme (`player.Theme`) changed: an Effect node with Change Theme (with its duration), a new `Play` or a load (0). `player.Theme` is the theme of the last Change Theme, otherwise the story's theme, otherwise `null`. A custom presentation can apply themes by subscribing to this event. |

### Variables from Code

```csharp
player.SetValue("gold", VariableValue.FromInt(100));
if (player.TryGetValue("hasKey", out VariableValue hasKey) && hasKey.AsBool()) { … }
```

The name is case-sensitive. The value is converted to the variable's type. Variables are also accessible by internal Id through `player.Context` (`GetValue`, `SetValue`).

## Background, Music, Sounds and Voice-Over

Story Player passes media to its **Background** and **Audio** components itself:

| Node | Who presents it |
|---|---|
| Background | The Background component. |
| Music, Sound, paragraph voice-over | The Audio component. |
| Effect → Animator Trigger | The player itself: a trigger on the Animator registered under the key. |
| Illustration, Effect (shake, flash, fade) | The View (`PlayMedia`). |

If there is no Background or Audio component, the corresponding nodes also go to the view's `PlayMedia`.

**Story Audio Player** creates audio sources on its object: two for music crossfades, up to eight for sounds and one for voice-over. The **Music Output**, **Sound Output** and **Voice Output** fields route the channels to groups of your Audio Mixer. **Music Volume**, **Sound Volume** and **Voice Volume** are the reader's volume; it is multiplied by the volume set in the story. Transitions keep running even when the game is paused with `Time.timeScale = 0`.

**Voice-over** starts together with the paragraph. Moving on cuts it off, and the next paragraph replaces it. If a choice comes right after the paragraph, the voice-over keeps playing until the reader chooses. A choice, an ending and a new `Play` stop it. With **Wait For Voice Over**, `Continue()` returns `false` while the voice-over is playing.

```csharp
player.IsVoiceOverPlaying;    // the current paragraph's voice-over is playing
player.IsWaitingForVoiceOver; // a paragraph with Wait For Voice Over is waiting for the voice-over to end
player.StopVoiceOver();       // cut it off (e.g. when skipping text)
```

**Animator trigger.** Add the **Story Animator Target** component (**Add Component > Storied > Story Animator Target**) to an object with an Animator and set **Key** to the same value as the **Animator Key** field of the Effect node. Empty **Player** field: the player in the scene. A key can also be registered from code: `player.RegisterAnimator(key, animator)` / `UnregisterAnimator`. If the key is not registered, the story continues with a warning in the Console.

### Custom Background and Audio Components

Inherit from `StoryBackground` or `StoryAudio` and assign your component to the **Background** or **Audio** field (or `player.Background` / `player.Audio` from code):

```csharp
public class MyBackground : StoryBackground
{
    public override void Show(Texture image, Color color, BackgroundTransition transition, float duration)
    {
        CurrentImage = image; CurrentColor = color;
        // image == null: a background of color
    }
}
```

`StoryAudio` requires `PlayMusic`, `StopMusic`, `SetMusicVolume`, `PlaySound` (call `onComplete` when the sound ends; a Sound node with **Wait For End** waits for it), `PlayVoice` (`onComplete` when the voice-over ends), `StopVoice` and `IsVoicePlaying`.

## Custom Presentation: IStoryView

To present the story your own way, implement `IStoryView` and assign the component to the **View** field (or set `player.View` from code):

| Method | What to do |
|---|---|
| `ShowParagraph(StoryParagraph)` | Show the paragraph; when the reader is ready, call `player.Continue()`. |
| `ShowChoices(IReadOnlyList<StoryChoice>)` | Show buttons; unavailable ones (`IsAvailable == false`) with `UnavailableHint`. On click: `player.Choose(choice.Index)`. The list and its items are reused: do not store them. |
| `ClearPage()` | A new page: a Page Break node and the start of a playthrough. |
| `ShowChapter(StoryChapter)` | The chapter title. The story does not wait for it. |
| `PlayMedia(StoryNode node, Action onComplete)` | Illustration and effects (except the Animator trigger), as well as background, music and sound if the player has no Background or Audio component. When it finishes, call `onComplete`. If your view does not show something, call `onComplete` immediately. The story waits for it only for Sound and Effect with **Wait For End**. |
| `ShowEnding(StoryEnding)` | The end of the story. |

Continuing after a **Wait** node in **Until Continue** mode is also `player.Continue()`, with no separate view call: show a button or react to a tap while `player.State == WaitingForContinue`.

`Continue`, `Choose` and `onComplete` can be called directly inside view methods (e.g. in autoplay mode): they take effect as soon as the current node finishes.

### Example: Minimal Presentation

A single text that the page accumulates in, a **Continue** button and choice buttons created from a template. Put the component on the object with the Story Player or assign it to the **View** field:

```csharp
using System;
using System.Collections.Generic;
using PahutyakV.Storied;
using TMPro;
using UnityEngine;
using UnityEngine.UI;

public sealed class MinimalStoryView : MonoBehaviour, IStoryView
{
    [SerializeField] private StoryPlayer _player;
    [SerializeField] private TMP_Text _text;
    [SerializeField] private Button _continueButton;
    [SerializeField] private Button _choiceButtonTemplate;

    private readonly List<Button> _choiceButtons = new List<Button>();

    private void Awake()
    {
        _continueButton.onClick.AddListener(() => _player.Continue());
        _choiceButtonTemplate.gameObject.SetActive(false);
    }

    public void ShowParagraph(StoryParagraph paragraph) =>
        Append(paragraph.HasSpeaker ? $"<b>{paragraph.SpeakerName}:</b> {paragraph.Text}" : paragraph.Text);

    public void ShowChoices(IReadOnlyList<StoryChoice> choices)
    {
        _continueButton.gameObject.SetActive(false);
        for (int i = 0; i < choices.Count; i++)
        {
            if (i == _choiceButtons.Count)
            {
                Button created = Instantiate(_choiceButtonTemplate, _choiceButtonTemplate.transform.parent);
                int index = i; // The list is reused: the button remembers only its index.
                created.onClick.AddListener(() => Choose(index));
                _choiceButtons.Add(created);
            }

            StoryChoice choice = choices[i];
            Button button = _choiceButtons[i];
            button.gameObject.SetActive(true);
            button.interactable = choice.IsAvailable;
            button.GetComponentInChildren<TMP_Text>().text = choice.IsAvailable ? choice.Text : $"{choice.Text} ({choice.UnavailableHint})";
        }
    }

    public void ClearPage() => _text.text = string.Empty;

    public void ShowChapter(StoryChapter chapter) => Append($"<size=140%>{chapter.Title}</size>");

    // This view does not show media: onComplete right away so the story moves on.
    public void PlayMedia(StoryNode node, Action onComplete) => onComplete();

    public void ShowEnding(StoryEnding ending)
    {
        _continueButton.gameObject.SetActive(false);
        Append(ending.IsEnding ? $"<b>{ending.Title}</b>\n{ending.Text}" : "<b>The End</b>");
    }

    private void Choose(int index)
    {
        foreach (Button button in _choiceButtons)
            button.gameObject.SetActive(false);
        _continueButton.gameObject.SetActive(true);
        _player.Choose(index);
    }

    private void Append(string text) => _text.text += (_text.text.Length > 0 ? "\n\n" : string.Empty) + text;
}
```

`StoryChoice.Index` is the option number for `player.Choose`; it matches the position in the list. Background, music and sound go through the player's Background and Audio components if they exist. Otherwise they also arrive in `PlayMedia`.

## Calling Your Code: Event Node

The **Event** node calls code by **key**. There are two ways to connect a handler.

**Without code.** The **Story Event Listener** component (**Add Component > Storied > Story Event Listener**):

| Field | Description |
|---|---|
| **Player** | The Story Player whose nodes to listen to. Empty: the Story Player in the scene. |
| **Event Key** | The key specified in Event nodes. |
| **On Event (String)** | A UnityEvent that receives the node's **Argument**. |

If the node has **Wait For Completion** enabled, the story waits until `Complete()` is called on this component, for example at the end of a minigame.

**From code:**

```csharp
player.EventHandlers.Register("minigame", storyEvent =>
{
    StartMinigame(storyEvent.Argument, onFinished: storyEvent.Complete);
});
```

`StoryEvent.Complete()` can be called immediately, later or several times: extra calls are ignored. Handlers stay registered between playthroughs. Remove them with `player.EventHandlers.Unregister`.

If a key has no handlers, a warning appears in the Console and the story continues, even if the node was supposed to wait. This way the reader never gets stuck.

## How a Story Runs

- The story goes through nodes one after another until it reaches a node that waits: a paragraph, a choice, Wait, a sound or effect with waiting, an Event with waiting.
- Every entry into a node counts as a visit, so the node's text already "sees" itself as visited: `{if visited(Gate)}` in the "Gate" node itself is true from the first time it is shown.
- If a node has no next node, the story ends and a warning with the node's name appears in the Console. An unfinished story can be run and tested.
- **Wait** with a duration counts time with `Time.timeScale` applied, so pausing the game also pauses the wait.
- **Call** pushes itself onto the call stack and jumps to the scene; **Return** pops the top call and continues from the output of its Call. The stack is part of the playthrough state: it is stored in saves and cleared on a new playthrough. `player.Context.State.CallStack` shows it.
- The reading log (`player.Log`) records paragraphs, choices, chapters, endings and shown illustrations (**Illustration** entries without text). A custom log presentation can skip them.

## Story Errors

The story stops with the `Failed` state, a message in the Console and the `Failed` event if:

- a Choice node has no available options (all hidden by conditions or already chosen with **Show Once**). Add an option without conditions so the node always has a way out;
- a connection or Jump leads to a node or graph that does not exist (deleted, or the graph is not added to the story's **Graphs** list);
- a Return node is reached without a Call, or scenes call each other deeper than 64 levels (`StoryRunner.MAX_CALL_DEPTH`);
- the story executed 10,000 nodes in a row without the reader's involvement: an infinite loop of Branch, Set Variable or Jump. The message lists the nodes of the loop. The limit is changed with `player.Runner.MaxStepsWithoutReader`;
- a node has no handler (a custom node with no matching `StoryNodeHandler`; Story Tools shows this in advance);
- your code in an event or view threw an exception.

The message identifies the node by its **Name** field (if set) and its Id.

## Custom Nodes

A custom node is a node class plus a handler that executes it. Both are written in your code; there is no need to change the package code. The node appears in the **Create Node** menu automatically, gets a standard inspector, and works in Preview, Autoplay and in the game.

### Node Class

Inherit from `SingleOutputNode` (one **Next** output) or `StoryNode` (your own outputs). The class must be `[Serializable]`, non-abstract and have a public parameterless constructor (an implicit one works too).

```csharp
using System;
using PahutyakV.Storied;
using UnityEngine;

[Serializable]
[StoryNodeInfo("Dice/Skill Check", Color = "#B5651D", Description = "Rolls a d20 and adds the skill. Success when the total reaches the difficulty.")]
public sealed class SkillCheckNode : StoryNode
{
    [SerializeField, Tooltip("Int variable added to the roll.")]
    private VariableRef _skill;

    [SerializeField, Min(1), Tooltip("Total needed for success.")]
    private int _difficulty = 10;

    [SerializeField] private NodeOutput _success = new NodeOutput();
    [SerializeField] private NodeOutput _failure = new NodeOutput();

    public VariableRef Skill => _skill;
    public int Difficulty => _difficulty;

    public override int OutputCount => 2;

    public override NodeOutput GetOutput(int index) => index switch
    {
        0 => _success,
        1 => _failure,
        _ => throw new ArgumentOutOfRangeException(nameof(index))
    };

    public override string GetOutputLabel(int index) => index == 0 ? "Success" : "Failure";
}
```

**Fields.** Serialized fields (`[SerializeField] private` or `public`) are shown in the graph inspector with standard Unity editors: numbers, toggles, enums, assets, lists, and the `Tooltip`, `Min` and `Range` attributes. `VariableRef` is shown as a list of the story's variables, `LocalizedText` as a text field. `NodeOutput` fields are hidden in the inspector: outputs are connected on the canvas. On the canvas, the first four simple fields are shown under the node header as "Name: value".

**Outputs.** `OutputCount` is the number of outputs, `GetOutput(index)` is the output at an index, and `GetOutputLabel(index)` is the port label on the canvas and in Story Tools messages (a single output does not need a label). `SingleOutputNode` already has one `Next` output.

**The `[StoryNodeInfo]` attribute** is optional. Without it, the node goes into the **Custom** category and its name is taken from the class name (`SkillCheckNode` → "Skill Check").

| Parameter | Description |
|---|---|
| `menuPath` | Path in the Create Node menu: `"Dice/Skill Check"` means category **Dice**, name **Skill Check**. Categories can be nested: `"Dice/Checks/Skill Check"`. Without a category: **Custom**. |
| `Color` | Node header color in HTML format (`"#B5651D"`). |
| `Description` | What the node does. Shown at the top of the node inspector. |
| `HideInMenu` | Do not show in the Create Node menu, e.g. for a base class. |
| `Compact` | Draw the node on the canvas as a single line (type and short summary), like the built-in Music or Wait. For nodes with a few short fields and one output. |

**Reader-facing text.** If the node shows text, make the field a `LocalizedText` (not a `string`), override `CollectTexts` so the text gets a localization key and is included in the translation export, and retrieve it in the handler with `runner.GetText` using the same id and field name:

```csharp
[SerializeField] private LocalizedText _message = new LocalizedText();

protected override void CollectTexts(List<StoryText> texts) => texts.Add(new StoryText(_message, Id, "message"));

// In the handler: translation and markup ({gold}, {if …}) are already applied.
string message = runner.GetText(node.Message, node.Id, "message");
```

### Handler

```csharp
public sealed class SkillCheckHandler : StoryNodeHandler<SkillCheckNode>
{
    protected override StoryNodeResult Execute(SkillCheckNode node, StoryRunner runner)
    {
        int roll = runner.Context.Random.Next(1, 21);
        int skill = runner.Context.GetValue(node.Skill.Id).AsInt();
        return StoryNodeResult.GoTo(roll + skill >= node.Difficulty ? 0 : 1);
    }
}
```

The handler is found **automatically**: any non-abstract class derived from `StoryNodeHandler<T>` with a public parameterless constructor in your assembly. There is no need to register it.

`StoryNodeHandlers.Register(handler)` is needed only if the handler takes constructor parameters (e.g. your game's services) or must replace the one that was found. Call it before the story starts:

```csharp
static class MyStoryNodes
{
    [RuntimeInitializeOnLoadMethod]
    static void Register() => StoryNodeHandlers.Register(new SkillCheckHandler());
}
```

What `Execute` can return:

| Result | Action |
|---|---|
| `GoTo(port)` | Proceed through output `port` (0 by default). |
| `Jump(graphId, nodeId)` | Go to another node or graph. |
| `WaitForContinue()` | Wait for `player.Continue()`. |
| `WaitForCompletion()` | Wait until your code calls `runner.Complete(node)`; then output 0. |
| `End()` | End the story. |

Tips:

- **Take randomness** from `runner.Context.Random`, not from `UnityEngine.Random`. Then Preview reproduces the same rolls after edits, and Autoplay with the same **Seed** produces the same report.
- **One handler serves all playthroughs.** Store playthrough data in story variables (`runner.Context.SetValue`), not in handler fields. That way it ends up in saves.
- **Preview and Autoplay run the handler in the Editor without Play Mode.** If it accesses scene objects or game services, check that they exist, or move such actions to an Event node.

### In the Editor

- The node appears in the **Create Node** menu in its category, with the color and description from `[StoryNodeInfo]`.
- **Story Tools → Problems** shows an error if a node has no handler: such a node would stop the story.
- Texts from `CollectTexts` are checked for markup errors, counted in the statistics and exported for translation and proofreading.

### Renaming and Moving a Class

The class name, namespace and assembly are stored in the graph asset. If you rename a class without a hint, the node is shown as broken: no data is lost, and it is restored when the class comes back. To make old assets open with the new name, add `[MovedFrom]` with the old values (only the ones that changed):

```csharp
using UnityEngine.Scripting.APIUpdating;

[Serializable]
[MovedFrom(false, sourceNamespace: "MyGame.Old", sourceAssembly: "MyGame.Old", sourceClassName: "DiceCheckNode")]
public sealed class SkillCheckNode : StoryNode { … }
```

### Builds with Code Stripping

The handler is found through reflection, so with a **Managed Stripping Level** higher than **Minimal** (an IL2CPP setting) Unity may strip the handler class as unused. The story then stops with a "has no handler" error. To avoid this, register the handler explicitly (as above) or preserve the assembly with your nodes through `link.xml`:

```xml
<linker>
  <assembly fullname="MyGame.StoryNodes" preserve="all"/>
</linker>
```

## Core Without a Scene

`StoryRunner` is a plain C# class with no dependency on the scene or UI. You can use it directly, for example for tests or your own player:

```csharp
var runner = new StoryRunner(new StoryContext(story));
runner.ParagraphShown += p => Debug.Log(p.Text);
runner.Start();
runner.Continue();
```

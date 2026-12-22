---
title: The A11y Game, a murder mystery you play with a screen reader
description: I built a detective game with no images, where every clue lives in the text and the screen reader is the main character. Let me tell you how it works under the hood, and what broke when I finally sat down and tested it properly.
locale: en
image: intro.png
imageAlt: a decorative image with the quote "The A11y Game, when the screen reader is the main character"
date: "2026-11-23"
tags:
  - Accessibility
  - React
---

## Why I built it

There are three things I really enjoy, and for some time they've lived in completely separate boxes in my head.

The first one is crime stories. Murder mysteries in books and films, and I always need to know who did it.
The second one is point and click adventures. I grew up with graphic adventures, the ones where you explore, examine, talk, and solve.
The third one is accessibility, which has been my job for years as a frontend engineer, including time in the accessibility teams at GitHub and Miro.

One day those three boxes collapsed into each other, and the result was a question: what if you could learn to use a screen reader by playing a game?

Not a tutorial. Not a quiz about WCAG success criteria. A real game, with a real murder, that you cannot finish without listening.

You can play it now at [thea11ygame.com](https://www.thea11ygame.com) using a screen reader (VoiceOver or NVDA).

## The detective and the sidekick, the screen reader

You are a detective who lost their sight years ago. You investigate by sound, smell, touch, and the silences between words.
Your screen reader is your main tool. Your senses are your weapons.

The loop is the one you know from any adventure game. You enter a room, you hear its description, you examine objects, you talk to people, you collect clues, and when you have enough of them you accuse someone and present your evidence.
Depending on what you present, you get one of several endings.

There are two cases shipped at the moment. **Earwitness** is a murder heard through an apartment wall: 7 rooms, 21 things to examine, 4 suspects, 14 clues, 4 endings.
**The Gathering** is a poisoning at a dinner party during a blackout: 7 rooms, 23 objects, 4 suspects, 11 clues, 4 endings.
Both exist in English and Spanish. The whole thing is MIT licensed and the code is on [GitHub](https://github.com/bolonio/thea11ygame).

There are zero images in the game. Not "images with good alt text". Zero.

The stack is small on purpose: Next.js 16 with the App Router, React 19, TypeScript in strict mode, Tailwind 4 for the styling, and [next-intl](https://next-intl.dev/) for the translations.
No state management library, no backend, no database, no analytics. Everything lives in the browser.

## Designed for instead of designed around

This is the part I care about the most, and it is not a technical decision, it is an order of operations.

The way most of us build is this. The visual design comes first. Then the components get built to match the design.
Then, somewhere near the end, somebody runs an audit, and screen reader support gets patched in. A few `aria-label` attributes get sprinkled on top until the audit goes green, and if we are lucky the whole thing gets tested once before launch.
That is designing **around** the screen reader. The screen reader is a constraint you satisfy at the end.

I wanted to try the opposite. The text is the game. The visuals are an optional overlay on top of it. Every clue lives in the DOM.
And I tested with VoiceOver, NVDA and the keyboard while building, not after.

From that, one rule came out that decided almost every other question:

> Visual mode never adds information that is not in the text.

The pixel art is decoration. You can switch it off and you lose exactly zero clues.
Once you have a rule like that, a lot of arguments with yourself just stop happening.

## A room is just data

There is no level editor, no CMS, no JSON fetched from somewhere. An episode is a TypeScript file, and a room inside it is a plain object.
This is a shortened version of the first room of Earwitness:

```ts
// src/episodes/earwitness/en.ts
{
  id: "your-apartment",
  entryAnnouncement: "You are now entering your apartment.",
  description: "…the faint smell of the chamomile tea you brewed an hour ago…",
  objects: [
    {
      name: "The metallic crash",
      examinationText: "At 9:20, a metallic clang…",
      clueId: "metallic_crash",
    },
  ],
  exits: [{ roomId: "hallway", label: "Go to the hallway" }],
}
```

Look at what is not in there. No coordinates. No sprite. No background image. No colour.
What a room has is a description, things you can examine, people you can talk to, and ways out.

Here is the full description of the stairwell, so you can see what the writing actually has to do:

> "Cold concrete and the faint echo of dripping water somewhere far below. The air here is raw and damp, carrying the smell of rain from the open lobby door downstairs. Above you, someone is pacing, heavy footsteps back and forth, back and forth, the rhythm of a man trying to decide whether to stay or go."

Sound, smell, touch, temperature. In the talk I said that the schema makes a visual-only clue impossible to write, and I should correct myself here: it does not.
Nothing in the code stops me from writing "you see a red stain on the carpet". The schema just gives me no help at all if I try, and the convention is written down in `docs/ADDING_EPISODES.md`.
It is a discipline, not a compiler error. I have been thinking about writing a test for it.

One detail I am still quite happy with: the first seven clues of Earwitness are timestamped things you remember hearing, and you examine them in your own apartment before you ever open the door.
"Muffled voices at 8:30 PM". "Metallic crash at 9:20 PM". "Running footsteps at 9:22 PM".
The first room is not a place, it is a memory.

## The engine is just a function

The whole game engine is a reducer. Plain TypeScript, no React, no DOM, no imports from Next.

```ts
// src/engine/reducer.ts
export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "MOVE_TO_ROOM":
      return {
        ...state,
        currentRoomId: action.roomId,
        visitedRoomIds: state.visitedRoomIds.includes(action.roomId)
          ? state.visitedRoomIds
          : [...state.visitedRoomIds, action.roomId],
        phase: "exploration",
        activeDialogue: null,
        examinedObjectId: null,
        revealedClueId: null,
      }
    // EXAMINE_OBJECT, ADVANCE_DIALOGUE, START_CONFRONTATION…
  }
}
```

State in, action in, new state out. Every move, every clue, every line of dialogue is an action.
It is trivial to test because there is no browser involved, and when something goes wrong I can read the whole state transition in one place.

`EXAMINE_OBJECT` is the interesting one, because examining an object is also what collects its clue:

```ts
// src/engine/reducer.ts
case "EXAMINE_OBJECT": {
  const revealedClueId =
    action.clueId && !state.collectedClueIds.includes(action.clueId)
      ? action.clueId
      : null

  return {
    ...state,
    phase: "examining",
    examinedObjectId: action.objectId,
    collectedClueIds: revealedClueId
      ? [...state.collectedClueIds, revealedClueId]
      : state.collectedClueIds,
    revealedClueId,
  }
}
```

That `revealedClueId` field exists for one reason, and it is an accessibility reason.
I need to announce "Clue found" when you find a new clue, and I need to announce it exactly once, and not at all if you examine something twice.
If I work that out at render time by comparing the state I already updated, I get it wrong. Deciding it inside the transition, and putting the answer in the state, makes the announcement a fact instead of a guess.

React holds that state with `useReducer` in a context, and the save is read from `localStorage` when the provider first renders:

```tsx
// src/contexts/GameContext.tsx
const saved =
  typeof window !== "undefined" ? loadGame(episode.id, episode.language) : null
const initial =
  saved?.gameState ?? createInitialState(episode.id, episode.startingRoomId)

const [state, rawDispatch] = useReducer(gameReducer, initial)
```

Saves are keyed per episode **and** per language, so you can replay a case in Spanish without losing your English progress.
There is no score, no timer and no lives. A timer would be actively hostile to someone listening to a 150 word narration block at their own pace.

## Clues unlock conversations

The mechanic that makes it a detective game and not a corridor is that your clues change what you are allowed to say.
A dialogue choice can require evidence:

```ts
// src/episodes/earwitness/en.ts
{
  text: "Your shopping bag is bone dry. It's been raining all night.",
  nextNodeId: "challenge_bag",
  requiredClueIds: ["store_bag_dry"],
}
```

You cannot call somebody a liar until you are holding the thing that proves it.

The important bit for accessibility is that the choice is **hidden, not disabled**. It is not in the list at all until you have the clue.
A disabled button is still a stop on the way through, something you land on and have to work out, and there is nothing useful to tell you about it, because explaining it would spoil the puzzle. So it simply is not rendered.

Conversations can push the other way too, and change what is in a room. A dialogue choice can set a flag, and an object can ask for one before it shows up at all:

```ts
// a dialogue choice, in any episode file
{ text: "Who is Elena?", nextNodeId: "about_elena", setFlags: ["knows_elena"] }
```

```ts
// and an object in some room
{
  id: "coffee_mug",
  name: "Coffee mug",
  examinationText: "Still warm. Half-drunk. Whoever was here hasn't been gone long.",
  clueId: "warm_mug",
  requiredFlags: ["knows_elena"],
}
```

```tsx
// src/components/game/ActionList.tsx
const visibleObjects = room.objects.filter((obj) => {
  if (!obj.requiredFlags) return true;
  return obj.requiredFlags.every((f) => state.flags.includes(f));
});
```

So the mug is not in the actions list until the conversation that makes it mean something has happened. Same rule as the dialogue choices: it is absent, not disabled, and nothing announces a thing you have no business knowing yet.

Neither shipped case needs this yet, so it is really a hook for whoever writes the next one. It is the kind of thing that rots quietly, though, which is why there is a test that an object can never be hidden behind a flag no dialogue choice anywhere can set. More on those below.

The same idea gates the accusation itself. Each episode decides how much evidence it wants:

```ts
// src/episodes/earwitness/en.ts
minCluesForConfrontation: 5,
```

```tsx
// src/components/game/ActionList.tsx
const canConfront =
  state.collectedClueIds.length >= episode.minCluesForConfrontation

{canConfront && (
  <li>
    <button onClick={() => dispatch({ type: "START_CONFRONTATION" })}>
      {t("confront")}
    </button>
  </li>
)}
```

Five clues in Earwitness, four in The Gathering. Until then there is no "Confront someone" button to find.

And then the endings are data too, which I enjoyed more than I expected:

```ts
// src/episodes/earwitness/en.ts
{
  characterId: "elena",
  outcomes: [
    { requiredClueIds: ["argument", "dented_pan"], endingId: "correct_full" },
    { requiredClueIds: ["elena_perfume", "store_bag_dry"], endingId: "correct_full" },
    { requiredClueIds: ["running_footsteps", "metallic_crash"], endingId: "correct_full" },
  ],
  defaultEndingId: "correct_partial",
}
```

Three completely different pairs of evidence convict the same person, which means there is more than one way to actually solve the case.
Name the right person with weak evidence and you get `correct_partial`, where she walks free that night. Name the wrong person and you get an ending where the real killer cleans the murder weapon while the police are busy with somebody else.
None of that is code. It is a list of ids.

## A new case without touching the engine

Episodes register themselves into a `Map` keyed by id and language:

```ts
// src/engine/registry.ts
const episodes: Map<string, Episode> = new Map()

export function registerEpisode(episode: Episode): void {
  episodes.set(`${episode.id}:${episode.language}`, episode)
}
```

```ts
// src/episodes/index.ts
import "./earwitness"
import "./the-gathering"
```

So writing a new case is: copy the `_template` folder, write `en.ts` and `es.ts`, add one import line. No routing changes, no schema migration.
And because every episode goes through the same shell, a new case inherits the keyboard support, the live regions and the focus management for free. That was the point.

A note on the translations, because this one surprised me. The UI strings live in `messages/en.json` and `messages/es.json` like you would expect.
The episodes do not. Each episode is a separate, complete file per language.
You cannot key-value translate a murder mystery. A verbal tic, a red herring, the rhythm of a lie, those have to be rewritten, not translated.
So the ids are the contract and the prose is free, and a test checks that both languages agree on every id.

## Semantic HTML is the best feature of the game

Here is the panel with the things you can do, with the Tailwind classes removed so you can see the shape:

```tsx
// src/components/game/ActionList.tsx
<section id="actions" aria-label={t("actions")} data-role="ui">
  <h2>{t("actions")}</h2>
  <ul role="list">
    <li>
      <button onClick={…}>Examine The heavy footsteps</button>
    </li>
    <li>
      <button onClick={…}>Go to the hallway</button>
    </li>
  </ul>
</section>
```

What VoiceOver reads out of that, without me writing a single line of announcement code:

```text
Available Actions, region
Available Actions, heading level 2
list, 2 items
Examine The heavy footsteps, button, 1 of 2
```

"1 of 2" is free. The region is free. The heading is free. I wrote a `section`, an `h2`, a `ul` and some buttons.

Two things in there are deliberate and easy to miss.

The `role="list"` on the `ul` looks redundant, and it is not. Safari drops list semantics when CSS removes the bullets, so "list, 2 items" disappears, and you lose the count.
Adding the role back puts it there again.

And the button labels. A screen reader only knows three things about a control: its name, its role and its state.
"Click here, button" and "Next, button" mean nothing out of context, and out of context is exactly how they are read when somebody tabs through.
"Examine The heavy footsteps, button" tells you what will happen if you press it. The accessible name is the whole message, so make it describe the action.

## The typewriter problem

In visual mode the narration types itself out letter by letter, every 30ms, like an old adventure game. I wanted that, it is half the atmosphere.

It is also a perfect way to destroy a screen reader experience. If the text animating into the DOM is inside a live region, every single tick is a content update, and the screen reader starts reading the text again from the beginning, thirty times a second.
I shipped that bug, and the commit that fixed it is called "Stop typewriter mode re-announcing the whole narration".

The fix is to split the two audiences:

```tsx
// src/components/game/SubtitleDisplay.tsx
<div className="sr-only" aria-live="polite" aria-atomic="true">
  {text}
</div>
<TypewriterText key={text} text={text} />
```

```tsx
// src/components/game/SubtitleDisplay.tsx
useEffect(() => {
  let i = 0
  const interval = setInterval(() => {
    i++
    setDisplayed(text.slice(0, i))
    if (i >= text.length) clearInterval(interval)
  }, TYPEWRITER_SPEED_MS)
  return () => clearInterval(interval)
}, [text])

return <div aria-hidden="true">{displayed}</div>
```

The screen reader gets the complete text once, from a visually hidden live region. The animated copy is `aria-hidden` and does not exist as far as assistive technology is concerned.
Same text, two completely different deliveries.

One more thing I learned the hard way: the live region has to stay mounted when the text changes. If you unmount it and mount a new one, screen readers often miss it, because it is a brand new region rather than an update to an existing one.

## When the content changes, focus has to move

This is the bug that makes single page apps so exhausting to use, and it has two halves.

The first half is inside the game. You press "Go to the hallway". That button is now gone, because the hallway has different exits.
Focus falls back to the body. The screen reader says nothing. You are in a new room and you have no idea, and your only option is to start tabbing from the top again.

So every view moves focus to its narration when the content changes:

```tsx
// src/components/game/RoomView.tsx
const narrationRef = useRef<HTMLDivElement>(null)

useEffect(() => {
  narrationRef.current?.focus()
}, [state.currentRoomId, state.examinedObjectId, state.phase])
```

```tsx
// src/components/game/RoomView.tsx
<section id="narration" tabIndex={-1} ref={narrationRef} aria-label={t("narration")}>
```

`tabIndex={-1}` makes the section focusable from code without adding it to the Tab order. Now focus lands on the new room's description, you hear where you are, and one Tab takes you to the actions.

The second half is route changes. On a full page load the browser does this for you: focus starts at the top of the new document and the screen reader announces the title.
With client side routing, the URL changes and the content changes and focus just stays where it was, on a link that may not even be in the DOM anymore.

```tsx
// src/app/[locale]/FocusOnNavigate.tsx
export default function FocusOnNavigate() {
  const pathname = usePathname()
  const isFirstRender = useRef(true)

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    const h1 = document.querySelector('main h1[tabindex="-1"]')
    if (h1 instanceof HTMLElement) {
      h1.focus()
    }
  }, [pathname])

  return null
}
```

A component that renders `null` and exists only to move focus. Three details in there took me a couple of tries.

The first render guard matters, because on the initial load the browser has already done the right thing and stealing focus would undo it.
The selector is `main h1[tabindex="-1"]` and not `main h1`, so that a page can opt out simply by not making its heading focusable. The game screens do exactly that, because they manage focus on their own narration region and I do not want two things fighting over it.
And `h1 instanceof HTMLElement` rather than a cast, because `querySelector` can hand you back something that has no `focus` method.

## Two display modes, one accessibility tree

The game ships with Screen Reader Mode as the **default**. A black screen with the narration and nothing else.
Visual Mode is the pixel art version, with the typewriter and a pixel font.

Both modes render the same DOM. The difference is entirely CSS:

```css
/* src/app/globals.css */
body.display-screenreader .game-shell button:not([data-keep-visible]),
body.display-screenreader .game-shell a:not([data-keep-visible]),
body.display-screenreader .game-shell [data-role="ui"] {
  position: absolute !important;
  width: 1px !important;
  height: 1px !important;
  overflow: hidden !important;
  clip-path: inset(50%) !important;
  white-space: nowrap !important;
  opacity: 0 !important;
}
```

This is the standard visually hidden pattern, and the reason to use it instead of the obvious thing is the whole point.
`display: none` and `visibility: hidden` remove an element from the accessibility tree as well as from the screen. The button would not just be invisible, it would be gone, unreachable by Tab and invisible to the screen reader.
Visually hidden keeps the element in the tree, focusable and announced, and only takes it off the screen.

The `:not([data-keep-visible])` escape hatch is there for the few controls that have to stay on screen even in Screen Reader Mode, and there is a second rule that removes the focus outline from everything hidden this way, because otherwise you get a focus ring drawn around a one pixel box in the corner of a black screen.

## Speak the right language

Small thing, big effect. The `lang` attribute is what picks the screen reader's voice and pronunciation rules.
Spanish read out by an English voice is not "slightly off", it is unintelligible.

So the root layout resolves it on the server, and the HTML has the correct `lang` from the first byte:

```tsx
// src/app/layout.tsx
const locale = await getLocale()
return <html lang={locale}>
```

And a tiny client component keeps it in sync when you switch language in the middle of a session, without a full reload:

```tsx
// src/app/[locale]/SetHtmlLang.tsx
export default function SetHtmlLang({ locale }: { locale: string }) {
  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])
  return null
}
```

I had this wrong at first, with the attribute only being set on the client, which meant the first paint of every Spanish page was announced in English.
The commit is called "Render the correct html lang on the server" and it is four lines.

## I audited my own accessibility game and found some bugs

Here is the part I would rather not write, and the reason I am writing it.

I built this game in six days in April. Then it sat there, finished, for six months.
In November I sat down with VoiceOver and NVDA and actually used the whole thing end to end, the way I keep telling other people to do.

I found six real bugs. In an accessibility game. Built by somebody who does accessibility for a living. These are the commits:

- "Give narration sections an accessible name"
- "Add an h1 to the game page"
- "Render the correct html lang on the server"
- "Stop typewriter mode re-announcing the whole narration"
- "Improve route-change focus and heading semantics"
- "Translate hardcoded English strings in DialogueView"

Not one of those would have been caught by an automated test that I had at the time. There is no axe rule for "the typewriter re-reads the paragraph thirty times a second".
There is no linter that tells you the page has no `h1`, in the sense that matters, which is a person arriving on it and having nothing to orient against.

Every single one of them took about ten seconds to notice once I had headphones on, and the only reason I had not noticed them in April is that in April I was testing pieces, not playing the game.

If you take one thing from this post, take that. Use your own product with a screen reader for ten minutes. Not the component, the product.

## Don't forget to test it

I have now 438 tests across 20 files, running on every pull request, along with a lint job and a typecheck job.
Twelve of them are [jest-axe](https://github.com/nickcolley/jest-axe) assertions over the game screens, which is the cheap and obvious layer.

The interesting ones are in `tests/a11y/live-regions.test.tsx`, and they test behaviour rather than markup:

- there is exactly one `aria-live="polite" aria-atomic="true"` region in each of the six game phases
- it is never `assertive` and never a `role="alert"`
- changing room replaces the text in that region instead of adding a second one
- "Clue found" is announced exactly once, and not at all for a clue you already have
- the typewriter's animated copy is `aria-hidden` and carries no `aria-live`
- focus really does land on the narration section after moving, examining and starting a conversation

That list is basically a transcript of the six bugs. Every one of them is a test now, which is the only reason I am comfortable letting other people write episodes.

There is also an `integrity.test.ts`, and it turned into my favourite file in the repo.

Part of it checks that the two language versions of each episode agree on every room id, object id, character id, ending id and the clue count needed to accuse. The prose can diverge. The ids cannot. One assertion even checks the Spanish is not just the English pasted twice.

The rest of it plays the episode. It walks the room graph from the starting room, walks each character's dialogue tree from their entry node, and collects every clue that any object or any dialogue choice can hand you. Then it asks the questions a designer asks at 1am:

- can the player actually reach every room, and every dialogue node
- is every clue obtainable somewhere
- is `minCluesForConfrontation` a number you can actually reach
- does any ending require a clue the player cannot get
- is any dialogue choice gated behind a clue the player cannot get
- is every ending reachable, and is at least one of them a win
- is any object hidden behind a flag that no dialogue choice sets
- is any piece of prose a screen reader will read out left empty

These are not accessibility tests, and I nearly did not mention them here. But a dead end in a text game is an accessibility problem in the way that matters most: a sighted player stuck in a point and click adventure can scrub the screen for the thing they missed, and a player listening to it cannot. "There is nothing more to find here" and "you cannot get there from here" sound exactly the same.

They are also the thing that makes the invitation at the end of this post honest. A new episode is a data file, and nobody writing one should have to hold the whole graph in their head to know they have not quietly made the case unsolvable. The test suite holds it for them.

I am not going to pretend this was the plan. The order was: build it, play it with a screen reader, fix what hurt, and only then write the tests that stop it coming back.

## Five things you can do on Monday

No new library, no game, no budget.

1. **Go undercover.** Use your own product with a screen reader for ten minutes. VoiceOver is already on your Mac at Cmd + F5, and [NVDA](https://www.nvaccess.org/) is free on Windows.
2. **Follow the headings.** Navigate your page by headings only. If they do not tell the story of the page, that is a clue.
3. **Track the focus.** After every route change, ask where focus went. If the answer is "the body", you have found a bug.
4. **Listen for the silences.** Anything that updates without a page load needs a live region, or it happened silently.
5. **Check the accent.** The wrong `lang` on your `html` element means the wrong voice reading your entire page.

## Conclusion

The thing I did not expect is how much easier everything got once the text came first.
I did not have to add new parts at all, because there was nothing to add. The clue is a string in a data file, the action is a button with a real label, the room is a `section` with a heading.
Most of the accessibility work in this game is just HTML that I did not fight against.

Design for the screen reader, not around it.

You can play the game at [thea11ygame.com](https://www.thea11ygame.com), and the source is on [GitHub](https://github.com/bolonio/thea11ygame).
It is an open-source project and I would genuinely love contributions, especially new cases and new languages. You can follow the [contributing guide](https://github.com/bolonio/thea11ygame/blob/main/CONTRIBUTING.md), and the issue template asks which screen reader you were using, because accessibility bugs in this game are the bugs I most want to hear about.

If you want to continue learning about web accessibility, you can follow me on [my twitter account](https://twitter.com/bolonio), and do not hesitate to [contact me](/en/about) or tweet me if you have any questions or doubt.

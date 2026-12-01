---
publish: published
date: '2026-12-01'
title: The first public Alpha of Riff Racers
author: Daniel Schmid
seoTitle: 'Riff Racers: first public Alpha'
description:
  'The first public Alpha of Riff Racers: what you can play, how I tested it, what is still rough and how to
  send feedback.'
teaser:
  Five tracks, twelve drivers and a full field of AI opponents are in the first public Alpha. It is free,
  unfinished and tested on a small number of machines.
kicker: A free, early build for Linux and Windows, and a list of what is still rough.
tags: [riff-racers, alpha, kart-racing, defold, feedback]
hero: devlog-first-alpha-iron-chorus-start-grid
videos:
  - id: t5iiFzTf9v4
    title: Riff Racers – Free Alpha Trailer | Arcade Kart Racing with a Metal Soundtrack
    poster: devlog-first-alpha-trailer-poster
sources: [owner-alpha-release, itch-alpha-download]
---

The first public Alpha of Riff Racers (version 0.1.0-alpha.1) is a free download for Linux and Windows on [itch.io](https://brimframe.itch.io/riff-racers). It is an early build. Some things are rough, a few are untested, and I would like to hear what you find.

The trailer below is real gameplay captured from the Alpha, with the game's own sound. The AI drives the player's kart in these recordings.

{{video:t5iiFzTf9v4}}

## What you can play

The Alpha contains the first metal world with five tracks: Iron Chorus, Razorline Riot, Cathedral Circuit, Thunderforge and Frostfire Run. You race against eleven AI drivers, and the field uses the twelve drivers and their karts that I have shown in earlier posts. You can race single races, play the full World Championship, or build up My Racing Career with fans, unlocks and trophies.

{{figure:devlog-first-alpha-track-select|Track select: Iron Chorus is unlocked, the other four tracks are locked in a fresh profile.}}

The build also has five difficulty levels, pit stops with tyre choices, rain and snow that change grip, drift boosts and the Groove meter, and Riff Rewind, which keeps the best moments of a race. Local two-player co-op is in too, but I have only tried it with virtual controllers so far. The game is English only.

{{figure:devlog-first-alpha-razorline-riot-jump|Razorline Riot: a ramp over a gap.}}

{{figure:devlog-first-alpha-thunderforge-rain|Thunderforge in the rain: a hazard on the road.}}

## What I tested, and what I did not

Before the release the build went through 22 full races with a field of twelve across all five tracks, at different difficulties and lap counts. They found a bug I want to mention: in seven-lap races on Thunderforge, two AI karts could stop at the pit wall, get reset after twenty seconds and stop at the same place again, so the race never finished. The route into the first pit bays ran too close to the wall. That is fixed, and a test now checks the pit routes of every track.

I ran the Linux build on Fedora with an AMD Radeon 890M. At 1920×1080 the release build kept real-time pace on a 60 Hz display with a full field. An uncapped test of the development build ran at roughly 80 to 90 frames per second. I tested the Windows build on Windows 11 with an AMD Radeon 780M. For controllers, I tried one 8BitDo Ultimate 2C. Xbox, PlayStation and Steam Deck controllers are untested, and so is any other hardware. I have no minimum specification, because I have only measured the machines above.

## What is still rough

The full list is on the [itch.io page](https://brimframe.itch.io/riff-racers). The ones you are most likely to notice:

- The game uses mostly one processor core. When another heavy program runs, the frame rate can drop sharply and single frames can take a long time. Closing other programs or choosing a lower graphics preset in Settings helps.
- Saved Riff Rewind highlights are tied to the exact game version, so they will not load after an update.
- The REDUCED BRIGHT EFFECTS option does not dim the particle effects on the tracks. Flash limiting works.
- On Frostfire Run, one or two AI drivers can miss the Hellfire Leap in the last lap, fall under the road and be put back on track.

## How to send feedback

The easiest way is a comment on the [itch.io page](https://brimframe.itch.io/riff-racers). Please include the version (bottom right of the title screen, and at the top of Settings and Credits), your system, what you did and what happened.

The download contains a file called `FEEDBACK.txt` with a short template and five optional questions: how the kart feels, which track you liked most and least, whether the AI drivers feel fair, how the music and sound are, and how the game ran on your computer.

The game collects no data and has no telemetry. Its only network request is an optional update check at start (it asks itch.io whether a newer version exists, sends no account or ID, and can be switched off in Settings → Gameplay → UPDATE CHECK), so anything I learn comes from what you write.

## How AI was used

The soundtrack was generated locally with the music model ACE-Step 1.5. One interface illustration was generated with an image model. The 3D models were built in Blender with the help of an AI assistant, and the game code was written with AI coding assistants. Design, direction, selection and testing are mine.

## What comes next

I will read your feedback first. Bugs that stop a race or lose data come before anything else, and I will package and check the next Alpha build again before I upload it. I am not giving dates or promising features yet.

[Download the Alpha on itch.io](https://brimframe.itch.io/riff-racers)

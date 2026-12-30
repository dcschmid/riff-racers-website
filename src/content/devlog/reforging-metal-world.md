---
publish: published
date: 2026-12-30
title: 'Reforging Metal World: what changed on all five tracks'
author: Daniel Schmid
seoTitle: 'Riffcharged Racing: Metal World rebuilt'
description:
  'All five Metal World tracks have been rebuilt: shortcuts that can go wrong, clearer hazards, twelve pit bays
  and what 75 test races taught me.'
teaser: >-
  Four shortcuts in Metal World were close to free. Now they can go wrong, every driver has a pit bay, and a bell
  that had been swinging the wrong way since the first Alpha finally hits where you see it.
kicker: Shortcuts with a price, a pit bay for every driver, and what the test races found.
tags: [riffcharged-racing, development, track-design, metal-world, alpha]
hero: track-iron-chorus-hero-0-3-0
videos:
  - id: ayrF6YsC6Fg
    title: Riffcharged Racing | 5 Full Laps on All 5 Metal World Tracks | Alpha Gameplay
    poster: devlog-reforging-metal-world-laps-poster
sources:
  [
    owner-metal-world-refresh,
    captures-0-3-0-alpha-1,
    github-0-3-0-alpha-1-release,
    itch-0-3-0-download,
    youtube-metal-world-full-laps,
  ]
---

I started this rebuild with one question: **what makes a track worth learning, not just worth seeing once?**

All five Metal World tracks have changed, and the new versions are in 0.3.0-alpha.1, the first release under the name Riffcharged Racing.

One problem was easy to miss. In my [post about handling and shortcuts](/devlog/riff-racers-making-every-lap-count/) I wrote that a shortcut which always wins stops the main road from being a real choice. Then I measured it. In simulated races on the old layouts, the computer-driven karts took four of the shortcuts 2,240 times and never failed once.

That had to change. Every track now has at least two shortcuts, two jumps and four hazards of its own. Every hazard shows a visible warning and leaves a safe line, and every jump is optional.

## Iron Chorus: lift, or hit the wall

{{figure:track-iron-chorus-overview-0-3-0|Iron Chorus, seen from above. Captured in the game with a free camera, version 0.3.0-alpha.1.}}

The old Amp Cut was a straight corridor. It's now the Foundry Lane, and it bends both ways between its walls. In my tests, a kart that kept its speed up hit the wall and lost the shortcut. One that slowed down a little got through.

At the Speaker Jump, the narrow ramp is now the Iron Leap and crosses a pit. The wide, safe ramp stands right beside it.

## Razorline Riot: a new piece of road

{{figure:track-razorline-riot-overview-0-3-0|Razorline Riot, seen from above. Captured in the game with a free camera, version 0.3.0-alpha.1.}}

This is the only track that got a completely new piece of main road. The Driftwall Ring used to have a wide bend in the middle that asked nothing of you. Now the road makes a tight extra loop, and Cutline Alley, a narrow lane between steel walls, cuts across it.

The same ring has the Razorline Shutters: two steel gates, one from the left and one from the right. One side of the road always stays open.

Cutline Alley is still a mild risk. Only 3 of 1,010 runs in the test races were not completed.

## Cathedral Circuit: the bell that lied

{{figure:track-cathedral-circuit-overview-0-3-0|Cathedral Circuit, seen from above. Captured in the game with a free camera, version 0.3.0-alpha.1.}}

The Bell Pendulum has been in the game since the first Alpha, and it was wrong the whole time. The bell you saw swung one way, while the bell that could hit you swung the other. At worst they were more than seven metres apart, so you could be hit by a bell that was hanging somewhere else.

Now both move together. A light comes on just before the bell can hit you, and a striped patch on the road shows where.

The Cloister Cut has become the Crypt Passage, a narrow vaulted lane with a bend each way. Make it through and the boost at the exit is stronger and longer than before. Hit the wall too hard and you get none.

## Thunderforge: brake for the anvil

{{figure:track-thunderforge-overview-0-3-0|Thunderforge, seen from above. Captured in the game with a free camera, version 0.3.0-alpha.1.}}

The shortcut through the forge hall used to be fastest if you never touched the brake. Its replacement, the Anvil Passage, points you straight at a giant anvil with a tight bend right in front of it. Test karts that braked came through. Those that went in at full speed didn't.

Outside, a huge hammer-shaped stage with two glowing coils now stands beside the road.

## Frostfire Run: a very helpful ice wall

{{figure:track-frostfire-run-overview-0-3-0|Frostfire Run, seen from above. Captured in the game with a free camera, version 0.3.0-alpha.1.}}

The Glacier Cut is now an ice tunnel with a slick bend, and you're meant to brake before it. My first version got that wrong. Not braking at all was still the fastest way, because the wall slowed the kart down to the right speed for free.

Now even a light scrape at high speed costs you the shortcut, while a small touch after proper braking is forgiven. It's the riskiest of the five tracks' shortcuts: 35 of 772 runs in the test races were not completed.

You can also see the ice in the first bend now. It was there before, with the same grip, but it was almost as dark as the road.

## A pit bay for every driver

All five tracks now have twelve pit bays, one per driver. Before, Iron Chorus had ten, and Razorline Riot and Cathedral Circuit had only six.

In my pit lane simulation, all twelve karts can stop in the same lap, each in its own bay. But neither there nor in the test races were more than four being served at the same moment, so don't expect a full house. Karts leaving the pits give way to racing traffic.

{{figure:track-thunderforge-twelve-bays-0-3-0|Twelve pit bays on Thunderforge. Staged in the game with a free camera, version 0.3.0-alpha.1.}}

## People, stages and places

Every track has its own stage, stands and crowd. The people in the stands now move one by one instead of as a block.

{{figure:track-iron-chorus-grandstand-view-0-3-0|Between the fans at the start line of Iron Chorus. Staged in the game with a free camera, version 0.3.0-alpha.1.}}

The crowd and the hazard machinery were made for this game in Blender. Some speaker towers and pit garages started from CC0 models by iPoly3D and tevy, adapted in Blender. Each track also has a new race song, and the last lap plays its strongest part. The songs were generated locally with ACE-Step 1.5. I described how I use AI in the [post about the first Alpha](/devlog/riff-racers-first-public-alpha/).

## What the tests taught me

The last big round was 75 automated races with twelve computer-driven karts each. Every kart reached the finish, and all 442 pit stops were completed. In the round before that, one race stopped with an error because, for a single frame, the game was showing three pit crews instead of two.

The tests also turned up things that were simply broken:

- In the rain, AI karts kept hitting walls. On Razorline Riot that meant about seven crashes per wet race. They now keep a reserve on wet and snowy roads, and it's closer to one.
- If you asked for a pit stop on the start straight, the pit exit could stop your kart on the road and forget the request. It happened on all five tracks.
- Launch ramps had an invisible wall at the edge that stopped karts dead.
- About 160 models had parts turned inside out, which showed up as holes. The rock columns on Thunderforge were among the worst.

On my one test laptop (Radeon 890M), every track averaged more frames per second than before the rebuild, measured the day before release.

## What is still rough

- On Frostfire Run, AI karts can pile up in the Glacier Cut and on the High Road.
- Single frames can be slow and may show as a short stutter.
- Track select still shows Cathedral Circuit, Thunderforge and Frostfire Run as they looked before the rebuild.
- I have only run this version on Linux so far. The Windows and macOS builds have never been started. If you try one, please tell me what happens.

The full list is in the [changelog](/changelog/).

## Take a lap

If you want to look first: this video shows one complete lap on each of the five tracks, driven by the computer in traffic.

{{video:ayrF6YsC6Fg}}

Version 0.3.0-alpha.1 is free on [itch.io](https://brimframe.itch.io/riffcharged-racing). Older versions show no update notice for it, so please download it by hand. Your saves stay valid. You can find every track with its shortcuts, jumps and hazards under [Worlds](/worlds/).

All screenshots in this post were captured in the game with a free camera, and some of them are staged.

Test races can tell me whether a kart gets around the track. They can't tell me whether a corner is fun. If one of them isn't, I'd like to know which one.

— Daniel

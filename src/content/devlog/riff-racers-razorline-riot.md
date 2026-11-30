---
publish: published
date: '2026-10-14'
title: Razorline Riot – Faster, Tighter, Meaner
description:
  'Rebuilding Razorline Riot for Riff Racers: tighter corners, hard drifts, industrial hazards, a risky
  shortcut and a jump that rewards commitment.'
teaser:
  Razorline Riot is the second rebuilt track for Riff Racers — a tighter, faster and more aggressive circuit
  built around hard drifts, industrial hazards, a risky shortcut and a jump that rewards commitment. Here’s how
  it went from an old demo layout to a finished track.
tags: [riff-racers, development, razorline-riot, track-design]
hero: track-razorline-riot
videos:
  - id: wDDfm4oY-no
    title: Riff Racers – Razorline Riot Track Showcase
    poster: track-razorline-riot
sources: [brimframe-devlog-assets, owner-devlog-migration]
---

After finishing [Iron Chorus](/devlog/riff-racers-iron-chorus-reworked/), I knew the second track couldn’t just be more of the same.

Iron Chorus is loud, heavy and theatrical. It feels like racing straight through a metal festival and an industrial complex at the same time. For the next track in [Riff Racers](/game/), I wanted something different — faster, tighter and a little less forgiving.

That became **Razorline Riot**. I wanted to turn the energy of thrash metal and punk into a track that keeps pushing you towards the next corner. It took several rebuilds to get there.

{{video:wDDfm4oY-no}}

## Starting over instead of patching the old track

Razorline Riot already existed in the original demo, but fairly early on I decided not to keep building around the old layout. I did the same with Iron Chorus, and it was the right call there too.

So instead of asking how to improve the old version, I asked a more useful question:

**What should Razorline Riot actually feel like to drive?**

The answer was very different from Iron Chorus. I wanted shorter sight lines, harder direction changes, corners that reward a clean drift, tighter spaces and more moments where taking the fastest line also means taking a little more risk.

The track settled into a series of distinct areas: the Riot Arena around the start and finish, the tight Knife Alley section, the elevated Razor Bridge, the mechanical Core Pit, a risky shortcut, the faster outer ring and finally the run back into the arena. That structure became the backbone for everything that followed.

{{figure:track-razorline-riot-knife-alley|Knife Alley: short sight lines, tight corners and very little time to settle.}}

## Making the track feel fast without just adding straights

I did not want to create speed by making the track wider and filling it with long straights. Razorline Riot keeps you busy. You’re setting up the next corner as you exit the previous one, deciding whether to keep momentum or brake for a cleaner line, and judging whether to take the risky route this lap.

That is also why lap time mattered. The final track sits roughly in the range I was aiming for, with a normal lap landing in the low one-minute-and-teens depending on how cleanly you drive. It feels substantial without becoming a long endurance lap, and most of that time is spent driving rather than waiting for the next interesting part.

{{figure:track-razorline-riot-razor-bridge|Razor Bridge takes the racing line above the industrial sections below.}}

## A shortcut with a reason to exist

The shortcut took the most iteration. At first it worked, but it still looked and felt like an alternate road attached to the main track afterwards. I wanted you to see the route choice before reaching the turn.

The final version opens naturally out of the main route. The barriers and road geometry separate, the line becomes narrower, and the shortcut gradually turns into something more dangerous.

Then comes the jump, which finally gave the shortcut a proper **risk versus reward** identity. A clean approach can save time. Get the entry wrong, miss the landing or carry the wrong speed and the safer route suddenly looks like the smarter one. That is much closer to what I originally wanted from Razorline Riot.

{{figure:track-razorline-riot-catwalk-jump|The shortcut’s jump. A clean approach saves time; the landing still needs to be right.}}

## Giving the track some teeth

For quite a while the danger was missing. The track looked aggressive, but most of that aggression was visual. During the later passes I added hazards that belong to the environment instead of random obstacles on the road.

The Core Pit was the obvious place. Machinery, moving industrial elements and other trackside hazards now make that part of the lap feel different from the faster outdoor sections.

I’ve kept them readable and predictable, because I don’t want a player getting hit by something they couldn’t reasonably see. You notice a danger, learn its rhythm and eventually use that knowledge to carry more speed through the section.

{{figure:devlog-razorline-riot-core-pit-hazards|The Core Pit’s machinery gives this part of the lap its own rhythm.}}

## Background that keeps moving

A static background can look fine in a screenshot and still feel dead while you drive through it. Razorline Riot had that problem for a while: there were crowds, structures, lights and machinery everywhere, but too much of it just sat there.

Later polish passes added crowd movement, industrial machinery, lighting, effects and small bits of environmental animation. None of it is meant to steal attention from the track. It is there so the race feels like it happens in a place that keeps existing beyond the racing line, and it made a bigger difference than I expected.

{{figure:devlog-razorline-riot-outer-ring|The faster Outer Ring, with the driftwall marking the curve and pyro along the inside.}}

## And yes, it has a pit lane now

This wasn’t part of the original plan, but while working on the start and finish area I realised it was a good time to prepare for something I want to try later: **pit stops**.

Razorline Riot now has a pit lane running alongside the start area. There is no full pit-stop system yet. No tyre changes, repairs or strategy mechanics are active. For now the point was to build the infrastructure properly: pit entry, pit wall, service bays, pit exit and a layout that can support those systems later without forcing me to rebuild the arena again.

I also wanted it to belong to Razorline Riot rather than look like a clean Formula 1 garage dropped into a punk racing arena. The service area is industrial and improvised, with scaffolding, equipment and the same visual language as the rest of the track. I’m looking forward to coming back to it.

{{figure:devlog-razorline-riot-pitlane|The pit lane is in place. Actual pit-stop mechanics are still something to explore later.}}

## The unglamorous part: making everything actually solid

The final rounds were less exciting to look at. I went through the objects around the racing line and checked whether something that looked solid really was. Some props looked like you should crash into them but could be driven through. Transitions around ramps, shortcuts and the pit lane worked but didn’t yet look like part of the original road geometry.

Those are easy to miss when you spend most of your time on the ideal racing line. To find them I deliberately drove into barriers, props, the sides of ramps and the wrong side of shortcut entries. Those awkward approaches caught things I had missed on clean laps. Defold’s physics debugging, used alongside the running game, made it much easier to see whether the visible world and the collision world agreed.

## A better workflow than “change it and hope”

Riff Racers now runs on **Defold 1.14.0**, and during this track I started using the Defold MCP much more alongside the Blender workflow. Instead of editing files and discovering problems much later, I can inspect the project, change something, build it, launch the game, check the real behaviour and go around again.

For visual work the same rule holds as before: something isn’t finished because it looks good in Blender or because the collection is technically correct. It has to work from the actual racing camera. That has been one of the most useful lessons from rebuilding these tracks.

## Razorline Riot finally feels like Razorline Riot

I’m happiest that the second track no longer feels like another version of Iron Chorus. Iron Chorus is big, theatrical and heavy. Razorline Riot pushes you from corner to corner, gives you less time to settle and rewards a cleaner, more aggressive rhythm. The bridge, the machinery, the risky shortcut, the jump, the pit lane and the crowd all help visually, but the real difference is in how the lap flows.

It took quite a few rebuilds, polish passes, collision fixes and questionable jumps into scenery to get there. I think it was worth it.

{{figure:devlog-razorline-riot-finale|Back into the Riot Arena for the final part of the lap.}}

**Razorline Riot is finished.** Time to move on to the next track.

— Daniel

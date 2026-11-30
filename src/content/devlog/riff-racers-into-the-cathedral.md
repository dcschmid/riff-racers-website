---
publish: published
date: '2026-10-15'
title: 'Riff Racers Devlog: Into the Cathedral'
description:
  'Building Cathedral Circuit for Riff Racers: a gothic track with shortcuts, jumps, hazards, a pit lane
  and a living cathedral environment.'
teaser:
  Riff Racers heads somewhere darker. Cathedral Circuit brings gothic ruins, risky shortcuts, huge jumps and
  a living night-time cathedral to the first demo.
kicker: Track 3 is finished — and this one took Riff Racers somewhere quite a bit darker.
tags: [riff-racers, development, cathedral-circuit, track-design]
hero: track-cathedral-circuit
videos:
  - id: MvOc2T5NI2g
    title: Riff Racers – Cathedral Circuit Track Showcase
    poster: track-cathedral-circuit
sources: [brimframe-devlog-assets, owner-devlog-migration]
---

After the noise and aggression of the [previous tracks](/devlog/riff-racers-razorline-riot/), I wanted the third demo track to feel old, huge and slightly dangerous. A ruined cathedral seemed like an unlikely place for a race, which made me want to try it.

That became **Cathedral Circuit**.

{{video:MvOc2T5NI2g}}

## A darker side of Riff Racers

I pictured a night race through a massive gothic cathedral: moonlight through broken arches, stained glass, firelight and towers disappearing into the darkness. The difficulty was keeping all of that **readable at racing speed**.

Early versions leaned too heavily on black and very dark materials. They looked atmospheric standing still, but once I started driving, much of the architecture disappeared. Walls blended into the background, corners were harder to read and the scene lost depth. I needed stronger contrast to make the route visible.

Deep blues and muted purples now form most of the environment, while fire, stained glass and warmer lighting pick out the important parts. It is probably still the darkest track in Riff Racers so far, but hopefully not in the sense of _“I have no idea where I'm going.”_

## Building a track through the architecture

I didn't want a normal race track with cathedral models placed around it. The cathedral itself had to become part of the racing line, and that changed the layout.

The route passes through large interior spaces, ruined side passages, cloisters, elevated sections and broken galleries. In places you can see another part of the track above or below you, and areas you've already driven through appear again from a different angle. That verticality became one of the defining ideas of the track.

The main nave gives the start and finish a large, open space, while other sections get much tighter and more technical before opening up again around the Grand Apse and Bell Tower. I wanted fast sections to lead into technical ones, with a little room to look around before the next risky shortcut.

{{figure:track-cathedral-circuit-grand-apse|Cathedral Circuit's Grand Apse became one of the track's major visual landmarks.}}

## The shortest route isn't always the easiest one

Cathedral Circuit has several places where the fastest line isn't the safest one. One of the main shortcuts runs through the cloister. The normal route gives you more room and a cleaner line. The shortcut is shorter, but the entry is tighter and there is much less space to fix a mistake once you've committed. A more dangerous route runs through one of the ruined upper sections and includes a jump through part of the broken architecture.

I spent a good while making the shortcuts feel like they belonged to the building. Earlier versions had the classic game-level problem of:

**road → random ramp → congratulations, this is apparently a shortcut now.**

It worked mechanically, but it looked wrong. So a lot of the later work was about letting these routes grow out of the environment. An old corridor continues where the main route turns away, and a damaged gallery offers an alternative line. A collapsed floor gradually becomes a ramp. Those connections make the shortcuts feel like routes through the building.

{{figure:track-cathedral-circuit-cloister-cut|The cloister offers a tighter, riskier alternative to the main racing line.}}

## And yes, there are jumps

There are two larger jump moments on the circuit. The first crosses a ruined gap in the cathedral complex. The second comes later around the Bell Tower and is a little less forgiving.

Riff Racers already has plenty of chances to launch a kart somewhere it shouldn't be, so the point was making these jumps a natural consequence of driving through a collapsing structure. The road now builds towards each jump, and nothing turns into a ramp out of nowhere. The landing areas got a lot of attention too, because a spectacular jump is much less fun when the reward is driving face-first into a wall. Ask me how I know.

{{figure:track-cathedral-circuit-broken-gallery|A broken gallery becomes a jump through the ruins.}}

## The Bell Tower needed to do something

The Bell Tower became one of my favourite areas. It is already a strong visual landmark, so leaving it as static scenery felt like a missed opportunity. There is now much more movement around it, including the bell mechanism itself.

It also gave me a place for some environmental danger without turning the track into an obstacle course. I wanted Cathedral Circuit to have hazards, but not a timing puzzle at every corner. It's still a racing game first. The hazards give certain sections personality and occasionally make you reconsider your line, rather than having you spend the race dodging things falling from the ceiling. Although, to be fair, some things do fall from the ceiling.

{{figure:devlog-cathedral-circuit-bell-tower|The Bell Tower mixes verticality, movement and one of the track's environmental hazards.}}

## Making the cathedral feel alive

This was one of the biggest changes during the final passes. A huge environment can look surprisingly dead when everything in it is frozen.

Cathedral Circuit now has a lot more subtle movement in the background. Banners move, fire flickers, and smoke and particles drift through the ruins. The crowd has more variation, with people on balconies and in the larger spectator areas, and the moving Bell Tower mechanism makes that part of the building feel active.

None of it is meant to pull your attention away from driving. Most of it is something you notice in the corner of the screen. Together, though, it makes the place feel less like a level loaded into memory and more like an event taking place.

{{figure:devlog-cathedral-circuit-close-racing}}

## The pit lane is part of the track now

I wanted to account for the pit lane early. Not every pit-related gameplay system does something yet, but I didn't want to reach the point where the game needed a pit lane and there was nowhere sensible to put one.

So Cathedral Circuit has one built into the architecture. Instead of a second strip of asphalt next to the main straight, it runs through a section that could plausibly have been repurposed for the event, with an entry and exit that blend into the racing line. It probably won't be the first thing anyone notices in a screenshot, but it makes the track much easier to build on later.

{{figure:devlog-cathedral-circuit-pitlane|The pit lane is built into the cathedral's architecture.}}

## Then came the unglamorous part

Once the track looked good, there was still a lot of work left, and this is the bit screenshots don't show. I drove into walls, pillars and barriers, approached shortcuts from bad angles, missed jumps on purpose and tested the sides of ramps. I found solid-looking objects with no collision, collision where it did not belong, and AI drivers getting thoroughly stuck in gothic architecture.

A fair amount of the final work was simply trying to break the track. Solid objects needed reliable collision, and the AI needed to understand the shortcuts. Jumps had to work at more than one exact speed, with sensible respawn positions when a kart fell off. It isn't the glamorous part of building a track, but it is usually the difference between something that looks finished and something that feels finished.

## One track, two very different moods

As the first demo comes together, I'm enjoying how different the tracks are becoming. I don't want the final set to feel like the same environment with different props.

Cathedral Circuit is slower and more atmospheric in places, more vertical, and more focused on route choice and environmental danger. It still has the speed and exaggerated arcade feel that [Riff Racers](/game/) is built around, but it gets there differently. When you leave one track and load another, I want it to feel like you've gone somewhere new.

## Three down

With Cathedral Circuit finished, another major piece of the first demo is in place. There are still more tracks to finish, more drivers to work on, and plenty of small things that will turn up once everything starts coming together.

Cathedral Circuit started as:

_"What if we race through a giant ruined cathedral at night?"_

It ended up as one of the more complicated tracks I've built for the game. Which, in retrospect, was probably inevitable.

{{figure:devlog-cathedral-circuit-final-approach}}

**Cathedral Circuit is now complete and will be part of the upcoming Riff Racers demo.**

More soon.

— Daniel

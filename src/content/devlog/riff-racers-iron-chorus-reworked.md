---
publish: published
date: '2026-10-14'
title: 'Iron Chorus: From Demo Track to Real Circuit'
description:
  'Rebuilding Iron Chorus for Riff Racers: how an early demo track became a full circuit with new environments,
  hazards, shortcuts and a pit lane.'
teaser:
  Iron Chorus started as one of Riff Racers’ earliest demo tracks. After several redesigns it has grown into
  a fuller circuit with new environments, hazards, shortcuts and a pitlane.
tags: [riff-racers, development, iron-chorus, track-design]
hero: track-iron-chorus
videos:
  - id: v3FUxVP3HwU
    title: Riff Racers – Iron Chorus Track Rework trailer
    poster: devlog-iron-chorus-trailer-poster
sources: [brimframe-devlog-assets, owner-devlog-migration]
---

**Iron Chorus was one of the first tracks I built for Riff Racers.** It worked, you could race on it, and it already had some of the heavy metal atmosphere I wanted for the game.

But after spending more time on Riff Racers — updating the characters, the karts and the overall visual direction — the track started to feel like exactly what it was: an early demo track. I decided to rebuild most of it.

{{video:v3FUxVP3HwU}}

## The old Iron Chorus did its job

The original version was simple. There was a road, some speakers, a crowd, a few ramps and enough scenery to say what the game was about: a racing game set inside a ridiculous heavy metal festival. That was fine at the time.

The problem was that the rest of Riff Racers kept moving forward. The characters became more expressive, the karts got a stronger visual identity, and I settled on a more consistent stylised 3D look. Iron Chorus suddenly felt very flat in comparison.

It was also short. A good lap took roughly 40 seconds, and many sections were just roads connecting one corner to the next. I wanted the new version to feel like a festival you could race through, with distinct areas around the circuit.

## Making the track feel like a journey

The main goal of the rework was to give each part of the lap its own identity. The start and finish sit inside the main festival arena, surrounded by the crowd and the main stage. From there the track moves into huge speaker and amplifier structures, elevated sections, industrial areas and backstage passages, and eventually back towards the arena.

Those areas give you landmarks, so a screenshot should tell you roughly where on the track it was taken.

It also let me move away from the very flat layout of the original. Iron Chorus now has much more verticality. Parts of the circuit pass above and below other sections, there are larger elevation changes, and the jumps are built into the track instead of looking like ramps someone dropped onto the road five minutes before the race.

{{figure:track-iron-chorus-amp-canyon|Amp Canyon: one of the sections that now has its own look instead of repeating the same scenery.}}

## Low poly shouldn’t mean low effort

This rework also taught me something about the visual style of Riff Racers. I still want a clean, stylised and relatively low-poly look. But there is a big difference between _stylised_ and _unfinished_.

Some of the earlier assets were too simple. The audience was a good example: from a distance, the original grandstands looked more like rows of coloured blocks than people. For the new version I spent more time making the spectators readable as spectators, while keeping them simple enough for a game where you fly past them at speed. The stages, speaker towers, industrial machinery, flames and trackside props got the same treatment.

I don’t want to fill the screen with tiny details nobody will notice. I’d rather have fewer shapes and make them look deliberate. That has become a rule for the rest of the game:

**Low poly is the art style. It isn’t an excuse for an asset to look unfinished.**

{{figure:devlog-iron-chorus-crowd|The crowd now reads as spectators instead of rows of coloured blocks, even at racing speed.}}

## The track needed more than prettier scenery

Some early versions looked nicer but still felt like a decorated road, so the later passes focused on gameplay. Shortcuts now have proper entrances and exits instead of appearing in the middle of the main route. Jumps are built into the surrounding road geometry. Solid-looking objects behave like solid objects when you hit them.

One problem showed up during polishing: you could drive straight through some of the huge equipment cases beside the racing line. I went through the track again looking for that kind of thing: missing collisions, awkward barriers, track seams, objects clipping into one another, strange ramp transitions and visual glitches. It is not glamorous work, but it may be the most important part of the rework.

{{figure:track-iron-chorus-backstage-cut|The backstage shortcut now has a proper entrance and exit instead of appearing in the middle of the main route.}}

## Adding some danger

The industrial sections gave me a reason to experiment with moving hazards instead of keeping everything static. Presses, flames and machinery can now be more than background decoration.

I did not want an obstacle course, because Riff Racers is still a racing game. The hazards are there to make lines more interesting and give parts of the track their own rhythm. They need to be visible, predictable and fair enough that getting hit feels like a mistake rather than bad luck.

{{figure:devlog-iron-chorus-forge|The forge section: hazards that make the line more interesting without turning the track into an obstacle course.}}

## A world that doesn’t stop at the track barriers

I also wanted the areas around the road to feel less frozen. Crowds can move, stage elements can animate, machines can run in the background, lights can move and the forge areas can look like they are operating.

Not everything needs to move, and making everything move tends to look worse. A few carefully placed animations are enough to sell the idea that these races take place inside a ridiculous travelling metal event rather than on an isolated test track.

## The pitlane

One of the later additions is the new pitlane next to the start and finish area. There is no full pit-stop system yet, so this is groundwork. I wanted to reserve the space now instead of bolting a pitlane onto a finished track six months from now.

The area already has its own pit wall, service bays and backstage equipment, and the layout is prepared for pit-stop mechanics later. I’m not ready to talk about what those mechanics will be. I have a few ideas.

{{figure:track-iron-chorus-service-lane|The new pitlane. The space is reserved and the layout is ready for pit-stop mechanics that are still in the ideas stage.}}

## Longer laps, hopefully better laps

The other major change is the length of the circuit. I’m aiming for roughly **one minute to one minute thirty seconds per lap**, depending on the driver and the route they take.

I did not want to get there by adding longer straights. The extra time had to come from racing: more corners, elevation changes, different lines, shortcuts, jumps and sections with their own gameplay. Iron Chorus is still supposed to be fast. There is just more happening during a lap now.

{{figure:devlog-iron-chorus-hero-jump|The hero jump: one of the moments that makes the longer lap feel like actual racing instead of a longer road.}}

## When is a track actually finished?

Knowing when to stop was probably the hardest part. There was always another prop, light or animation to adjust, or a corner that could be five percent better.

Iron Chorus has been through several major iterations, followed by passes for collision, track flow, hazards, animation, the pitlane, AI behaviour and visual glitches. I can finally call it finished. Or at least the game-development version of finished:

**finished until I find an actual bug.**

It also gives me a quality benchmark for the other tracks. I now know roughly how detailed the environments should be, how much background activity feels right, what the spectator areas should look like, how large the landmarks need to be and how much variety I want inside a single lap. That should make rebuilding the remaining tracks a little less chaotic. Hopefully.

{{figure:devlog-iron-chorus-finale|The rebuilt Iron Chorus, with the main stage and the full festival around the start and finish straight.}}

## Next up

Iron Chorus is only the first of the original demo tracks to get this treatment. Four more are waiting, and each needs its own layout and atmosphere.

The next one is **Razorline Riot**. It is supposed to be faster, tighter and more aggressive, so I already know I’m going to regret some of my ideas for it. But that is a problem for the next devlog.

— Daniel

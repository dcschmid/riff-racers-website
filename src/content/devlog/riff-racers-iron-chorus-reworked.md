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

But after spending more time on Riff Racers — updating the characters, the karts and the overall visual direction — the track started to feel like exactly what it was: an early demo track.

I decided to rebuild most of it.

{{video:v3FUxVP3HwU}}

## The old Iron Chorus did its job

The original version was simple. There was a road, some speakers, a crowd, a few ramps and enough scenery to communicate the basic idea: this is a racing game set inside a ridiculous heavy metal festival.

And honestly, that was fine at the time.

The problem was that the rest of Riff Racers kept moving forward. The characters became more expressive, the karts got a stronger visual identity, and I settled on a more consistent stylised 3D look for the game. Iron Chorus suddenly felt very flat in comparison.

The track was also short. A good lap could be finished in roughly 40 seconds, and many sections were essentially just roads connecting one corner to the next.

I wanted the new version to feel like a festival you could race through, with distinct areas around the circuit.

## Making the track feel like a journey

One of the main goals of the rework was to give each part of the lap its own identity.

You now move through different areas of the Iron Chorus festival instead of driving through variations of the same scenery. The start and finish sit inside the main festival arena, surrounded by the crowd and the main stage. From there the track moves into huge speaker and amplifier structures, elevated sections, industrial areas, backstage passages and eventually back towards the arena.

The different areas give you landmarks, so a screenshot should tell you roughly where on the track it was taken.

It also helped me move away from the very flat layout of the original track. Iron Chorus now has much more verticality. Parts of the circuit pass above and below other sections, there are larger elevation changes, and the jumps are integrated into the track instead of simply looking like ramps someone dropped onto the road five minutes before the race.

{{figure:track-iron-chorus-amp-canyon|Amp Canyon: one of the sections that now has its own look instead of repeating the same scenery.}}

## Low poly shouldn’t mean low effort

This rework also taught me something about the visual style of Riff Racers.

I still want the game to have a clean, stylised and relatively low-poly look. But there is a pretty big difference between _stylised_ and _unfinished_.

Some of the earlier assets were technically doing their job, but they were too simple. The audience was a good example. From a distance, the original grandstands often looked more like rows of coloured blocks than actual people. For the new version I spent more time making the spectators readable as spectators, while still keeping them simple enough for a racing game where you fly past them at speed.

The same happened with the stages, speaker towers, industrial machinery, flames and trackside props.

I don’t want to fill the screen with tiny details nobody will ever notice. I’d rather have fewer shapes, but make those shapes look deliberate.

That has become a useful rule for the rest of the game:

**Low poly is the art style. It isn’t an excuse for an asset to look unfinished.**

{{figure:devlog-iron-chorus-crowd|The crowd now reads as spectators instead of rows of coloured blocks, even at racing speed.}}

## The track needed more than prettier scenery

Another thing I wanted to improve was the actual racing.

Some early versions of Iron Chorus looked nicer but still felt a little too much like a decorated road. So the later passes became much more focused on gameplay.

Shortcuts now have proper entrances and exits instead of suddenly appearing in the middle of the main route. Jumps are built into the surrounding road geometry. Solid-looking objects actually need to behave like solid objects when you hit them.

One problem became particularly noticeable during polishing: you could drive straight through some of the huge equipment cases beside the racing line.

I went through the track again specifically looking for those kinds of problems: missing collisions, awkward barriers, track seams, objects clipping into one another, strange ramp transitions and visual glitches.

Not glamorous work, but probably some of the most important work in the whole rework.

{{figure:track-iron-chorus-backstage-cut|The backstage shortcut now has a proper entrance and exit instead of appearing in the middle of the main route.}}

## Adding some danger

Iron Chorus also has more going on during the race now.

The industrial sections gave me a good excuse to experiment with moving hazards and environmental elements instead of keeping everything static. Presses, flames and machinery can now be more than background decoration.

The important part was not turning the track into an obstacle course. Riff Racers is still a racing game.

The hazards are there to make lines more interesting and give parts of the track their own rhythm. They need to be visible, predictable and fair enough that getting hit feels like a mistake rather than bad luck.

That’s the balance I’m aiming for.

{{figure:devlog-iron-chorus-forge|The forge section: hazards that make the line more interesting without turning the track into an obstacle course.}}

## A world that doesn’t stop at the track barriers

I also wanted the areas around the road to feel less frozen.

Crowds can move, stage elements can animate, machines can run in the background, lights can move and the forge areas can feel like they are actually operating.

Not everything needs to move. In fact, making everything move tends to look worse. But a few carefully placed animations make the whole environment feel much more alive.

It helps sell the idea that these races are happening inside a ridiculous travelling metal event rather than on an isolated test track.

## The pitlane

One of the later additions is the new pitlane next to the start and finish area.

There is no full pit-stop system yet, so this is very much groundwork for the future. But I wanted to reserve the space now instead of trying to bolt a pitlane onto a finished track six months from now.

The area already has its own pit wall, service bays and backstage equipment, and the layout is prepared so I can later hook actual pit-stop mechanics into it.

I’m not quite ready to talk about exactly what those mechanics will be yet. I have a few ideas.

{{figure:track-iron-chorus-service-lane|The new pitlane. The space is reserved and the layout is ready for pit-stop mechanics that are still in the ideas stage.}}

## Longer laps, hopefully better laps

The other major change is the length of the circuit.

I’m aiming for roughly **one minute to one minute thirty seconds per lap**, depending on the driver and the route they take.

The important part was not reaching that number by simply adding longer straights. The extra time needed to come from actual racing: more corners, elevation changes, different lines, shortcuts, jumps and sections with their own gameplay.

Iron Chorus is still supposed to be fast. There is just more happening during a lap now.

{{figure:devlog-iron-chorus-hero-jump|The hero jump: one of the moments that makes the longer lap feel like actual racing instead of a longer road.}}

## When is a track actually finished?

Knowing when to stop was probably the hardest part. There was always another prop, light or animation to adjust, or a corner that could maybe be five percent better.

Iron Chorus has now gone through several major iterations, followed by passes for collision, track flow, hazards, animation, the pitlane, AI behaviour and visual glitches.

And I’m finally at the point where I can call it finished. Or at least the game-development version of finished:

**finished until I find an actual bug.**

More importantly, Iron Chorus now gives me a quality benchmark for the other tracks. I know roughly how detailed the environments should be, how much background activity feels right, what the spectator areas should look like, how large the landmarks need to be and how much variety I want inside a single lap.

That should make rebuilding the remaining tracks a little less chaotic. Hopefully.

{{figure:devlog-iron-chorus-finale|The rebuilt Iron Chorus, with the main stage and the full festival around the start and finish straight.}}

## Next up

Iron Chorus is only the first of the original demo tracks to receive this treatment. There are four more waiting.

Each needs its own layout and atmosphere.

The next one is **Razorline Riot**.

That track is supposed to be faster, tighter and more aggressive, so I already know I’m going to regret some of the ideas I have for it.

But that’s a problem for the next devlog.

For now, Iron Chorus is done.

And I’m pretty happy to finally say that.

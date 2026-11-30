---
publish: published
date: '2026-10-16'
title: Thunderforge – When a Track Starts to Feel Like a Place
description:
  'Building Thunderforge for Riff Racers: an industrial mountain track with stormy cliffs, huge jumps,
  shortcuts, hazards and a forge that finally feels alive.'
teaser:
  Thunderforge looked finished more than once. These are the final passes that turned a working race track
  into a place that feels alive.
kicker: 'Riff Racers – Track 04: THUNDERFORGE.'
tags: [riff-racers, development, thunderforge, track-design]
hero: track-thunderforge
videos:
  - id: _cMQi0Td_SU
    title: Riff Racers – Thunderforge | Track 04 Trailer
    poster: devlog-thunderforge-trailer-poster
sources: [brimframe-devlog-assets, owner-devlog-migration]
---

Thunderforge is done, after a few more final passes than I expected. That is becoming a familiar experience with Riff Racers.

There is a point when building a track where all the important pieces are technically there. You can drive a full lap, the shortcuts work, the scenery is in place, and nothing obviously falls apart. Then you drive it a few more times and start noticing the small things.

On Thunderforge, I found barriers you could drive through, shortcuts that began too abruptly, ramps that looked out of place and a pit lane that did not yet look useful. Those problems needed another pass through the track.

{{video:_cMQi0Td_SU}}

## Into the forge

Thunderforge began as a race through a huge industrial mountain forge during a thunderstorm. I pictured dark mountains, wet roads, steel structures, orange furnace light, cold lightning, deep drops and huge machinery.

The risk was ending up with a dark track and a few glowing orange objects scattered around. I wanted something that felt like a working industrial complex that happened to have a race track running through it. That meant asking why each thing was where it was. A maintenance tunnel should look like a maintenance tunnel. A shortcut should feel like an old service road or transport route. A jump should look like it came from damaged or repurposed infrastructure rather than a ramp sitting in the middle of the road.

Those small decisions made a bigger difference than I expected.

{{figure:track-thunderforge-lightning-climb|Lightning Climb takes the racing line into the mountains above the forge.}}

## Shortcuts and jumps that belong to the road

I spent a good while on how the alternate routes connect to the main track. Earlier versions had shortcuts and jumps that started too abruptly. They worked mechanically, but you could tell at a glance that they had been added later, so I rebuilt those transitions.

The road now splits before each shortcut, giving you time to choose a line. Each alternate route has an entrance and a proper merge back into the main road.

The major jumps got the same treatment. The Broken Bridge and The Hammer are still big arcade moments, but they now read as parts of Thunderforge rather than objects placed there because the track needed a jump.

{{figure:track-thunderforge-broken-bridge|The Broken Bridge turns damaged infrastructure into a jump across the drop.}}

{{figure:devlog-thunderforge-the-hammer|The Hammer is the other big jump, built into the industrial track layout.}}

## An environment that moves

Thunderforge was a good place to push the environment further. There are machines working in the background, steam, sparks, moving industrial elements and more activity around the pit and trackside areas.

Animating everything would be distracting and expensive for little gain, so I chose a few larger pieces of motion you can notice while racing. The aim is a world that carries on beyond the racing line, and I want more of that throughout Riff Racers.

{{figure:devlog-thunderforge-forge-interior|Inside the forge complex, the machinery and track share the same space.}}

## Hazards you can read

Steam vents and industrial machinery fit the setting, and Thunderforge gave me an excuse to experiment with hazards. I am trying to stay away from traps that punish you at random. If something can interfere with the race, you should be able to read it: a warning light, an animation, a sound cue, a repeated timing pattern.

A hazard might catch you the first time, but its warning should help you avoid it on the next lap. That is fairer, especially in a racing game where losing half a second already matters.

{{figure:track-thunderforge-furnace-cut|Furnace Cut branches off through the machinery beside the main route.}}

## The boring stuff that matters

Much of the final pass went into collision. Objects close to the track looked completely solid but had no proper collision, so the kart simply passed through them. That breaks the illusion immediately.

I went over the barriers, machinery, pillars, tunnel walls, trackside objects and the pit area again. If something looks like you should hit it, you should hit it. I also checked for floating props, clipping, awkward road seams, overlapping geometry and flickering surfaces. None of that makes a good screenshot, but fixing it is what stops the track from feeling unfinished.

{{figure:devlog-thunderforge-maintenance-tunnel|The Maintenance Tunnel is one of the tighter routes through Thunderforge.}}

## The pit lane

The pit lane got another pass too. Pit stops are something I want to build on properly later, so for now each track needs a believable foundation for them. On Thunderforge that meant improving the entry and exit, making the lane branch naturally away from the main straight and giving the service area a bit more life.

I want it to look useful even before the final pit-stop gameplay exists. When that system arrives, I would rather not be forcing it into spaces that were never designed for it.

{{figure:devlog-thunderforge-start-finish|The start and finish straight, with the service area alongside it.}}

## Building with the actual game running

My workflow has changed recently. Riff Racers is now on **Defold 1.14.0**, and I have added a Defold MCP setup to the project, so I can work against the running game: build something, run it, inspect it, find the problem, fix it, run it again.

For a track like Thunderforge that matters. A collider can look sensible in a file and still feel wrong when the kart hits it at speed. A ramp can look fine from above and still have an awkward landing. A shortcut can seem logical until you approach it at racing speed. The running game gets the final vote.

## Thunderforge's identity

Every Riff Racers track needs one or two things that immediately tell you where you are. For Thunderforge those are the forge itself, the Broken Bridge jump and the storm over the mountains. The contrast between cold blue lightning and warm furnace glow gave the track a strong identity.

It is probably also why I kept polishing it longer than planned. Once the atmosphere started working, the rough edges became much easier to see.

{{figure:devlog-thunderforge-thunder-run|Thunder Run brings the storm back into view on the way through the complex.}}

## Four tracks down

Thunderforge is now the fourth track to reach this stage. There is plenty left to do across Riff Racers, but this is the point where I stop seeing a collection of systems and start seeing a place, and that is a satisfying milestone.

Next I will do what I have looked forward to after every finished track: drive it far too many times and see what breaks. That part somehow never gets old. And yes, jumping a kart across a broken industrial bridge during a thunderstorm is every bit as fun as I hoped it would be.

— Daniel

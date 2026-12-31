---
publish: published
date: 2026-12-31
title: 'Meet the Drivers: twelve personalities, twelve karts, one racing world'
author: Daniel Schmid
seoTitle: 'Riffcharged Racing: meet the twelve drivers'
description: 'All twelve Riffcharged Racing drivers and karts are new. How they were made from reference sheets, and who they are, from Mika Blaze to Imani Reed.'
teaser: >-
  One test with one kart turned into a whole production line. All twelve drivers and karts are new models with 25
  animations each. Here is how they were made, and who is on the grid.
kicker: How the new drivers and karts were made, and who they are.
tags: [riffcharged-racing, development, drivers, character-design, alpha]
hero: roster-twelve-karts
videos:
  - id: QO1eRpcDmX0
    title: 'Riffcharged Racing — Meet the Drivers | Official Driver Reveal Trailer'
    poster: devlog-meet-the-drivers-trailer-poster
sources:
  [
    owner-meet-the-drivers-order,
    owner-meet-the-drivers-approval,
    youtube-meet-the-drivers-trailer,
    captures-0-3-2-alpha,
    game-forma-racers,
    github-0-3-1-alpha-1-release,
    itch-0-3-2-download,
  ]
---

It started with one kart. I wanted to know whether Forma, an open-source tool that builds 3D models from a few lines of text (its makers have since renamed it Sculta), could turn a reference sheet into Mika Blaze's red racer. It could, so I tried Mika as well. That test grew into a complete production line, and all twelve drivers and all twelve karts in Riffcharged Racing have now been through it.

They have been in the game since version 0.3.1-alpha.1. This post is about how they were made, and who they are.

{{video:QO1eRpcDmX0}}

## The sheet decides

Every driver starts with a reference sheet: front, side, back, face, kart. Shapes are measured from that sheet, and after each round the model is rendered from the same angles and laid next to it. I fix the biggest difference, then look again.

Forma turned out to be very good at karts. Wheels, engines, wings and body panels come out clean, and every part stays separate, so the game can spin and steer the wheels.

People were harder. Mika worked in Forma. With Tex Rivers the same approach got stuck, because the face, the hair and the folds in his clothes never matched the sheet. So those parts were modelled directly in Blender instead. From then on the method was picked for each part: Forma where it is strong, Blender for faces, hair and clothing.

"Low-poly" here doesn't mean using as few triangles as possible. The flat facets are placed on purpose, the way you would cut a small sculpture. The figures have between 5,900 and 11,600 triangles each. Imani's thick locs need more of them than Mika's hair does.

When a design was right, it was locked. After that, the skeleton, the clips and the export had to fit the approved shape, not the other way round.

Then I looked at all twelve side by side and wasn't happy. Some faces looked tired, and some hair was still made of plain boxes. So the whole roster went back: twelve new faces, twelve new pairs of hands with five separate fingers, and corrected karts.

## The field

{{figure:devlog-meet-the-drivers-mika-blaze|Mika Blaze and the Hard Rock Kart. Staged in the game with a free camera, version 0.3.2-alpha.}}

**01 Mika Blaze** (Hard Rock / Arena Rock). Mika drives every lap like an encore, with more heart than restraint. The Hard Rock Kart is wide and red, with a lightning bolt across the front and two gold-tipped exhaust pipes.

{{figure:devlog-meet-the-drivers-daniel-stormforge|Daniel Stormforge and The Iron Valkyrie. Staged in the game with a free camera, version 0.3.2-alpha.}}

**02 Daniel Stormforge** (Speed Metal / Power Metal). Daniel is a tinkerer in a long blue coat who builds up speed towards a big finish. His kart, The Iron Valkyrie, is low and pointed, with a winged guitar on the nose and cyan rings on the wheels.

{{figure:devlog-meet-the-drivers-tex-rivers|Tex Rivers and the Backroad Kart. Staged in the game with a free camera, version 0.3.2-alpha.}}

**03 Tex Rivers** (Country Rock / Americana). Tex stays calm when others lose their nerve. The Backroad Kart looks like it has seen some dust: a rust-red nose with a cream star, a roll cage and a square metal grille.

{{figure:devlog-meet-the-drivers-nia-solara|Nia Solara and the Indie Pop Kart. Staged in the game with a free camera, version 0.3.2-alpha.}}

**04 Nia Solara** (Indie Pop). Nia looks for a line nobody else has tried. The Indie Pop Kart is small and round, coral with mint wheel arches, a gold star and two big round headlights.

{{figure:devlog-meet-the-drivers-rhythm-kaur|Rhythm Kaur and the Dance Fusion Kart. Staged in the game with a free camera, version 0.3.2-alpha.}}

**05 Rhythm Kaur** (Bollywood Pop / Dance Fusion). Rhythm takes corners like choreography and waits for the right cue. A lotus opens across the long nose of the Dance Fusion Kart, in teal, magenta and gold.

{{figure:devlog-meet-the-drivers-zoe-volt|Zoe Volt and the Drum & Bass Kart. Staged in the game with a free camera, version 0.3.2-alpha.}}

**06 Zoe Volt** (Drum & Bass / EDM). Zoe brakes late and decides in split seconds. The Drum & Bass Kart is flat, blue and lime, with speakers behind the seat and an audio wave painted down the front.

{{figure:devlog-meet-the-drivers-jax-monroe|Jax Monroe and the Punk Rock Kart. Staged in the game with a free camera, version 0.3.2-alpha.}}

**07 Jax Monroe** (Punk Rock). Jax likes being the outsider and picks lines to match. The Punk Rock Kart is a black buggy in an orange tube frame, with a skull on the bonnet.

{{figure:devlog-meet-the-drivers-luca-moretti|Luca Moretti and the Italo Disco Kart. Staged in the game with a free camera, version 0.3.2-alpha.}}

**08 Luca Moretti** (Italo Disco / Electro Groove). Luca wants the elegant line, and he is more serious about winning than he looks. The Italo Disco Kart is a cream-white wedge with orange and turquoise stripes.

{{figure:devlog-meet-the-drivers-leo-cruz|Leo Cruz and the Latin Pop Kart. Staged in the game with a free camera, version 0.3.2-alpha.}}

**09 Leo Cruz** (Latin Pop / Reggaeton Fusion). Leo enjoys a duel most when people are watching. The Latin Pop Kart is short and friendly: blue body, orange bumper, round lights and a wave painted along the side.

{{figure:devlog-meet-the-drivers-sage-chen|Sage Chen and the Lo-fi Kart. Staged in the game with a free camera, version 0.3.2-alpha.}}

**10 Sage Chen** (Lo-fi / Chillwave / Ambient Electronica). Sage is quiet, and some rivals mistake that for slow. The Lo-fi Kart is broad and lavender, with a cream frame around the nose, a lotus and a sea-green rear wing.

{{figure:devlog-meet-the-drivers-valen-koa|Valen Koa and the Percussion Kart. Staged in the game with a free camera, version 0.3.2-alpha.}}

**11 Valen Koa** (Percussion / World Fusion). Valen finds a rhythm and wears the others down with it. The Percussion Kart carries drums behind the seat and a cream sun on its teal and orange nose.

{{figure:devlog-meet-the-drivers-imani-reed|Imani Reed and the Neo Soul Kart. Staged in the game with a free camera, version 0.3.2-alpha.}}

**12 Imani Reed** (Neo Soul / R&B / Funk Fusion). Imani reads the whole race and attacks when others are already celebrating. The Neo Soul Kart is slim and purple, with gold edges and a big golden treble clef.

These short descriptions are about character, not numbers. All twelve karts handle the same.

## 300 clips, 24 of them per driver in the game

Every driver has the same 25 animation entries, which makes 300. The names are shared, the movements are not: Mika needs three seconds to throw up a hand on the selection screen, while Sage takes seven and a half.

Thirteen of the 25 are for driving: steering, drifting, braking, bumps, jumps, landings. The kart plays its own matching clip, so hands, steering wheel and front wheels move together. The other twelve cover the menus, the grid, the finish and the podium, including the bad days.

The game uses 24 of the 25. The last one is a podium climb built around a podium that isn't the one in the game, so it stays unused.

A computer check measured the joints on every frame of all 300 clips. In the first count, 280 clips bent at least one joint further than a person could. Now none do. Tex had a problem of his own: the roll cage of his kart cut through his hat in fifteen clips.

{{figure:roster-twelve-drivers|All twelve drivers on Iron Chorus. Staged in the game with a free camera, version 0.3.2-alpha.}}

## Where you meet them

You meet the drivers when you pick one, on the grid, in every race and on the podium. Each one always drives their own kart, because the seated pose is fitted to that cockpit.

{{figure:track-iron-chorus-race-start-0-3-2|Shortly after the start on Iron Chorus: a race between computer-driven karts, filmed with a free camera, version 0.3.2-alpha.}}

Some things are still not where the sheets are. Seated drivers look a little smaller in their karts than in the drawings, and Zoe has more and thinner spikes in her hair than she should.

As in the rest of the game, AI tools helped with the modelling and the code. I wrote about that in the [post on the first public Alpha](/devlog/riff-racers-first-public-alpha/).

Every driver has a page of their own under [Drivers](/drivers/), and version 0.3.2-alpha is free on [itch.io](https://brimframe.itch.io/riffcharged-racing).

Twelve reference sheets went in, and twelve drivers now sit on the grid in karts that belong to them. That was the goal of this step, and it's done.

— Daniel

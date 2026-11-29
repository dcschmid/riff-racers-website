---
publish: published
date: '2026-10-21'
title: Riff Racers – When the Weather Changes the Race
author: BrimFrame
description:
  'From sunny races to wet roads and snow-covered corners: a look at how dynamic weather is changing
  the feel of Riff Racers.'
tags: [riff-racers, development, dynamic-weather]
hero: devlog-dynamic-weather-hero
videos:
  - id: iSuBuV3RGTs
    title: Riff Racers – Dynamic Weather Showcase
    poster: devlog-dynamic-weather-trailer-poster
sources: [brimframe-devlog-assets, owner-devlog-migration]
---

I expected weather to be a small addition to Riff Racers. It has taken considerably more work than I planned.

The idea sounded simple enough. Some races would be sunny, others cloudy, and occasionally there would be rain or snow. A little variety to make racing on the same tracks feel different from one run to the next.

Working on it has given me more ways to vary a race than I first expected.

## A weather system that didn't want to rain

One of the first things I noticed during testing was that I could start race after race and somehow end up with perfectly dry weather every time.

Technically, a completely sunny race is supposed to be possible. That was always part of the plan. But when every race looks the same, the whole idea of dynamic weather loses its point.

{{figure:devlog-dynamic-weather-sunny-race|A dry race on Iron Chorus. Sometimes the sun stays out.}}

So I went back to the weather system and spent more time on how conditions are selected, how they change during a race, and how those changes actually appear on screen.

A race should be able to stay sunny throughout, gradually become overcast, or turn rainy halfway through before clearing up again.

The important part is not knowing exactly what you're going to get when you hit Start Race.

{{figure:devlog-dynamic-weather-overcast|Overcast skies, with the road still dry.}}

## Rain needs to feel like rain

Getting the weather to change was only one part of the work.

At first, it was too easy to end up with weather that existed in the game logic but didn't make much of an impression while driving.

I wanted more than a few particles falling from the sky.

When it rains, the road should start looking wet. The surface gets darker and picks up highlights from the surroundings. Water sprays out behind the tyres, especially when the karts are moving quickly or sliding through a corner.

{{figure:devlog-dynamic-weather-wet-road|Rain, reflections and water spray on the guitar bridge.}}

{{figure:devlog-dynamic-weather-rain-and-lightning|Heavy rain and lightning on Thunderforge.}}

And when the rain stops, the road shouldn't instantly become dry again.

That's one of my favourite details in the current version. The weather above you and the condition of the road are two different things. A race can continue on a wet surface even after the last raindrops have fallen.

It adds a little unpredictability without turning the handling into a guessing game.

{{figure:devlog-dynamic-weather-after-the-rain|The shower has passed, but the road stays wet.}}

## Snow is a different story

[Frostfire Run](/devlog/riff-racers-frostfire-run/) has been a particularly nice place to work on the winter effects.

Snowfall alone doesn't really sell the feeling of driving through a snowy environment. The road needs to look different, and the karts need to interact with it.

Now there's snow being kicked up behind the tyres, visible trails across the surface, and more movement around the vehicles when they slide through a corner.

{{figure:devlog-dynamic-weather-snow-tracks|Tire tracks across the snow on High Road.}}

It's a small thing when you're looking at an individual effect, but once several karts are racing together, it changes the atmosphere quite a lot.

{{figure:devlog-dynamic-weather-snow-spray|Several karts together make the snow spray much easier to appreciate.}}

The combination of cold blue lighting, warm lights around the track, falling snow, and the tyre effects is becoming one of my favourite looks in the demo.

{{figure:devlog-dynamic-weather-packed-snow|Cold blue light, warm trackside lamps and the tracks left by the field.}}

## It also changes how the karts drive

I didn't want the weather to be purely visual.

Wet roads and snowy surfaces affect grip, braking, and drifting. The idea is to make those differences noticeable while keeping the handling firmly on the arcade side.

Riff Racers is an arcade racer. I still want the karts to be fun to throw into corners, even in poor conditions.

{{figure:devlog-dynamic-weather-wet-drift|Water spray around the tyres in a wet corner.}}

The AI drivers also need to deal with those changing conditions. Some are more aggressive, some take a cleaner line, and others are more comfortable sliding around.

There's still balancing work to do here, especially with the full field of 12 drivers, but I like where this is heading. Weather gives the different driving styles another opportunity to stand out.

## Same track, different race

What I like most about this feature is that it adds variety without needing another track.

A familiar corner can feel different when the surface is wet. A snowy section looks completely different once several karts have driven through it. And a race that starts under clear skies doesn't necessarily have to finish that way.

Of course, sometimes nothing dramatic happens with the weather at all.

That's fine too.

I don't want every race to turn into a storm just because the game has a weather system.

## A closer look

I've put together a longer gameplay video and a collection of screenshots showing the different conditions, from clear weather and changing clouds to rain, wet roads, and snow.

{{video:iSuBuV3RGTs}}

There's no game music in the video this time. I'm still working on replacing and refining the soundtrack, including music that fits the individual tracks. For now, I'd rather show the racing and the weather without a soundtrack that's going to change anyway.

The weather system is in a much better place now, although there are still details I want to polish. The intensity of the effects, the handling in different conditions, and the way the AI reacts all need a bit more testing.

But seeing the karts race through a snowy corner with particles flying behind them, or watching the road gradually change during a rain shower, makes all that work feel worthwhile.

{{figure:devlog-dynamic-weather-clear-skies|Back at the main stage, under clear skies this time.}}

There is more work ahead, but the changing conditions already make familiar laps feel different.

— BrimFrame

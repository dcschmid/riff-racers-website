---
publish: published
date: '2026-12-06'
title: Making every lap count – refining Riff Racers after the first Alpha
author: Daniel Schmid
seoTitle: 'Riff Racers: making every lap count'
description:
  'After the first Alpha: kart handling, shortcuts worth the risk, pit stops in longer races, fair difficulty, and
  Riff Racers on macOS.'
teaser: >-
  After the first public Alpha, I have been spending time on the less glamorous parts of racing: how a kart responds,
  what makes a shortcut worth taking, and whether every close finish feels earned.
kicker: Handling, shortcuts and pit stops after the Alpha, and a new macOS download.
tags: [riff-racers, alpha, kart-racing, handling, macos, feedback]
hero: track-frostfire-run-hellfire-leap
sources: [owner-sprint-5-devlog, itch-macos-download, github-0-2-0-alpha-1-release]
---

The first public Alpha of Riff Racers went live at the end of November. Seeing the game available for other people to download was a strange feeling after spending so long testing everything on my own machines.

It's free on itch.io for Linux, Windows and macOS, with five Metal World tracks, twelve drivers and their karts, and a fair amount of racing packed into an early build.

But getting an Alpha out doesn't mean the racing is finished.

If anything, it makes the small things harder to ignore.

## A kart should do what you expect

For the latest development pass, I went back to the driving itself. Acceleration, braking, steering at speed, drifting and the moments when all four wheels leave the road needed another careful look.

Arcade handling is a balancing act. I want a kart to feel quick and lively, but not so twitchy that you're constantly fighting it. Drifting should give you a satisfying way through a corner, without turning every exit into a guessing game. And if you commit to a jump, the landing should make sense.

The aim wasn't to replace the vehicle system. It was to test what was already there, find the rough edges and make targeted improvements where they were actually needed.

It makes for a duller announcement than a new track, but you feel it every second you're racing.

## Taking a shortcut should be a decision

The five tracks have their own shortcuts, jumps and hazards. A faster route is fun, but only if it asks something of the driver.

If a shortcut always wins, the main road stops being a real choice. If the risk is impossible to read, taking it feels like luck rather than skill.

So this pass also focused on the approaches, the exits, the jumps and the trade-offs. Can you spot the route in time? Is there enough room to commit? What happens when you get it wrong? And does the potential time saved justify the risk?

I'm particularly interested in the moments where the safe line and the ambitious line both make sense, just for different reasons.

## Pit stops should matter without taking over

Riff Racers already has tyre choices, wear, changing weather and pit stops. The interesting part is how those systems come together during a race.

A three-lap Warm-Up isn't supposed to turn into a mandatory strategy exercise. Longer events, on the other hand, should give you reasons to think about tyre condition, the weather and when to visit the pits.

I've been reviewing that balance alongside the timing of pit stops and the decisions made by the other drivers. I don't want every opponent following the same script, but I also don't want random pit calls that make no racing sense.

The wider racing AI and rivalry systems weren't the target of this work. Those already have their own foundations, and I'd rather protect what works than rebuild it just to make a changelog longer.

## Fair races, real moments

Another part of this pass was looking at how races unfold across the five difficulty levels.

A harder race shouldn't require opponents to teleport forward, ignore the weather or receive mysterious speed bonuses. I want the challenge to come from decisions, consistency and the mistakes that naturally happen when twelve drivers share a track.

The same goes for the memorable bits. A close finish is only worth celebrating if it was actually close. Riff Rewind should draw on things that happened in the race, not manufacture a dramatic moment afterward.

There is still more testing and polish ahead. I'd rather say that than pretend a single sprint has solved the whole thing.

## macOS joins the starting grid

There's another piece of news alongside the gameplay work: with version 0.2.0-alpha.1, Riff Racers can be downloaded for macOS as well as Linux and Windows, with one build for Apple Silicon and one for Intel Macs.

The Mac builds are not signed or notarized, so macOS may block the first start. Right-click the app and choose Open, or allow it under System Settings → Privacy & Security. The README in the download explains the steps.

I'm keeping the same local build-and-release workflow, with itch.io as the only place to get the game. Expanding to a third desktop platform is a useful milestone for a small solo project, even though there's still plenty to refine.

The new version also gives the game its own icon on all three platforms: on the Windows executable, in the Linux desktop entry and on the macOS app. On Linux, the `install-desktop-entry` script in the download adds it to your menu.

If you're playing on a Mac, I'd especially appreciate feedback about launching the game, controller support and performance. Different machines and macOS versions can behave differently, and that feedback helps me decide what to improve next.

## Back to the track

If you've tried the Alpha, I'm especially interested in the things you notice while driving: whether the kart feels predictable, which shortcuts you actually use, and whether pit stops add something to a longer race.

And if something feels wrong, that's useful too. A specific corner, a particular tyre choice or even an awkward landing tells me far more than a general "it feels slow."

You can download the Alpha on [itch.io](https://brimframe.itch.io/riff-racers).

Thanks for following along.

— Daniel

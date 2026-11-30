---
publish: published
date: '2026-10-13'
title: 'Under the Hood: How I’m Building Riff Racers'
description:
  'A look at the technical side of Riff Racers: Defold for the game, Blender for assets, and MCP integrations
  that let coding tools work directly with the project.'
tags: [riff-racers, development, defold, blender]
hero: devlog-under-the-hood-image
sources: [brimframe-devlog-assets, owner-devlog-migration]
---

Riff Racers is built with **Defold**, **Blender** and AI coding tools, and the part that is unusual is how they are connected. This post covers that setup.

The game runs on **Defold 1.14.0**. I chose Defold because it is lightweight and fast, and it stays out of the way. I want quick iteration without dragging a huge engine and editor stack around. The project is built on Defold’s normal workflow: Lua scripts, collections, game objects, collision objects, atlases and particle effects. **Blender** sits alongside it for creating, adjusting and polishing the visual side.

## Giving the coding tools access to the actual project

For Riff Racers I set up a **Defold MCP server**, based on `Fulviuus/defold-mcp`, which I use with tools such as **Claude Code and OpenAI Codex**. I also use **Blender through MCP**, which applies the same idea to the asset side.

Through MCP, the coding tools can work with the game project and the Blender scene directly. On the Defold side they can inspect the game, work with project files, build it, run it and use Defold-specific information. On the Blender side they work with the actual 3D scene instead of treating Blender files as a black box.

That changes what I can ask them to do. Instead of saying:

> Here are some Lua files and some assets. Try to guess how everything fits together.

I can say:

> Here is the actual game and here is the actual scene. Look at what is there, understand it, change it, test it and see what happened.

Being able to check the result in the running project is what makes the tools useful to me.

## Blender is part of the track-building process

I go back to Blender throughout development to revise assets as I test them in the game. If something on a track looks wrong, needs a cleaner shape or a better transition, I can adjust it in Blender and bring the result back into the game.

That matters most while polishing circuits. A shortcut might work but connect badly to the main road. A ramp might do its job while its geometry makes the transition look unnatural. A trackside object might look fine from one angle and wrong once you race past it at speed. With MCP on both sides, moving between **Defold and Blender** is quick enough that I actually do it.

## Where I use AI

I’m a solo developer, so I use AI quite heavily during development. I don’t think of it as pressing a button and asking it to “make a game”. Most of the work is an iterative conversation between what I want the game to feel like and what is happening on screen.

When I’m working on a track, I might notice that a shortcut feels artificial, a ramp begins too abruptly, an obstacle has no collision, the AI drivers are too predictable or the scenery feels dead. The next pass is then very specific: make the shortcut flow out of the road, fix the collision, adjust the geometry if necessary, give the background more movement, improve the racing line, test the AI again, drive several laps and see whether it feels better.

Sometimes a change works immediately. Often I need to try again. Repeating that cycle takes up much of my time on Riff Racers.

## Building each track’s setting

Recently I have put much more effort into making every circuit feel like a location instead of a road placed on a background. That means looking at:

- how jumps and shortcuts connect to the main racing line
- where hazards make sense instead of simply being annoying
- physical collision for barriers and trackside objects
- pit lanes that belong to the circuit
- animated elements and activity outside the track
- spectators that read as spectators
- surface transitions, and geometry that fits the environment
- visual landmarks that make different parts of a circuit recognisable

The goal is that you can look at a screenshot and know which Riff Racers track it shows. More importantly, each track should drive differently too.

## Testing is where most of the truth comes out

Something can look reasonable in code, or perfectly fine in Blender, and still feel terrible once you drive through it. So I try to run the game and test every change instead of treating a successful build or a nice-looking model as proof that something is finished.

A ramp can work and still feel wrong. A shortcut can function perfectly and still look glued onto the track. A piece of geometry can look great in Blender and out of place once the camera moves past it during a race. An AI driver can follow every rule and still be boring to race against.

That is why Riff Racers has so many small polish passes. Build. Run. Drive. Notice something weird. Change it. Sometimes jump back into Blender. Run it again. It is not glamorous, but it may be the most important part of the project.

## One developer and a set of tools

In practice, Riff Racers is made by one developer with an unusual set of helpers. **Defold** is the foundation. **Blender** handles a large part of the 3D and asset work. **Claude Code and OpenAI Codex** help me work through code, systems, tooling and increasingly large polish passes. The **MCP integrations for Defold and Blender** let those tools work with the actual project instead of disconnected files.

I sit in the middle of it all, deciding what the game should be, rejecting what doesn’t work, keeping what does, and occasionally wondering why anyone thought another obstacle directly on the racing line was a good idea.

The workflow is experimental, and I enjoy working this way. As Riff Racers gets closer to the next playable version, I’ll probably share more of this side of development, including some of the things that worked, some that did not, and how the tracks have changed along the way.

— Daniel

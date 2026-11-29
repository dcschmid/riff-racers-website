---
# A devlog post written for this site. The file name is the post's address: /devlog/<file-name>/ . Start as a draft;
# publish only after the owner has approved the text and its images. Every image is a `media` entry first.
publish: draft
date: <YYYY-MM-DD>
title: '<Headline>'
# Optional: the byline, shown next to the day.
author: '<Name as it should appear>'
# Optional: the browser-tab and link-preview title (at most 70 characters) when it differs from the headline.
seoTitle: '<Title for tabs and previews>'
# The meta description of the page: 50 to 160 characters, no date and no promise.
description: '<What the post is about, in one or two sentences>'
# Optional: a longer teaser for the list (the description is used when there is none).
teaser: '<A longer teaser>'
# Optional: the line above the headline.
kicker: '<Riff Racers - Track 06: NAME.>'
tags: [riff-racers]
# The lead image: the id of a published media entry (category devlog, screenshot or key-art).
hero: '<media-id>'
# Trailers: each one also appears once in the text as {{video:<id>}}. The poster is a published media entry.
videos:
  - id: '<11-character YouTube id>'
    title: '<Title of the video as published>'
    poster: '<media-id>'
sources: ['<source-id>']
---

<!-- The text under the front matter is a small, strict subset of Markdown (src/lib/content/post-text.ts):
     "## Heading" (level 2 only), paragraphs, "- " lists, "> " quotes, **bold**, _italic_, `code`,
     [text](/game/) for a page of this site, and these two blocks on a line of their own:
       {{figure:<media-id>|Caption}}   (the caption is optional)
       {{video:<youtube-id>}}
     Anything else is refused at build time. Never an invented fact. -->

<the story, in the author's own words>

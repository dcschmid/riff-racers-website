---
# Every text and image needs a verified source, and a new driver needs their own approval; never an invented biography.
publish: draft
order: '<1, 2, 3: unique>'
name: '<Display name as in the game>'
# The permanent id the game uses (snake_case), for traceability.
gameId: '<game_id>'
# Optional nickname and music style, as the owner wrote them.
epithet: '<nickname>'
genre: '<music style>'
# One or two sentences: the lead of the page, the card in the directory and the meta description (160 characters at most).
summary: '<sourced sentence>'
# Optional: id of published media.
media: '<media-id>'
# Everything below is optional; the page leaves out what is missing. Three to five words for the character.
traits: ['<word>', '<word>', '<word>']
# One line the driver says, without quotation marks.
quote: '<one line>'
# How the driver races, as the owner's profile tells it. One sentence or two each.
style: '<sourced sentence>'
strength: '<sourced sentence>'
weakness: '<sourced sentence>'
goal: '<sourced sentence>'
# How the game drives this driver when the computer is at the wheel. Check every statement against the game's own values.
computer: '<sourced sentences>'
# The driver the game pairs them with; must also be in `grid`, and mutual.
pair: '<driver-id>'
# Friends and rivals. Whoever is named here must name this driver too.
grid:
  - driver: '<driver-id>'
    text: '<sourced sentence>'
# More pictures: ids of published media whose alt text names the driver.
gallery: ['<media-id>']
sources: ['<source-id>']
---

<!-- The text under the front matter is the driver's biography as plain paragraphs (blank line between
     paragraphs, no Markdown syntax), shown as the story on the page of the driver. Only text that a verified source states; never an invented biography. -->
<sourced text>

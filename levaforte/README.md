# Levaforte

Static recipe site in several languages (Italian first, then French, Spanish, English).
It is independent from the rest of this repository and can be moved to its own repository or domain as is.

## Build

```bash
node build.js
```

The pages are written to `public/`. That folder is what gets hosted.

## Where things are

- `content/site.js`: site name, public address, list of languages, every interface text.
- `content/recipes.js`: the recipes, with one text block per language.
- `static/`: style, script and icon, copied as is.
- `build.js`: the page generator, no dependencies.
- `content/recipes-feste.js`: the 15 holiday recipes (series "Feste leggere").
- `content/guide.js` and `guide/make-pdfs.js`: `node guide/make-pdfs.js` writes the free guide, the holiday booklet and the brand images (needs Playwright with Chromium). The results are committed, so the site build itself needs nothing.
- `brand/`: logo files, social images, fonts, and `tools/make-logo.py` which redraws the logo (needs fonttools).
- `BIBLE.md`: the project reference (brand, audience, rules, social profiles, calendar), in French.

## Add a language

1. In `content/site.js`, add the code to `languages` and copy one block of `ui` under the new code, then translate it.
2. In `content/recipes.js`, add a block with the same code to each recipe to show in that language.
3. Run `node build.js`.

A recipe without a block for a language is simply left out of that language.

## Before going live

- Set `newsletterAction` to the form address of the email tool; until then the form collects nothing.
- Complete the privacy page (data controller, email tool) and have the Italian texts read by a native speaker.
- Add photos: the recipe cards have none yet.

Fonts: Fraunces, under the SIL Open Font License.

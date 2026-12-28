---
name: add-recipe
description: Add a supplied recipe to this Recipe Box repository. Use when asked to add, import, or adapt a recipe for the site, including HomeView-ready ingredients, user-directed rewriting, optional photos, validation, and publishing.
---

# Add a recipe to Recipe Box

Use this skill when the user provides a recipe and wants it added to this site.
Work in the Recipe Box repository and follow its existing data and build
conventions.

## Prepare the recipe

1. Read `README.md`, `tags.json`, and an existing `recipe/<slug>/recipe.json`. Check the git status and
   preserve unrelated work. Do not overwrite or discard the user's changes.
2. Before editing, ask which supplied parts the user wants kept as written and
   which they want rewritten. Ask once, as a concise checklist covering the
   title, description, ingredient names or headings, and method. Respect any
   choices they have already made; do not rewrite a part they asked to keep.
   Preserve ingredient meaning and quantities while formatting the list for
   HomeView. Preserve the method's order, timings, and temperatures, and do
   not invent conversions, yields, or cooking details. Lightly freshen the
   method's wording where useful, while keeping its original sequence and
   grouping of actions into steps. Do not split or combine steps just to make
   them shorter or impose formal technical-writing rules. Keep familiar
   cooking terms and timings with the actions they apply to. Ask separately
   only when essential information is missing or ambiguous.
3. Organize ingredients into useful headed groups. Keep each ingredient as one
   clear list item with its quantity, unit, and preparation detail together.
   Prefer metric quantities, remove redundant imperial equivalents, and retain
   descriptive details that help identify the ingredient. The generated page
   uses these same lines as Schema.org `recipeIngredient` entries for Apple
   HomeView.
4. Use a unique lowercase hyphenated slug as the folder name, a valid `added` date, valid `prep`
   and `cook` durations, and tags that exist in `tags.json`. Use `servings` for
   portions or `yield` for a batch. Keep any supplied chilling time and tips
   in `chill` and `tips`. Put timer durations directly in the relevant method
   step.
5. Save the recipe as `recipe/<slug>/recipe.json` (no `slug` field); do not
   hand-edit generated recipe HTML or `index.json`. If the build reports a
   hand-edited page, ask the user whether to copy that change into
   `recipe.json` or discard it with `--force`.

## Photos

Check whether the user supplied or attached recipe photos. If none are
available, ask whether they want to upload photos or have original images
generated. When they choose generated images, use the image-generation tool to
make a small set of distinct, relevant food photos.

Put the selected images in `recipe/<slug>/photos/`, optimized as WebP when a
converter is available. Add each photo to the recipe's `photos` array with a
relative `photos/...` source, accurate descriptive alt text, and an optional
short caption. Use the plated dish as the first image so it becomes the cover.
Do not claim generated images are photographs of the user's actual cooking.

## Build and verify

From the repository root, run:

```sh
python3 build_recipes.py
git diff --check
```

Verify the generated page and its JSON-LD: title and URL are correct,
`recipeIngredient` matches the flattened ingredient groups, instructions match
the user's keep/rewrite choices, and every listed photo exists and is included
in the gallery and structured image data. Inspect the diff to ensure only the
intended `recipe.json`, generated page, `index.json`, and photos changed.

## Commit and publish

When the user asks to add the recipe, commit the `recipe.json`, generated page,
`index.json`, and photos together, then push the current intended branch. Before pushing,
check the remote owner and verify that `gh api user --jq .login` matches that
owner. Use the matching authenticated GitHub CLI account for this push without
changing global Git credentials or exposing tokens. If the account does not
match or the push fails, stop and report the error; do not request or print
credentials.

After a successful push, check the GitHub Pages deployment and verify the
published recipe page and at least the cover image. Report clearly if deployment
is still pending or verification fails; never claim the page is live until it
has been checked.

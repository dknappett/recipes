# Recipe Box

A static, public cookbook for GitHub Pages. Recipe pages are generated locally
with Python 3; no packages or server-side code are needed.
The home page is the recipe index. Search by recipe name or ingredient to
filter the list as you type. Each search word matches the start of a word,
so `gar` finds garlic but not sugar. Sort by A–Z (default), Z–A, newest, oldest,
quickest or longest, and open **Filters** to narrow by meal. Each recipe links
back to the index. Search and filters keep recipe cards the same width.
Prep, chill (where applicable), and cook times appear at the bottom of each
recipe card. On narrow screens the ingredients and method stack, and on
wider screens they sit side by side.

## Add a recipe

Each recipe lives in its own folder, `recipe/<slug>/`, with its data in
`recipe.json`. To add a recipe, create a folder and copy an existing
`recipe.json` into it as a starting point. The folder name is the recipe's
`slug`: use lowercase letters or digits separated by single hyphens, and keep
it unchanged after sharing the recipe link (`recipe/your-slug/`). Old
`?recipe=your-slug` links redirect to the new pages. Set `added` to the date you added the recipe
(`YYYY-MM-DD`) for **Newest** sorting. Leave out `heading` for an unlabelled
ingredient group.

Use times such as `0 min`, `10 min`, `1 hr` or `1 hr 20 min` for `prep`,
`cook`, and optional `chill`. A minute range such as `9–12 min` is shown as
written; time sorting and structured data use its upper end. Time sorting
includes chilling when specified.
Write any timer duration directly in the step (for example, “Simmer for
5 minutes”), not just in the overall cook time. Use `servings` for portions,
or a `yield` string such as `25–30 biscuits` for a batch. Add an optional
`tips` array for notes that are not cooking steps.

After editing recipe data, run `python3 build_recipes.py` from the
repository root. It generates each recipe's `index.html` and the small
`index.json` the home page uses for cards, search and filters. Commit the
updated data and generated files together. To remove a recipe, delete its
folder under `recipe/`, including its photos, then run the build.

Don't edit generated `index.html` pages; the next build would overwrite them.
Each page has a checksum, and the build stops if a page was changed by hand.
Copy the change into that recipe's `recipe.json` and build again, or run
`python3 build_recipes.py --force` to discard the page edits.

Also run the build after changing `styles.css`, `recipes.js` or
`carousel.js`. It adds a version to their links so browsers load the new files
instead of cached copies.

Photos are optional. Upload your own photos (or ones you have permission to
publish) to `recipe/<slug>/photos/`, then add a `photos` array to its `recipe.json`.
Each `src` is relative to the recipe folder and includes the `photos/` prefix:

```json
"photos": [
  {
    "src": "photos/toast.jpg",
    "alt": "Lemon butter beans piled onto toasted sourdough",
    "caption": "Ready to serve"
  },
  {
    "src": "photos/pan.jpg",
    "alt": "Butter beans simmering in a frying pan"
  }
]
```

The first photo is the cover and appears on the recipe card. On the recipe
page, swipe through multiple photos below the title and cooking times, or use
the arrow buttons. A single photo appears without controls. Captions are
optional; add useful alt text for each photo. Omit `photos` or use `[]` for a
text-only recipe.

## Tags and filters

Add a `tags` array using meal IDs from [`tags.json`](tags.json), for example
`"tags": ["lunch", "dinner"]`. A recipe can belong to several meals. Filters
show only meals used by at least one recipe. Selecting multiple meals shows
recipes that match any of them.

The build fails if a recipe uses a tag not listed in the **Meal** group.
Meal tags also appear on the recipe page and in its Schema.org data.

## Cook on Apple HomeView

Open an individual recipe in Safari on HomeView and use **Show Recipe**,
then **Start Cooking**. Tap a duration within a step to start a timer.
Safari reads the [Recipe JSON-LD](https://webkit.org/blog/18608/safari-on-apple-homeview/)
embedded in the generated recipe HTML, not the index.

## Preview and publish

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1`
and open <http://127.0.0.1:8000/>. Serve the index over HTTP so it can load
the recipe index.

Push to `main`. In **Settings → Pages**, select **Deploy from a branch**,
then select **main** and **/ (root)** if they aren't already set. After
deployment, the site should be available at <https://dknappett.github.io/recipes/>.
Everything in the repository, including any photos you upload, is public.
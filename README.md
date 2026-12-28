# Recipe Box

A static, public cookbook for GitHub Pages. Recipe pages are generated locally
with Python 3; no packages or server-side code are needed.
The home page is the recipe index. Search by recipe name or ingredient to
filter the list as you type, sort by A–Z (default), newest or quickest, and open
**Filters** to narrow by tag or total time. Each recipe links back to the index. On narrow
screens the ingredients and method stack, and on wider screens they sit side
by side.

## Add a recipe

Edit [`recipes.json`](recipes.json) and add an entry to the array. Copy the
example as a starting point. Give each recipe a unique `slug` containing
lowercase letters or digits separated by single hyphens; keep it unchanged
after sharing the recipe link (`recipe/your-slug/`). Old `?recipe=your-slug`
links redirect to the new pages. Set `added` to the date you added the recipe
(`YYYY-MM-DD`) for **Newest** sorting. Leave out `heading` for an unlabelled
ingredient group.

Use times such as `0 min`, `10 min`, `1 hr` or `1 hr 20 min` for `prep` and
`cook`. Write any timer duration directly in the step (for example,
“Simmer for 5 minutes”), not just in the overall cook time.

After editing the recipe data, run `python3 build_recipes.py` from the
repository root. Commit the updated data and generated pages together. If
you remove a recipe, remove its folder under `recipe/` too, including its photos.

Also run the build after changing `styles.css`, `recipes.js` or
`carousel.js`. It adds a version to their links so browsers load the new files
instead of cached copies.

Photos are optional. Upload your own photos (or ones you have permission to
publish) to `recipe/<slug>/photos/`, then add a `photos` array to the recipe.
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

Add a `tags` array using tag IDs from [`tags.json`](tags.json), for example
`"tags": ["dinner", "pasta", "vegetarian", "italian", "weeknight"]`. Tags are
grouped as **Meal**, **Dish**, **Main ingredient**, **Diet**, **Cuisine** and
**Good for**. Choose any that apply; a recipe can belong to several meals.
Filters show only tags used by at least one recipe. Selecting several tags in one
group shows recipes with any of them; selecting tags in different groups shows
recipes that match every group. **Ready in** uses prep plus cook time.

To add a new tag, add an ID and display name to a group in `tags.json`. Use
lowercase letters, digits and hyphens for IDs. The build fails if a recipe uses
a tag not listed there. Tags also appear on the recipe page and in its
Schema.org data (meal and dish as category, cuisine, diet and keywords).

## Cook on Apple HomeView

Open an individual recipe in Safari on HomeView and use **Show Recipe**,
then **Start Cooking**. Tap a duration within a step to start a timer.
Safari reads the [Recipe JSON-LD](https://webkit.org/blog/18608/safari-on-apple-homeview/)
embedded in the generated recipe HTML, not the index.

## Preview and publish

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1`
and open <http://127.0.0.1:8000/>. Serve the index over HTTP so it can load
the recipe data.

Push to `main`. In **Settings → Pages**, select **Deploy from a branch**,
then select **main** and **/ (root)** if they aren't already set. After
deployment, the site should be available at <https://dknappett.github.io/recipes/>.
Everything in the repository, including any photos you upload, is public.
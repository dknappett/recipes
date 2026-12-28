# Recipe Box

A static, public cookbook for GitHub Pages. No build step or dependencies.
The home page is the recipe index; each recipe links back to it. On narrow
screens the ingredients and method stack, and on wider screens they sit
side by side.

## Add a recipe

Edit [`docs/recipes.json`](docs/recipes.json) and add an entry to the array. Copy the
example as a starting point. Give each recipe a unique `slug` containing
lowercase letters, digits and hyphens; keep it unchanged after sharing the
recipe link (`?recipe=your-slug`). The order in the file is the order on the
home page. Leave out `heading` for an unlabelled ingredient group.

Photos are optional. Upload your own photos (or ones you have permission to
publish) to `docs/photos/`, then add a `photos` array to the recipe. Image paths
are relative to `docs/`:

```json
"photos": [
  {
    "src": "photos/beans-on-toast.jpg",
    "alt": "Lemon butter beans piled onto toasted sourdough",
    "caption": "Ready to serve"
  },
  {
    "src": "photos/beans-in-pan.jpg",
    "alt": "Butter beans simmering in a frying pan"
  }
]
```

The first photo is the cover and appears on the recipe card. The remaining
photos appear below it on the recipe page. Captions are optional; add useful
alt text for each photo. Omit `photos` or use `[]` for a text-only recipe.

## Preview and publish

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs`
and open <http://127.0.0.1:8000/>. Opening the HTML file directly won't work
because the site loads the recipe data over HTTP.

Push to `main`. In **Settings → Pages**, select **Deploy from a branch**,
then select **main** and **/docs** if they aren't already set. After
deployment, the site should be available at <https://dknappett.github.io/recipes/>.
Everything in the repository, including any photos you upload, is public.
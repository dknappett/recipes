import hashlib
import json
import re
from datetime import date
from html import escape
from pathlib import Path
from urllib.parse import urljoin

SITE_ROOT = Path(__file__).resolve().parent
SITE_URL = "https://dknappett.github.io/recipes/"


def asset_version():
    digest = hashlib.sha256()
    for name in ("styles.css", "recipes.js", "carousel.js"):
        digest.update((SITE_ROOT / name).read_bytes())
    return digest.hexdigest()[:10]


def stamp_index(version):
    path = SITE_ROOT / "index.html"
    html = re.sub(r'(href|src)="(styles\.css|recipes\.js)(?:\?v=[^"]*)?"', rf'\1="\2?v={version}"', path.read_text(encoding="utf-8"))
    path.write_text(html, encoding="utf-8")


def recipe_dir(slug):
    return SITE_ROOT / "recipe" / slug


def duration(value):
    minute_range = re.fullmatch(r"(\d+)–(\d+) min", value)
    if minute_range:
        start, end = minute_range.groups()
        if int(start) > int(end):
            raise ValueError(f"Invalid duration range {value!r}; put the shorter time first")
        return f"PT{end}M"
    match = re.fullmatch(r"(?:(\d+) hr(?: )?)?(?:(\d+) min)?", value)
    if not match or not any(match.groups()):
        raise ValueError(f"Invalid duration {value!r}; use '10 min', '9–12 min', or '1 hr 20 min'")
    hours, minutes = match.groups()
    return "PT" + (f"{hours}H" if hours else "") + (f"{minutes}M" if minutes else "")


def load_tag_groups():
    groups = json.loads((SITE_ROOT / "tags.json").read_text(encoding="utf-8"))
    return {group["label"]: group["tags"] for group in groups}


def recipe_page(recipe, meal_tags, version):
    title = escape(recipe["title"])
    description = escape(recipe["description"])
    url = f"{SITE_URL}recipe/{recipe['slug']}/"
    photos = recipe.get("photos", [])
    groups = recipe["ingredients"]
    steps = recipe["steps"]
    makes_batch = "yield" in recipe
    recipe_yield = recipe["yield"] if makes_batch else f"{recipe['servings']} servings"
    chill = recipe.get("chill")
    if chill is not None:
        duration(chill)
    data = {
        "@context": "https://schema.org",
        "@type": "Recipe",
        "url": url,
        "name": recipe["title"],
        "description": recipe["description"],
        "prepTime": duration(recipe["prep"]),
        "cookTime": duration(recipe["cook"]),
        "recipeYield": recipe_yield,
        "recipeIngredient": [item for group in groups for item in group["items"]],
        "recipeInstructions": [{"@type": "HowToStep", "text": step} for step in steps],
    }
    if recipe.get("added"):
        data["datePublished"] = recipe["added"]
    all_labels = [meal_tags[tag] for tag in recipe.get("tags", [])]
    if all_labels:
        data["recipeCategory"] = all_labels
        data["keywords"] = ", ".join(all_labels)
    if photos:
        data["image"] = [urljoin(url, photo["src"]) for photo in photos]
    metadata = json.dumps(data, ensure_ascii=False, indent=2).replace("<", "\\u003c")

    gallery = carousel_script = ""
    if photos:
        figures = []
        for index, photo in enumerate(photos):
            alt = escape(photo["alt"])
            loading = ' loading="lazy"' if index else ""
            caption = f'<figcaption>{escape(photo["caption"])}</figcaption>' if photo.get("caption") else ""
            figures.append(f'<figure><img src="{escape(photo["src"])}" alt="{alt}"{loading}>{caption}</figure>')
        slides = "\n".join(figures)
        if len(photos) == 1:
            gallery = f'        <div class="gallery">{slides}</div>\n'
        else:
            carousel_script = f'    <script type="module" src="../../carousel.js?v={version}"></script>\n'
            gallery = f"""        <section class="gallery" aria-label="Recipe photos">
          <div class="gallery-track" role="group" aria-label="Scrollable photos" tabindex="0">
{slides}
          </div>
          <div class="gallery-controls" hidden>
            <button type="button" aria-label="Previous photo">←</button>
            <span class="gallery-position" role="status"></span>
            <button type="button" aria-label="Next photo">→</button>
          </div>
        </section>
"""

    ingredients = []
    for group in groups:
        if group.get("heading"):
            ingredients.append(f'<h3>{escape(group["heading"])}</h3>')
        items = "\n".join(
            f'<li><label><input type="checkbox"><span>{escape(item)}</span></label></li>'
            for item in group["items"]
        )
        ingredients.append(f'<ul class="ingredients" role="list">\n{items}\n</ul>')
    ingredient_html = "\n".join(ingredients)
    step_html = "\n".join(f"<li>{escape(step)}</li>" for step in steps)
    tips_html = ""
    if recipe.get("tips"):
        items = "\n".join(f"<li>{escape(tip)}</li>" for tip in recipe["tips"])
        tips_html = f"\n            <h3>Tips</h3>\n            <ul>{items}</ul>"
    recipe_facts = [("Prep", recipe["prep"])]
    if chill is not None:
        recipe_facts.append(("Chill", chill))
    recipe_facts.append(("Cook", recipe["cook"]))
    recipe_facts.append(("Makes", recipe_yield) if makes_batch else ("Serves", recipe["servings"]))
    facts = "\n".join(
        f"<div><dt>{label}</dt><dd>{escape(str(value))}</dd></div>"
        for label, value in recipe_facts
    )
    tag_html = ""
    if all_labels:
        pills = "".join(f"<li>{escape(label)}</li>" for label in all_labels)
        tag_html = f'\n          <ul class="tags" role="list" aria-label="Tags">{pills}</ul>'
    return f"""<!doctype html>
<!-- Generated by build_recipes.py from recipes.json. -->
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="description" content="{description}">
    <title>{title} | Recipe Box</title>
    <link rel="canonical" href="{url}">
    <link rel="stylesheet" href="../../styles.css?v={version}">
    <script type="application/ld+json">
{metadata}
    </script>
{carousel_script}  </head>
  <body>
    <header class="masthead">
      <a class="brand" href="../../">Recipe Box</a>
      <span>A personal cookbook</span>
    </header>
    <main class="shell">
      <article>
        <header class="intro">
          <div class="recipe-actions">
            <a href="../../">← All recipes</a>
            <button type="button" onclick="window.print()">Print recipe</button>
          </div>
          <h1>{title}</h1>
          <p class="lede">{description}</p>
          <dl class="facts">{facts}</dl>{tag_html}
        </header>
{gallery}        <div class="recipe-body">
          <section>
            <h2>Ingredients</h2>
            {ingredient_html}
          </section>
          <section>
            <h2>Method</h2>
            <ol class="steps">{step_html}</ol>{tips_html}
          </section>
        </div>
      </article>
    </main>
  </body>
</html>
"""


def build():
    recipes = json.loads((SITE_ROOT / "recipes.json").read_text(encoding="utf-8"))
    meal_tags = load_tag_groups()["Meal"]
    version = asset_version()
    pages = {}
    for recipe in recipes:
        slug = recipe["slug"]
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug) or slug in pages:
            raise ValueError(f"Invalid or duplicate recipe slug: {slug!r}")
        for photo in recipe.get("photos", []):
            if not (recipe_dir(slug) / photo["src"]).is_file():
                raise ValueError(f"Missing photo for {slug!r}: recipe/{slug}/{photo['src']}")
        unknown = [tag for tag in recipe.get("tags", []) if tag not in meal_tags]
        if unknown:
            raise ValueError(f"Unknown tags for {slug!r}: {', '.join(unknown)} (add them to tags.json)")
        if recipe.get("added"):
            date.fromisoformat(recipe["added"])
        pages[slug] = recipe_page(recipe, meal_tags, version)

    for slug, html in pages.items():
        path = recipe_dir(slug) / "index.html"
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(html, encoding="utf-8")
    stamp_index(version)


if __name__ == "__main__":
    build()

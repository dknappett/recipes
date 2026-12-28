const content = document.querySelector('#content');

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function link(text, href, className) {
  const node = element('a', text, className);
  node.href = href;
  return node;
}

function photoImage(src, alt) {
  const image = element('img');
  image.src = src;
  image.alt = alt;
  image.loading = 'lazy';
  return image;
}

function recipeUrl(slug) {
  return `recipe/${encodeURIComponent(slug)}/`;
}

function showIndex(recipes) {
  const intro = element('header', null, 'intro');
  intro.append(
    element('p', 'From the kitchen', 'eyebrow'),
    element('h1', 'Recipe index'),
    element('p', 'Choose a recipe to see what you need and how to make it.', 'lede'),
  );
  const collection = element('nav');
  collection.setAttribute('aria-label', 'All recipes');
  if (!recipes.length) {
    collection.append(element('p', 'No recipes have been added yet.'));
    content.replaceChildren(intro, collection);
    return;
  }

  const search = element('label', 'Search recipes', 'recipe-search');
  const input = element('input');
  input.type = 'search';
  input.placeholder = 'Name or ingredient';
  search.append(input);
  const status = element('p', null, 'recipe-search-status');
  status.setAttribute('role', 'status');
  const cards = element('ul', null, 'cards');
  cards.setAttribute('role', 'list');
  const entries = recipes.map((recipe) => {
    const item = element('li');
    const card = link(null, recipeUrl(recipe.slug), 'card');
    const cover = recipe.photos?.[0];
    if (cover) card.append(photoImage(recipeUrl(recipe.slug) + cover.src, cover.alt));
    const copy = element('div', null, 'card-copy');
    copy.append(
      element('p', `${recipe.prep} prep · ${recipe.cook} cook`, 'eyebrow'),
      element('h2', recipe.title),
      element('p', recipe.description),
    );
    card.append(copy);
    item.append(card);
    cards.append(item);
    const text = [recipe.title, ...recipe.ingredients.flatMap((group) => group.items)]
      .join(' ').toLowerCase();
    return { item, text };
  });
  const filter = () => {
    const query = input.value.trim().toLowerCase();
    const terms = query ? query.split(/\s+/) : [];
    let matches = 0;
    for (const { item, text } of entries) {
      item.hidden = !terms.every((term) => text.includes(term));
      if (!item.hidden) matches++;
    }
    status.textContent = !query ? '' : matches === 0 ? 'No matching recipes.'
      : `${matches} ${matches === 1 ? 'recipe' : 'recipes'} found.`;
  };
  input.addEventListener('input', filter);
  collection.append(cards);
  content.replaceChildren(intro, search, status, collection);
}

function showNotice(title, message) {
  content.replaceChildren(element('h1', title), element('p', message), link('← All recipes', './'));
}

async function loadRecipes() {
  const status = element('p', 'Loading recipes…');
  status.setAttribute('role', 'status');
  content.replaceChildren(status);
  try {
    const response = await fetch(new URL('./recipes.json', import.meta.url));
    if (!response.ok) throw new Error(`Recipe data returned HTTP ${response.status}`);
    const recipes = await response.json();
    const slug = new URLSearchParams(location.search).get('recipe');
    if (slug === null) {
      showIndex(recipes);
      return;
    }
    const recipe = recipes.find((entry) => entry.slug === slug);
    if (recipe) location.replace(recipeUrl(recipe.slug));
    else showNotice('Recipe not found', 'This recipe may have moved or been removed.');
  } catch (error) {
    console.error('Could not load recipes:', error);
    showNotice('Could not load recipes', 'The recipe collection is unavailable. Try reloading this page.');
  }
}

loadRecipes();

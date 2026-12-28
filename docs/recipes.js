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

function photoImage(photo, lazy = false) {
  const image = element('img');
  image.src = photo.src;
  image.alt = photo.alt;
  if (lazy) image.loading = 'lazy';
  return image;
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
  const cards = element('ul', null, 'cards');
  cards.setAttribute('role', 'list');
  for (const recipe of recipes) {
    const item = element('li');
    const href = `?${new URLSearchParams({ recipe: recipe.slug })}`;
    const card = link(null, href, 'card');
    const cover = recipe.photos?.[0];
    if (cover) card.append(photoImage(cover, true));
    const copy = element('div', null, 'card-copy');
    copy.append(
      element('p', `${recipe.prep} prep · ${recipe.cook} cook`, 'eyebrow'),
      element('h2', recipe.title),
      element('p', recipe.description),
    );
    card.append(copy);
    item.append(card);
    cards.append(item);
  }
  collection.append(recipes.length ? cards : element('p', 'No recipes have been added yet.'));
  content.replaceChildren(intro, collection);
}

function showRecipe(recipe) {
  document.title = `${recipe.title} | Recipe Box`;
  const article = element('article');
  const header = element('header', null, 'intro');
  const print = element('button', 'Print recipe');
  print.type = 'button';
  print.addEventListener('click', () => window.print());
  const actions = element('div', null, 'recipe-actions');
  actions.append(link('← All recipes', './'), print);
  const facts = element('dl', null, 'facts');
  for (const [label, value] of [['Prep', recipe.prep], ['Cook', recipe.cook], ['Serves', String(recipe.servings)]]) {
    const fact = element('div');
    fact.append(element('dt', label), element('dd', value));
    facts.append(fact);
  }
  header.append(actions, element('h1', recipe.title), element('p', recipe.description, 'lede'), facts);
  article.append(header);

  if (recipe.photos?.length) {
    const gallery = element('div', null, 'gallery');
    recipe.photos.forEach((photo, index) => {
      const figure = element('figure');
      figure.append(photoImage(photo, index > 0));
      if (photo.caption) figure.append(element('figcaption', photo.caption));
      gallery.append(figure);
    });
    article.append(gallery);
  }

  const body = element('div', null, 'recipe-body');
  const ingredients = element('section');
  ingredients.append(element('h2', 'Ingredients'));
  for (const group of recipe.ingredients) {
    if (group.heading) ingredients.append(element('h3', group.heading));
    const list = element('ul', null, 'ingredients');
    for (const ingredient of group.items) {
      const item = element('li');
      const label = element('label');
      const checkbox = element('input');
      checkbox.type = 'checkbox';
      label.append(checkbox, element('span', ingredient));
      item.append(label);
      list.append(item);
    }
    ingredients.append(list);
  }
  const method = element('section');
  method.append(element('h2', 'Method'));
  const steps = element('ol', null, 'steps');
  for (const step of recipe.steps) steps.append(element('li', step));
  method.append(steps);
  body.append(ingredients, method);
  article.append(body);
  content.replaceChildren(article);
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
    if (recipe) showRecipe(recipe);
    else showNotice('Recipe not found', 'This recipe may have moved or been removed.');
  } catch (error) {
    console.error('Could not load recipes:', error);
    showNotice('Could not load recipes', 'The recipe collection is unavailable. Try reloading this page.');
  }
}

loadRecipes();

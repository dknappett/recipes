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

function minutes(value) {
  const range = /^\d+–(\d+) min$/.exec(value ?? '');
  if (range) return Number(range[1]);
  const match = /^(?:(\d+) hr ?)?(?:(\d+) min)?$/.exec(value ?? '');
  return match ? Number(match[1] ?? 0) * 60 + Number(match[2] ?? 0) : 0;
}

function startsWord(text, term) {
  for (let index = text.indexOf(term); index !== -1; index = text.indexOf(term, index + 1)) {
    if (index === 0 || !/[\p{L}\p{N}]/u.test(text[index - 1])) return true;
  }
  return false;
}

function select(labelText, options) {
  const label = element('label', labelText, 'index-select');
  const control = element('select');
  for (const [value, text] of options) control.append(new Option(text, value));
  label.append(control);
  return { label, control };
}

function compareTitles(a, b) {
  return a.recipe.title.localeCompare(b.recipe.title);
}

function compareDates(a, b, newestFirst) {
  const first = a.recipe.added;
  const second = b.recipe.added;
  const dateOrder = first && second
    ? (newestFirst ? second.localeCompare(first) : first.localeCompare(second))
    : Number(!first) - Number(!second);
  return dateOrder || a.order - b.order;
}

const sorts = {
  title: compareTitles,
  titleReverse: (a, b) => compareTitles(b, a),
  newest: (a, b) => compareDates(a, b, true),
  oldest: (a, b) => compareDates(a, b, false),
  quickest: (a, b) => a.time - b.time || compareTitles(a, b),
  longest: (a, b) => b.time - a.time || compareTitles(a, b),
};

function showIndex(recipes, tagGroups) {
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
  const entries = recipes.map((recipe, order) => {
    const item = element('li');
    const card = link(null, recipeUrl(recipe.slug), 'card');
    const cover = recipe.cover;
    if (cover) card.append(photoImage(recipeUrl(recipe.slug) + cover.src, cover.alt));
    const copy = element('div', null, 'card-copy');
    const chillTime = recipe.chill ? `${recipe.chill} chill · ` : '';
    copy.append(
      element('h2', recipe.title),
      element('p', recipe.description),
      element('p', `${recipe.prep} prep · ${chillTime}${recipe.cook} cook`, 'eyebrow'),
    );
    card.append(copy);
    item.append(card);
    const text = [recipe.title, ...recipe.ingredients]
      .join(' ').toLowerCase();
    const time = minutes(recipe.prep) + minutes(recipe.chill) + minutes(recipe.cook);
    return { item, recipe, order, text, time, tags: new Set(recipe.tags ?? []) };
  });

  const used = new Set(entries.flatMap((entry) => [...entry.tags]));
  const filters = element('details', null, 'filters');
  const summary = element('summary', 'Filters');
  filters.append(summary);
  const groups = [];
  for (const group of tagGroups) {
    const tags = Object.entries(group.tags).filter(([tag]) => used.has(tag));
    if (!tags.length) continue;
    const fieldset = element('fieldset');
    fieldset.append(element('legend', group.label));
    const chips = element('div', null, 'chips');
    const buttons = tags.map(([tag, label]) => {
      const button = element('button', label, 'chip');
      button.type = 'button';
      button.value = tag;
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => {
        button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
        update();
      });
      chips.append(button);
      return button;
    });
    fieldset.append(chips);
    filters.append(fieldset);
    groups.push(buttons);
  }
  const sort = select('Sort by', [
    ['title', 'A–Z'], ['titleReverse', 'Z–A'],
    ['newest', 'Newest'], ['oldest', 'Oldest'],
    ['quickest', 'Quickest'], ['longest', 'Longest'],
  ]);
  const clear = element('button', 'Clear filters', 'clear-filters');
  clear.type = 'button';
  clear.addEventListener('click', () => {
    for (const button of groups.flat()) button.setAttribute('aria-pressed', 'false');
    update();
  });
  const controls = element('div', null, 'index-controls');
  controls.append(clear);
  filters.append(controls);
  sort.control.addEventListener('change', () => update());
  const toolbar = element('div', null, 'index-toolbar');
  toolbar.append(search, sort.label);
  if (groups.length) toolbar.append(filters);

  function update() {
    const query = input.value.trim().toLowerCase();
    const terms = query ? query.split(/\s+/) : [];
    const selected = groups
      .map((buttons) => buttons.filter((button) => button.getAttribute('aria-pressed') === 'true')
        .map((button) => button.value))
      .filter((tags) => tags.length);
    const active = selected.flat().length;
    summary.textContent = active ? `Filters (${active})` : 'Filters';
    clear.hidden = !active;
    let matches = 0;
    for (const entry of entries) {
      entry.item.hidden = !terms.every((term) => startsWord(entry.text, term))
        || !selected.every((tags) => tags.some((tag) => entry.tags.has(tag)));
      if (!entry.item.hidden) matches++;
    }
    cards.replaceChildren(...[...entries].sort(sorts[sort.control.value]).map((entry) => entry.item));
    status.textContent = !query && !active ? '' : matches === 0 ? 'No matching recipes.'
      : `${matches} ${matches === 1 ? 'recipe' : 'recipes'} found.`;
  }
  input.addEventListener('input', update);
  update();
  collection.append(cards);
  content.replaceChildren(intro, toolbar, status, collection);
}

function showNotice(title, message) {
  content.replaceChildren(element('h1', title), element('p', message), link('← All recipes', './'));
}

async function loadRecipes() {
  const status = element('p', 'Loading recipes…');
  status.setAttribute('role', 'status');
  content.replaceChildren(status);
  try {
    const [response, tagResponse] = await Promise.all([
      fetch(new URL('./index.json', import.meta.url), { cache: 'no-cache' }),
      fetch(new URL('./tags.json', import.meta.url), { cache: 'no-cache' }),
    ]);
    if (!response.ok) throw new Error(`Recipe data returned HTTP ${response.status}`);
    const recipes = await response.json();
    const tagGroups = tagResponse.ok ? await tagResponse.json() : [];
    const slug = new URLSearchParams(location.search).get('recipe');
    if (slug === null) {
      showIndex(recipes, tagGroups);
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

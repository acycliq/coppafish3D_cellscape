// A section of the drawer with a list: Show all and Hide all, a box that
// narrows the list by name, and one row per entry with its icon, name, count
// and an eye. A click on a row hides the entry or shows it again.

import {makeSection} from './section.js';
import {EYE_OPEN, EYE_CLOSED} from './icons.js';

// entries: [{id, name, count, icon}], icon being an element
// unit: what the count counts, for the hint of a row ("cells", "reads")
// onChange(ids) is called with the ids of the hidden entries after every change
// startHidden: true starts with every entry hidden, and tells onChange so
export function makeToggleList({title, unit, entries, onChange, startHidden = false}) {
    const {section, body} = makeSection(title);
    body.innerHTML = `
        <div class="buttons">
            <button type="button" class="show-all">Show all</button>
            <button type="button" class="hide-all">Hide all</button>
        </div>
        <input type="text" class="filter" placeholder="Filter by name" autocomplete="off" spellcheck="false">
        <div class="rows"></div>`;

    const hidden = new Set();
    const rows = [...entries]
        .sort((a, b) => (b.count - a.count) || a.name.localeCompare(b.name))
        .map(entry => ({entry, element: makeRow(entry, unit)}));
    section.querySelector('.rows').append(...rows.map(row => row.element));

    // Brings the rows in step with `hidden`, touching only those that changed
    function refresh() {
        for (const {entry, element} of rows) {
            const isHidden = hidden.has(entry.id);
            if (element.classList.contains('off') === isHidden) continue;
            element.classList.toggle('off', isHidden);
            element.setAttribute('aria-pressed', !isHidden);
            element.querySelector('.eye').innerHTML = isHidden ? EYE_CLOSED : EYE_OPEN;
        }
        onChange([...hidden]);
    }

    for (const {entry, element} of rows) {
        element.addEventListener('click', () => {
            if (!hidden.delete(entry.id)) hidden.add(entry.id);
            refresh();
        });
    }
    section.querySelector('.show-all').addEventListener('click', () => {
        hidden.clear();
        refresh();
    });
    const hideAll = () => {
        for (const {entry} of rows) hidden.add(entry.id);
        refresh();
    };
    section.querySelector('.hide-all').addEventListener('click', hideAll);
    section.querySelector('.filter').addEventListener('input', (event) => {
        const wanted = event.target.value.trim().toLowerCase();
        for (const {entry, element} of rows) {
            element.hidden = !entry.name.toLowerCase().includes(wanted);
        }
    });

    if (startHidden) hideAll();
    return section;
}

function makeRow(entry, unit) {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'row';
    row.title = `${entry.name}: ${entry.count.toLocaleString('en')} ${unit}`;
    row.setAttribute('aria-pressed', 'true');

    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = entry.name;

    const count = document.createElement('span');
    count.className = 'count';
    count.textContent = entry.count.toLocaleString('en');

    const eye = document.createElement('span');
    eye.className = 'eye';
    eye.innerHTML = EYE_OPEN;

    row.append(entry.icon, name, count, eye);
    return row;
}

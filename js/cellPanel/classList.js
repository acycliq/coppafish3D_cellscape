// Right column of the cell panel: the classes of the cell with their
// probabilities, most probable first. A row and its slice of the donut light
// up together (highlight.js).

import {highlightClass, clearHighlight} from './highlight.js';
import {classDot} from '../classDot.js';

const list = document.getElementById('cellPanelClasses');

// shares: [{name, colour, prob}, ...] in the order to show
export function showClassList(shares) {
    list.replaceChildren(...shares.map(({name, colour, prob}) => {
        const row = document.createElement('div');
        row.className = 'class-row';
        row.dataset.class = name;
        row.addEventListener('mouseenter', () => highlightClass(name));
        row.addEventListener('mouseleave', clearHighlight);

        row.append(classDot(colour), span('prob', `${(100 * prob).toFixed(1)}%`), span('name', name, name));
        return row;
    }));
    list.scrollTop = 0;
}

// title: shown by the browser when the pointer rests on a name too long to fit
function span(className, text, title) {
    const element = document.createElement('span');
    element.className = className;
    element.textContent = text;
    if (title) element.title = title;
    return element;
}

// Goes to a cell given by its label: the camera flies there and the cell is
// pinned, so its lines and its panel are there on arrival.

import {state} from './state.js';
import {flyToCell} from './camera.js';
import {pinCell} from './selection.js';
import {isClassHidden} from './visibility.js';

// Returns null when the camera is on its way, or the reason it is not
export function goToCell(label) {
    const cell = state.cells.find(candidate => candidate.label === label);
    if (!cell) return `There is no cell ${label}.`;
    if (isClassHidden(cell.topClass)) {
        return `Cell ${label} is of class ${state.dataset.classes[cell.topClass].name}, which is hidden.`;
    }
    flyToCell(cell);
    pinCell(cell);
    return null;
}

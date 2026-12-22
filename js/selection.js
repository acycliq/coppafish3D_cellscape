// The cell whose reads are joined to it by lines and whose details are in the
// cell panel.
//
// It is the cell under the pointer, and it changes as the pointer moves. A
// click on a cell pins it: the lines and the panel then stay on that cell
// wherever the pointer goes, so the table of the panel can be scrolled and the
// scene turned. A click on the same cell, a click on empty space (both seen
// by hover.js) or the Esc key releases it.

import {state} from './state.js';
import {fetchCellReads, drawCellReadLines, removeCellReadLines} from './cellReads.js';
import {showCellPanel, hideCellPanel, markCellPanelPinned} from './cellPanel/index.js';
import {isGeneHidden, isClassHidden, onVisibilityChange} from './visibility.js';

let shown = null;    // the cell, or null
let reads = [];      // its reads, once they have arrived
let pinned = false;

export function initSelection() {
    hideCellPanel();
    onVisibilityChange(followVisibility);
    window.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') releaseCell();
    });
}

// The pointer is over this cell, or over none (null). Off every cell the
// lines go and the panel keeps the last cell.
export function hoverCell(cell) {
    if (!pinned) show(cell);
}

// The pointer is over nothing close enough to respond
export function hoverNothing() {
    if (pinned) return;
    show(null);
    hideCellPanel();
}

// A click on this cell: pins it, or releases it if it is the pinned one
export function clickCell(cell) {
    if (pinned && cell === shown) {
        releaseCell();
    } else {
        pinCell(cell);
    }
}

export function pinCell(cell) {
    show(cell);
    pinned = true;
    markCellPanelPinned(true);
}

export function releaseCell() {
    pinned = false;
    markCellPanelPinned(false);
}

async function show(cell) {
    if (cell === shown) return;
    shown = cell;
    reads = [];

    removeCellReadLines(state.viewer.scene.scene);
    if (!cell) return;

    let fetched = [];
    try {
        fetched = await fetchCellReads(state.dataset, cell.label);
    } catch (error) {
        console.error(error);
    }
    // Another cell may have taken its place while the reads were on their way
    if (shown !== cell) return;

    reads = fetched;
    drawLines();
    showCellPanel(cell, state.dataset.genes, state.dataset.classes);
}

// Hidden genes get no line
function drawLines() {
    const visible = reads.filter(read => !isGeneHidden(read.gene));
    drawCellReadLines(state.viewer.scene.scene, shown, visible, state.dataset.genes);
}

// A gene or a class was switched in the drawer. The pointer is in the drawer
// then, so the cell it was last over is still the shown one and has to follow.
function followVisibility() {
    if (!shown) return;
    if (isClassHidden(shown.topClass)) {
        releaseCell();
        show(null);
        hideCellPanel();
    } else {
        drawLines();
    }
}

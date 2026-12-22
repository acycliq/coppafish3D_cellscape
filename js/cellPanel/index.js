// The panel at the bottom right, for the cell under the pointer: a title with
// the cell's number, total gene count and position, then its gene counts, a
// donut of its class probabilities and the list of those classes.

import {showGeneTable} from './geneTable.js';
import {showDonut} from './donut.js';
import {showClassList} from './classList.js';
import {totalCount, formatTotal} from '../geneCounts.js';

const panel = document.getElementById('cellPanel');
const title = document.getElementById('cellPanelTitle');

// cell: one object of the cells file. genes, classes: the lists of the dataset.
export function showCellPanel(cell, genes, classes) {
    const counts = cell.genes
        .map((gene, i) => ({gene: genes[gene].name, count: cell.gene_counts[i]}))
        .sort((a, b) => b.count - a.count);
    const shares = cell.classes
        .map((id, i) => ({name: classes[id].name, colour: classes[id].color, prob: cell.class_prob[i]}))
        .sort((a, b) => b.prob - a.prob);

    showTitle(cell, totalCount(cell.gene_counts));
    showGeneTable(counts);
    showDonut(shares);
    showClassList(shares);
    panel.classList.add('visible');
}

export function hideCellPanel() {
    panel.classList.remove('visible');
}

// Shows, by a pin in the title and a coloured border, that the panel stays on
// its cell (see selection.js)
export function markCellPanelPinned(pinned) {
    panel.classList.toggle('pinned', pinned);
}

// The position is in the coordinates of the pciSeq run
function showTitle(cell, total) {
    const parts = [
        ['Cell', cell.label],
        ['Gene Counts', formatTotal(total)],
        ['x', cell.x.toFixed(0)],
        ['y', cell.y.toFixed(0)],
        ['z', cell.z.toFixed(0)],
    ];
    title.replaceChildren(...parts.flatMap(([name, value], i) => {
        const label = document.createElement('span');
        label.className = 'name';
        label.textContent = `${name}: `;
        return [label, `${value}${i < parts.length - 1 ? ',  ' : ''}`];
    }));
}

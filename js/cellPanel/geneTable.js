// Left column of the cell panel: the gene counts of the cell, largest first.
//
// The counts are the ones pciSeq estimated for the cell. A read is shared
// between its neighbouring cells by probability, so a count is the sum of
// those probabilities over the reads of the gene and is generally not a whole
// number. It is also why the table can list a gene that has no line drawn to
// the cell: lines are drawn only for reads the cell is the most likely owner of.

import {formatCount} from '../geneCounts.js';

const body = document.querySelector('#cellPanelGenes tbody');

// counts: [{gene, count}, ...] in the order to show
export function showGeneTable(counts) {
    body.replaceChildren(...counts.map(({gene, count}) => {
        const row = document.createElement('tr');
        row.append(cell(gene), cell(formatCount(count), 'count'));
        return row;
    }));
    body.parentElement.parentElement.scrollTop = 0;
}

function cell(text, className) {
    const td = document.createElement('td');
    td.textContent = text;
    if (className) td.className = className;
    return td;
}

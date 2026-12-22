// The tooltip at the pointer. Over a read it gives the gene, with the glyph
// the gene is drawn with, and the position. Over a cell it gives the cell's
// number, its most probable class and its total gene counts.

import {glyphIcon} from './glyphIcon.js';
import {classDot} from './classDot.js';
import {totalCount} from './geneCounts.js';

// The tooltip sits to the right of the pointer and above it, this far away
const GAP = 14;
// It stays this far from the sides of the scene
const MARGIN = 4;

const tooltip = document.getElementById('tooltip');
const icon = tooltip.querySelector('.icon');
const title = tooltip.querySelector('.title');
const details = tooltip.querySelector('.details');
let shown = null;   // the read's gene or the cell the tooltip is about now

// pointer: {x, y} in pixels from the top left corner of the scene
// read: {gene, position}, as the read layer gives it
export function showReadTooltip(pointer, read) {
    if (shown !== read.gene) {
        shown = read.gene;
        icon.replaceChildren(glyphIcon(read.gene.glyph, read.gene.color));
        title.textContent = read.gene.name;
    }
    const {x, y, z} = read.position;
    setDetails(`x ${x.toFixed(1)}   y ${y.toFixed(1)}   z ${z.toFixed(1)}`);
    place(pointer);
}

// classes: the class table of the dataset
export function showCellTooltip(pointer, cell, classes) {
    if (shown !== cell) {
        shown = cell;
        const topClass = classes[cell.topClass];
        const probability = Math.max(...cell.class_prob);
        // Rounded here, cut in the cell panel: the other viewer does the same in its two places
        const geneCounts = totalCount(cell.gene_counts);

        icon.replaceChildren(classDot(topClass.color));
        title.textContent = `Cell ${cell.label}`;
        setDetails(`${topClass.name}   ${(100 * probability).toFixed(1)}%`,
                   `Gene counts ${geneCounts.toFixed(2)}`);
    }
    place(pointer);
}

export function hideTooltip() {
    tooltip.style.display = 'none';
}

function setDetails(...lines) {
    details.replaceChildren(...lines.map(line => {
        const element = document.createElement('div');
        element.textContent = line;
        return element;
    }));
}

// To the right of the pointer and above it. Near the right side or the top of
// the scene it moves to the other side of the pointer, so it is never cut.
function place(pointer) {
    tooltip.style.display = 'block';
    const scene = tooltip.parentElement;
    let left = pointer.x + GAP;
    let top = pointer.y - GAP - tooltip.offsetHeight;
    if (left + tooltip.offsetWidth > scene.clientWidth - MARGIN) left = pointer.x - GAP - tooltip.offsetWidth;
    if (top < MARGIN) top = pointer.y + GAP;
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
}

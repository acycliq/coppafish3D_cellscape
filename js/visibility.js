// Which genes and which cell classes are hidden, and the code that makes the
// scene follow. The lists of the drawer (js/drawer) are the user's way in.
//
// Genes: the read layer stops drawing the reads of the hidden genes (see
// reads.js). The reads themselves are not touched.
//
// Classes: a cell belongs to its most probable class, and the cell layer
// draws only the cells whose class is not hidden (see cells.js).

import {state} from './state.js';

const hiddenGenes = new Set();     // positions in the gene table
const hiddenClasses = new Set();   // positions in the class table
const listeners = [];

export const isGeneHidden = (gene) => hiddenGenes.has(gene);
export const isClassHidden = (cellClass) => hiddenClasses.has(cellClass);

// Hides the reads of the genes at the given positions and shows all others
export function setHiddenGenes(genes) {
    replace(hiddenGenes, genes);
    state.readLayer.hideGenes([...hiddenGenes]);
    listeners.forEach(listener => listener());
}

// Hides the cells of the classes at the given positions and shows all others
export function setHiddenClasses(classes) {
    replace(hiddenClasses, classes);
    state.cellLayer.show(cell => !hiddenClasses.has(cell.topClass));
    listeners.forEach(listener => listener());
}

// listener is called, without arguments, after every change
export function onVisibilityChange(listener) {
    listeners.push(listener);
}

function replace(set, values) {
    set.clear();
    for (const value of values) set.add(value);
}

// The drawer on the left: the list of cell classes and the list of genes,
// each with a switch per entry that hides it in the scene or shows it again,
// then the controls of the cells and of the reads.

import {state} from '../state.js';
import {setHiddenGenes, setHiddenClasses} from '../visibility.js';
import {glyphIcon} from '../glyphIcon.js';
import {DEFAULT_OPACITY} from '../cells.js';
import {classDot} from '../classDot.js';
import {makeSection} from './section.js';
import {makeSlider} from './slider.js';
import {makeToggleList} from './toggleList.js';

const drawer = document.getElementById('drawer');
const toggle = document.getElementById('drawerToggle');

export function initDrawer() {
    const {genes, classes} = state.dataset;

    // A cell is counted under its most probable class, the one it is drawn in
    const cellsOfClass = new Array(classes.length).fill(0);
    for (const cell of state.cells) cellsOfClass[cell.topClass]++;

    document.getElementById('drawerContent').append(
        makeToggleList({
            title: 'Cell Classes',
            unit: 'cells',
            entries: classes.map((d, i) => ({id: i, name: d.name, count: cellsOfClass[i], icon: classDot(d.color)})),
            onChange: setHiddenClasses,
        }),
        makeToggleList({
            title: 'Genes',
            unit: 'reads',
            entries: genes.map((d, i) => ({id: i, name: d.name, count: d.reads, icon: glyphIcon(d.glyph, d.color)})),
            onChange: setHiddenGenes,
            // The dataset says whether the page opens with the genes drawn
            startHidden: state.dataset.view.genes_shown === false,
        }),
        makeCellControls(),
        makeGeneControls(),
    );

    toggle.addEventListener('click', () => setOpen(!drawer.classList.contains('open')));
    drawer.hidden = false;
}

function setOpen(open) {
    drawer.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.title = open ? 'Close the drawer' : 'Cell classes, genes and controls';
}

function makeCellControls() {
    const {section, body} = makeSection('Cell Controls');

    body.append(
        makeSlider({
            name: 'Cell opacity',
            min: 0, max: 100, step: 5, value: Math.round(100 * DEFAULT_OPACITY),
            format: (percent) => `${percent}%`,
            onInput: (percent) => state.cellLayer.setOpacity(percent / 100),
            hint: 'How solid the cells are drawn. Lower it to see the reads inside them.',
        }),
    );
    return section;
}

function makeGeneControls() {
    const {section, body} = makeSection('Gene Controls');
    body.append(makeSlider({
        name: 'Read size',
        min: 0.5, max: 3, step: 0.1, value: 1,
        format: (factor) => factor.toFixed(1),
        onInput: (factor) => state.readLayer.setSize(factor),
        hint: 'The size the reads are drawn at, as a multiple of the size the page starts with.',
    }));
    return section;
}

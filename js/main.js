// Entry point: reads the dataset, starts Potree, loads the reads and the
// cells into the scene, and switches on the pointer, the drawer and the bar
// that goes to a cell.

import {state} from './state.js';
import {loadDataset} from './dataset.js';
import {loadCells} from './cellsLoader.js';
import {loadReadLayer} from './reads.js';
import {makeCellLayer} from './cells.js';
import {addLights} from './lights.js';
import {FOV_DEGREES, lookAtSection} from './camera.js';
import {initSelection} from './selection.js';
import {initHover} from './hover.js';
import {initDrawer} from './drawer/index.js';
import {initCellSearch} from './cellSearch.js';
import {showProgress, hideProgress, showError} from './progress.js';

const POINT_BUDGET = 2_000_000;   // most points Potree draws in one frame

start().catch(error => {
    console.error(error);
    showError(`Could not load the dataset: ${error.message}`);
});

async function start() {
    const dataset = state.dataset = await loadDataset();
    document.title = dataset.title;

    const viewer = state.viewer = new Potree.Viewer(document.getElementById('potree_render_area'));
    viewer.setEDLEnabled(false);   // eye dome lighting would break the transparency of the cells
    viewer.setFOV(FOV_DEGREES);
    viewer.setPointBudget(POINT_BUDGET);

    [state.readLayer, state.cells] = await Promise.all([
        loadReadLayer(viewer, dataset),
        loadCells(dataset.urls.cells, dataset.cellsBytes, showProgress),
    ]);
    lookAtSection(dataset.bounds);

    const scene = viewer.scene.scene;
    state.cellLayer = makeCellLayer(state.cells, dataset.classes, dataset.view.sphere_scale);
    scene.add(state.cellLayer.mesh);
    const lights = addLights(scene);
    // Potree sends 'update' once per frame, after it has moved the camera
    viewer.addEventListener('update', () => {
        const camera = viewer.scene.getActiveCamera();
        state.cellLayer.update(camera);
        lights.update(camera);
    });

    initSelection();
    initHover();
    initDrawer();
    initCellSearch();
    hideProgress();
}

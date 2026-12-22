// Where the camera is put: over the whole section when the page opens, and
// next to a cell when one is looked up.

import {state} from './state.js';

export const FOV_DEGREES = 60;
// How far from a cell the camera stops, in the units of the run
const CELL_DISTANCE = 250;
const FLIGHT_MS = 800;

// Puts the camera above the middle of the section, far enough to see all of
// it, looking straight down the z axis with x to the right and y up. Image
// rows therefore run from the bottom of the screen to the top.
//
// Potree works out which way is up from the direction of view, and a view
// exactly along z leaves that undefined. The camera is therefore set back by
// a small fraction of its height, towards negative y, which makes y point up.
export function lookAtSection(bounds) {
    const [x0, y0, z0] = bounds.min;
    const [x1, y1, z1] = bounds.max;
    const centre = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];

    const canvas = state.viewer.renderer.domElement;
    const aspect = canvas.clientWidth / canvas.clientHeight;
    const halfHeight = Math.max(y1 - y0, (x1 - x0) / aspect) / 2;
    const distance = 1.1 * halfHeight / Math.tan((FOV_DEGREES / 2) * Math.PI / 180);

    const view = state.viewer.scene.view;
    view.position.set(centre[0], centre[1] - 0.02 * distance, z1 + distance);
    view.lookAt(...centre);
}

// Flies to a cell. The camera keeps the direction it is looking in and stops
// CELL_DISTANCE short of the cell.
export function flyToCell(cell) {
    const view = state.viewer.scene.view;
    const back = view.direction.multiplyScalar(-CELL_DISTANCE);
    view.setView([cell.x + back.x, cell.y + back.y, cell.z + back.z], [cell.x, cell.y, cell.z], FLIGHT_MS);
}

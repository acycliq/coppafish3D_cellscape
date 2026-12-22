// What the pointer does in the scene. Moving over a cell shows its lines and
// its panel, and a click pins them to that cell (selection.js). A tooltip at
// the pointer names the read under it, or else the cell (tooltip.js). A cell
// whose class is hidden does not respond at all.

import * as THREE from '../potree/libs/three.js/build/three.module.js';
import {state} from './state.js';
import {showReadTooltip, showCellTooltip, hideTooltip} from './tooltip.js';
import {hoverCell, hoverNothing, clickCell, releaseCell} from './selection.js';

// A cell responds to the pointer only when the camera is closer than this
const MAX_HOVER_DISTANCE = 2000;
// A press and release further apart than this, in pixels, is a drag of the
// scene and no click
const CLICK_SLACK = 4;

const raycaster = new THREE.Raycaster();
let lastMove = null;   // the latest pointer event not looked at yet
let pressedAt = null;  // where the left button went down

export function initHover() {
    const canvas = state.viewer.renderer.domElement;
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseleave', () => {
        lastMove = null;
        hideTooltip();
    });
    canvas.addEventListener('mousedown', (event) => {
        pressedAt = event.button === 0 ? {x: event.clientX, y: event.clientY} : null;
    });
    canvas.addEventListener('mouseup', onMouseUp);
}

// Looking up what is under the pointer costs a render, so it is done once per
// frame at most, for the latest position of the pointer.
function onMouseMove(event) {
    const waiting = lastMove !== null;
    lastMove = event;
    if (waiting) return;
    requestAnimationFrame(() => {
        const latest = lastMove;
        lastMove = null;
        // null when the pointer has left the scene in the meantime
        if (latest) lookUnderPointer(latest);
    });
}

function lookUnderPointer(event) {
    // A button is down: the scene is being turned or moved. Looking up what
    // is under the pointer would slow that down, for a tooltip nobody reads.
    if (event.buttons !== 0) {
        hideTooltip();
        return;
    }
    const pointer = pointerOf(event);
    const read = state.readLayer.readAt(pointer);
    const {cell, tooFar} = cellAt(pointer);
    if (tooFar) hoverNothing(); else hoverCell(cell);

    // A read is the smaller target and is drawn over the cells, so it comes first
    if (read) showReadTooltip(pointer, read);
    else if (cell) showCellTooltip(pointer, cell, state.dataset.classes);
    else hideTooltip();
    document.body.style.cursor = read ? 'pointer' : 'default';
}

function onMouseUp(event) {
    if (!pressedAt) return;
    const moved = Math.hypot(event.clientX - pressedAt.x, event.clientY - pressedAt.y);
    pressedAt = null;
    if (moved > CLICK_SLACK) return;

    const {cell} = cellAt(pointerOf(event));
    if (cell) clickCell(cell); else releaseCell();
}

// The position of a mouse event, in pixels from the top left corner of the canvas
function pointerOf(event) {
    const rect = state.viewer.renderer.domElement.getBoundingClientRect();
    return {x: event.clientX - rect.left, y: event.clientY - rect.top};
}

// The cell under the pointer, as {cell, tooFar}. cell is null when there is
// none or when the nearest one is too far from the camera to respond, and
// tooFar tells the two apart.
function cellAt(pointer) {
    const canvas = state.viewer.renderer.domElement;
    // three.js wants the pointer from -1 to 1 across the canvas, with y up
    const normalised = {
        x: (pointer.x / canvas.clientWidth) * 2 - 1,
        y: -(pointer.y / canvas.clientHeight) * 2 + 1,
    };
    raycaster.setFromCamera(normalised, state.viewer.scene.getActiveCamera());
    const hit = raycaster.intersectObject(state.cellLayer.mesh)[0];

    if (!hit) return {cell: null, tooFar: false};
    if (hit.distance > MAX_HOVER_DISTANCE) return {cell: null, tooFar: true};
    return {cell: state.cellLayer.cellAt(hit.instanceId), tooFar: false};
}

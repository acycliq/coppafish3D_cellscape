// Draws every cell as an ellipsoid.
//
// All cells share one sphere geometry and one material: they are instances of
// a single mesh, each with its own position, radii, rotation and colour. That
// is what lets tens of thousands of cells render in one draw call.
//
// A mesh draws its first `count` instances, in the order they have in its
// buffers. Every time the camera moves, the buffers are refilled with the
// cells that are in view, the nearest first:
//   - cells outside the view are not sent to the graphics card at all;
//   - a cell hides the cells behind it. Cells are see-through, so that the
//     reads inside and behind them show, but two cells seen through each
//     other would mix their colours into one that belongs to neither class.
//     Drawn nearest first, a cell is in the depth buffer before the cells
//     behind it are drawn, and the covered part of those is dropped. The
//     reads are drawn before all cells, so they still show through;
//   - a cell that is not drawn is not found under the pointer either, which
//     is how the cells of a hidden class stop responding.

import * as THREE from '../potree/libs/three.js/build/three.module.js';

const SPHERE_SEGMENTS = 16;
// How solid a cell is drawn, from 0 (not there) to 1 (nothing shows through).
// The more solid, the stronger its colour and the fainter the reads inside it.
export const DEFAULT_OPACITY = 0.6;
const MATRIX_SIZE = 16;   // numbers in the placement of one instance
const COLOUR_SIZE = 3;
// The cells in view are put in this many bins by distance, the nearest bin
// first. That orders them in one pass, where a full sort would take several
// milliseconds per frame.
const DEPTH_BINS = 4096;

// Returns {mesh, show, update, cellAt, setOpacity}:
//   mesh               goes into the scene
//   show(isVisible)    from now on, draws only the cells for which isVisible(cell) is true
//   update(camera)     to be called before every frame is drawn
//   cellAt(instanceId) the cell drawn as that instance of the mesh
//   setOpacity(value)  how solid the cells are drawn, see DEFAULT_OPACITY
export function makeCellLayer(cells, classes, sphereScale) {
    const material = makeMaterial();
    const count = cells.length;
    const geometry = new THREE.SphereBufferGeometry(1, SPHERE_SEGMENTS, SPHERE_SEGMENTS / 2);
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    mesh.name = 'cells';

    // What is known of every cell, in the order of `cells`
    const centres = new Float32Array(count * 3);
    const radii = new Float32Array(count);            // the longest radius, for the test against the view
    const selected = new Uint8Array(count).fill(1);   // 0 for a cell that show() has switched off

    const placement = new THREE.Object3D();
    const colour = new THREE.Color();
    cells.forEach((cell, i) => {
        const [sx, sy, sz] = cell.sphere_scale;
        const [rx, ry, rz] = cell.sphere_rotation;
        placement.position.set(cell.x, cell.y, cell.z);
        placement.scale.set(sx * sphereScale, sy * sphereScale, sz * sphereScale);
        placement.rotation.set(rx, ry, rz);
        placement.updateMatrix();
        mesh.setMatrixAt(i, placement.matrix);
        mesh.setColorAt(i, colour.setRGB(...classes[cell.topClass].rgb));
        centres.set([cell.x, cell.y, cell.z], i * 3);
        radii[i] = Math.max(sx, sy, sz) * sphereScale;
    });
    const matrices = mesh.instanceMatrix.array.slice();
    const colours = mesh.instanceColor.array.slice();
    const drawnMatrices = mesh.instanceMatrix.array;
    const drawnColours = mesh.instanceColor.array;

    // Working space of update(), kept between calls
    const inView = new Uint32Array(count);            // the cells in view
    const binOf = new Uint16Array(count);             // the depth bin of each of them
    const binStart = new Uint32Array(DEPTH_BINS + 1);
    const cellOfInstance = new Uint32Array(count);
    const depths = new Float64Array(count);           // and its distance in front of the camera
    const viewProjection = new THREE.Matrix4();
    const lastViewProjection = new THREE.Matrix4();
    const frustum = new THREE.Frustum();
    const forward = new THREE.Vector3();
    let stale = true;   // true when the buffers have to be refilled whether the camera moved or not

    function show(isVisible) {
        cells.forEach((cell, i) => selected[i] = isVisible(cell) ? 1 : 0);
        stale = true;
    }

    function update(camera) {
        viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        if (!stale && viewProjection.equals(lastViewProjection)) return;
        lastViewProjection.copy(viewProjection);
        stale = false;

        // 1. The selected cells that are in view, and how far each is in
        //    front of the camera
        frustum.setFromProjectionMatrix(viewProjection);
        camera.getWorldDirection(forward);
        const eye = camera.position;
        let n = 0;
        let nearest = Infinity;
        let farthest = -Infinity;
        for (let i = 0; i < count; i++) {
            if (!selected[i]) continue;
            const x = centres[i * 3], y = centres[i * 3 + 1], z = centres[i * 3 + 2];
            if (!touchesFrustum(frustum, x, y, z, radii[i])) continue;
            const depth = (x - eye.x) * forward.x + (y - eye.y) * forward.y + (z - eye.z) * forward.z;
            if (depth < nearest) nearest = depth;
            if (depth > farthest) farthest = depth;
            depths[n] = depth;
            inView[n++] = i;
        }

        // 2. Their order, nearest first: count the cells of each bin, turn
        //    the counts into the place where each bin starts, then drop every
        //    cell into its bin
        const binsPerUnit = (DEPTH_BINS - 1) / Math.max(farthest - nearest, 1e-6);
        binStart.fill(0);
        for (let k = 0; k < n; k++) {
            const bin = Math.min(DEPTH_BINS - 1, Math.floor((depths[k] - nearest) * binsPerUnit));
            binOf[k] = bin;
            binStart[bin + 1]++;
        }
        for (let bin = 0; bin < DEPTH_BINS; bin++) binStart[bin + 1] += binStart[bin];
        for (let k = 0; k < n; k++) cellOfInstance[binStart[binOf[k]]++] = inView[k];

        // 3. The buffers of the mesh, in that order
        for (let instance = 0; instance < n; instance++) {
            const from = cellOfInstance[instance];
            for (let j = 0; j < MATRIX_SIZE; j++) {
                drawnMatrices[instance * MATRIX_SIZE + j] = matrices[from * MATRIX_SIZE + j];
            }
            for (let j = 0; j < COLOUR_SIZE; j++) {
                drawnColours[instance * COLOUR_SIZE + j] = colours[from * COLOUR_SIZE + j];
            }
        }
        mesh.count = n;
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor.needsUpdate = true;
    }

    return {
        mesh,
        show,
        update,
        cellAt: (instanceId) => cells[cellOfInstance[instanceId]],
        setOpacity: (value) => {
            material.opacity = value;
            mesh.visible = value > 0;   // at 0 there is nothing to draw
        },
    };
}

// See-through and glossy, with a fine grain from a texture of flakes
function makeMaterial() {
    const flakes = new THREE.TextureLoader().load(new URL('../img/flakes.png', import.meta.url).href);
    flakes.wrapS = flakes.wrapT = THREE.RepeatWrapping;
    flakes.repeat = new THREE.Vector2(30, 30);

    return new THREE.MeshPhysicalMaterial({
        clearcoat: 1.0,
        clearcoatRoughness: 0,
        metalness: 0.065,
        roughness: 0.3,
        normalMap: flakes,
        normalScale: new THREE.Vector2(0.3, 0.3),
        transparent: true,
        opacity: DEFAULT_OPACITY,
        side: THREE.FrontSide,
    });
}

// true unless the sphere is wholly on the outer side of one of the six planes
// of the frustum
function touchesFrustum(frustum, x, y, z, radius) {
    for (const plane of frustum.planes) {
        if (plane.normal.x * x + plane.normal.y * y + plane.normal.z * z + plane.constant < -radius) return false;
    }
    return true;
}

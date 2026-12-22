// The reads of one cell, and the lines that join them to the cell.
//
// All reads that belong to a cell are in one binary file, sorted by cell. The
// dataset's index says where each cell's reads start and how many bytes they
// take, so the page asks the server for that part only (an HTTP Range request).
//
// A read is 14 bytes, little endian:
//   uint16 gene (position in the gene table), float32 x, float32 y, float32 z

import * as THREE from '../potree/libs/three.js/build/three.module.js';

const RECORD_BYTES = 14;
const LINES_NAME = 'cellReadLines';

// Returns [{gene, x, y, z}], empty for a cell that has no reads.
export async function fetchCellReads(dataset, label) {
    const entry = dataset.cellReadsIndex[label];
    if (!entry) return [];

    const [offset, length] = entry;
    const view = new DataView(await fetchBytes(dataset.urls.cellReads, offset, length));

    const reads = [];
    for (let i = 0; i + RECORD_BYTES <= view.byteLength; i += RECORD_BYTES) {
        reads.push({
            gene: view.getUint16(i, true),
            x: view.getFloat32(i + 2, true),
            y: view.getFloat32(i + 6, true),
            z: view.getFloat32(i + 10, true),
        });
    }
    return reads;
}

// A server that honours the Range header answers 206 with the bytes asked for.
// One that does not (python's http.server, for one) answers 200 with the whole
// file. The whole file is then kept, and later cells are cut from it.
let wholeFile = null;

async function fetchBytes(url, offset, length) {
    if (wholeFile) return wholeFile.slice(offset, offset + length);

    const response = await fetch(url, {headers: {Range: `bytes=${offset}-${offset + length - 1}`}});
    if (!response.ok) throw new Error(`${url}: ${response.status} ${response.statusText}`);
    const buffer = await response.arrayBuffer();
    if (response.status === 206) return buffer;

    wholeFile = buffer;
    return wholeFile.slice(offset, offset + length);
}

// One line from each read to the centre of the cell, in the colour of the
// read's gene. All lines of a cell are a single object in the scene.
export function drawCellReadLines(scene, cell, reads, genes) {
    removeCellReadLines(scene);
    if (!reads.length) return;

    const positions = new Float32Array(reads.length * 6);
    const colours = new Float32Array(reads.length * 6);
    reads.forEach((read, i) => {
        positions.set([read.x, read.y, read.z, cell.x, cell.y, cell.z], i * 6);
        const rgb = genes[read.gene].rgb;
        colours.set([...rgb, ...rgb], i * 6);
    });

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3));

    const lines = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({vertexColors: true}));
    lines.name = LINES_NAME;
    scene.add(lines);
}

export function removeCellReadLines(scene) {
    const lines = scene.getObjectByName(LINES_NAME);
    if (!lines) return;
    scene.remove(lines);
    lines.geometry.dispose();
    lines.material.dispose();
}

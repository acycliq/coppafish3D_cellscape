// Loads the cells file through a web worker and reports progress on the way.
//
// Each cell comes back as
//   {label, x, y, z, sphere_scale, sphere_rotation, classes, class_prob, genes, gene_counts, topClass}
// where classes and genes hold positions in the class and gene tables of the
// dataset, and topClass is the position of the most probable class.

export function loadCells(url, totalBytes, onProgress) {
    return new Promise((resolve, reject) => {
        const worker = new Worker(new URL('./cellsWorker.js', import.meta.url));
        const cells = [];
        let bytes = 0;

        worker.onmessage = (event) => {
            const message = event.data;
            if (message.error) {
                worker.terminate();
                reject(new Error(message.error));
            } else if (message.done) {
                worker.terminate();
                cells.forEach(cell => cell.topClass = cell.classes[indexOfMax(cell.class_prob)]);
                resolve(cells);
            } else {
                for (const row of message.rows) cells.push(row);
                bytes += message.bytes;
                onProgress({cells: cells.length, bytes, fraction: Math.min(1, bytes / totalBytes)});
            }
        };
        worker.onerror = (event) => reject(new Error(event.message));
        worker.postMessage({url});
    });
}

function indexOfMax(values) {
    let best = 0;
    for (let i = 1; i < values.length; i++) {
        if (values[i] > values[best]) best = i;
    }
    return best;
}

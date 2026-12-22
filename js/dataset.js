// Loads the description of the dataset and its small tables.
//
// Everything the page shows comes from one folder, written by
// `pciseq-pointcloud-viewer build` and described in docs/data_format.md. The
// page reads data/dataset.json first; that file names every other file,
// relative to itself or as a full URL. A link can point the page at another
// dataset with ?dataset=<url of its dataset.json>.

const FORMAT = 2;

export async function loadDataset() {
    const requested = new URLSearchParams(window.location.search).get('dataset');
    const datasetUrl = new URL(requested || 'data/dataset.json', window.location.href);

    const dataset = await fetchJson(datasetUrl);
    if (dataset.format !== FORMAT) {
        throw new Error(`dataset.json has format ${dataset.format}, this viewer reads format ${FORMAT}`);
    }

    const urlOf = (key) => new URL(dataset.files[key], datasetUrl).href;
    const [classes, genes, cellReadsIndex] = await Promise.all([
        fetchJson(urlOf('classes')),
        fetchJson(urlOf('genes')),
        fetchJson(urlOf('cell_reads_index')),
    ]);

    // Colours as three numbers between 0 and 1, the form three.js takes
    classes.forEach(d => d.rgb = hexToRgb(d.color));
    genes.forEach(d => d.rgb = hexToRgb(d.color));

    return {
        name: dataset.name,
        title: dataset.title,
        counts: dataset.counts,
        bounds: dataset.bounds,
        view: dataset.view,
        cellsBytes: dataset.cells_bytes,
        classes,            // [{name, color, rgb}], a cell refers to a class by its position here
        genes,              // [{name, color, glyph, reads, rgb}], likewise for genes
        cellReadsIndex,     // {cell label: [byte offset, byte length]} into the cell reads file
        urls: {
            cells: urlOf('cells'),
            cellReads: urlOf('cell_reads'),
            pointcloud: urlOf('pointcloud'),
        },
    };
}

async function fetchJson(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url}: ${response.status} ${response.statusText}`);
    return response.json();
}

function hexToRgb(hex) {
    const h = hex.replace('#', '');
    return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
}

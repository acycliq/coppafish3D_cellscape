// Web worker: downloads the cells file and parses it as it arrives, so the
// page stays responsive and can show progress.
//
// It is sent {url}. It posts {rows, bytes} for every chunk it has parsed, and
// {done: true} at the end, or {error} if the download fails.
//
// The file is tab separated with a header line. Numbers are plain; the list
// columns are JSON (see docs/data_format.md).

const LIST_COLUMNS = new Set([
    'sphere_scale', 'sphere_rotation', 'classes', 'class_prob', 'genes', 'gene_counts',
]);

function makeParser() {
    let header = null;
    let remainder = '';

    function parseLine(line) {
        const fields = line.split('\t');
        const row = {};
        header.forEach((name, i) => {
            row[name] = LIST_COLUMNS.has(name) ? JSON.parse(fields[i]) : +fields[i];
        });
        return row;
    }

    return {
        // text is the next piece of the file; the last line may be cut short,
        // so it is kept and joined to the next piece
        push(text) {
            const lines = (remainder + text).split('\n');
            remainder = lines.pop();
            if (!header && lines.length) header = lines.shift().split('\t');
            return lines.filter(line => line).map(parseLine);
        },
        finish() {
            const last = remainder;
            remainder = '';
            return last ? [parseLine(last)] : [];
        },
    };
}

onmessage = async function (event) {
    try {
        const response = await fetch(event.data.url);
        if (!response.ok) throw new Error(`${event.data.url}: ${response.status} ${response.statusText}`);

        const reader = response.body.getReader();
        const decoder = new TextDecoder('utf-8');
        const parser = makeParser();
        while (true) {
            const {done, value} = await reader.read();
            if (done) break;
            postMessage({rows: parser.push(decoder.decode(value, {stream: true})), bytes: value.byteLength});
        }
        postMessage({rows: parser.finish(), bytes: 0});
        postMessage({done: true});
    } catch (error) {
        postMessage({error: error.message});
    }
};

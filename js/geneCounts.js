// How the gene counts of a cell are printed.
//
// The same run is also shown by coppafish3D_viewer, and a cell must read the
// same in both. That viewer holds the counts as 32-bit numbers and, in its
// cell panel, cuts them to two decimals where one would expect it to round:
// 1.018 is printed as 1.01. The functions here do the same, step for step, so
// the two viewers print the same digits for every cell.

// The count as a 32-bit number, the way the other viewer has it
const stored = Math.fround;

// The sum of the counts of a cell
export function totalCount(counts) {
    let total = 0;
    for (const count of counts) total += stored(count);
    return total;
}

// A count of one gene, for the cell panel
export function formatCount(count) {
    return cut(stored(count));
}

// The sum of the counts, for the title of the cell panel
export function formatTotal(total) {
    return cut(total);
}

// Two decimals, the further ones dropped
function cut(value) {
    return (Math.trunc(value * 100) / 100).toFixed(2);
}

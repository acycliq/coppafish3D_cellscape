// Picks one class out in the cell panel: its slice of the donut and its row in
// the class list are marked, and the other slices are dimmed. Used by both,
// so that pointing at either one shows the other.

export function highlightClass(name) {
    for (const slice of document.querySelectorAll('#cellPanelDonut path.slice')) {
        const match = slice.dataset.class === name;
        slice.classList.toggle('highlight', match);
        slice.classList.toggle('dimmed', !match);
    }
    for (const row of document.querySelectorAll('#cellPanelClasses .class-row')) {
        row.classList.toggle('highlight', row.dataset.class === name);
    }
}

export function clearHighlight() {
    for (const element of document.querySelectorAll('#cellPanel .highlight, #cellPanel .dimmed')) {
        element.classList.remove('highlight', 'dimmed');
    }
}

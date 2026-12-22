// The small disc in the colour of a cell class that stands next to the name
// of the class in the drawer, the cell panel and the tooltip.

export function classDot(colour) {
    const dot = document.createElement('span');
    dot.className = 'class-dot';
    dot.style.background = colour;
    return dot;
}

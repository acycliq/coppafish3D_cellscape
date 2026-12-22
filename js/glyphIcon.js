// The glyph of a gene as a small picture, for the list of genes and the
// tooltip of a read.
//
// The shapes repeat those of the point shader, which draws the glyphs in the
// scene (viewer/potree/src/materials/shaders/pointcloud.fs). Both use a square
// of side 1 with (0, 0) at the top left, so the numbers are the same in both.

const SVG = 'http://www.w3.org/2000/svg';
const LINE_WIDTH = 0.1;

// The position (x, y) counted from the centre, in units of half the side
const at = (x, y) => `${0.5 + 0.5 * x} ${0.5 + 0.5 * y}`;
const outline = (...points) => `<path d="M${points.join('L')}Z"/>`;
const lines = (...ends) => `<path d="${ends.map(([a, b]) => `M${a}L${b}`).join('')}"/>`;
const ring = (radius, width) => `<circle cx="0.5" cy="0.5" r="${radius}" stroke-width="${width}"/>`;

// Points down. The other triangles are this one, turned about the centre.
const TRIANGLE = outline('0.05 0.05', '0.5 0.95', '0.95 0.05');
const turned = (shape, degrees) => `<g transform="rotate(${degrees} 0.5 0.5)">${shape}</g>`;

const SHAPES = {
    asterisk: lines(['0.5 0.05', '0.5 0.95'], ['0.1 0.5', '0.9 0.5'],
                    ['0.3 0.3', '0.7 0.7'], ['0.3 0.7', '0.7 0.3']),
    circle: ring(0.45, LINE_WIDTH),
    cross: lines(['0.05 0.05', '0.95 0.95'], ['0.05 0.95', '0.95 0.05']),
    diamond: outline('0.5 0.05', '0.9 0.5', '0.5 0.95', '0.1 0.5'),
    plus: lines(['0.5 0.05', '0.5 0.95'], ['0.05 0.5', '0.95 0.5']),
    point: ring(0.2, 0.18),
    square: outline('0.05 0.05', '0.95 0.05', '0.95 0.95', '0.05 0.95'),
    star5: outline(
        at(0.618, 0.9), at(0.5, 0.276), at(0.9, -0.236), at(0.309, -0.342), at(0, -0.9),
        at(-0.309, -0.342), at(-0.9, -0.236), at(-0.5, 0.276), at(-0.618, 0.9), at(0, 0.658)),
    star6: outline(
        at(0.5, 0.87), at(0, 0.5), at(-0.5, 0.87), at(-0.43, 0.25), at(-1, 0), at(-0.43, -0.25),
        at(-0.5, -0.87), at(0, -0.5), at(0.5, -0.87), at(0.43, -0.25), at(1, 0), at(0.43, 0.25)),
    triangleDown: TRIANGLE,
    triangleLeft: turned(TRIANGLE, 90),
    triangleRight: turned(TRIANGLE, 270),
    triangleUp: turned(TRIANGLE, 180),
};

// An svg element with the named glyph drawn in the given colour
export function glyphIcon(glyph, colour) {
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('class', 'glyph');
    // A margin of half a line all round, so the lines at the sides are not cut
    svg.setAttribute('viewBox', '-0.05 -0.05 1.1 1.1');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', colour);
    svg.setAttribute('stroke-width', LINE_WIDTH);
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = SHAPES[glyph] || SHAPES.circle;
    return svg;
}

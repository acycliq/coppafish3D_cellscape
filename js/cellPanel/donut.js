// Middle column of the cell panel: a donut chart of the class probabilities of
// the cell. The names are in the class list next to it (classList.js), so the
// chart itself carries no labels.
//
// Uses d3 version 4, loaded by index.html.

import {highlightClass, clearHighlight} from './highlight.js';

const TRANSITION_MS = 1000;

let chart = null;

// shares: [{name, colour, prob}, ...], drawn clockwise from the top in this order
export function showDonut(shares) {
    chart = chart || makeChart();
    const {slices, pie, arc} = chart;

    const paths = slices.selectAll('path.slice').data(pie(shares), d => d.data.name);
    paths.exit().remove();
    paths.enter()
        .append('path')
        .attr('class', 'slice')
        .attr('data-class', d => d.data.name)
        // A new slice grows from nothing at the angle where it starts
        .each(function (d) { this._shown = {startAngle: d.startAngle, endAngle: d.startAngle}; })
        .on('mouseenter', d => highlightClass(d.data.name))
        .on('mouseleave', clearHighlight)
        .merge(paths)
        .style('fill', d => d.data.colour)
        .transition().duration(TRANSITION_MS)
        .attrTween('d', function (d) {
            const interpolate = d3.interpolate(this._shown, d);
            this._shown = d;
            return t => arc(interpolate(t));
        });
}

function makeChart() {
    const svg = d3.select('#cellPanelDonut svg');
    const size = +svg.attr('width');
    const radius = size / 2;

    return {
        slices: svg.append('g').attr('transform', `translate(${radius},${radius})`),
        pie: d3.pie().sort(null).value(d => d.prob),
        arc: d3.arc()
            .outerRadius(radius * 0.96)
            .innerRadius(radius * 0.48)
            .cornerRadius(3)
            .padAngle(0.015),
    };
}

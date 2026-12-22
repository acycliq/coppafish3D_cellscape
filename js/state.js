// What the modules share. Set once by main.js while the page starts.
export const state = {
    viewer: null,      // the Potree viewer
    dataset: null,     // what dataset.js loaded
    cells: [],         // one object per cell, in the order of the cells file
    readLayer: null,   // the reads in the scene, see reads.js
    cellLayer: null,   // the ellipsoids of the cells in the scene, see cells.js
};

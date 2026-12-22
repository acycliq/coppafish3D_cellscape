# coppaFISH 3D Cellscape

A 3D view of a coppaFISH 3D section of mouse brain: 37,310 cells and 1,818,462
reads, with the cell types called by [pciSeq](https://github.com/acycliq/pciSeq_3d).

Open it at https://acycliq.github.io/coppafish3D_cellscape/

Every read is a point, drawn with the glyph and colour of its gene. Every cell
is a sphere in the colour of its most probable class.

When the page first loads it shows the cells only. The genes are switched on
in the drawer on the left.

- Move the pointer over a cell to see its reads, its gene counts and its class
  probabilities. Click the cell to keep them on screen.
- Open the drawer on the left to hide and show cell classes and genes, and to
  set how solid the cells and how large the reads are drawn.
- Press Ctrl+F to go to a cell by its number.
- Drag to turn the section, scroll to zoom, drag with the right button to move.

A sphere stands for a cell, but it is not the outline of the cell. pciSeq
models the position of the reads of a cell as a 3D Gaussian distribution. Its
mean is the centre of the cell and its covariance gives the size and the
shape. The sphere is the surface one standard deviation away from the centre.

The prior on that covariance is a sphere. Its radius is the mean cell radius,
which is calculated from the segmented cells. The run used the default prior,
which is strong, so the covariance of nearly every cell stays close to a
multiple of the identity matrix. All cells are therefore drawn as nearly the
same sphere.

For the outline of a cell as it was segmented, use the other viewer.

The same section, plane by plane and with the evidence behind each call, is at
https://acycliq.github.io/coppafish3D_viewer/. The two show the same data with
the same colours.

This repository holds the built site only. The page draws the reads with
[Potree](https://github.com/potree/potree), whose licence is in `potree/LICENSE`.

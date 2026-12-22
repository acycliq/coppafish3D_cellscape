// The reads in the scene: one point per read, in a point cloud that Potree
// loads piece by piece from the octree of the dataset.
//
// Each point carries the position of its gene in the gene table as its "point
// source id" (see docs/data_format.md). Hiding genes and naming the read under
// the pointer both go through that number, with the help of two changes to
// Potree that are described in viewer/potree/PATCHES.md.

// Potree's point size for a read. With Potree's adaptive sizing it is
// multiplied by the spacing of the octree, so a read keeps its size in the
// scene and grows on the screen as the camera comes closer.
const SIZE = 0.02;
// A read is never drawn smaller than this many pixels. Seen from far away
// every read is at this size, so it has to follow the size setting as well,
// or the setting would change the reads close to the camera only.
const SMALLEST_PIXELS = 2;
// Side, in pixels, of the square around the pointer that is searched for a read
const PICK_WINDOW = 1;

// Loads the point cloud and adds it to the scene. Resolves with
// {setSize, hideGenes, readAt}:
//   setSize(factor)   draws the reads at factor times the size the page starts with
//   hideGenes(ids)    hides the reads of the genes at these positions of the
//                     gene table and shows all others
//   readAt(pointer)   the read drawn at {x, y}, in pixels from the top left
//                     corner of the canvas, as {gene, position} with gene an
//                     entry of the gene table, or null when there is none. A
//                     read of a hidden gene is never found.
export async function loadReadLayer(viewer, dataset) {
    const pointcloud = await loadPointCloud(dataset);
    const material = pointcloud.material;
    material.pointSizeType = Potree.PointSizeType.ADAPTIVE;
    material.shape = Potree.PointShape.GLYPH;   // one glyph per gene
    material.activeAttributeName = 'rgba';
    viewer.scene.addPointCloud(pointcloud);

    function setSize(factor) {
        material.size = SIZE * factor;
        material.minSize = SMALLEST_PIXELS * factor;
    }

    function readAt(pointer) {
        const hit = Potree.Utils.getMousePointCloudIntersection(
            pointer,
            viewer.scene.getActiveCamera(),
            viewer,
            [pointcloud],
            {pickWindowSize: PICK_WINDOW},
        );
        if (!hit) return null;
        const gene = dataset.genes[hit.point['point source id'][0]];
        return gene ? {gene, position: hit.point.position} : null;
    }

    setSize(1);
    return {setSize, hideGenes: (ids) => material.setHiddenPointSourceIDs(ids), readAt};
}

function loadPointCloud(dataset) {
    return new Promise((resolve, reject) => {
        Potree.loadPointCloud(dataset.urls.pointcloud, dataset.name, (event) => {
            if (event && event.pointcloud) {
                resolve(event.pointcloud);
            } else {
                reject(new Error(`the point cloud at ${dataset.urls.pointcloud} did not load`));
            }
        });
    });
}

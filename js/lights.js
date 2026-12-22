// Lights for the cell ellipsoids. The point cloud is not lit.
//
// One light shines from where the camera is, a little above it and to its
// left, so the side of a cell that faces the viewer is the lit one whichever
// way the scene is turned. An even light from all sides keeps the rest of the
// cell from going black.

import * as THREE from '../potree/libs/three.js/build/three.module.js';

const AMBIENT = 0.45;
const FROM_CAMERA = 0.75;
// How far the light is moved off the line of sight, up and to the left. With
// the light exactly behind the camera, the highlight would sit in the middle
// of every cell.
const OFFSET = 0.5;

// Returns {update}: update(camera) is to be called before every frame is drawn
export function addLights(scene) {
    const fromCamera = new THREE.DirectionalLight(0xffffff, FROM_CAMERA);
    scene.add(new THREE.AmbientLight(0xffffff, AMBIENT), fromCamera);

    const back = new THREE.Vector3();
    const up = new THREE.Vector3();
    const left = new THREE.Vector3();

    function update(camera) {
        // A directional light shines from its position towards the origin,
        // and only that direction matters
        camera.getWorldDirection(back).negate();
        up.set(0, 1, 0).applyQuaternion(camera.quaternion);
        left.set(-1, 0, 0).applyQuaternion(camera.quaternion);
        fromCamera.position.copy(back).addScaledVector(up, OFFSET).addScaledVector(left, OFFSET);
    }

    return {update};
}

import * as THREE from 'three';
import {OrbitControls} from 'jsm/controls/OrbitControls.js';
import { DecalGeometry } from 'jsm/geometries/DecalGeometry.js';

const w = window.innerWidth;
const h = window.innerHeight;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, w/h, 0.1, 100);
camera.position.z = 5;
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(w, h);
document.body.appendChild(renderer.domElement);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
});

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;

function enableOrbitControls(enabled){
    controls.enabled = enabled;
};

const geometry = new THREE.BoxGeometry();
const material = new THREE.MeshStandardMaterial({
    color:0xffff00,
    flatShading: true,
});

const cube = new THREE.Mesh(geometry, material);
scene.add(cube);
scene.background = new THREE.Color(0x271cff);

const hemiLight = new THREE.HemisphereLight(0xffffff, 0xff3083, 2.5);
scene.add(hemiLight);

const texLoader = new THREE.TextureLoader();
const textures = [
    texLoader.load('imgs/cat.png'),
    texLoader.load('imgs/coffee.png'),
    texLoader.load('imgs/cute.png'),
    texLoader.load('imgs/love.png')
];

const decalMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.1,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -5,
    polygonOffsetUnits: -5,
});

const decals = [];
const position = new THREE.Vector3();
const orientation = new THREE.Euler();
const size = new THREE.Vector3();


function addSticker(){
    const material = decalMat.clone();
    material.map = textures[Math.floor(Math.random() * textures.length)];

    position.copy(intersection.point);
    orientation.copy(mouseHelper.rotation);
    orientation.z = Math.random() * 2 * Math.PI;

    const minScale = 0.3;
    const maxScale = 1;
    const scale = minScale + Math.random() * (maxScale - minScale);
    size.set(scale, scale, scale);

    const m = new THREE.Mesh(new DecalGeometry(cube, position, orientation, size), material);
    m.renderOrder = decals.length; // give decals a fixed render order
    decals.push(m);
    cube.attach(m);

    /*    const texture = textures[Math.floor(Math.random()*textures.length)];
    const material = decalMat.clone();
    material.map = texture;

    position.copy(intersection.point);
    orientation.copy(mouseHelper.rotation);
    orientation.z = Math.random*2*Math.PI; IT WASD THISSSS FORGOT BRACKETS

    const minScale = 1;
    const maxScale = 2;
    const scale = minScale + Math.random()*(maxScale - minScale);
    size.set(scale, scale, scale); //size.setScalar(scale);

    const m = new THREE.Mesh(new DecalGeometry(cube, position, orientation, size), material);
    m.renderOrder = decals.length; //give decals/stickers a fixed render order
    decals.push(m);
    cube.attach(m);
*/
}

const raycaster = new THREE.Raycaster();
const mouseHelperGeo = new THREE.ConeGeometry(0.05, 0.1, 16);
mouseHelperGeo.rotateX(-Math.PI/2);
//this causes the offset! it moves in local space. 
mouseHelperGeo.translate(0, 0, 0.49);
const mouseHelper = new THREE.Mesh(mouseHelperGeo, new THREE.MeshBasicMaterial());  
scene.add(mouseHelper);

const intersection = {
    intersects: false,
    point: new THREE.Vector3(),
};

const mousePos = new THREE.Vector2();
let isPointerDown = false;
const intersects = [];

window.addEventListener('pointerdown', (evt) => {
    mousePos.set(
        (evt.clientX / window.innerWidth)*2-1,
        -(evt.clientY / window.innerHeight)*2+1
    );
    
    handleRaycast();
    if (intersection.intersects){
        enableOrbitControls(false);
        addSticker();
        isPointerDown = true;
    }
});

window.addEventListener('pointerup', (evt) => {
    enableOrbitControls(true);
    isPointerDown = false;
});

window.addEventListener('pointermove', (evt) => {
    mousePos.set(
        (evt.clientX / window.innerWidth)*2-1,
        -(evt.clientY / window.innerHeight)*2+1
    );

    handleRaycast();

});

function handleRaycast(){
    raycaster.setFromCamera(mousePos, camera);
    raycaster.intersectObject(cube, false, intersects);
    if (intersects.length > 0){
        const p = intersects[0].point;
        //investigate p? this is what causes it to have a 0.5 distance from cube!! but how?
        //p just is the intersection, which changes depending on the cubes size. for example on one face x y or z would stay constant, at half of 
        //cubes side length (makes sense as from center it would be half)
        //so maybe this isnt what makes the offset for mouse helper, as increasing cubes size didnt appear to scale distance with mouse Helper
        //found it! its mouseHelperGeo.translate(0, 0, 0.49);. missed it as originally thought this changed original position by a tiny bit and i 
        //previously used this adjust it to be right on top of face, to look like a dot. I THINK actually its because previously it was translating from the
        //origin, whereas now its translating from the intersection, from the face of the cube, so it looks like a big distance. 
        //now it all makes sense!
        mouseHelper.position.copy(p);
        intersection.point.copy(p);

        //I BELIEVE this might be a matrix that transforms stuff to reflect cube orientation and scale
        const normalMatrix = new THREE.Matrix3().getNormalMatrix(cube.matrixWorld);
        //I BELIEVE that face.normal is always going to be the same value, as apparently it always refers to local space e.g always (0,0,1)
        //so this is why we need to apply the normal matrix to get the world space normal (maybe its actually (0,1,0) now)
        const n = intersects[0].face.normal.clone(); 
        n.applyNormalMatrix(normalMatrix);
        n.multiplyScalar(5); //unsure what this does? doesnt seem to affect anything. it seems to not work as expected because this isnt what offsets MH its above!
        n.add(intersects[0].point);
        mouseHelper.lookAt(n);

        if (isPointerDown){
            console.log(intersects[0].face, intersects[0].faceIndex);
        }
        
        intersection.intersects = true;
        intersects.length = 0;
    
    }
    else {
        intersection.intersects = false;
    };

};

function animate(t=0){
    requestAnimationFrame(animate);
    //cube.rotation.x = t*0.001;
    //cube.rotation.y = t*0.001;
    controls.update();
    renderer.render(scene, camera);
}

animate();
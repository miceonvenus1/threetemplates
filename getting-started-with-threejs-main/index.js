import * as THREE from 'three';
import { OrbitControls } from "jsm/controls/OrbitControls.js";

const w = window.innerWidth;
const h = window.innerHeight;
const renderer = new THREE.WebGLRenderer({ antialias: true });

renderer.setSize(w, h);
document.body.appendChild(renderer.domElement);

const fov = 75;
const aspect = w/h;
const near = 0.1;
const far = 100;
const camera = new THREE.PerspectiveCamera(fov, aspect, near, far);
camera.position.z = 4;

const scene = new THREE.Scene();

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
const geo = new THREE.IcosahedronGeometry(1, 2);
const mat = new THREE.MeshStandardMaterial({
    color: 0xffd9ee,
    flatShading: true
});

const mesh = new THREE.Mesh(geo, mat);
scene.add(mesh);

const wireMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    wireframe: true
});

const mesh2 = new THREE.Mesh(geo, wireMat);
mesh.add(mesh2);

mesh2.scale.setScalar(1.05);

const hemiLight = new THREE.HemisphereLight(0xa59cff, 0xff3083, 1);
scene.add(hemiLight);

function animate(t=0){
    requestAnimationFrame(animate);
    mesh.scale.setScalar(Math.cos(t*0.001)+1)
    mesh.rotation.y = t*0.0005;
    renderer.render(scene, camera);
    controls.update();
}

animate();

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

let scene, camera, renderer, controls;
let sun;
let planets = [];

const container = document.getElementById('canvas-container');

// --- INIT ---
function init() {
    scene = new THREE.Scene();

    // CAMERA
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.set(0, 10, 30);

    // RENDERER
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    // CONTROLS
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    // LIGHT (Sun source)
    const light = new THREE.PointLight(0xffffff, 3, 200);
    light.position.set(0, 0, 0);
    scene.add(light);

    createStars();
    createSun();

    // PLANETS
    createPlanet(3, 0.4, 0xb1b1b1, 0.04);   // Mercury
    createPlanet(5, 0.6, 0xffc58f, 0.03);   // Venus
    createPlanet(7, 0.7, 0x3399ff, 0.025);  // Earth
    createPlanet(9, 0.5, 0xff3300, 0.02);   // Mars
    createPlanet(12, 1.2, 0xffa500, 0.015); // Jupiter
    createPlanet(15, 1.1, 0xffddaa, 0.012); // Saturn

    animate();
}

// --- STARS ---
function createStars() {
    const geo = new THREE.BufferGeometry();
    const count = 2000;
    const pos = new Float32Array(count * 3);

    for (let i = 0; i < count * 3; i++) {
        pos[i] = (Math.random() - 0.5) * 200;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

    const mat = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.05
    });

    const stars = new THREE.Points(geo, mat);
    scene.add(stars);
}

// --- SUN ---
function createSun() {
    const geo = new THREE.SphereGeometry(2, 64, 64);

    const mat = new THREE.MeshStandardMaterial({
        color: 0xffcc33,
        emissive: 0xffaa00,
        emissiveIntensity: 3
    });

    sun = new THREE.Mesh(geo, mat);
    scene.add(sun);
}

// --- PLANET ---
function createPlanet(distance, size, color, speed) {
    const geo = new THREE.SphereGeometry(size, 32, 32);
    const mat = new THREE.MeshBasicMaterial({ color });

    const planet = new THREE.Mesh(geo, mat);

    const pivot = new THREE.Object3D();
    scene.add(pivot);

    planet.position.x = distance;
    pivot.add(planet);

    // Orbit ring
    const ringGeo = new THREE.RingGeometry(distance - 0.02, distance + 0.02, 64);
    const ringMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        side: THREE.DoubleSide
    });

    const orbit = new THREE.Mesh(ringGeo, ringMat);
    orbit.rotation.x = Math.PI / 2;
    scene.add(orbit);

    planets.push({
        pivot: pivot,
        speed: speed
    });
}

// --- ANIMATION ---
function animate() {
    requestAnimationFrame(animate);

    if (sun) {
        sun.rotation.y += 0.003;
    }

    planets.forEach(p => {
        p.pivot.rotation.y += p.speed;
    });

    controls.update();
    renderer.render(scene, camera);
}

// --- RESIZE ---
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// START
init();
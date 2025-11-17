import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';

const canvas = document.querySelector('#c');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera( 30, window.innerWidth / window.innerHeight, 0.1, 1000 );
const renderer = new THREE.WebGLRenderer({antialias: true, canvas});
//renderer.setClearColor(0xffffff, 1); 
document.body.appendChild( renderer.domElement );

const controls = new OrbitControls( camera, renderer.domElement );

let a = true;
canvas.addEventListener('mouseover', function() {
    a = false;
})

canvas.addEventListener('mouseout', function() {
    a = true;
})


const sprite = new THREE.TextureLoader().load( '/textures/sprites/disc.png' );
sprite.colorSpace = THREE.SRGBColorSpace;
//console.log(sprite);

const textureLoader = new THREE.TextureLoader();
const texture = textureLoader.load('./textures/20251014004000798_prediction_im.jpg');

let light = new THREE.DirectionalLight(0xffffff, 0.5);
light.position.setScalar(1);
scene.add(light, new THREE.AmbientLight(0xffffff, 0.5));
const loader = new GLTFLoader();
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('/examples/jsm/libs/draco/');
loader.setDRACOLoader(dracoLoader);
const gltf = await loader.loadAsync('./models/glb/Belt.glb');

//scene.add(gltf.scene);
//console.log(gltf.scene);

let objs = [];

let m = new THREE.PointsMaterial({

  size: 0.01,   
  transparent: true,
  alphaTest: 0.5,
  depthWrite: true,
  sizeAttenuation: true,
  map: (gltf.scene.children[0].material.map),
  //map: sprite,
})

// Point Cloud
const points = new THREE.Points(gltf.scene.children[0].geometry, m)
points.layers.set(0);
scene.add(points);

// Wireframe 
const scan = gltf.scene.children[0];
scan.material.wireframe = true;
scene.add(scan);

// Box Metrics
const box = new THREE.Object3D();
const gltfBox = gltf.scene.children[0];
box.add(gltfBox);
for(let metric of gltfBox.children){
    let t = new THREE.EdgesGeometry(metric.geometry);
    let m = new THREE.LineBasicMaterial({
        color: metric.material.color,
        linewidth: 100,
    })
    let seg = new THREE.LineSegments(t, m);
    box.add(seg);
}
objs.push(gltfBox);
box.visible = false;
scene.add(box);


// Flat Metrics
const flat = new THREE.Object3D();
const gltfFlat = gltf.scene.children[0];
flat.add(gltfFlat);
for(let metric of gltfFlat.children){
    let t = new THREE.EdgesGeometry(metric.geometry);
    let m = new THREE.LineBasicMaterial({
        color: metric.material.color,
        linewidth: 100,
    })
    let seg = new THREE.LineSegments(t, m);
    flat.add(seg);
}
objs.push(gltfFlat);
flat.visible = false;
scene.add(flat);

// Bag 1 Metrics
const bag1 = new THREE.Object3D();
const gltfBag1 = gltf.scene.children[0];
bag1.add(gltfBag1);
for(let metric of gltfBag1.children){
    let t = new THREE.EdgesGeometry(metric.geometry);
    let m = new THREE.LineBasicMaterial({
        color: metric.material.color,
        linewidth: 100,
    })
    let seg = new THREE.LineSegments(t, m);
    bag1.add(seg);
}
objs.push(gltfBag1);
//bag1.visible = false;
scene.add(bag1);

camera.position.y = 1;
camera.position.x = -2;
camera.position.z = 0;
camera.near = 0.1;
camera.far = 3000;

controls.enableDamping = true;
controls.update;

let raycaster = new THREE.Raycaster();
let mouse = new THREE.Vector2();

renderer.domElement.addEventListener('click', onClick, false);

function onClick( event ) {

    event.preventDefault();

    mouse.x = ( event.clientX / renderer.domElement.clientWidth ) * 2 - 1;
    mouse.y = - ( event.clientY / renderer.domElement.clientHeight ) * 2 + 1;

    raycaster.setFromCamera( mouse, camera );

    //console.log(scene)
    let intersects = raycaster.intersectObjects(objs); 

    if ( intersects.length > 0 ) {

        //console.log(intersects[0]);
        switch(intersects[0].object.id){
            case(16):
                box.visible = true;
                flat.visible = false;
                bag1.visible = false;
                break;
            case(17):
                box.visible = true;
                flat.visible = false;
                bag1.visible = false;
                break;
            case(20):
                flat.visible = true;
                box.visible = false;
                bag1.visible = false;
                break;
            case(21):
                flat.visible = false;
                box.visible = false;
                bag1.visible = true;
                break;
            case(22):
                flat.visible = false;
                box.visible = false;
                bag1.visible = true;
                break;
        }
    }

}

renderer.domElement.addEventListener('mousedown', onMouseDown, false);
renderer.domElement.addEventListener('mouseup', onMouseUp, false);

let velocity = 0;
let maxVel = 0.0025;
let accel = 0.00000; 
let drag = 0.00004;
function animate() {

    if (resizeRendererToDisplaySize(renderer)) {
        const canvas = renderer.domElement;
        camera.aspect = canvas.clientWidth / canvas.clientHeight;
        camera.updateProjectionMatrix();
    }
	controls.update();

    const canvas = renderer.domElement;
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();

    if(a){
        if(velocity > 0){
            velocity -= drag;
        }
        else{
            velocity = 0;
        }
    }
    else if(velocity < maxVel){
        velocity += accel;
    }

    scene.rotation.y += (velocity);
    renderer.render( scene, camera );
}
renderer.setAnimationLoop( animate );

function resizeRendererToDisplaySize(renderer) {
    const canvas = renderer.domElement;
    const pixelRatio = window.devicePixelRatio;
    const width  = Math.floor( canvas.clientWidth  * pixelRatio );
    const height = Math.floor( canvas.clientHeight * pixelRatio );
    const needResize = canvas.width !== width || canvas.height !== height;
    if (needResize) {
    renderer.setSize(width, height, false);
    }
    return needResize;
}

function onMouseDown() {
    a = true;
}

function onMouseUp() {
    a = false;
}

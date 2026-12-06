
import * as THREE from 'three';

import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';

import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';

import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

import gsap from 'https://cdn.jsdelivr.net/npm/gsap@3.14.2/index.js';

const mount = document.getElementById('world');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080604);
scene.fog = new THREE.FogExp2(0x080604,0.035);

const camera = new THREE.PerspectiveCamera(
  38,
  innerWidth/innerHeight,
  0.1,
  100
);

camera.position.set(0,3,14);

const renderer = new THREE.WebGLRenderer({
  antialias:true,
  powerPreference:'high-performance'
});

renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,2));

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

renderer.outputColorSpace = THREE.SRGBColorSpace;

mount.appendChild(renderer.domElement);

// Environment
const pmrem = new THREE.PMREMGenerator(renderer);

scene.environment = pmrem.fromScene(
  new RoomEnvironment(),
  0.04
).texture;

// Lighting
scene.add(new THREE.AmbientLight(0xffffff,0.25));

const goldLight = new THREE.SpotLight(
  0xffc15a,
  180
);

goldLight.position.set(-5,9,5);
goldLight.angle = Math.PI/5;
goldLight.penumbra = 0.5;
goldLight.castShadow = true;
scene.add(goldLight);

const redLight = new THREE.PointLight(
  0xff1010,
  45,
  18
);

redLight.position.set(5,3,-2);
scene.add(redLight);

// Floor
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(80,80),
  new THREE.MeshStandardMaterial({
    color:0x15110d,
    roughness:0.28,
    metalness:0.65
  })
);

floor.rotation.x = -Math.PI/2;
floor.position.y = -2;
floor.receiveShadow = true;
scene.add(floor);

// Vault wall fallback
const wallMaterial = new THREE.MeshStandardMaterial({
  color:0x25282a,
  metalness:0.85,
  roughness:0.3
});

const wall = new THREE.Mesh(
  new THREE.BoxGeometry(15,9,1),
  wallMaterial
);

wall.position.set(0,2,-5);
wall.receiveShadow = true;
scene.add(wall);

// Gold material
const goldMaterial = new THREE.MeshPhysicalMaterial({
  color:0xffc44f,
  metalness:1,
  roughness:0.19,
  clearcoat:0.8,
  clearcoatRoughness:0.12
});

// Gold bars fallback
const bars = new THREE.Group();
scene.add(bars);

for(let row=0;row<3;row++){
 for(let i=0;i<5;i++){

  const bar = new THREE.Mesh(
   new THREE.BoxGeometry(1.5,0.35,0.75),
   goldMaterial
  );

  bar.position.set(
   (i-2)*1.65,
   -1.4+row*0.42,
   -1-row*0.15
  );

  bar.rotation.y = 0.12;
  bar.castShadow = true;
  bar.receiveShadow = true;

  bars.add(bar);
 }
}

// GLB loading and normalization
const loader = new GLTFLoader();

function loadModel(path, targetHeight, position, callback){

 loader.load(
  path,
  (gltf)=>{

   const model = gltf.scene;

   const box = new THREE.Box3().setFromObject(model);
   const size = box.getSize(new THREE.Vector3());

   const center = box.getCenter(new THREE.Vector3());

   const scale = targetHeight/Math.max(size.y,0.001);

   model.scale.setScalar(scale);

   model.position.set(
    position.x-center.x*scale,
    position.y-center.y*scale,
    position.z-center.z*scale
   );

   model.traverse((obj)=>{
    if(obj.isMesh){
     obj.castShadow = true;
     obj.receiveShadow = true;
    }
   });

   scene.add(model);

   if(callback) callback(model);
  },
  undefined,
  (error)=>{
   console.warn('Model unavailable:',path,error);
  }
 );
}

// Replace fallback assets when files are provided
loadModel(
 './assets/vault.glb',
 8,
 {x:0,y:0,z:-5},
 (model)=>{
  wall.visible=false;
 }
);

loadModel(
 './assets/gold-bars.glb',
 2,
 {x:0,y:-1.4,z:-1},
 (model)=>{
  bars.visible=false;
 }
);

// Security camera fallback
const cameraBody = new THREE.Mesh(
 new THREE.BoxGeometry(1.2,0.45,0.5),
 new THREE.MeshStandardMaterial({
  color:0x25282a,
  metalness:0.85,
  roughness:0.25
 })
);

cameraBody.position.set(4,4,-1);
scene.add(cameraBody);

const lens = new THREE.Mesh(
 new THREE.CylinderGeometry(0.17,0.17,0.25,32),
 new THREE.MeshPhysicalMaterial({
  color:0x101a25,
  metalness:0.8,
  roughness:0.12
 })
);

lens.rotation.x = Math.PI/2;
lens.position.set(4,3.95,-0.65);
scene.add(lens);

// Red alarm
const alarm = new THREE.Mesh(
 new THREE.SphereGeometry(0.24,32,32),
 new THREE.MeshBasicMaterial({color:0xff0000})
);

alarm.position.set(-4,4,-2);
scene.add(alarm);

// Post processing
const composer = new EffectComposer(renderer);

composer.addPass(new RenderPass(scene,camera));

composer.addPass(
 new UnrealBloomPass(
  new THREE.Vector2(innerWidth,innerHeight),
  0.75,
  0.5,
  0.75
 )
);

// Cinematic timeline
let timeline = gsap.timeline({
 paused:true,
 onComplete:()=>{}
});

timeline
 .to(camera.position,{
  x:0,y:2.3,z:8,
  duration:4,
  ease:'power2.inOut'
 })
 .to(camera.position,{
  x:-1.5,y:2,z:5.5,
  duration:5,
  ease:'power2.inOut'
 })
 .to(camera.rotation,{
  y:0.12,
  duration:3,
  ease:'power1.inOut'
 },'-=3');

timeline.play();

// Alarm pulse
gsap.to(alarm.scale,{
 x:1.5,y:1.5,z:1.5,
 duration:0.6,
 repeat:-1,
 yoyo:true
});

gsap.to(redLight,{
 intensity:90,
 duration:0.6,
 repeat:-1,
 yoyo:true
});

// Controls
document.getElementById('replay').onclick=()=>{
 timeline.restart();
};

document.getElementById('pause').onclick=()=>{
 if(timeline.paused()){
  timeline.resume();
 }else{
  timeline.pause();
 }
};

// Render
function animate(){
 requestAnimationFrame(animate);
 camera.lookAt(0,1,0);
 composer.render();
}

animate();

window.addEventListener('resize',()=>{
 camera.aspect=innerWidth/innerHeight;
 camera.updateProjectionMatrix();

 renderer.setSize(innerWidth,innerHeight);
 composer.setSize(innerWidth,innerHeight);
});

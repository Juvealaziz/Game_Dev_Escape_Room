import * as THREE from "three";

export function createScene(mount) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x151d29);
  scene.fog = new THREE.Fog(0x151d29, 12, 35);

  const camera = new THREE.PerspectiveCamera(
    75, window.innerWidth / window.innerHeight, 0.1, 100
  );
  camera.position.set(0, 1.7, 6);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  mount.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xc8d8ed, 0x33271b, 1.2));

  const mainLight = new THREE.PointLight(0xffc77a, 70, 25);
  mainLight.position.set(0, 5, 0);
  mainLight.castShadow = true;
  scene.add(mainLight);

  for (const x of [-6, 6]) {
    for (const z of [-5, 5]) {
      const lamp = new THREE.PointLight(0xffd59a, 25, 12);
      lamp.position.set(x, 4, z);
      scene.add(lamp);
    }
  }

  return { scene, camera, renderer };
}
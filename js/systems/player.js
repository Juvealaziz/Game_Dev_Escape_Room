import * as THREE from "three";

export function createPlayer(scene, camera, canvas) {
  // =====================================
  // PERSIAPAN COLLISION
  // =====================================

  const colliders = [];

  scene.updateMatrixWorld(true);

  scene.traverse((object) => {
    if (!object.isMesh) return;

    const box = new THREE.Box3().setFromObject(object);
    const size = new THREE.Vector3();

    box.getSize(size);

    // Abaikan lantai museum yang sangat luas
    if (size.x > 30 && size.z > 30) return;

    // Abaikan objek terlalu tinggi atau di bawah lantai
    if (box.min.y > 3 || box.max.y < 0.1) return;

    colliders.push(object);
  });

  const PLAYER_RADIUS = 0.45;
  const PLAYER_HEIGHT = 2.8;

  // =====================================
  // PEMERIKSAAN COLLISION
  // =====================================

  function checkCollision(position) {
    const playerMinY = position.y;
    const playerMaxY = position.y + PLAYER_HEIGHT;

    for (const object of colliders) {
      if (!object.visible) continue;

      object.updateWorldMatrix(true, false);

      const box = new THREE.Box3().setFromObject(object);

      if (playerMaxY <= box.min.y || playerMinY >= box.max.y) {
        continue;
      }

      const closestX = THREE.MathUtils.clamp(position.x, box.min.x, box.max.x);

      const closestZ = THREE.MathUtils.clamp(position.z, box.min.z, box.max.z);

      const dx = position.x - closestX;
      const dz = position.z - closestZ;

      if (dx * dx + dz * dz < PLAYER_RADIUS * PLAYER_RADIUS) {
        return true;
      }
    }

    return false;
  }

  // =====================================
  // MEMBUAT KARAKTER
  // =====================================

  const character = new THREE.Group();

  const skin = new THREE.MeshStandardMaterial({
    color: 0xffcc99,
  });

  const shirt = new THREE.MeshStandardMaterial({
    color: 0x2878d0,
  });

  const pants = new THREE.MeshStandardMaterial({
    color: 0x202b45,
  });

  const hair = new THREE.MeshStandardMaterial({
    color: 0x4b2818,
  });

  const shoes = new THREE.MeshStandardMaterial({
    color: 0x171717,
  });

  const face = new THREE.MeshStandardMaterial({
    color: 0x171717,
  });

  function part(w, h, d, material, x, y, z, parent = character) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    parent.add(mesh);

    return mesh;
  }

  // Kaki kiri
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.22, 0.85, 0);
  character.add(leftLeg);

  part(0.32, 0.85, 0.35, pants, 0, -0.42, 0, leftLeg);
  part(0.34, 0.18, 0.48, shoes, 0, -0.88, -0.05, leftLeg);

  // Kaki kanan
  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.22, 0.85, 0);
  character.add(rightLeg);

  part(0.32, 0.85, 0.35, pants, 0, -0.42, 0, rightLeg);
  part(0.34, 0.18, 0.48, shoes, 0, -0.88, -0.05, rightLeg);

  // Badan
  part(0.85, 0.9, 0.42, shirt, 0, 1.75, 0);

  // Tangan kiri
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.57, 2.05, 0);
  character.add(leftArm);

  part(0.28, 0.75, 0.32, shirt, 0, -0.32, 0, leftArm);
  part(0.28, 0.2, 0.32, skin, 0, -0.78, 0, leftArm);

  // Tangan kanan
  const rightArm = new THREE.Group();
  rightArm.position.set(0.57, 2.05, 0);
  character.add(rightArm);

  part(0.28, 0.75, 0.32, shirt, 0, -0.32, 0, rightArm);
  part(0.28, 0.2, 0.32, skin, 0, -0.78, 0, rightArm);

  // Kepala
  part(0.65, 0.65, 0.62, skin, 0, 2.55, 0);

  // Rambut
  part(0.68, 0.2, 0.66, hair, 0, 2.93, 0);
  part(0.14, 0.3, 0.64, hair, -0.28, 2.75, 0);

  // Mata
  part(0.07, 0.07, 0.025, face, -0.15, 2.62, -0.316);
  part(0.07, 0.07, 0.025, face, 0.15, 2.62, -0.316);

  // Mulut
  part(0.18, 0.035, 0.025, face, 0, 2.43, -0.32);

  // Posisi awal
  character.position.set(-20, 0, 25);

  scene.add(character);

  // =====================================
  // KAMERA OVER THE SHOULDER
  // =====================================

  let yaw = 0;
  let pitch = -0.12;
  let locked = false;

  const cameraDistance = 3.8;
  const cameraHeight = 2.2;
  const shoulderOffset = 0.75;
  const cameraSmoothness = 8;

  const direction = new THREE.Vector3();
  const cameraTarget = new THREE.Vector3();
  const desiredCameraPosition = new THREE.Vector3();
  const cameraBackward = new THREE.Vector3();
  const cameraRight = new THREE.Vector3();

  const cameraRaycaster = new THREE.Raycaster();

  let cameraInitialized = false;

  const isTouchDevice =
    "ontouchstart" in window || navigator.maxTouchPoints > 0;

  // =====================================
  // POINTER LOCK PC
  // =====================================

  function requestLock() {
    if (!isTouchDevice) {
      canvas.requestPointerLock?.();
    }
  }

  document.addEventListener("pointerlockchange", () => {
    locked = document.pointerLockElement === canvas;
  });

  canvas.addEventListener("click", () => {
    if (!locked && !isTouchDevice) {
      requestLock();
    }
  });

  document.addEventListener("mousemove", (event) => {
    if (!locked) return;

    yaw -= event.movementX * 0.002;
    pitch -= event.movementY * 0.002;

    pitch = THREE.MathUtils.clamp(pitch, -0.65, 0.45);
  });

  // =====================================
  // KONTROL KEYBOARD
  // =====================================

  const keys = {};

  document.addEventListener("keydown", (event) => {
    keys[event.code] = true;
  });

  document.addEventListener("keyup", (event) => {
    keys[event.code] = false;
  });

  window.addEventListener("blur", () => {
    Object.keys(keys).forEach((key) => {
      keys[key] = false;
    });
  });

  // =====================================
  // JOYSTICK MOBILE
  // =====================================

  let mobileMoveX = 0;
  let mobileMoveY = 0;

  let joystickPointerId = null;

  if (isTouchDevice) {
    const joystickBase = document.createElement("div");

    Object.assign(joystickBase.style, {
      position: "fixed",
      left: "25px",
      bottom: "25px",
      width: "140px",
      height: "140px",
      borderRadius: "50%",
      background: "rgba(255,255,255,0.18)",
      border: "2px solid rgba(255,255,255,0.5)",
      zIndex: "9999",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      touchAction: "none",
      userSelect: "none",
      WebkitUserSelect: "none",
    });

    const joystickStick = document.createElement("div");

    Object.assign(joystickStick.style, {
      width: "58px",
      height: "58px",
      borderRadius: "50%",
      background: "rgba(255,255,255,0.75)",
      border: "2px solid white",
      boxShadow: "0 3px 10px rgba(0,0,0,0.3)",
      pointerEvents: "none",
    });

    joystickBase.appendChild(joystickStick);
    document.body.appendChild(joystickBase);

    const maxDistance = 48;

    function resetJoystick() {
      mobileMoveX = 0;
      mobileMoveY = 0;
      joystickPointerId = null;

      joystickStick.style.transform = "translate(0px, 0px)";
    }

    function updateJoystick(event) {
      const rect = joystickBase.getBoundingClientRect();

      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      let dx = event.clientX - centerX;
      let dy = event.clientY - centerY;

      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance > maxDistance) {
        dx = (dx / distance) * maxDistance;
        dy = (dy / distance) * maxDistance;
      }

      mobileMoveX = dx / maxDistance;
      mobileMoveY = dy / maxDistance;

      joystickStick.style.transform = `translate(${dx}px, ${dy}px)`;
    }

    joystickBase.addEventListener("pointerdown", (event) => {
      event.preventDefault();

      if (joystickPointerId !== null) return;

      joystickPointerId = event.pointerId;

      joystickBase.setPointerCapture(event.pointerId);

      updateJoystick(event);
    });

    joystickBase.addEventListener("pointermove", (event) => {
      if (event.pointerId !== joystickPointerId) return;

      event.preventDefault();
      updateJoystick(event);
    });

    joystickBase.addEventListener("pointerup", (event) => {
      if (event.pointerId === joystickPointerId) {
        resetJoystick();
      }
    });

    joystickBase.addEventListener("pointercancel", resetJoystick);
  }

  // =====================================
  // KONTROL KAMERA MOBILE
  // =====================================

  let touchLookPointerId = null;
  let lastTouchX = 0;
  let lastTouchY = 0;

  if (isTouchDevice) {
    canvas.style.touchAction = "none";

    canvas.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "touch") return;

      // Sisi kanan layar untuk menggerakkan kamera
      if (event.clientX < window.innerWidth * 0.4) return;

      if (touchLookPointerId !== null) return;

      touchLookPointerId = event.pointerId;

      lastTouchX = event.clientX;
      lastTouchY = event.clientY;

      canvas.setPointerCapture(event.pointerId);
    });

    canvas.addEventListener("pointermove", (event) => {
      if (event.pointerId !== touchLookPointerId) return;

      const deltaX = event.clientX - lastTouchX;
      const deltaY = event.clientY - lastTouchY;

      yaw -= deltaX * 0.006;
      pitch -= deltaY * 0.006;

      pitch = THREE.MathUtils.clamp(pitch, -0.65, 0.45);

      lastTouchX = event.clientX;
      lastTouchY = event.clientY;
    });

    function stopTouchLook(event) {
      if (event.pointerId === touchLookPointerId) {
        touchLookPointerId = null;
      }
    }

    canvas.addEventListener("pointerup", stopTouchLook);
    canvas.addEventListener("pointercancel", stopTouchLook);
  }

  // =====================================
  // ANIMASI BERJALAN
  // =====================================

  let walkTime = 0;

  // =====================================
  // SISTEM PERGERAKAN
  // =====================================

  function moveWithCollision(movement) {
    const current = character.position.clone();

    // Gerakan sumbu X
    const nextX = current.clone();

    nextX.x += movement.x;

    if (!checkCollision(nextX)) {
      character.position.x = nextX.x;
    }

    // Gerakan sumbu Z
    const nextZ = character.position.clone();

    nextZ.z += movement.z;

    if (!checkCollision(nextZ)) {
      character.position.z = nextZ.z;
    }
  }

  // =====================================
  // UPDATE GAME
  // =====================================

  function update(delta) {
    // Arah berdasarkan kamera
    const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));

    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));

    const movement = new THREE.Vector3();

    // Keyboard PC
    if (keys.KeyW || keys.ArrowUp) {
      movement.add(forward);
    }

    if (keys.KeyS || keys.ArrowDown) {
      movement.sub(forward);
    }

    if (keys.KeyD || keys.ArrowRight) {
      movement.add(right);
    }

    if (keys.KeyA || keys.ArrowLeft) {
      movement.sub(right);
    }

    // Joystick mobile
    movement.addScaledVector(forward, -mobileMoveY);
    movement.addScaledVector(right, mobileMoveX);

    const moving = movement.lengthSq() > 0.01;

    // =====================================
    // GERAKKAN KARAKTER
    // =====================================

    if (moving) {
      movement.normalize();

      const speed = 4;

      const velocity = movement.clone().multiplyScalar(speed * delta);

      moveWithCollision(velocity);

      // Karakter menghadap arah gerakan
      character.rotation.y = Math.atan2(-movement.x, -movement.z);

      // Animasi berjalan
      walkTime += delta * 9;

      leftArm.rotation.x = Math.sin(walkTime) * 0.55;
      rightArm.rotation.x = -Math.sin(walkTime) * 0.55;

      leftLeg.rotation.x = -Math.sin(walkTime) * 0.55;
      rightLeg.rotation.x = Math.sin(walkTime) * 0.55;
    } else {
      leftArm.rotation.x = 0;
      rightArm.rotation.x = 0;

      leftLeg.rotation.x = 0;
      rightLeg.rotation.x = 0;
    }

    // =====================================
    // KAMERA OVER THE SHOULDER
    // =====================================

    cameraTarget.copy(character.position);
    cameraTarget.y += 1.75;

    // Arah belakang karakter
    cameraBackward.set(Math.sin(yaw), 0, Math.cos(yaw));

    // Arah bahu kanan
    cameraRight.set(Math.cos(yaw), 0, -Math.sin(yaw));

    // Posisi kamera
    desiredCameraPosition.copy(character.position);

    const horizontalDistance = cameraDistance * Math.cos(pitch);

    desiredCameraPosition.addScaledVector(cameraBackward, horizontalDistance);

    desiredCameraPosition.addScaledVector(cameraRight, shoulderOffset);

    desiredCameraPosition.y += cameraHeight - cameraDistance * Math.sin(pitch);

    // =====================================
    // CAMERA COLLISION
    // =====================================

    const cameraDirection = new THREE.Vector3().subVectors(
      desiredCameraPosition,
      cameraTarget,
    );

    const cameraLength = cameraDirection.length();

    cameraDirection.normalize();

    cameraRaycaster.set(cameraTarget, cameraDirection);
    cameraRaycaster.far = cameraLength;

    const cameraHits = cameraRaycaster.intersectObjects(colliders, false);

    if (cameraHits.length > 0) {
      const hitDistance = cameraHits[0].distance;

      const safeDistance = Math.max(0.5, hitDistance - 0.2);

      desiredCameraPosition
        .copy(cameraTarget)
        .addScaledVector(cameraDirection, safeDistance);
    }

    // =====================================
    // KAMERA HALUS
    // =====================================

    if (!cameraInitialized) {
      camera.position.copy(desiredCameraPosition);
      cameraInitialized = true;
    } else {
      const smoothFactor = 1 - Math.exp(-cameraSmoothness * delta);

      camera.position.lerp(desiredCameraPosition, smoothFactor);
    }

    camera.lookAt(cameraTarget);
  }

  // =====================================
  // POSISI KARAKTER
  // =====================================

  function getPosition() {
    return character.position.clone();
  }

  // =====================================
  // RETURN
  // =====================================

  return {
    update,
    requestLock,
    getPosition,
    character,
  };
}

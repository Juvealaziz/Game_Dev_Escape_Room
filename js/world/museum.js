import * as THREE from "three";

// =====================================
// FUNGSI MEMBUAT KOTAK
// =====================================

function addBox(scene, w, h, d, material, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);

  return mesh;
}

// =====================================
// DEKORASI TEMATIK DINDING
// =====================================

function createThemedWall(scene, x, z, rotation, theme) {
  const group = new THREE.Group();

  const themes = {
    imagePuzzle: {
      title: "PUZZLE GALLERY",
      subtitle: "THE ART OF PICTURES",
      background: "#243b53",
      accent: "#f4c95d",
    },

    chess: {
      title: "CHESS GALLERY",
      subtitle: "THE ART OF STRATEGY",
      background: "#22252a",
      accent: "#d6b36a",
    },

    archery: {
      title: "ARCHERY GALLERY",
      subtitle: "THE ART OF PRECISION",
      background: "#493329",
      accent: "#d6a05c",
    },

    wordPuzzle: {
      title: "WORD GALLERY",
      subtitle: "THE ART OF LANGUAGE",
      background: "#273c4a",
      accent: "#e7c66a",
    },
  };

  const data = themes[theme];

  if (!data) return;

  // Canvas dekorasi
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;

  const ctx = canvas.getContext("2d");

  // Latar utama
  const gradient = ctx.createLinearGradient(0, 0, 0, 512);
  gradient.addColorStop(0, data.background);
  gradient.addColorStop(1, "#111820");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1024, 512);

  // Motif garis latar
  ctx.strokeStyle = data.accent;
  ctx.globalAlpha = 0.15;
  ctx.lineWidth = 3;

  for (let i = 0; i < 1024; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
  }

  for (let i = 0; i < 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }

  ctx.globalAlpha = 1;

  // Judul
  ctx.textAlign = "center";
  ctx.fillStyle = data.accent;
  ctx.font = "bold 54px Georgia";
  ctx.fillText(data.title, 512, 82);

  ctx.fillStyle = "#ffffff";
  ctx.font = "24px Georgia";
  ctx.fillText(data.subtitle, 512, 125);

  // Garis pemisah
  ctx.strokeStyle = data.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(180, 155);
  ctx.lineTo(844, 155);
  ctx.stroke();

  // =====================================
  // TEMA PUZZLE GAMBAR
  // =====================================

  if (theme === "imagePuzzle") {
    const colors = [
      "#e76f51",
      "#e9c46a",
      "#2a9d8f",
      "#457b9d",
      "#9b5de5",
      "#f4a261",
    ];

    const startX = 300;
    const startY = 205;
    const size = 125;
    const gap = 12;

    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        const px = startX + col * (size + gap);
        const py = startY + row * (size + gap);
        const color = colors[row * 3 + col];

        ctx.fillStyle = color;
        ctx.fillRect(px, py, size, size);

        // Tonjolan puzzle
        ctx.beginPath();
        ctx.arc(px + size / 2, py, 18, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(px + size, py + size / 2, 18, 0, Math.PI * 2);
        ctx.fill();

        // Lubang puzzle
        ctx.fillStyle = data.background;
        ctx.beginPath();
        ctx.arc(px, py + size / 2, 18, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 22px Georgia";
    ctx.fillText("PICTURE CHALLENGE", 512, 490);
  }

  // =====================================
  // TEMA CATUR
  // =====================================

  if (theme === "chess") {
    const size = 52;
    const startX = 304;
    const startY = 190;

    // Papan catur
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 8; col++) {
        ctx.fillStyle = (row + col) % 2 === 0 ? "#f0e7d0" : "#272727";

        ctx.fillRect(startX + col * size, startY + row * size, size, size);
      }
    }

    // Simbol buah catur
    ctx.textAlign = "center";
    ctx.fillStyle = "#f0e7d0";
    ctx.font = "100px Georgia";
    ctx.fillText("♜", 225, 380);
    ctx.fillText("♞", 800, 380);

    ctx.fillStyle = data.accent;
    ctx.font = "100px Georgia";
    ctx.fillText("♛", 512, 430);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 22px Georgia";
    ctx.fillText("STRATEGY AND INTELLIGENCE", 512, 490);
  }

  // =====================================
  // TEMA PANAHAN
  // =====================================

  if (theme === "archery") {
    const centerX = 512;
    const centerY = 320;

    const targetColors = [
      "#ffffff",
      "#222222",
      "#d9473f",
      "#ffffff",
      "#d9473f",
    ];

    // Target panahan
    for (let i = 4; i >= 0; i--) {
      ctx.beginPath();
      ctx.arc(centerX, centerY, 135 - i * 25, 0, Math.PI * 2);

      ctx.fillStyle = targetColors[i];
      ctx.fill();
    }

    // Garis target
    ctx.strokeStyle = data.accent;
    ctx.lineWidth = 5;

    ctx.beginPath();
    ctx.arc(centerX, centerY, 135, 0, Math.PI * 2);
    ctx.stroke();

    // Panah dekoratif
    ctx.save();
    ctx.translate(680, 200);
    ctx.rotate(0.65);

    ctx.strokeStyle = "#d6a05c";
    ctx.lineWidth = 8;

    ctx.beginPath();
    ctx.moveTo(-130, 0);
    ctx.lineTo(130, 0);
    ctx.stroke();

    ctx.fillStyle = "#d6a05c";
    ctx.beginPath();
    ctx.moveTo(145, 0);
    ctx.lineTo(105, -20);
    ctx.lineTo(105, 20);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-130, 0);
    ctx.lineTo(-165, -20);
    ctx.lineTo(-155, 0);
    ctx.lineTo(-165, 20);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 22px Georgia";
    ctx.fillText("FOCUS AND PRECISION", 512, 490);
  }

  // =====================================
  // TEMA SUSUN KATA
  // =====================================

  if (theme === "wordPuzzle") {
    const letters = [
      ["W", "O", "R", "D"],
      ["P", "U", "Z", "Z"],
      ["L", "E", "S", "A"],
    ];

    const startX = 350;
    const startY = 220;
    const size = 75;
    const gap = 15;

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 52px Georgia";

    for (let row = 0; row < letters.length; row++) {
      for (let col = 0; col < letters[row].length; col++) {
        const px = startX + col * (size + gap);
        const py = startY + row * (size + gap);

        ctx.fillStyle = (row + col) % 2 === 0 ? data.accent : "#ffffff";

        ctx.fillRect(px, py, size, size);

        ctx.fillStyle = "#263442";
        ctx.fillText(letters[row][col], px + size / 2, py + size / 2);
      }
    }

    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 22px Georgia";
    ctx.fillText("LETTERS AND WORDS", 512, 490);
  }

  // =====================================
  // MATERIAL DAN TEKSTUR
  // =====================================

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const pictureMaterial = new THREE.MeshBasicMaterial({
    map: texture,
  });

  const frameMaterial = new THREE.MeshStandardMaterial({
    color: 0xc49a4a,
    metalness: 0.75,
    roughness: 0.3,
  });

  const backingMaterial = new THREE.MeshStandardMaterial({
    color: 0x211b16,
    roughness: 0.7,
  });

  // Bagian belakang panel
  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(10, 5.2, 0.3),
    backingMaterial,
  );

  group.add(backing);

  // Gambar utama
  const picture = new THREE.Mesh(
    new THREE.PlaneGeometry(9.55, 4.75),
    pictureMaterial,
  );

  picture.position.z = 0.17;
  group.add(picture);

  // Bingkai emas
  const frameParts = [
    [10.3, 0.22, 0.25, 0, 2.6],
    [10.3, 0.22, 0.25, 0, -2.6],
    [0.22, 5.2, 0.25, -5.05, 0],
    [0.22, 5.2, 0.25, 5.05, 0],
  ];

  frameParts.forEach(([w, h, d, px, py]) => {
    const part = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), frameMaterial);

    part.position.set(px, py, 0.2);
    group.add(part);
  });

  // Ornamen sudut
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const ornament = new THREE.Mesh(
        new THREE.BoxGeometry(0.35, 0.35, 0.3),
        frameMaterial,
      );

      ornament.position.set(sx * 5.05, sy * 2.6, 0.28);

      group.add(ornament);
    }
  }

  // Posisi panel pada dinding
  group.position.set(x, 5.5, z);
  group.rotation.y = rotation;

  group.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  scene.add(group);

  return group;
}

// =====================================
// TANAMAN HIAS BESAR
// =====================================

function createLargePlant(scene, x, z) {
  const group = new THREE.Group();

  const potMaterial = new THREE.MeshStandardMaterial({
    color: 0x98543b,
    roughness: 0.7,
  });

  const soilMaterial = new THREE.MeshStandardMaterial({
    color: 0x30251b,
  });

  const leafMaterial = new THREE.MeshStandardMaterial({
    color: 0x245c36,
    roughness: 0.8,
  });

  const lightLeafMaterial = new THREE.MeshStandardMaterial({
    color: 0x43834b,
    roughness: 0.8,
  });

  // Pot
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 0.58, 1.4, 16),
    potMaterial,
  );

  pot.position.y = 0.7;
  group.add(pot);

  // Bibir pot
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 0.9, 0.18, 16),
    potMaterial,
  );

  rim.position.y = 1.35;
  group.add(rim);

  // Tanah
  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.76, 0.08, 16),
    soilMaterial,
  );

  soil.position.y = 1.43;
  group.add(soil);

  // Batang
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.13, 2.8, 8),
    new THREE.MeshStandardMaterial({
      color: 0x59452b,
    }),
  );

  stem.position.y = 2.8;
  group.add(stem);

  // Daun
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2;
    const height = 2 + (i % 4) * 0.35;

    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(1, 12, 10),
      i % 2 === 0 ? leafMaterial : lightLeafMaterial,
    );

    leaf.scale.set(0.35, 1.15, 0.16);

    leaf.position.set(Math.cos(angle) * 0.7, height, Math.sin(angle) * 0.7);

    leaf.rotation.z = Math.cos(angle) * -0.65;
    leaf.rotation.x = Math.sin(angle) * 0.65;
    leaf.rotation.y = -angle;

    group.add(leaf);
  }

  group.position.set(x, 0, z);

  group.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  scene.add(group);
}

// =====================================
// STASIUN MINI-GAME
// =====================================

function createStation(scene, x, z, titleColor, dark, gold) {
  const station = new THREE.Group();
  station.position.set(x, 0, z);

  // Meja
  addBox(station, 5, 0.4, 3, dark, 0, 1.5, 0);

  // Kaki meja
  addBox(station, 0.3, 1.5, 0.3, gold, -2.1, 0.75, -1.1);
  addBox(station, 0.3, 1.5, 0.3, gold, 2.1, 0.75, -1.1);
  addBox(station, 0.3, 1.5, 0.3, gold, -2.1, 0.75, 1.1);
  addBox(station, 0.3, 1.5, 0.3, gold, 2.1, 0.75, 1.1);

  // Monitor
  const screenMaterial = new THREE.MeshStandardMaterial({
    color: titleColor,
    emissive: titleColor,
    emissiveIntensity: 0.5,
    roughness: 0.3,
  });

  addBox(station, 3.2, 1.8, 0.18, screenMaterial, 0, 3, -1.1);

  // Bingkai monitor
  addBox(station, 3.4, 0.12, 0.25, gold, 0, 3.95, -1.1);
  addBox(station, 3.4, 0.12, 0.25, gold, 0, 2.05, -1.1);
  addBox(station, 0.35, 0.6, 0.35, gold, 0, 2.15, -1.1);

  // Indikator
  const indicator = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 16, 16),
    new THREE.MeshStandardMaterial({
      color: titleColor,
      emissive: titleColor,
      emissiveIntensity: 1.5,
    }),
  );

  indicator.position.set(1.8, 1.8, 0.8);
  station.add(indicator);

  scene.add(station);

  return station;
}

// =====================================
// SOFA MUSEUM
// =====================================

function createSofa(scene, x, z, rotation, dark) {
  const sofa = new THREE.Group();

  sofa.position.set(x, 0, z);
  sofa.rotation.y = rotation;

  const sofaMaterial = new THREE.MeshStandardMaterial({
    color: 0x343b48,
    roughness: 0.85,
  });

  const cushionMaterial = new THREE.MeshStandardMaterial({
    color: 0x596477,
    roughness: 0.9,
  });

  const legMaterial = new THREE.MeshStandardMaterial({
    color: 0x292929,
    metalness: 0.4,
    roughness: 0.5,
  });

  // Kaki sofa
  for (const sx of [-2, 2]) {
    for (const sz of [-0.65, 0.65]) {
      addBox(sofa, 0.18, 0.35, 0.18, legMaterial, sx, 0.175, sz);
    }
  }

  // Badan sofa
  addBox(sofa, 5, 0.65, 1.9, sofaMaterial, 0, 0.65, 0);

  // Dudukan
  addBox(sofa, 4.5, 0.3, 1.35, cushionMaterial, 0, 1.05, -0.15);

  // Sandaran
  addBox(sofa, 4.8, 1.5, 0.35, sofaMaterial, 0, 1.55, 0.75);

  // Bantal
  for (const sx of [-1.5, 0, 1.5]) {
    addBox(sofa, 1.35, 0.9, 0.25, cushionMaterial, sx, 1.65, 0.48);
  }

  // Sandaran tangan
  addBox(sofa, 0.5, 1.1, 1.9, sofaMaterial, -2.3, 1.1, 0);
  addBox(sofa, 0.5, 1.1, 1.9, sofaMaterial, 2.3, 1.1, 0);

  scene.add(sofa);

  return sofa;
}

// =====================================
// KULKAS MUSEUM
// =====================================

function createFridge(scene, x, z, rotation) {
  const fridge = new THREE.Group();

  fridge.position.set(x, 0, z);
  fridge.rotation.y = rotation;

  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0xbfc5ca,
    metalness: 0.65,
    roughness: 0.3,
  });

  const doorMaterial = new THREE.MeshStandardMaterial({
    color: 0xdce1e5,
    metalness: 0.75,
    roughness: 0.22,
  });

  const darkMaterial = new THREE.MeshStandardMaterial({
    color: 0x343a40,
    roughness: 0.5,
  });

  // Badan
  addBox(fridge, 1.8, 3.6, 1.6, bodyMaterial, 0, 1.8, 0);

  // Freezer
  addBox(fridge, 1.72, 1.05, 0.12, doorMaterial, 0, 3.05, 0.87);

  // Pintu bawah
  addBox(fridge, 1.72, 2.3, 0.12, doorMaterial, 0, 1.35, 0.87);

  // Pegangan
  addBox(fridge, 0.08, 0.65, 0.12, darkMaterial, 0.68, 3.05, 0.98);
  addBox(fridge, 0.08, 1.1, 0.12, darkMaterial, 0.68, 1.45, 0.98);

  // Garis pemisah
  addBox(fridge, 1.75, 0.07, 0.04, darkMaterial, 0, 2.5, 0.95);

  // Kaki kulkas
  for (const sx of [-0.65, 0.65]) {
    addBox(fridge, 0.3, 0.15, 0.3, darkMaterial, sx, 0.075, 0);
  }

  scene.add(fridge);

  return fridge;
}

// =====================================
// ARTEFAK MUSEUM
// =====================================

function createArtifact(scene, id, name, x, z, artifactType, gold) {
  const display = new THREE.Group();

  display.position.set(x, 0, z);

  const pedestalMaterial = new THREE.MeshStandardMaterial({
    color: 0x292d35,
    roughness: 0.35,
    metalness: 0.4,
  });

  // Alas pajangan
  addBox(display, 2.8, 0.3, 2.8, gold, 0, 0.15, 0);
  addBox(display, 2.4, 1.2, 2.4, pedestalMaterial, 0, 0.9, 0);
  addBox(display, 2.8, 0.2, 2.8, gold, 0, 1.6, 0);

  // Kaca
  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xc9e8ff,
    transparent: true,
    opacity: 0.12,
    roughness: 0.05,
    metalness: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 2.5, 1.9),
    glassMaterial,
  );

  glass.position.set(0, 2.95, 0);
  display.add(glass);

  // Tiang kaca
  const framePositions = [
    [-0.98, 2.95, -0.98],
    [0.98, 2.95, -0.98],
    [-0.98, 2.95, 0.98],
    [0.98, 2.95, 0.98],
  ];

  framePositions.forEach(([fx, fy, fz]) => {
    addBox(display, 0.09, 2.55, 0.09, gold, fx, fy, fz);
  });

  // Atap
  addBox(display, 2.05, 0.1, 2.05, gold, 0, 4.25, 0);

  const artifactMaterial = new THREE.MeshStandardMaterial({
    color: 0xd6a84e,
    metalness: 0.85,
    roughness: 0.22,
  });

  let artifact;

  // Vas kuno
  if (artifactType === "vase") {
    const points = [
      new THREE.Vector2(0.15, 0),
      new THREE.Vector2(0.4, 0.15),
      new THREE.Vector2(0.55, 0.55),
      new THREE.Vector2(0.48, 0.95),
      new THREE.Vector2(0.25, 1.3),
      new THREE.Vector2(0.18, 1.55),
      new THREE.Vector2(0.35, 1.65),
      new THREE.Vector2(0.35, 1.75),
      new THREE.Vector2(0.15, 1.75),
    ];

    artifact = new THREE.Mesh(
      new THREE.LatheGeometry(points, 32),
      artifactMaterial,
    );
  }

  // Kristal kuno
  else if (artifactType === "orb") {
    artifact = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.8, 2),
      new THREE.MeshStandardMaterial({
        color: 0x36a9c9,
        emissive: 0x07516b,
        emissiveIntensity: 0.5,
        metalness: 0.8,
        roughness: 0.15,
      }),
    );
  }

  // Topeng kuno
  else {
    artifact = new THREE.Group();

    const face = new THREE.Mesh(
      new THREE.SphereGeometry(0.7, 32, 24),
      artifactMaterial,
    );

    face.scale.set(0.8, 1.15, 0.35);
    artifact.add(face);

    const eyeMaterial = new THREE.MeshStandardMaterial({
      color: 0x171717,
      roughness: 0.3,
    });

    const leftEye = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 16, 16),
      eyeMaterial,
    );

    leftEye.position.set(-0.28, 0.15, 0.25);

    const rightEye = leftEye.clone();
    rightEye.position.x = 0.28;

    artifact.add(leftEye, rightEye);
  }

  artifact.position.set(0, 2.7, 0);
  display.add(artifact);

  // Cahaya artefak
  const artifactLight = new THREE.PointLight(0xffd27a, 5, 7);
  artifactLight.position.set(0, 4, 0);
  display.add(artifactLight);

  scene.add(display);

  return {
    id,
    name,
    object: display,
    type: "artifact",
  };
}

// =====================================
// LAMPU DINDING
// =====================================

function createWallLight(scene, x, z) {
  const light = new THREE.PointLight(0xffe4bd, 90, 24);
  light.position.set(x, 9, z);
  scene.add(light);

  const lamp = new THREE.Mesh(
    new THREE.BoxGeometry(2, 0.15, 0.7),
    new THREE.MeshStandardMaterial({
      color: 0xffe4bd,
      emissive: 0xffd29a,
      emissiveIntensity: 1.2,
    }),
  );

  lamp.position.set(x, 11.7, z);
  scene.add(lamp);
}

// =====================================
// LANTAI KERAMIK MUSEUM
// =====================================

function createCeramicFloor(scene, width, depth) {
  const tileSize = 4;
  const tileGap = 0.08;
  const tileThickness = 0.06;

  // Dasar lantai
  const groutMaterial = new THREE.MeshStandardMaterial({
    color: 0x77766f,
    roughness: 0.9,
  });

  addBox(scene, width, 0.5, depth, groutMaterial, 0, -0.25, 0);

  // Variasi warna keramik
  const tileMaterials = [
    new THREE.MeshStandardMaterial({
      color: 0xc9c7bf,
      roughness: 0.28,
      metalness: 0.05,
    }),

    new THREE.MeshStandardMaterial({
      color: 0xbdbbb3,
      roughness: 0.3,
      metalness: 0.05,
    }),
  ];

  // Susunan keramik
  for (let x = -width / 2 + tileSize / 2; x < width / 2; x += tileSize) {
    for (let z = -depth / 2 + tileSize / 2; z < depth / 2; z += tileSize) {
      const column = Math.floor((x + width / 2) / tileSize);
      const row = Math.floor((z + depth / 2) / tileSize);

      const materialIndex = (column + row) % 2;

      const tile = new THREE.Mesh(
        new THREE.BoxGeometry(
          tileSize - tileGap,
          tileThickness,
          tileSize - tileGap,
        ),
        tileMaterials[materialIndex],
      );

      tile.position.set(x, 0.035, z);
      tile.receiveShadow = true;

      scene.add(tile);
    }
  }
}

// =====================================
// MEMBANGUN MUSEUM
// =====================================

export function buildMuseum(scene) {
  const wall = new THREE.MeshStandardMaterial({
    color: 0x777b80,
    roughness: 0.85,
  });

  const dark = new THREE.MeshStandardMaterial({
    color: 0x252b35,
    roughness: 0.5,
  });

  const gold = new THREE.MeshStandardMaterial({
    color: 0xc59a50,
    metalness: 0.7,
    roughness: 0.3,
  });

  const interactables = [];

  const WIDTH = 80;
  const DEPTH = 64;
  const HEIGHT = 12;
  const THICKNESS = 0.6;

  // =====================================
  // LANTAI
  // =====================================

  createCeramicFloor(scene, WIDTH, DEPTH);

  // =====================================
  // DINDING MUSEUM
  // =====================================

  // Belakang
  addBox(scene, WIDTH, HEIGHT, THICKNESS, wall, 0, HEIGHT / 2, -32);

  // Samping kiri dan kanan
  addBox(scene, THICKNESS, HEIGHT, DEPTH, wall, -40, HEIGHT / 2, 0);

  addBox(scene, THICKNESS, HEIGHT, DEPTH, wall, 40, HEIGHT / 2, 0);

  // Depan, menyisakan bukaan pintu
  addBox(scene, 35, HEIGHT, THICKNESS, wall, -22.5, HEIGHT / 2, 32);

  addBox(scene, 35, HEIGHT, THICKNESS, wall, 22.5, HEIGHT / 2, 32);

  // Pembatas vertikal
  addBox(scene, THICKNESS, HEIGHT, 28, wall, 0, HEIGHT / 2, -18);

  addBox(scene, THICKNESS, HEIGHT, 28, wall, 0, HEIGHT / 2, 18);

  // Pembatas horizontal
  addBox(scene, 36, HEIGHT, THICKNESS, wall, -22, HEIGHT / 2, 0);

  addBox(scene, 36, HEIGHT, THICKNESS, wall, 22, HEIGHT / 2, 0);

  // =====================================
  // LIS DINDING
  // =====================================

  const trim = new THREE.MeshStandardMaterial({
    color: 0x41464d,
    metalness: 0.35,
    roughness: 0.6,
  });

  addBox(scene, 80, 0.3, 0.3, trim, 0, 11.5, -31.5);
  addBox(scene, 0.3, 0.3, 64, trim, -39.5, 11.5, 0);
  addBox(scene, 0.3, 0.3, 64, trim, 39.5, 11.5, 0);

  // =====================================
  // FURNITURE SETIAP RUANGAN
  // =====================================

  // Kiri depan
  createSofa(scene, -20, 27, 0, dark);
  createFridge(scene, -35, 7, Math.PI / 2);

  // Kiri belakang
  createSofa(scene, -20, -27, Math.PI, dark);
  createFridge(scene, -35, -7, Math.PI / 2);

  // Kanan belakang
  createSofa(scene, 20, -27, Math.PI, dark);
  createFridge(scene, 35, -7, -Math.PI / 2);

  // Kanan depan
  createSofa(scene, 20, 27, 0, dark);
  createFridge(scene, 35, 7, -Math.PI / 2);

  // =====================================
  // DEKORASI TEMATIK DINDING
  // =====================================

  // RUANGAN 1 - KIRI DEPAN
  // Puzzle Gambar
  createThemedWall(scene, -22.5, 31.7, Math.PI, "imagePuzzle");

  // RUANGAN 2 - KIRI BELAKANG
  // Catur
  createThemedWall(scene, -20, -31.7, 0, "chess");

  // RUANGAN 3 - KANAN BELAKANG
  // Panahan
  createThemedWall(scene, 20, -31.7, 0, "archery");

  // RUANGAN 4 - KANAN DEPAN
  // Susun Kata
  createThemedWall(scene, 22.5, 31.7, Math.PI, "wordPuzzle");

  // =====================================
  // POT BUNGA BESAR
  // =====================================

  createLargePlant(scene, -36, 27);
  createLargePlant(scene, -36, -27);
  createLargePlant(scene, 36, -27);
  createLargePlant(scene, 36, 27);

  // =====================================
  // EMPAT STASIUN MINI-GAME
  // =====================================

  // PUZZLE GAMBAR
  const imageStation = createStation(scene, -20, 17, 0x3284e8, dark, gold);

  interactables.push({
    object: imageStation,
    type: "station",
    gameId: "imagePuzzle",
    name: "Puzzle Gambar",
  });

  // CATUR
  const chessStation = createStation(scene, -20, -17, 0x32a878, dark, gold);

  interactables.push({
    object: chessStation,
    type: "station",
    gameId: "chess",
    name: "Permainan Catur",
  });

  // PANAHAN
  const archeryStation = createStation(scene, 20, -17, 0xd58b37, dark, gold);

  interactables.push({
    object: archeryStation,
    type: "station",
    gameId: "archery",
    name: "Permainan Lempar Panah",
  });

  // SUSUN KATA
  const wordStation = createStation(scene, 20, 17, 0x9b63d1, dark, gold);

  interactables.push({
    object: wordStation,
    type: "station",
    gameId: "wordPuzzle",
    name: "Permainan Susun Kata",
  });

  // =====================================
  // TIGA ARTEFAK TERSEMBUNYI
  // =====================================

  const artifact1 = createArtifact(
    scene,
    "artifact-1",
    "Vas Emas Kuno",
    -33,
    17,
    "vase",
    gold,
  );

  interactables.push(artifact1);

  const artifact2 = createArtifact(
    scene,
    "artifact-2",
    "Kristal Kuno",
    -33,
    -17,
    "orb",
    gold,
  );

  interactables.push(artifact2);

  const artifact3 = createArtifact(
    scene,
    "artifact-3",
    "Topeng Peradaban Kuno",
    33,
    -17,
    "mask",
    gold,
  );

  interactables.push(artifact3);

  // =====================================
  // PINTU UTAMA
  // =====================================

  const doorGroup = new THREE.Group();
  doorGroup.position.set(-5, 0, 31.5);

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(10, 9, 0.5),
    new THREE.MeshStandardMaterial({
      color: 0x49321e,
      roughness: 0.6,
    }),
  );

  door.position.set(5, 4.5, 0);
  door.castShadow = true;
  door.receiveShadow = true;

  doorGroup.add(door);

  // Aksen pintu
  const doorTrim = new THREE.Mesh(new THREE.BoxGeometry(0.2, 8.5, 0.7), gold);

  doorTrim.position.set(1, 4.5, -0.3);
  doorGroup.add(doorTrim);

  // Gagang pintu
  const handle = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 16), gold);

  handle.position.set(8.5, 4.2, -0.4);
  doorGroup.add(handle);

  scene.add(doorGroup);

  // Trigger pintu
  const doorTrigger = new THREE.Object3D();

  doorTrigger.position.set(0, 0, 31.5);
  scene.add(doorTrigger);

  interactables.push({
    object: doorTrigger,
    type: "door",
    name: "Pintu Utama",
  });

  // =====================================
  // KEYPAD
  // =====================================

  const keypad = addBox(scene, 0.7, 1.2, 0.25, dark, 6.5, 1.6, 30.8);

  interactables.push({
    object: keypad,
    type: "keypad",
    name: "Keypad Pintu Utama",
  });

  // =====================================
  // PENCAHAYAAN
  // =====================================

  const lightPositions = [
    [-25, 20],
    [-10, 20],
    [-25, -20],
    [-10, -20],
    [10, -20],
    [25, -20],
    [10, 20],
    [25, 20],
    [0, 0],
  ];

  lightPositions.forEach(([x, z]) => {
    createWallLight(scene, x, z);
  });

  // =====================================
  // ANIMASI PINTU
  // =====================================

  let doorOpening = false;
  const openAngle = -Math.PI / 2;

  return {
    interactables,

    door: doorGroup,
    doorPanel: door,

    openDoor() {
      doorOpening = true;
      door.material.color.set(0x8b7146);
    },

    animate(delta) {
      if (doorOpening && doorGroup.rotation.y > openAngle) {
        doorGroup.rotation.y = Math.max(
          openAngle,
          doorGroup.rotation.y - delta * 1.5,
        );
      }
    },
  };
}

import * as THREE from "three";

/* =========================================
   THE ALIBI — COMPLETE GAME SYSTEM
   Original vintage HTML layout compatible
========================================= */

const $ = id => document.getElementById(id);

const screens = [
  "intro", "dashboard", "briefingScreen",
  "crimeSceneScreen", "suspectsScreen",
  "boardScreen", "accusationScreen", "resultScreen"
];

let currentCase = null;
let currentCaseIndex = 0;
let currentSuspect = 0;
let selectedCulprit = null;

let collected = [];
let answered = {};
let selectedEvidence = [];

let scene, camera, renderer, raycaster;
let clueObjects = [];
let clock = new THREE.Clock();
let animationId = null;

let walking = false;
let pointerLocked = false;
let keys = {};
let velocity = new THREE.Vector3();
let direction = new THREE.Vector3();

let audioContext = null;
let masterGain = null;
let musicPlaying = false;
let musicNodes = [];

const cases = [
  {
    id: "001",
    title: "THE SCARECROW",
    category: "MURDER MYSTERY",
    difficulty: "MEDIUM",
    location: "ABANDONED FARMHOUSE",
    story: "A farmer has been discovered dead inside an isolated farmhouse. A strange symbol was carved into the wooden floor. Three people claim they were nowhere near the property that night. But someone is lying.",
    intro: "Investigate the abandoned farmhouse. Search the room carefully and collect all four pieces of evidence.",
    culprit: "Victor Hale",
    motive: "He wanted to hide the illegal land transfer that the victim had discovered.",
    suspects: [
      {
        name: "Victor Hale",
        role: "Business Partner",
        description: "A wealthy businessman with a suspicious history.",
        answers: [
          "I was at home that evening. I had absolutely no reason to visit the farmhouse.",
          "The victim and I had a disagreement about some property documents. Nothing serious.",
          "I have never seen that symbol before. I cannot explain why it was there."
        ]
      },
      {
        name: "Martha Reed",
        role: "Farmhouse Caretaker",
        description: "She knows every corner of the property.",
        answers: [
          "I left the farmhouse before sunset. I was not there when it happened.",
          "I heard a loud noise around midnight, but I did not investigate.",
          "Victor visited the property several times that week."
        ]
      },
      {
        name: "Daniel Cross",
        role: "Victim's Friend",
        description: "A close friend with a complicated past.",
        answers: [
          "We were friends. I cannot believe someone would do this.",
          "I visited him two days before the incident.",
          "I noticed some documents were missing from his desk."
        ]
      }
    ],
    clues: [
      ["Broken Watch", "A damaged watch stopped at 11:47 PM.", "The time may reveal when the incident occurred.", "clock"],
      ["Torn Contract", "A property contract with Victor's signature.", "The document connects Victor to the victim's financial dispute.", "paper"],
      [" muddy Footprint", "A muddy footprint near the back entrance.", "The shoe pattern suggests someone entered from outside.", "foot"],
      ["Red Thread", "A piece of red fabric caught on a wooden nail.", "A matching fabric is found in one suspect's belongings.", "thread"]
    ]
  },
  {
    id: "002",
    title: "THE VANISHED",
    category: "DISAPPEARANCE",
    difficulty: "HARD",
    location: "THE BLACKWOOD MANSION",
    story: "A famous journalist disappeared from a locked mansion. No doors were forced open. Her diary contains a final message, but the last page has been torn away.",
    intro: "Search the mansion and uncover what happened before the journalist disappeared.",
    culprit: "Eleanor Voss",
    motive: "She wanted to prevent the journalist from exposing her secret identity.",
    suspects: [
      {
        name: "Eleanor Voss",
        role: "Personal Assistant",
        description: "The last person seen with the journalist.",
        answers: [
          "I was working in the library. I did not see her leave.",
          "We argued about a private matter. I cannot discuss it.",
          "I had access to every room in the mansion."
        ]
      },
      {
        name: "Thomas Gray",
        role: "Family Lawyer",
        description: "Responsible for the victim's confidential records.",
        answers: [
          "I visited only to discuss legal documents.",
          "Her diary was always kept in the bedroom.",
          "I left before dinner."
        ]
      },
      {
        name: "Oliver Finch",
        role: "Neighbour",
        description: "A quiet neighbour who noticed unusual activity.",
        answers: [
          "I heard a vehicle leaving late at night.",
          "The mansion lights were on after midnight.",
          "I did not enter the property."
        ]
      }
    ],
    clues: [
      ["Torn Diary", "The last page of the diary has been removed.", "Someone wanted to hide a written message.", "paper"],
      ["Spare Key", "A spare key was found beneath a flower pot.", "The locked-room mystery may not be impossible.", "key"],
      ["Car Photograph", "A photograph shows a car leaving at night.", "The vehicle belongs to someone connected to the mansion.", "photo"],
      ["Hidden Letter", "A letter mentions a secret identity.", "The disappearance was connected to information in the diary.", "letter"]
    ]
  },
  {
    id: "003",
    title: "THE BLACK ROUTE",
    category: "CRIMINAL CONSPIRACY",
    difficulty: "HARD",
    location: "ABANDONED PORT",
    story: "A suspicious shipment disappeared from a restricted port. Three employees deny involvement. Shipping records reveal a hidden route that should not exist.",
    intro: "Investigate the abandoned port and find the person behind the missing shipment.",
    culprit: "Marcus Vale",
    motive: "He arranged the shipment diversion to steal valuable cargo.",
    suspects: [
      {
        name: "Marcus Vale",
        role: "Port Manager",
        description: "Responsible for the shipping schedules.",
        answers: [
          "Every shipment was recorded properly.",
          "I never approved an alternative route.",
          "Only senior staff could access those records."
        ]
      },
      {
        name: "Sarah Mills",
        role: "Security Officer",
        description: "She monitored the restricted port entrance.",
        answers: [
          "My shift ended at midnight.",
          "The security cameras stopped working for a short time.",
          "I reported the incident immediately."
        ]
      },
      {
        name: "Peter Shaw",
        role: "Cargo Driver",
        description: "He transported goods from the port.",
        answers: [
          "I delivered everything listed on my schedule.",
          "I received unusual instructions that evening.",
          "The route document was already signed."
        ]
      }
    ],
    clues: [
      ["Altered Manifest", "A shipping document contains an unusual route.", "The shipment was redirected intentionally.", "paper"],
      ["Broken Camera", "The security camera was damaged before the incident.", "Someone knew the security schedule.", "camera"],
      ["Fuel Receipt", "A fuel receipt records a vehicle at 12:20 AM.", "The vehicle travelled along the hidden route.", "receipt"],
      ["Access Card", "A restricted access card was left behind.", "The card belongs to a senior employee.", "card"]
    ]
  },
  {
    id: "004",
    title: "THE LAST HOUR",
    category: "LOCKED ROOM MYSTERY",
    difficulty: "EXPERT",
    location: "THE CLOCKTOWER",
    story: "A wealthy collector was found dead inside a locked clocktower. Every clock stopped at exactly the same moment. The victim's final note contains a cryptic warning.",
    intro: "Explore the clocktower and discover why every clock stopped at the same time.",
    culprit: "Adrian Cole",
    motive: "He wanted to take possession of the victim's rare collection.",
    suspects: [
      {
        name: "Adrian Cole",
        role: "Business Associate",
        description: "He was involved in the victim's collection business.",
        answers: [
          "I was nowhere near the clocktower.",
          "We had a disagreement about ownership.",
          "I never touched the clocks."
        ]
      },
      {
        name: "Clara West",
        role: "Housekeeper",
        description: "She discovered the locked room.",
        answers: [
          "The door was locked when I arrived.",
          "The victim was very protective of his collection.",
          "I heard footsteps on the stairs."
        ]
      },
      {
        name: "Edward Blake",
        role: "Clockmaker",
        description: "He maintained the tower clocks.",
        answers: [
          "All clocks were working properly.",
          "Someone had tampered with the mechanism.",
          "I was not called to the tower that night."
        ]
      }
    ],
    clues: [
      ["Stopped Clock", "The main clock stopped at 11:47 PM.", "The time is consistent across the tower.", "clock"],
      ["Hidden Mechanism", "A concealed mechanism was found behind the clock.", "Someone had access to the internal structure.", "gear"],
      ["Ownership Letter", "A letter discusses a transfer of ownership.", "The victim had refused to sign the transfer.", "letter"],
      ["Glove Fragment", "A torn glove was found near the locked door.", "The material matches a suspect's work gloves.", "glove"]
    ]
  }
];

/* =========================================
   SCREEN NAVIGATION
========================================= */

function showScreen(id) {
  screens.forEach(screen => {
    const element = $(screen);
    if (element) element.classList.toggle("active", screen === id);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function notify(message) {
  const toast = $("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

/* =========================================
   CASE ARCHIVE
========================================= */

function renderCases() {
  const grid = $("caseGrid");
  grid.innerHTML = "";

  cases.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "case-card";

    card.innerHTML = `
      <div class="case-category">CLASSIFIED FILE / ${item.id}</div>
      <h3>${item.title}</h3>
      <p>${item.category}</p>
      <div class="case-bottom">
        <span>DIFFICULTY: ${item.difficulty}</span>
        <span>OPEN FILE →</span>
      </div>
    `;

    card.addEventListener("click", () => selectCase(index));
    grid.appendChild(card);
  });
}

function selectCase(index) {
  currentCaseIndex = index;
  currentCase = cases[index];

  $("briefingNumber").textContent = `CONFIDENTIAL FILE / ${currentCase.id}`;
  $("briefingTitle").textContent = currentCase.title;
  $("briefingType").textContent = currentCase.category;
  $("briefingStory").textContent = currentCase.story;
  $("briefingClass").textContent = "CLASSIFIED";
  $("briefingDifficulty").textContent = `DIFFICULTY: ${currentCase.difficulty}`;

  showScreen("briefingScreen");
}

/* =========================================
   THREE.JS 3D ENVIRONMENT
========================================= */

function createMaterial(color, roughness = 0.85) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.05
  });
}

function addBox(parent, x, y, z, sx, sy, sz, color, name = "") {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(sx, sy, sz),
    createMaterial(color)
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = name;
  parent.add(mesh);

  return mesh;
}

function addCylinder(parent, x, y, z, radius, height, color) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, 24),
    createMaterial(color)
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  parent.add(mesh);

  return mesh;
}

function createWorld() {
  const container = $("threeWorld");

  if (renderer) {
    cancelAnimationFrame(animationId);
    renderer.dispose();
    renderer.domElement.remove();
  }

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x100b09);
  scene.fog = new THREE.FogExp2(0x100b09, 0.045);

  camera = new THREE.PerspectiveCamera(
    70,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );

  camera.position.set(0, 1.7, 7);
  camera.lookAt(0, 1.3, 0);

  renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance"
  });

  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  container.appendChild(renderer.domElement);

  raycaster = new THREE.Raycaster();

  const ambient = new THREE.AmbientLight(0xbca58a, 0.75);
  scene.add(ambient);

  const mainLight = new THREE.PointLight(0xffc58c, 35, 28);
  mainLight.position.set(0, 6, 1);
  mainLight.castShadow = true;
  scene.add(mainLight);

  const redLight = new THREE.PointLight(0x8e2019, 14, 18);
  redLight.position.set(-5, 2, -3);
  scene.add(redLight);

  /* Floor */
  addBox(scene, 0, -0.15, 0, 18, 0.3, 18, 0x302017);

  /* Walls */
  addBox(scene, 0, 3, -9, 18, 6, 0.3, 0x39261a);
  addBox(scene, -9, 3, 0, 0.3, 6, 18, 0x281b15);
  addBox(scene, 9, 3, 0, 0.3, 6, 18, 0x281b15);

  /* Wooden ceiling beams */
  for (let i = -7; i <= 7; i += 3.5) {
    addBox(scene, i, 5.5, -3, 0.15, 0.2, 11, 0x68462b);
  }

  /* Central desk */
  addBox(scene, 0, 1.15, -2, 3.8, 0.2, 1.7, 0x654128);
  addBox(scene, -1.55, 0.55, -2, 0.25, 1.1, 0.25, 0x3a2418);
  addBox(scene, 1.55, 0.55, -2, 0.25, 1.1, 0.25, 0x3a2418);

  /* Shelves */
  addBox(scene, -5, 2, -7, 2.5, 0.2, 0.8, 0x795034);
  addBox(scene, -5, 3.2, -7, 2.5, 0.2, 0.8, 0x795034);

  for (let i = 0; i < 5; i++) {
    addBox(scene, -5.8 + i * 0.4, 2.45, -7, 0.25, 0.7, 0.5,
      [0x6c2921, 0x8a6a43, 0x3d4938][i % 3]);
  }

  /* Hanging lamp */
  addCylinder(scene, 0, 4.7, -1, 0.06, 1.1, 0x30251b);
  const lamp = addCylinder(scene, 0, 4.1, -1, 0.45, 0.18, 0x9c693b);

  const lampLight = new THREE.PointLight(0xffc17c, 24, 11);
  lampLight.position.set(0, 3.8, -1);
  scene.add(lampLight);

  /* Windows */
  for (const x of [-6, 6]) {
    const windowMesh = addBox(scene, x, 3, -8.78, 1.5, 2.2, 0.08, 0x17222a);
    addBox(scene, x, 3, -8.7, 0.06, 2.5, 0.08, 0x8d6942);
    addBox(scene, x, 3, -8.7, 1.7, 0.06, 0.08, 0x8d6942);
  }

  /* Decorative barrels */
  for (let i = 0; i < 3; i++) {
    addCylinder(scene, -6 + i * 1.2, 0.6, 5, 0.45, 1.2, 0x59402a);
  }

  /* Clues */
  createClueObjects();

  /* Background decoration */
  for (let i = 0; i < 12; i++) {
    const x = Math.random() * 15 - 7.5;
    const z = Math.random() * -12 + 1;

    addBox(scene, x, 0.03, z, 0.3, 0.04, 0.3, 0x59402b);
  }

  window.addEventListener("resize", resizeWorld);

  renderer.setAnimationLoop(animateWorld);
}

function createClueObjects() {
  clueObjects = [];

  const positions = [
    [-2.2, 1.45, -2],
    [2.2, 1.25, -4],
    [-4, 0.35, 1],
    [4, 1.1, -6]
  ];

  const colors = [0xb98b55, 0x9a3029, 0x9e9c82, 0x7c9a80];

  currentCase.clues.forEach((clue, index) => {
    const group = new THREE.Group();
    group.position.set(...positions[index]);

    let object;

    if (index === 0) {
      object = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.08, 12, 28),
        createMaterial(colors[index])
      );
    } else if (index === 1) {
      object = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 0.12, 0.55),
        createMaterial(colors[index])
      );
    } else if (index === 2) {
      object = new THREE.Mesh(
        new THREE.ConeGeometry(0.38, 0.7, 5),
        createMaterial(colors[index])
      );
    } else {
      object = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.42),
        createMaterial(colors[index])
      );
    }

    object.castShadow = true;
    group.add(object);

    const glow = new THREE.PointLight(colors[index], 2.2, 2.5);
    glow.position.y = 0.5;
    group.add(glow);

    group.userData = {
      clueIndex: index,
      clueName: clue[0],
      collected: false
    };

    scene.add(group);
    clueObjects.push(group);
  });
}

function resizeWorld() {
  if (!camera || !renderer) return;

  const container = $("threeWorld");
  const width = container.clientWidth;
  const height = container.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}

function animateWorld() {
  if (!renderer || !scene || !camera) return;

  const delta = Math.min(clock.getDelta(), 0.05);

  clueObjects.forEach((object, index) => {
    if (object.userData.collected) return;

    object.rotation.y += delta * 0.6;
    object.position.y += Math.sin(performance.now() * 0.0018 + index) * 0.0015;
  });

  if (walking && pointerLocked) {
    updateMovement(delta);
  }

  renderer.render(scene, camera);
}

/* =========================================
   WALKING CONTROLS
========================================= */

function updateMovement(delta) {
  direction.set(0, 0, 0);

  if (keys.KeyW) direction.z -= 1;
  if (keys.KeyS) direction.z += 1;
  if (keys.KeyA) direction.x -= 1;
  if (keys.KeyD) direction.x += 1;

  direction.normalize();

  const speed = keys.ShiftLeft || keys.ShiftRight ? 5.5 : 2.8;

  const forward = new THREE.Vector3();
  camera.getWorldDirection(forward);
  forward.y = 0;
  forward.normalize();

  const right = new THREE.Vector3();
  right.crossVectors(forward, camera.up).normalize();

  velocity.set(0, 0, 0);
  velocity.addScaledVector(forward, -direction.z);
  velocity.addScaledVector(right, direction.x);

  camera.position.addScaledVector(velocity, speed * delta);

  camera.position.x = THREE.MathUtils.clamp(camera.position.x, -7.5, 7.5);
  camera.position.z = THREE.MathUtils.clamp(camera.position.z, -8, 7.5);
  camera.position.y = 1.7;
}

function startWalking() {
  if (!renderer) return;

  walking = true;

  const canvas = renderer.domElement;

  if (canvas.requestPointerLock) {
    canvas.requestPointerLock();
  }

  $("walkHelp").textContent =
    "WASD MOVE · MOUSE LOOK · SHIFT RUN · E INTERACT · ESC RELEASE";

  notify("Walking mode enabled. Click the scene to look around.");
}

document.addEventListener("pointerlockchange", () => {
  pointerLocked = document.pointerLockElement === renderer?.domElement;
});

document.addEventListener("keydown", event => {
  keys[event.code] = true;

  if (event.code === "KeyE" && $("crimeSceneScreen").classList.contains("active")) {
    examineNearestClue();
  }
});

document.addEventListener("keyup", event => {
  keys[event.code] = false;
});

document.addEventListener("mousemove", event => {
  if (!walking || !pointerLocked || !camera) return;

  camera.rotation.order = "YXZ";
  camera.rotation.y -= event.movementX * 0.002;
  camera.rotation.x -= event.movementY * 0.002;

  camera.rotation.x = THREE.MathUtils.clamp(
    camera.rotation.x,
    -Math.PI / 2.4,
    Math.PI / 2.4
  );
});

/* =========================================
   EVIDENCE COLLECTION
========================================= */

function startInvestigation() {
  collected = [];
  answered = {};
  selectedEvidence = [];
  currentSuspect = 0;
  selectedCulprit = null;

  $("sceneTitle").textContent = currentCase.title;
  $("sceneIntro").textContent = currentCase.intro;
  $("worldLocation").textContent = `LOCATION: ${currentCase.location}`;

  $("evidenceList").innerHTML =
    `<div class="empty-note">No evidence collected yet. Explore the room carefully.</div>`;

  $("clueCount").textContent = "0 / 4";
  $("progressFill").style.width = "0%";

  $("continueToSuspects").disabled = true;

  walking = false;

  showScreen("crimeSceneScreen");

  setTimeout(() => {
    createWorld();
  }, 120);
}

function collectClue(index) {
  const clue = currentCase.clues[index];

  if (!clue || collected.includes(index)) return;

  collected.push(index);

  const object = clueObjects[index];
  if (object) {
    object.userData.collected = true;
    object.visible = false;
  }

  const card = document.createElement("div");
  card.className = "evidence-item";

  const title = document.createElement("strong");
  title.textContent = clue[0];

  const description = document.createElement("small");
  description.textContent = clue[1];

  card.append(title, description);
  $("evidenceList").appendChild(card);

  if (collected.length === 1) {
    const empty = $("evidenceList").querySelector(".empty-note");
    if (empty) empty.remove();
  }

  $("clueCount").textContent = `${collected.length} / 4`;
  $("progressFill").style.width = `${collected.length * 25}%`;

  notify(`Evidence collected: ${clue[0]}`);

  if (collected.length === 4) {
    $("continueToSuspects").disabled = false;
    notify("ALL EVIDENCE COLLECTED. INTERROGATION UNLOCKED.");
  }
}

function examineNearestClue() {
  if (!camera || !scene) return;

  raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);

  const visibleObjects = clueObjects.filter(
    object => !object.userData.collected
  );

  const targets = [];

  visibleObjects.forEach(group => {
    group.traverse(child => {
      if (child.isMesh) targets.push(child);
    });
  });

  const intersections = raycaster.intersectObjects(targets, false);

  if (intersections.length) {
    const group = intersections[0].object.parent;
    if (group?.userData?.clueIndex !== undefined) {
      collectClue(group.userData.clueIndex);
      return;
    }

    const parent = intersections[0].object.parent?.parent;
    if (parent?.userData?.clueIndex !== undefined) {
      collectClue(parent.userData.clueIndex);
      return;
    }
  }

  notify("Look directly at an evidence object before pressing E.");
}

$("threeWorld").addEventListener("click", event => {
  if (!camera || !renderer || walking) return;

  const rect = renderer.domElement.getBoundingClientRect();

  const pointer = new THREE.Vector2(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -((event.clientY - rect.top) / rect.height) * 2 + 1
  );

  raycaster.setFromCamera(pointer, camera);

  const targets = [];

  clueObjects.forEach(group => {
    if (!group.visible) return;
    group.traverse(child => {
      if (child.isMesh) targets.push(child);
    });
  });

  const hits = raycaster.intersectObjects(targets, false);

  if (hits.length) {
    let current = hits[0].object;

    while (current && current.userData.clueIndex === undefined) {
      current = current.parent;
    }

    if (current) collectClue(current.userData.clueIndex);
  }
});

/* =========================================
   SUSPECT INTERROGATION
========================================= */

function openInterrogation() {
  currentSuspect = 0;
  renderSuspects();
  showScreen("suspectsScreen");
}

function renderSuspects() {
  const list = $("suspectList");
  list.innerHTML = "";

  currentCase.suspects.forEach((suspect, index) => {
    const card = document.createElement("button");
    card.className = "suspect-card";

    if (index === currentSuspect) card.classList.add("active");

    const completed = answered[index]?.length || 0;

    card.innerHTML = `
      <strong>${suspect.name}</strong>
      <small>${suspect.role}</small>
      <small>QUESTIONS: ${completed}/3</small>
    `;

    card.addEventListener("click", () => {
      currentSuspect = index;
      renderSuspects();
    });

    list.appendChild(card);
  });

  renderInterview();
}

function renderInterview() {
  const suspect = currentCase.suspects[currentSuspect];

  $("suspectName").textContent = suspect.name;
  $("suspectRole").textContent = suspect.role;
  $("dialogueBox").textContent = suspect.description;

  const questions = $("questionList");
  questions.innerHTML = "";

  if (!answered[currentSuspect]) answered[currentSuspect] = [];

  const questionTexts = [
    "Where were you at the time of the incident?",
    "What was your relationship with the victim?",
    "Can you explain the suspicious evidence?"
  ];

  questionTexts.forEach((question, index) => {
    const button = document.createElement("button");
    button.className = "question-button";
    button.textContent = question;

    const alreadyAnswered = answered[currentSuspect].includes(index);
    button.disabled = alreadyAnswered;

    if (alreadyAnswered) button.textContent += " ✓";

    button.addEventListener("click", () => {
      askQuestion(index);
    });

    questions.appendChild(button);
  });

  const totalAnswered = Object.values(answered)
    .reduce((sum, arr) => sum + arr.length, 0);

  $("interviewProgress").textContent =
    `QUESTIONS ANSWERED: ${totalAnswered}/9 — INTERVIEW EVERY SUSPECT`;
}

function askQuestion(index) {
  if (!answered[currentSuspect]) answered[currentSuspect] = [];

  if (answered[currentSuspect].includes(index)) return;

  answered[currentSuspect].push(index);

  const answer = currentCase.suspects[currentSuspect].answers[index];

  $("dialogueBox").textContent = `"${answer}"`;

  renderSuspects();
}

function allQuestionsAnswered() {
  return currentCase.suspects.every((_, index) => {
    return (answered[index] || []).length === 3;
  });
}

/* =========================================
   EVIDENCE BOARD
========================================= */

function renderEvidenceBoard() {
  const wall = $("evidenceWall");
  wall.innerHTML = "";

  currentCase.clues.forEach((clue, index) => {
    const note = document.createElement("div");
    note.className = "board-note";
    note.draggable = true;
    note.dataset.index = index;

    const title = document.createElement("strong");
    title.textContent = clue[0];

    const desc = document.createElement("small");
    desc.textContent = collected.includes(index)
      ? clue[2]
      : "This evidence has not been collected.";

    note.append(title, desc);

    if (collected.includes(index)) {
      note.addEventListener("click", () => {
        if (selectedEvidence.includes(index)) {
          selectedEvidence = selectedEvidence.filter(item => item !== index);
          note.style.outline = "none";
        } else {
          selectedEvidence.push(index);
          note.style.outline = "3px solid #a9342b";
        }

        notify(`${selectedEvidence.length} evidence items selected.`);
      });
    } else {
      note.style.opacity = "0.4";
    }

    wall.appendChild(note);
  });

  currentCase.suspects.forEach(suspect => {
    const note = document.createElement("div");
    note.className = "board-note";

    const title = document.createElement("strong");
    title.textContent = suspect.name;

    const desc = document.createElement("small");
    desc.textContent = suspect.role;

    note.append(title, desc);
    wall.appendChild(note);
  });
}

/* =========================================
   ACCUSATION & RESULTS
========================================= */

function renderAccusationOptions() {
  const container = $("accusationOptions");
  container.innerHTML = "";
  selectedCulprit = null;

  currentCase.suspects.forEach(suspect => {
    const button = document.createElement("button");
    button.className = "accuse-option";

    const title = document.createElement("strong");
    title.textContent = suspect.name;

    const role = document.createElement("small");
    role.textContent = suspect.role;

    button.append(title, role);

    button.addEventListener("click", () => {
      selectedCulprit = suspect.name;

      container.querySelectorAll(".accuse-option").forEach(item => {
        item.classList.remove("selected");
      });

      button.classList.add("selected");
    });

    container.appendChild(button);
  });
}

function submitVerdict() {
  if (!selectedCulprit) {
    notify("Please select a suspect first.");
    return;
  }

  if (!allQuestionsAnswered()) {
    notify("Interview all suspects and answer all questions first.");
    return;
  }

  const reason = $("reason").value.trim();

  if (reason.length < 10) {
    notify("Please write a short explanation for your accusation.");
    $("reason").focus();
    return;
  }

  const correct = selectedCulprit === currentCase.culprit;

  const evidenceBonus = collected.length * 10;
  const interviewBonus = Object.values(answered)
    .reduce((sum, arr) => sum + arr.length, 0) * 5;

  const accuracyBonus = correct ? 30 : 0;
  const score = evidenceBonus + interviewBonus + accuracyBonus;

  $("resultSymbol").textContent = correct ? "✓" : "✕";
  $("resultTitle").textContent = correct ? "CASE SOLVED" : "WRONG ACCUSATION";

  $("resultMessage").textContent = correct
    ? "Excellent detective work. You discovered the truth."
    : "The evidence tells another story. The real culprit escaped your accusation.";

  $("resultReveal").innerHTML = `
    <strong>FINAL INVESTIGATION REPORT</strong><br><br>
    <b>Actual Culprit:</b> ${currentCase.culprit}<br>
    <b>Your Accusation:</b> ${selectedCulprit}<br>
    <b>Motive:</b> ${currentCase.motive}<br>
    <b>Evidence Collected:</b> ${collected.length}/4<br>
    <b>Questions Answered:</b> 9/9<br>
    <b>Investigation Score:</b> ${score}/125<br><br>
    <b>Detective Notes:</b><br>${escapeHTML(reason)}
  `;

  showScreen("resultScreen");
}

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

/* =========================================
   OFFLINE PROCEDURAL SOUNDTRACK
========================================= */

function startMusic() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();

    masterGain = audioContext.createGain();
    masterGain.gain.value = 0.12;
    masterGain.connect(audioContext.destination);

    const notes = [55, 65.41, 73.42, 82.41];

    notes.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();

      oscillator.type = "sine";
      oscillator.frequency.value = frequency;

      gain.gain.value = index === 0 ? 0.4 : 0.12;

      oscillator.connect(gain);
      gain.connect(masterGain);
      oscillator.start();

      musicNodes.push(oscillator, gain);
    });

    const noiseBuffer = audioContext.createBuffer(
      1,
      audioContext.sampleRate * 2,
      audioContext.sampleRate
    );

    const data = noiseBuffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.08;
    }

    const noise = audioContext.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const filter = audioContext.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 180;

    const noiseGain = audioContext.createGain();
    noiseGain.gain.value = 0.08;

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(masterGain);
    noise.start();

    musicNodes.push(noise, filter, noiseGain);
  }

  audioContext.resume();
  musicPlaying = true;

  $("musicStatus").textContent = "MUSIC ON";
  $("musicLabel").textContent = "STOP MUSIC";
  $("musicButton").classList.add("playing");
}

function stopMusic() {
  if (audioContext) audioContext.suspend();

  musicPlaying = false;

  $("musicStatus").textContent = "MUSIC OFF";
  $("musicLabel").textContent = "PLAY MUSIC";
  $("musicButton").classList.remove("playing");
}

$("musicButton").addEventListener("click", () => {
  if (musicPlaying) {
    stopMusic();
  } else {
    startMusic();
  }
});

$("soundVolume").addEventListener("input", event => {
  const value = Number(event.target.value);

  $("volumeValue").textContent = `${value}%`;

  if (masterGain && audioContext) {
    masterGain.gain.setTargetAtTime(
      value / 500,
      audioContext.currentTime,
      0.08
    );
  }
});

/* =========================================
   YOUTUBE PLAYER
========================================= */

$("musicButton").addEventListener("contextmenu", event => {
  event.preventDefault();
  $("musicPlayer").classList.toggle("open");
});

$("closeMusic").addEventListener("click", () => {
  $("musicPlayer").classList.remove("open");
  $("youtubeMusic").src = "";
});

/* =========================================
   ALL BUTTONS
========================================= */

$("enterButton").addEventListener("click", () => {
  renderCases();
  showScreen("dashboard");
});

$("backIntro").addEventListener("click", () => {
  showScreen("intro");
});

$("backCases").addEventListener("click", () => {
  showScreen("dashboard");
});

$("beginInvestigation").addEventListener("click", startInvestigation);

$("walkButton").addEventListener("click", startWalking);

$("continueToSuspects").addEventListener("click", () => {
  if (collected.length !== 4) {
    notify("Collect all four clues first.");
    return;
  }

  if (document.pointerLockElement) {
    document.exitPointerLock();
  }

  walking = false;
  openInterrogation();
});

$("sceneBack").addEventListener("click", () => {
  walking = false;
  if (document.pointerLockElement) document.exitPointerLock();
  showScreen("briefingScreen");
});

$("nextSuspect").addEventListener("click", () => {
  currentSuspect = (currentSuspect + 1) % currentCase.suspects.length;
  renderSuspects();
});

$("goToBoard").addEventListener("click", () => {
  renderEvidenceBoard();
  showScreen("boardScreen");
});

$("goToAccusation").addEventListener("click", () => {
  if (!allQuestionsAnswered()) {
    notify("Complete all 9 suspect questions before accusing.");
    return;
  }

  renderAccusationOptions();
  showScreen("accusationScreen");
});

$("suspectsBack").addEventListener("click", () => {
  showScreen("crimeSceneScreen");
});

$("boardAccuse").addEventListener("click", () => {
  if (!allQuestionsAnswered()) {
    notify("Complete all suspect interviews first.");
    return;
  }

  renderAccusationOptions();
  showScreen("accusationScreen");
});

$("boardBack").addEventListener("click", () => {
  showScreen("suspectsScreen");
});

$("submitAccusation").addEventListener("click", submitVerdict);

$("accusationBack").addEventListener("click", () => {
  renderEvidenceBoard();
  showScreen("boardScreen");
});

$("returnArchive").addEventListener("click", () => {
  walking = false;
  if (document.pointerLockElement) document.exitPointerLock();
  showScreen("dashboard");
});

/* =========================================
   INITIALIZATION
========================================= */

renderCases();

$("evidenceList").innerHTML =
  `<div class="empty-note">No evidence collected yet. Search the crime scene.</div>`;

$("worldClock").textContent = "23:47";

console.log(
  "%cTHE ALIBI — INVESTIGATION SYSTEM READY",
  "color:#c49b68;font-size:16px;font-weight:bold;"
);
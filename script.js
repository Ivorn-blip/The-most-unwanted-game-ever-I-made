const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const placeEl = document.getElementById('place');
const welcome = document.getElementById('welcome');
const toast = document.getElementById('toast');
const challengeStatus = document.getElementById('challengeStatus');
const challengeButton = document.getElementById('challengeButton');
const vehicleButton = document.getElementById('vehicleButton');
const tiltButton = document.getElementById('tiltButton');
const speedSlider = document.getElementById('speedSlider');
const speedValue = document.getElementById('speedValue');
const jumpButton = document.getElementById('jumpButton');
const runButton = document.getElementById('runButton');
const lifeValue = document.querySelector('.life-info strong');
const lifeTrack = document.querySelector('.life-track');
const lifeBar = document.querySelector('.life-track i');

const world = { width: 2800, height: 1800 };
const roads = { vertical: [390, 900, 1410, 1920, 2430], horizontal: [280, 700, 1080, 1500] };
const player = { x: 440, z: 490, speed: 205, acceleration: 850, friction: 5, vx: 0, vz: 0, facing: 1, step: 0, jumpHeight: 0, jumpVelocity: 0 };
let running = false;
let playerLife = 100;
let collisionCooldown = 0;
const keys = new Set();
let playing = false;
let lastTime = 0;
let toastTimer = 0;
let challengeActive = false;
let challengeComplete = false;
let challengeRemaining = 45;
let tiltEnabled = false;
let tiltBaseline = null;
let tiltInput = { x: 0, z: 0 };
let view = { width: 800, height: 500, scale: 1 };
const projectX = (x, z) => (x - z) * Math.SQRT1_2;
const projectY = (x, z) => (x + z) * 0.408;
let camera = { x: projectX(player.x, player.z), y: projectY(player.x, player.z) };

const buildings = [
  { x: 70, z: 65, w: 205, d: 125, color: '#e9b17a', roof: '#bd775f', name: 'BAKERY' },
  { x: 500, z: 65, w: 165, d: 125, color: '#e8d5a2', roof: '#b77865', name: 'CAFE' },
  { x: 710, z: 65, w: 130, d: 125, color: '#d9ad9b', roof: '#a9615d', name: 'BOOKS' },
  { x: 1015, z: 65, w: 165, d: 125, color: '#e7cd91', roof: '#b36e5e', name: 'MARKET' },
  { x: 1230, z: 65, w: 125, d: 125, color: '#d5c7a1', roof: '#887f6b', name: 'POST' },
  { x: 70, z: 355, w: 220, d: 220, color: '#dfc99e', roof: '#9d7263', name: 'HOME' },
  { x: 500, z: 355, w: 155, d: 220, color: '#e8c489', roof: '#b77865', name: 'FLOWER SHOP' },
  { x: 700, z: 355, w: 145, d: 220, color: '#c8d3bd', roof: '#758c78', name: 'LIBRARY' },
  { x: 1015, z: 355, w: 155, d: 220, color: '#e4d19e', roof: '#aa715e', name: 'NOODLES' },
  { x: 1230, z: 355, w: 125, d: 220, color: '#d5b69e', roof: '#9e7465', name: 'STUDIO' },
  { x: 70, z: 785, w: 220, d: 220, color: '#d9cba5', roof: '#92755d', name: 'SCHOOL' },
  { x: 500, z: 785, w: 155, d: 220, color: '#e8d39d', roof: '#c17d63', name: 'CORNER SHOP' },
  { x: 700, z: 785, w: 145, d: 220, color: '#d8c5a6', roof: '#a97c67', name: 'HOME' },
  { x: 1015, z: 785, w: 155, d: 220, color: '#d8dda9', roof: '#8e9c69', name: 'GREENHOUSE' },
  { x: 1230, z: 785, w: 125, d: 220, color: '#e4c3a0', roof: '#a67461', name: 'HOME' },
  { x: 1990, z: 65, w: 190, d: 125, color: '#dfb99c', roof: '#a96d62', name: 'TEA HOUSE' },
  { x: 2200, z: 65, w: 180, d: 125, color: '#d2c99e', roof: '#758b79', name: 'CRAFTS' },
  { x: 2505, z: 65, w: 250, d: 125, color: '#e8d5a2', roof: '#b77865', name: 'FARM SHOP' },
  { x: 1990, z: 355, w: 190, d: 220, color: '#e7cd91', roof: '#b36e5e', name: 'POST OFFICE' },
  { x: 2200, z: 355, w: 180, d: 220, color: '#c8d3bd', roof: '#758c78', name: 'GALLERY' },
  { x: 2505, z: 355, w: 250, d: 220, color: '#e4d19e', roof: '#aa715e', name: 'PARK CAFE' },
  { x: 1990, z: 785, w: 190, d: 220, color: '#d8dda9', roof: '#8e9c69', name: 'GREENHOUSE' },
  { x: 2200, z: 785, w: 180, d: 220, color: '#e8c489', roof: '#b77865', name: 'FLOWERS' },
  { x: 2505, z: 785, w: 250, d: 220, color: '#d5b69e', roof: '#9e7465', name: 'WORKSHOP' },
  { x: 1990, z: 1120, w: 190, d: 220, color: '#d9ad9b', roof: '#a9615d', name: 'BAKERY' },
  { x: 2200, z: 1120, w: 180, d: 220, color: '#e8d39d', roof: '#c17d63', name: 'MARKET' },
  { x: 2505, z: 1120, w: 250, d: 220, color: '#d5c7a1', roof: '#887f6b', name: 'FARMHOUSE' },
  { x: 1990, z: 1545, w: 190, d: 220, color: '#e4c3a0', roof: '#a67461', name: 'COTTAGE' },
  { x: 2200, z: 1545, w: 180, d: 220, color: '#e9b17a', roof: '#bd775f', name: 'BAKERY' },
  { x: 2505, z: 1545, w: 250, d: 220, color: '#d8c5a6', roof: '#a97c67', name: 'COUNTRY HOME' }
];

const trees = [];
function addTree(x, z, size = 1) { trees.push({ x, z, size }); }
for (let i = 0; i < 11; i++) addTree(70 + (i % 4) * 68, 680 + Math.floor(i / 4) * 66, .8 + (i % 3) * .12);
for (let i = 0; i < 8; i++) addTree(1500 + (i % 4) * 68, 145 + Math.floor(i / 4) * 72, .85 + (i % 3) * .1);
for (let i = 0; i < 20; i++) addTree(65 + (i % 5) * 67, 1115 + Math.floor(i / 5) * 24, .7);
for (let i = 0; i < 10; i++) addTree(1500 + (i % 5) * 61, 1010 + Math.floor(i / 5) * 70, .85);
for (let i = 0; i < 18; i++) addTree(2580 + (i % 6) * 38, 260 + Math.floor(i / 6) * 470, .8 + (i % 3) * .1);

const npcColors = ['#ed8b71', '#839ce0', '#e6bc58', '#a67bb6', '#63b99b', '#efad7e'];
const npcs = Array.from({ length: 13 }, (_, i) => ({
  x: 315 + ((i * 157) % 1160), z: 220 + ((i * 113) % 840),
  color: npcColors[i % npcColors.length], phase: i * 1.7,
  speed: 12 + (i % 4) * 4, direction: i % 2 ? 1 : -1
}));
const cars = [
  { x: 80, z: 280, speed: 87, color: '#e27760', direction: 1 },
  { x: 730, z: 280, speed: 69, color: '#eac969', direction: 1 },
  { x: 1570, z: 700, speed: 102, color: '#7597d1', direction: -1 },
  { x: 540, z: 700, speed: 76, color: '#77b994', direction: 1 },
  { x: 1070, z: 1080, speed: 90, color: '#db8bba', direction: -1 },
  { x: 390, z: 520, speed: 73, color: '#efb45f', direction: 1, vertical: true },
  { x: 900, z: 450, speed: 83, color: '#72b9c1', direction: -1, vertical: true },
  { x: 1410, z: 920, speed: 77, color: '#d78572', direction: 1, vertical: true },
  { x: 330, z: 490, speed: 0, color: '#477fac', direction: 1, parked: true, own: true }
];
let occupiedCar = null;
function roundedRect(x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
}
function resize() {
  const rect = canvas.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(rect.width * ratio);
  canvas.height = Math.round(rect.height * ratio);
  view.width = rect.width;
  view.height = rect.height;
  view.scale = Math.min(rect.width / 1250, rect.height / 900);
}
window.addEventListener('resize', resize);
resize();

function drawGround() {
  ctx.fillStyle = '#a9ca82';
  ctx.fillRect(0, 0, world.width, world.height);
  // Soft grass flecks add texture without slowing the game down.
  for (let i = 0; i < 180; i++) {
    const x = (i * 127.1) % world.width;
    const z = (i * 311.7) % world.height;
    ctx.fillStyle = i % 2 ? '#93bb76' : '#bad58e';
    ctx.fillRect(x, z, 5, 3);
  }
  roads.vertical.forEach(x => {
    ctx.fillStyle = '#d8cba5'; ctx.fillRect(x - 63, 0, 126, world.height);
    ctx.fillStyle = '#778383'; ctx.fillRect(x - 47, 0, 94, world.height);
    ctx.fillStyle = '#eee1a6';
    for (let z = 20; z < world.height; z += 72) ctx.fillRect(x - 1.5, z, 3, 28);
  });
  roads.horizontal.forEach(z => {
    ctx.fillStyle = '#d8cba5'; ctx.fillRect(0, z - 63, world.width, 126);
    ctx.fillStyle = '#778383'; ctx.fillRect(0, z - 47, world.width, 94);
    ctx.fillStyle = '#eee1a6';
    for (let x = 20; x < world.width; x += 72) ctx.fillRect(x, z - 1.5, 28, 3);
  });
  // Meadow park and its flower bed.
  ctx.fillStyle = '#9bc77f';
  ctx.beginPath(); ctx.ellipse(166, 455, 106, 88, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 36; i++) {
    const x = 90 + ((i * 37) % 155), z = 400 + ((i * 29) % 115);
    ctx.fillStyle = ['#fff2c7', '#f3c6ae', '#d8c2e1'][i % 3];
    ctx.beginPath(); ctx.arc(x, z, 3, 0, Math.PI * 2); ctx.fill();
  }
}
function drawBuilding(b) {
  const height = 62;
  const raised = (x, z, h = 0) => ({ x: x - h * .613, z: z - h * .613 });
  const polygon = (points, fill, stroke) => {
    ctx.beginPath();
    points.forEach((point, index) => {
      const p = raised(point[0], point[1], point[2] || 0);
      if (index === 0) ctx.moveTo(p.x, p.z);
      else ctx.lineTo(p.x, p.z);
    });
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
  };
  const x = b.x, z = b.z, w = b.w, d = b.d, h = height;

  polygon([[x + 5, z + 8], [x + w + 12, z + 8], [x + w + 12, z + d + 15], [x + 5, z + d + 15]], 'rgba(37,49,39,.22)');
  // Two shaded walls and a raised roof create a visible isometric building volume.
  polygon([[x + w, z], [x + w, z + d], [x + w, z + d, h], [x + w, z, h]], '#927660');
  polygon([[x, z + d], [x + w, z + d], [x + w, z + d, h], [x, z + d, h]], '#b08b6b');
  polygon([[x, z, h], [x + w, z, h], [x + w, z + d, h], [x, z + d, h]], b.color, '#fff2d2');
  polygon([[x + 8, z + 8, h + 1], [x + w - 8, z + 8, h + 1], [x + w - 8, z + 38, h + 1], [x + 8, z + 38, h + 1]], b.roof);

  // Bright windows and a door sit on the visible front wall.
  [0.22, 0.68].forEach(fraction => {
    const wx = x + w * fraction;
    polygon([[wx, z + d, 16], [wx + w * .16, z + d, 16], [wx + w * .16, z + d, 43], [wx, z + d, 43]], '#d5e7d4', '#f6e7bd');
  });
  const doorX = x + w * .42;
  polygon([[doorX, z + d, 0], [doorX + w * .16, z + d, 0], [doorX + w * .16, z + d, 35], [doorX, z + d, 35]], '#876957');
  const label = raised(x + w / 2, z + d * .25, h + 1);
  ctx.fillStyle = '#fff7df';
  ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(b.name, label.x, label.z);
}
function drawTree(tree) {
  const { x, z, size } = tree;
  ctx.fillStyle = 'rgba(45, 65, 42, .2)';
  ctx.beginPath(); ctx.ellipse(x + 4, z + 8, 22 * size, 12 * size, 0, 0, Math.PI * 2); ctx.fill();
  roundedRect(x - 5 * size, z - 2 * size, 10 * size, 25 * size, 4, '#795b41');
  ctx.fillStyle = '#396d4e'; ctx.beginPath(); ctx.arc(x, z - 8 * size, 22 * size, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4e8a5d'; ctx.beginPath(); ctx.arc(x - 10 * size, z - 17 * size, 14 * size, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#70a568'; ctx.beginPath(); ctx.arc(x + 12 * size, z - 14 * size, 12 * size, 0, Math.PI * 2); ctx.fill();
}
function drawCar(car) {
  ctx.save();
  ctx.translate(car.x, car.z);
  if (car.vertical) ctx.rotate(Math.PI / 2);

  const poly = (points, fill, stroke) => {
    ctx.beginPath();
    points.forEach(([x, z, h], index) => {
      const px = x - h * .613;
      const pz = z - h * .613;
      if (index === 0) ctx.moveTo(px, pz);
      else ctx.lineTo(px, pz);
    });
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
  };

  ctx.fillStyle = 'rgba(32, 46, 43, .3)';
  ctx.beginPath(); ctx.ellipse(3, 5, 30, 19, 0, 0, Math.PI * 2); ctx.fill();
  // Wheels and chassis anchor the raised body to the road.
  [[-16, -14], [13, -14], [-16, 11], [13, 11]].forEach(([x, z]) => {
    roundedRect(x, z, 9, 8, 2, '#263b3d');
  });
  poly([[-25, -13, 3], [25, -13, 3], [25, 13, 3], [-25, 13, 3]], '#35494b');
  poly([[-25, -13, 3], [25, -13, 3], [25, -13, 12], [-25, -13, 12]], '#b45f50');
  poly([[25, -13, 3], [25, 13, 3], [25, 13, 12], [25, -13, 12]], '#945044');
  poly([[-25, -13, 12], [25, -13, 12], [25, 13, 12], [-25, 13, 12]], car.color, '#f4d3a1');
  // A raised cabin, roof, and pale windows make the car read as a small 3D vehicle.
  poly([[-12, -10, 12], [11, -10, 12], [11, -10, 23], [-12, -10, 23]], '#aeccca');
  poly([[11, -10, 12], [11, 10, 12], [11, 10, 23], [11, -10, 23]], '#8daead');
  poly([[-12, -10, 23], [11, -10, 23], [11, 10, 23], [-12, 10, 23]], '#c5e4dc', '#f4ead0');
  poly([[-8, -10, 13], [0, -10, 13], [0, -10, 21], [-8, -10, 21]], '#e6f3df');
  poly([[2, -10, 13], [9, -10, 13], [9, -10, 21], [2, -10, 21]], '#b5d4d1');
  poly([[25, -8, 7], [25, -2, 7], [25, -2, 10], [25, -8, 10]], '#fff1b6');
  poly([[25, 3, 7], [25, 9, 7], [25, 9, 10], [25, 3, 10]], '#e98d78');
  if (car.own) {
    const labelY = -25 - 23 * .613;
    ctx.fillStyle = '#fff7df'; ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText('YOUR CAR', -23 * .613, labelY);
  }
  ctx.restore();
}
function drawPerson(x, z, color, phase, isPlayer, facing, jumpHeight = 0) {
  const bob = Math.sin(phase) * 2;
  const raised = (px, pz, height) => ({ x: px - height * .613, z: pz - height * .613 });
  const poly = (points, fill, stroke) => {
    ctx.beginPath();
    points.forEach(([px, pz, height], index) => {
      const point = raised(px, pz, height + jumpHeight);
      if (index === 0) ctx.moveTo(point.x, point.z);
      else ctx.lineTo(point.x, point.z);
    });
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
  };

  ctx.fillStyle = 'rgba(45, 55, 47, .2)';
  ctx.beginPath(); ctx.ellipse(x + 4, z + 5, 11, 6, 0, 0, Math.PI * 2); ctx.fill();
  // Separate legs and a raised torso give each pedestrian a clear 3D silhouette.
  poly([[x - 5, z - 2, 0], [x - 1, z - 2, 0], [x - 1, z - 2, 10], [x - 5, z - 2, 10]], '#604e48');
  poly([[x + 1, z + 2, 0], [x + 5, z + 2, 0], [x + 5, z + 2, 10], [x + 1, z + 2, 10]], '#4f4542');
  poly([[x - 7, z - 5, 9 + bob], [x + 7, z - 5, 9 + bob], [x + 7, z + 5, 9 + bob], [x - 7, z + 5, 9 + bob]], color);
  poly([[x - 7, z + 5, 9 + bob], [x + 7, z + 5, 9 + bob], [x + 7, z + 5, 23 + bob], [x - 7, z + 5, 23 + bob]], '#604e48');
  poly([[x + 7, z - 5, 9 + bob], [x + 7, z + 5, 9 + bob], [x + 7, z + 5, 23 + bob], [x + 7, z - 5, 23 + bob]], '#655752');
  poly([[x - 7, z - 5, 23 + bob], [x + 7, z - 5, 23 + bob], [x + 7, z + 5, 23 + bob], [x - 7, z + 5, 23 + bob]], color);

  const head = raised(x + facing * 2, z, 32 + bob + jumpHeight);
  ctx.fillStyle = isPlayer ? '#f0c69d' : '#dba981';
  ctx.beginPath(); ctx.ellipse(head.x, head.z, 7, 8, 0, 0, Math.PI * 2); ctx.fill();
  const hair = raised(x + facing * 2, z - 1, 36 + bob + jumpHeight);
  ctx.fillStyle = '#60493e';
  ctx.beginPath(); ctx.ellipse(hair.x, hair.z, 7, 4, 0, Math.PI, Math.PI * 2); ctx.fill();
  if (isPlayer) {
    const eye = raised(x + facing * 4, z - 1, 32 + bob + jumpHeight);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(eye.x, eye.z, 1.3, 0, Math.PI * 2); ctx.fill();
  }
}
function draw(time, dt) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, view.width, view.height);
  if (!view.scale) return;
  const halfWidth = view.width / (2 * view.scale);
  const halfHeight = view.height / (2 * view.scale);
  const minX = -world.height * Math.SQRT1_2;
  const maxX = world.width * Math.SQRT1_2;
  const minY = 0;
  const maxY = (world.width + world.height) * 0.408;
  const targetX = Math.max(minX + halfWidth, Math.min(maxX - halfWidth, projectX(player.x, player.z)));
  const targetY = Math.max(minY + halfHeight, Math.min(maxY - halfHeight, projectY(player.x, player.z)));
  const follow = 1 - Math.exp(-8 * dt);
  camera.x += (targetX - camera.x) * follow;
  camera.y += (targetY - camera.y) * follow;
  ctx.translate(view.width / 2, view.height / 2);
  ctx.scale(view.scale, view.scale);
  // Center the view in projected coordinates, then project the world into isometric space.
  ctx.translate(-camera.x, -camera.y);
  ctx.transform(Math.SQRT1_2, 0.408, -Math.SQRT1_2, 0.408, 0, 0);
  drawGround();

  // In this projection, objects farther down the combined x/z axis are nearer.
  const objects = [
    ...buildings.map(building => ({ depth: building.x + building.z + (building.w + building.d) / 2, draw: () => drawBuilding(building) })),
    ...trees.map(tree => ({ depth: tree.x + tree.z, draw: () => drawTree(tree) })),
    ...cars.map(car => ({ depth: car.x + car.z, draw: () => drawCar(car) })),
    ...npcs.map(npc => ({ depth: npc.x + npc.z, draw: () => drawPerson(npc.x, npc.z, npc.color, time / 220 + npc.phase, false, npc.direction) })),
    { depth: player.x + player.z, draw: () => drawPerson(player.x, player.z, '#477fac', player.step, true, player.facing, player.jumpHeight) }
  ];
  objects.sort((a, b) => a.depth - b.depth);
  objects.forEach(object => object.draw());
}
function blocked(x, z, radius = 14, ignoreCar = null, ignoreNpc = null) {
  if (x < radius || z < radius || x > world.width - radius || z > world.height - radius) return true;
  const hitsBuilding = buildings.some(b => {
    const nearestX = Math.max(b.x, Math.min(x, b.x + b.w));
    const nearestZ = Math.max(b.z, Math.min(z, b.z + b.d));
    return Math.hypot(x - nearestX, z - nearestZ) < radius;
  });
  if (hitsBuilding) return true;

  const hitsCar = cars.some(car => car !== ignoreCar && Math.hypot(x - car.x, z - car.z) < radius + (car.own ? 25 : 22));
  if (hitsCar) return true;
  return npcs.some(npc => npc !== ignoreNpc && Math.hypot(x - npc.x, z - npc.z) < radius + 10);
}
function updateLifeMeter() {
  lifeValue.textContent = `${playerLife}%`;
  lifeBar.style.width = `${playerLife}%`;
  lifeTrack.setAttribute('aria-valuenow', String(playerLife));
}
function update(dt, time) {
  if (!playing) return;
  collisionCooldown = Math.max(0, collisionCooldown - dt);
  let dx = 0, dz = 0;
  if (keys.has('ArrowLeft') || keys.has('a')) dx--;
  if (keys.has('ArrowRight') || keys.has('d')) dx++;
  if (keys.has('ArrowUp') || keys.has('w')) dz--;
  if (keys.has('ArrowDown') || keys.has('s')) dz++;
  dx += tiltInput.x;
  dz += tiltInput.z;
  const inputLength = Math.hypot(dx, dz);
  if (inputLength > 1) { dx /= inputLength; dz /= inputLength; }

  if (occupiedCar) {
    const car = occupiedCar;
    if (dx || dz) {
      const length = Math.hypot(dx, dz);
      car.vx = (car.vx || 0) + dx / length * 600 * dt;
      car.vz = (car.vz || 0) + dz / length * 600 * dt;
    } else {
      const damping = Math.exp(-3 * dt);
      car.vx = (car.vx || 0) * damping;
      car.vz = (car.vz || 0) * damping;
    }
    const carSpeed = Math.hypot(car.vx, car.vz);
    if (carSpeed > 340) {
      car.vx = car.vx / carSpeed * 340;
      car.vz = car.vz / carSpeed * 340;
    }
    const nextX = car.x + car.vx * dt;
    const nextZ = car.z + car.vz * dt;
    if (!blocked(nextX, car.z, 23, car)) car.x = nextX;
    else car.vx = 0;
    if (!blocked(car.x, nextZ, 23, car)) car.z = nextZ;
    else car.vz = 0;
    player.x = car.x;
    player.z = car.z;
  } else {
    if (dx || dz) {
      const length = Math.hypot(dx, dz);
      dx /= length;
      dz /= length;
      const speedFactor = (running || keys.has('Shift')) ? 1.7 : 1;
      player.vx += dx * player.acceleration * speedFactor * dt;
      player.vz += dz * player.acceleration * speedFactor * dt;
      player.facing = dx < 0 ? -1 : dx > 0 ? 1 : player.facing;
    } else {
      const damping = Math.exp(-player.friction * dt);
      player.vx *= damping;
      player.vz *= damping;
    }

    const speed = Math.hypot(player.vx, player.vz);
    const speedLimit = player.speed * ((running || keys.has('Shift')) ? 1.7 : 1);
    if (speed > speedLimit) {
      player.vx = player.vx / speed * speedLimit;
      player.vz = player.vz / speed * speedLimit;
    }
    const nextX = player.x + player.vx * dt;
    const nextZ = player.z + player.vz * dt;
    if (!blocked(nextX, player.z)) player.x = nextX;
    else player.vx = 0;
    if (!blocked(player.x, nextZ)) player.z = nextZ;
    else player.vz = 0;
    if (Math.hypot(player.vx, player.vz) > 8) player.step += dt * 13;
  }
  if (player.jumpHeight > 0 || player.jumpVelocity > 0) {
    player.jumpHeight += player.jumpVelocity * dt;
    player.jumpVelocity -= 900 * dt;
    if (player.jumpHeight <= 0) { player.jumpHeight = 0; player.jumpVelocity = 0; }
  }
  cars.forEach(car => {
    if (car === occupiedCar || car.parked) return;
    let nextX = car.x;
    let nextZ = car.z;
    if (car.vertical) {
      nextZ += car.speed * car.direction * dt;
      if (nextZ > world.height + 25) nextZ = -25;
      if (nextZ < -25) nextZ = world.height + 25;
    } else {
      nextX += car.speed * car.direction * dt;
      if (nextX > world.width + 25) nextX = -25;
      if (nextX < -25) nextX = world.width + 25;
    }
    if (!blocked(nextX, nextZ, 22, car)) {
      car.x = nextX;
      car.z = nextZ;
    }
  });
  if (!occupiedCar && collisionCooldown === 0) {
    const collidingCar = cars.find(car => Math.hypot(car.x - player.x, car.z - player.z) < 38);
    if (collidingCar) {
      playerLife = Math.max(0, playerLife - 15);
      collisionCooldown = 1.2;
      updateLifeMeter();
      showToast(playerLife ? 'A car bumped you! Player life -15%.' : 'Ouch! Player life is at 0%.');
    }
  }
  npcs.forEach(npc => {
    const nextX = npc.x + Math.sin(time / 1300 + npc.phase) * npc.speed * dt;
    const nextZ = npc.z + Math.cos(time / 1700 + npc.phase) * npc.speed * .45 * dt;
    if (!blocked(nextX, npc.z, 10, null, npc)) npc.x = nextX;
    if (!blocked(npc.x, nextZ, 10, null, npc)) npc.z = nextZ;
    npc.x = Math.max(20, Math.min(world.width - 20, npc.x));
    npc.z = Math.max(20, Math.min(world.height - 20, npc.z));
  });
  const inPark = player.x < 280 && player.z > 345 && player.z < 575;
  const inField = player.x > 2600 || player.z > 1690;
  const inDowntown = player.x >= 500 && player.x <= 1355 && player.z >= 355 && player.z <= 1005;
  const currentPlace = inPark ? 'Meadow Park' : inField ? 'Wildflower Fields' : inDowntown ? 'Downtown' : '';
  placeEl.textContent = currentPlace || 'Sunnyvale';
  updateVehicleButton();

  if (challengeActive) {
    if (inField) {
      challengeActive = false;
      challengeComplete = true;
      challengeStatus.textContent = `Challenge complete · ${Math.ceil(challengeRemaining)}s left`;
      challengeButton.setAttribute('aria-label', 'Try challenge again');
      challengeButton.title = 'Try challenge again';
      showToast('Challenge complete! You made it to the fields.');
    } else if ((challengeRemaining -= dt) <= 0) {
      challengeActive = false;
      challengeStatus.textContent = 'Time’s up · try the challenge again';
      challengeButton.setAttribute('aria-label', 'Try challenge again');
      challengeButton.title = 'Try challenge again';
      showToast('Time’s up! Give the challenge another try.');
    } else {
      challengeStatus.textContent = `Reach the fields · ${Math.ceil(challengeRemaining)}s left`;
    }
  }
}
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  toastTimer = 2.6;
}
function loop(time) {
  const dt = Math.min((time - lastTime) / 1000 || 0, .04);
  lastTime = time;
  update(dt, time);
  if (toastTimer > 0 && (toastTimer -= dt) <= 0) toast.classList.remove('show');
  draw(time, dt);
  requestAnimationFrame(loop);
}
function nearestVehicle() {
  let nearest = null;
  let distance = 55;
  cars.forEach(car => {
    const nextDistance = Math.hypot(car.x - player.x, car.z - player.z);
    if (nextDistance < distance) { nearest = car; distance = nextDistance; }
  });
  return nearest;
}
function updateVehicleButton() {
  if (occupiedCar) {
    vehicleButton.textContent = 'Exit car';
    vehicleButton.disabled = false;
  } else {
    vehicleButton.textContent = 'Enter car';
    vehicleButton.disabled = !nearestVehicle();
  }
}
function interactWithVehicle() {
  if (occupiedCar) {
    const car = occupiedCar;
    const exits = [{ x: car.x + 36, z: car.z }, { x: car.x - 36, z: car.z }, { x: car.x, z: car.z + 36 }, { x: car.x, z: car.z - 36 }];
    const exit = exits.find(point => !blocked(point.x, point.z));
    if (!exit) { showToast('There is no room to get out here.'); return; }
    player.x = exit.x; player.z = exit.z; player.vx = 0; player.vz = 0;
    occupiedCar.vx = 0; occupiedCar.vz = 0;
    occupiedCar = null;
    showToast('You stepped out of the car.');
  } else {
    const car = nearestVehicle();
    if (!car) { showToast('Walk closer to a car to get in.'); return; }
    occupiedCar = car;
    car.vx = 0; car.vz = 0;
    player.x = car.x; player.z = car.z;
    showToast(car.own ? 'You are driving your own car!' : 'You hopped into a car!');
  }
  updateVehicleButton();
}
function jump() {
  if (!playing) startGame();
  if (player.jumpHeight === 0 && player.jumpVelocity === 0) player.jumpVelocity = 390;
}
function startGame() {
  playing = true;
  welcome.classList.add('hidden');
  canvas.focus();
  updateVehicleButton();
}
document.getElementById('startButton').addEventListener('click', startGame);
vehicleButton.addEventListener('click', interactWithVehicle);
jumpButton.addEventListener('click', jump);
speedSlider.addEventListener('input', () => {
  player.speed = Number(speedSlider.value);
  speedValue.value = speedSlider.value;
  speedValue.textContent = speedSlider.value;
});
runButton.addEventListener('click', () => {
  running = !running;
  runButton.setAttribute('aria-pressed', String(running));
  showToast(running ? 'Running shoes on!' : 'Back to walking pace.');
});
function tiltAmount(angle, baseline) {
  let difference = angle - baseline;
  if (difference > 180) difference -= 360;
  if (difference < -180) difference += 360;
  const deadZone = 4;
  const maximum = 25;
  const magnitude = Math.max(0, Math.abs(difference) - deadZone) / (maximum - deadZone);
  return Math.sign(difference) * Math.min(1, magnitude);
}
function handleOrientation(event) {
  if (!tiltEnabled || event.gamma == null || event.beta == null) return;
  if (!tiltBaseline) tiltBaseline = { gamma: event.gamma, beta: event.beta };
  tiltInput.x = tiltAmount(event.gamma, tiltBaseline.gamma);
  tiltInput.z = tiltAmount(event.beta, tiltBaseline.beta);
}
async function toggleTilt() {
  if (tiltEnabled) {
    tiltEnabled = false;
    tiltInput = { x: 0, z: 0 };
    tiltBaseline = null;
    window.removeEventListener('deviceorientation', handleOrientation);
    tiltButton.textContent = 'Enable tilt';
    tiltButton.setAttribute('aria-pressed', 'false');
    showToast('Phone tilt controls turned off.');
    return;
  }
  if (!('DeviceOrientationEvent' in window)) {
    showToast('Phone tilt controls are not available on this device.');
    return;
  }
  try {
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      const permission = await DeviceOrientationEvent.requestPermission();
      if (permission !== 'granted') {
        showToast('Allow motion access to use phone tilt controls.');
        return;
      }
    }
    tiltEnabled = true;
    tiltBaseline = null;
    window.addEventListener('deviceorientation', handleOrientation);
    tiltButton.textContent = 'Tilt on';
    tiltButton.setAttribute('aria-pressed', 'true');
    if (!playing) startGame();
    showToast('Tilt controls on. Hold still briefly to calibrate.');
  } catch {
    showToast('Could not enable phone tilt controls.');
  }
}
tiltButton.addEventListener('click', toggleTilt);
challengeButton.addEventListener('click', () => {
  challengeActive = true;
  challengeComplete = false;
  challengeRemaining = 45;
  challengeStatus.textContent = 'Reach the fields · 45s left';
  challengeButton.setAttribute('aria-label', 'Restart challenge');
  challengeButton.title = 'Restart challenge';
  if (!playing) startGame();
  showToast('Challenge started: find the Wildflower Fields!');
});
canvas.addEventListener('pointerdown', () => { if (!playing) startGame(); });
window.addEventListener('keydown', event => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
  if ((key === 'Enter' || ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(key)) && !playing) startGame();
  if (key === ' ' && playing && !event.repeat) jump();
  if (key === 'e' && playing && !event.repeat) interactWithVehicle();
  keys.add(key);
});
window.addEventListener('keyup', event => keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key));
window.addEventListener('blur', () => keys.clear());
document.querySelectorAll('.control').forEach(button => {
  const directionKey = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' }[button.dataset.dir];
  const press = event => { event.preventDefault(); keys.add(directionKey); button.classList.add('pressed'); if (!playing) startGame(); };
  const release = event => { event.preventDefault(); keys.delete(directionKey); button.classList.remove('pressed'); };
  button.addEventListener('pointerdown', press);
  button.addEventListener('pointerup', release);
  button.addEventListener('pointerleave', release);
  button.addEventListener('pointercancel', release);
});
requestAnimationFrame(loop);

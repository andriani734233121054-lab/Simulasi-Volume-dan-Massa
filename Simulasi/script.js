// =======================
// AMBIL ELEMEN
// =======================
const blocks = document.querySelectorAll(".block");
const tank = document.getElementById("tank");
const water = document.getElementById("water");

const slider = document.getElementById("massSlider");
const massValue = document.getElementById("massValue");

const dragSound = document.getElementById("dragSound");
const splashSound = document.getElementById("splashSound");

// =======================
// SET AUDIO
// =======================
if (dragSound) dragSound.volume = 0.5;
if (splashSound) splashSound.volume = 0.7;

// =======================
// DATA BALOK
// =======================
const data = {
  B: { volume: 4, density: 1.5 },
  A: { volume: 2, density: 2.0 },
  D: { volume: 1.5, density: 2.4 },
  C: { volume: 1, density: 3.5 }
};

let waterDensity = 2.5;
let baseWaterHeight = 90;
let inWater = new Set();

// =======================
// MASS
// =======================
let currentMass = parseFloat(slider.value);

function updateMassDisplay() {
  blocks.forEach(b => {
    let span = b.querySelector("span");
    if (span) span.innerText = currentMass.toFixed(1) + " kg";
  });
}

slider.addEventListener("input", () => {
  currentMass = parseFloat(slider.value);
  massValue.textContent = currentMass.toFixed(1);
  updateMassDisplay();
});

updateMassDisplay();

// =======================
// DRAG SYSTEM (GLOBAL FIX)
// =======================
let activeBlock = null;
let offsetX = 0;
let offsetY = 0;

blocks.forEach(block => {
  block.addEventListener("mousedown", (e) => {
    activeBlock = block;

    offsetX = e.clientX - block.offsetLeft;
    offsetY = e.clientY - block.offsetTop;

    block.style.cursor = "grabbing";

    if (dragSound) {
      dragSound.currentTime = 0;
      dragSound.play();
    }
  });
});

document.addEventListener("mousemove", (e) => {
  if (!activeBlock) return;

  activeBlock.style.left = (e.clientX - offsetX) + "px";
  activeBlock.style.top = (e.clientY - offsetY) + "px";

  checkWater(activeBlock);
});

document.addEventListener("mouseup", () => {
  if (activeBlock) {
    activeBlock.style.cursor = "grab";
  }
  activeBlock = null;
});

// =======================
// TOUCH SUPPORT (HP)
// =======================
blocks.forEach(block => {
  block.addEventListener("touchstart", (e) => {
    const touch = e.touches[0];

    activeBlock = block;

    offsetX = touch.clientX - block.offsetLeft;
    offsetY = touch.clientY - block.offsetTop;

    if (dragSound) {
      dragSound.currentTime = 0;
      dragSound.play();
    }
  });
});

document.addEventListener("touchmove", (e) => {
  if (!activeBlock) return;

  const touch = e.touches[0];

  activeBlock.style.left = (touch.clientX - offsetX) + "px";
  activeBlock.style.top = (touch.clientY - offsetY) + "px";

  checkWater(activeBlock);
});

document.addEventListener("touchend", () => {
  activeBlock = null;
});

// =======================
// DETEKSI AIR
// =======================
function checkWater(block) {
  const tankRect = tank.getBoundingClientRect();
  const blockRect = block.getBoundingClientRect();

  let middle = blockRect.top + blockRect.height / 2;

  if (middle > tankRect.top && middle < tankRect.bottom) {
    if (!inWater.has(block) && splashSound) {
      splashSound.currentTime = 0;
      splashSound.play();
    }
    inWater.add(block);
  } else {
    inWater.delete(block);
  }
}

// =======================
// PHYSICS (HALUS & STABIL)
// =======================
function updatePhysics() {

  let totalVolume = 0;

  inWater.forEach(block => {
    let v = data[block.id].volume;

    let baseDensity = data[block.id].density;
    let density = baseDensity * (currentMass / 5);

    let submerged = Math.min(density / waterDensity, 1);
    totalVolume += v * submerged;
  });

  let waterHeight = baseWaterHeight + totalVolume * 12;
  water.style.height = waterHeight + "px";

  let waterTop = tank.offsetTop + tank.offsetHeight - waterHeight;

  inWater.forEach(block => {

    let baseDensity = data[block.id].density;
    let density = baseDensity * (currentMass / 5);

    let h = block.offsetHeight;

    let ratio = density / waterDensity;
    ratio = Math.min(ratio, 1.2);

    let y;

    if (ratio <= 1) {
      // mengapung
      y = waterTop + (ratio * 80) - h;
    } else {
      // tenggelam perlahan (smooth)
      let extra = (ratio - 1) * 120;
      y = waterTop + 80 + extra;
    }

    // batas bawah
    let bottomLimit = tank.offsetTop + tank.offsetHeight - h - 10;
    y = Math.min(y, bottomLimit);

    // efek mengapung halus
    let floatEffect = Math.sin(Date.now() / 400) * 1.5;

    block.style.top = (y + floatEffect) + "px";
  });

  requestAnimationFrame(updatePhysics);
}

updatePhysics();
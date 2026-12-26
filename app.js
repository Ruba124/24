// // Client-side AES-GCM Decryption & Interactive 24-Box Calendar Engine

// const STORAGE_OPENED_KEY = "bday24_opened_boxes";
// const STORAGE_CLAIMED_KEY = "bday24_claimed_coupons";

// let decryptedPayload = null;
// let openedBoxes = new Set(JSON.parse(localStorage.getItem(STORAGE_OPENED_KEY) || "[]"));
// let claimedCoupons = new Set(JSON.parse(localStorage.getItem(STORAGE_CLAIMED_KEY) || "[]"));

// // Initialize random theme on every page load
// document.addEventListener("DOMContentLoaded", () => {
//   pickRandomTheme();

//   if (typeof ENCRYPTED_VAULT !== "undefined" && ENCRYPTED_VAULT.hint) {
//     document.getElementById("gateHint").textContent = ENCRYPTED_VAULT.hint;
//   }

//   document.getElementById("themeToggleBtn").addEventListener("click", () => {
//     cycleNextTheme();
//   });

//   document.getElementById("togglePassVisibility").addEventListener("click", () => {
//     const input = document.getElementById("passcodeInput");
//     input.type = input.type === "password" ? "text" : "password";
//   });

//   document.getElementById("unlockForm").addEventListener("submit", handleUnlockSubmit);
//   document.getElementById("lockBtn").addEventListener("click", lockVault);
//   document.getElementById("modalCloseBtn").addEventListener("click", closeModal);
//   document.getElementById("boxModal").addEventListener("click", (e) => {
//     if (e.target.id === "boxModal") closeModal();
//   });
// });

// // Web Crypto PBKDF2 + AES-GCM decryption
// async function decryptVaultData(passcode, vaultObj) {
//   const enc = new TextEncoder();
//   const dec = new TextDecoder();

//   const salt = Uint8Array.from(atob(vaultObj.salt), c => c.charCodeAt(0));
//   const iv = Uint8Array.from(atob(vaultObj.iv), c => c.charCodeAt(0));
//   const ciphertext = Uint8Array.from(atob(vaultObj.ciphertext), c => c.charCodeAt(0));

//   const keyMaterial = await window.crypto.subtle.importKey(
//     "raw",
//     enc.encode(passcode),
//     { name: "PBKDF2" },
//     false,
//     ["deriveKey"]
//   );

//   const key = await window.crypto.subtle.deriveKey(
//     {
//       name: "PBKDF2",
//       salt: salt,
//       iterations: 120000,
//       hash: "SHA-256"
//     },
//     keyMaterial,
//     { name: "AES-GCM", length: 256 },
//     false,
//     ["decrypt"]
//   );

//   const decryptedBuffer = await window.crypto.subtle.decrypt(
//     { name: "AES-GCM", iv: iv },
//     key,
//     ciphertext
//   );

//   return JSON.parse(dec.decode(decryptedBuffer));
// }

// function buildDemoBoxes() {
//   const types = ["note", "photo", "audio", "coupon", "riddle", "link"];
//   return Array.from({ length: 24 }, (_, i) => {
//     const num = i + 1;
//     const type = num === 24 ? "note" : types[i % types.length];
//     return {
//       id: num,
//       type,
//       teaser: num === 24 ? "The Grand Finale" : `Surprise #${num}`,
//       title: num === 24 ? "Happy 24th Birthday!" : `Box #${num} Sample`,
//       message:
//         "This is a sample placeholder box. Open creator.html on your laptop to fill in all 24 boxes with your personal notes, photos, voice notes, riddles, and coupons, then export your encrypted-data.js file!",
//       mediaDataUrl: "",
//       couponLabel: "Redeem 1 Movie Night Pick",
//       riddleQuestion: "Demo Riddle: What number birthday is this?",
//       riddleAnswer: "24",
//       linkUrl: "https://github.com",
//       linkLabel: "Open Special Link"
//     };
//   });
// }

// async function handleUnlockSubmit(e) {
//   e.preventDefault();
//   const passcode = document.getElementById("passcodeInput").value.trim();
//   const errorEl = document.getElementById("gateError");
//   errorEl.classList.add("hidden");

//   try {
//     if (ENCRYPTED_VAULT.isDemoPlaceholder) {
//       if (passcode !== "24birthday") throw new Error("Wrong demo password");
//       decryptedPayload = {
//         heroTitle: "24 Boxes for Your 24th",
//         heroDesc: "Every box holds something different. Open them in any order you like.",
//         boxes: buildDemoBoxes()
//       };
//     } else {
//       decryptedPayload = await decryptVaultData(passcode, ENCRYPTED_VAULT);
//     }

//     document.getElementById("passcodeInput").value = "";
//     showCalendarView();
//     launchConfetti();
//   } catch (err) {
//     errorEl.classList.remove("hidden");
//   }
// }

// function showCalendarView() {
//   document.getElementById("gateView").classList.add("hidden");
//   document.getElementById("calendarView").classList.remove("hidden");
//   document.getElementById("lockBtn").classList.remove("hidden");

//   if (decryptedPayload.heroTitle) {
//     document.getElementById("heroTitle").textContent = decryptedPayload.heroTitle;
//   }
//   if (decryptedPayload.heroDesc) {
//     document.getElementById("heroDesc").textContent = decryptedPayload.heroDesc;
//   }

//   renderGrid();
//   updateStats();
// }

// function lockVault() {
//   decryptedPayload = null;
//   document.getElementById("calendarView").classList.add("hidden");
//   document.getElementById("lockBtn").classList.add("hidden");
//   document.getElementById("gateView").classList.remove("hidden");
// }

// function getTypeLabel(type) {
//   const map = {
//     note: "✉ Note",
//     photo: "📸 Photo",
//     audio: "🎧 Audio",
//     coupon: "🎟 Voucher",
//     riddle: "🔐 Riddle",
//     link: "🔗 Link"
//   };
//   return map[type] || "✦ Surprise";
// }

// function renderGrid() {
//   const grid = document.getElementById("boxesGrid");
//   grid.innerHTML = "";

//   decryptedPayload.boxes.forEach((box) => {
//     const isOpened = openedBoxes.has(box.id);
//     const tile = document.createElement("button");
//     tile.type = "button";
//     tile.className = `box-tile ${isOpened ? "opened" : ""} ${box.id === 24 ? "featured-24" : ""}`;

//     const numFormatted = String(box.id).padStart(2, "0");
//     tile.innerHTML = `
//       <div class="box-top-row">
//         <span class="box-number">${numFormatted}</span>
//         <span class="box-status-dot">${isOpened ? "✓" : "✦"}</span>
//       </div>
//       <div class="box-bottom-row">
//         <span class="box-type-pill">${getTypeLabel(box.type)}</span>
//         <div class="box-teaser">${escapeHtml(box.teaser || box.title || `Box ${numFormatted}`)}</div>
//       </div>
//     `;

//     tile.addEventListener("click", () => openBoxModal(box));
//     grid.appendChild(tile);
//   });
// }

// function openBoxModal(box) {
//   const modal = document.getElementById("boxModal");
//   const modalCard = modal.querySelector(".modal-card");
//   const riddleGate = document.getElementById("riddleGate");
//   const modalBody = document.getElementById("modalBody");

//   // Auto-expand modal width when displaying a photo
//   modalCard.classList.toggle("has-photo", box.type === "photo" && Boolean(box.mediaDataUrl));

//   document.getElementById("modalBoxNum").textContent = `BOX #${String(box.id).padStart(2, "0")}`;
//   document.getElementById("modalTypeTag").textContent = getTypeLabel(box.type);

//   // Always show the riddle every time this box is opened
//   if (box.type === "riddle") {
//     riddleGate.classList.remove("hidden");
//     modalBody.classList.add("hidden");
//     document.getElementById("riddleTitle").textContent = box.title || "Secret Riddle";
//     document.getElementById("riddlePrompt").textContent = box.riddleQuestion || "Answer to unlock:";
//     document.getElementById("riddleAnswerInput").value = "";
//     document.getElementById("riddleError").classList.add("hidden");

//     const riddleForm = document.getElementById("riddleForm");
//     riddleForm.onsubmit = (e) => {
//       e.preventDefault();
//       const guess = document.getElementById("riddleAnswerInput").value.trim().toLowerCase();
//       const expected = (box.riddleAnswer || "").trim().toLowerCase();
//       if (guess === expected) {
//         launchConfetti();
//         renderRevealedContent(box);
//       } else {
//         document.getElementById("riddleError").classList.remove("hidden");
//       }
//     };
//   } else {
//     renderRevealedContent(box);
//   }

//   modal.classList.remove("hidden");
// }

// function renderRevealedContent(box) {
//   document.getElementById("riddleGate").classList.add("hidden");
//   document.getElementById("modalBody").classList.remove("hidden");

//   if (!openedBoxes.has(box.id)) {
//     openedBoxes.add(box.id);
//     localStorage.setItem(STORAGE_OPENED_KEY, JSON.stringify([...openedBoxes]));
//     if (box.id === 24) launchConfetti();
//     renderGrid();
//     updateStats();
//   }

//   document.getElementById("modalTitle").textContent = box.title || `Box #${box.id}`;
//   document.getElementById("modalMessage").textContent = box.message || "";

//   const mediaSlot = document.getElementById("modalMediaSlot");
//   const actionSlot = document.getElementById("modalActionSlot");
//   mediaSlot.innerHTML = "";
//   actionSlot.innerHTML = "";

//   if (box.type === "photo" && box.mediaDataUrl) {
//     const img = document.createElement("img");
//     img.src = box.mediaDataUrl;
//     img.alt = box.title || "Birthday memory";
//     mediaSlot.appendChild(img);
//   }

//   if (box.type === "audio" && box.mediaDataUrl) {
//     const audio = document.createElement("audio");
//     audio.controls = true;
//     audio.src = box.mediaDataUrl;
//     mediaSlot.appendChild(audio);
//   }

//   if (box.type === "coupon") {
//     const isClaimed = claimedCoupons.has(box.id);
//     const ticket = document.createElement("div");
//     ticket.className = `coupon-ticket ${isClaimed ? "claimed" : ""}`;
//     ticket.innerHTML = `
//       <div style="font-weight:700; font-size:1.1rem; margin-bottom:0.65rem;">
//         🎟 ${escapeHtml(box.couponLabel || "Birthday Voucher")}
//       </div>
//       <button type="button" class="primary-btn" id="claimCouponBtn">
//         ${isClaimed ? "✓ Claimed & Saved" : "Claim This Voucher"}
//       </button>
//     `;
//     actionSlot.appendChild(ticket);

//     document.getElementById("claimCouponBtn").addEventListener("click", () => {
//       claimedCoupons.add(box.id);
//       localStorage.setItem(STORAGE_CLAIMED_KEY, JSON.stringify([...claimedCoupons]));
//       updateStats();
//       renderRevealedContent(box);
//       launchConfetti();
//     });
//   }

//   if (box.type === "link" && box.linkUrl) {
//     const linkBtn = document.createElement("a");
//     linkBtn.href = box.linkUrl;
//     linkBtn.target = "_blank";
//     linkBtn.rel = "noopener noreferrer";
//     linkBtn.className = "primary-btn";
//     linkBtn.style.display = "inline-block";
//     linkBtn.style.textDecoration = "none";
//     linkBtn.textContent = box.linkLabel || "Open Surprise Link ↗";
//     actionSlot.appendChild(linkBtn);
//   }
// }

// function closeModal() {
//   document.getElementById("boxModal").classList.add("hidden");
//   const audio = document.querySelector("#modalMediaSlot audio");
//   if (audio) audio.pause();
// }

// function updateStats() {
//   document.getElementById("openedCount").textContent = openedBoxes.size;
//   document.getElementById("redeemedCount").textContent = claimedCoupons.size;
// }

// function escapeHtml(str) {
//   return String(str)
//     .replace(/&/g, "&amp;")
//     .replace(/</g, "&lt;")
//     .replace(/>/g, "&gt;")
//     .replace(/"/g, "&quot;");
// }

// // Lightweight Confetti Celebration
// function launchConfetti() {
//   const canvas = document.getElementById("confettiCanvas");
//   const ctx = canvas.getContext("2d");
//   canvas.width = window.innerWidth;
//   canvas.height = window.innerHeight;

//   const colors = ["#f5c451", "#ffffff", "#ef4444", "#38ef7d", "#3b82f6"];
//   const pieces = Array.from({ length: 85 }, () => ({
//     x: Math.random() * canvas.width,
//     y: Math.random() * canvas.height - canvas.height,
//     w: Math.random() * 9 + 5,
//     h: Math.random() * 5 + 4,
//     color: colors[Math.floor(Math.random() * colors.length)],
//     vy: Math.random() * 3.5 + 2.2,
//     vx: (Math.random() - 0.5) * 2.2,
//     rot: Math.random() * 360
//   }));

//   let frame = 0;
//   function animate() {
//     ctx.clearRect(0, 0, canvas.width, canvas.height);
//     pieces.forEach((p) => {
//       p.x += p.vx;
//       p.y += p.vy;
//       p.rot += 4;
//       ctx.save();
//       ctx.translate(p.x, p.y);
//       ctx.rotate((p.rot * Math.PI) / 180);
//       ctx.fillStyle = p.color;
//       ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
//       ctx.restore();
//     });
//     frame++;
//     if (frame < 130) {
//       requestAnimationFrame(animate);
//     } else {
//       ctx.clearRect(0, 0, canvas.width, canvas.height);
//     }
//   }
//   animate();
// }
// Client-side AES-GCM Decryption & Interactive 24-Box Calendar Engine

const STORAGE_OPENED_KEY = "bday24_opened_boxes";
const STORAGE_CLAIMED_KEY = "bday24_claimed_coupons";

let decryptedPayload = null;
let openedBoxes = new Set(JSON.parse(localStorage.getItem(STORAGE_OPENED_KEY) || "[]"));
let claimedCoupons = new Set(JSON.parse(localStorage.getItem(STORAGE_CLAIMED_KEY) || "[]"));

// Initialize random theme on every page load
document.addEventListener("DOMContentLoaded", () => {
  pickRandomTheme();

  if (typeof ENCRYPTED_VAULT !== "undefined" && ENCRYPTED_VAULT.hint) {
    document.getElementById("gateHint").textContent = ENCRYPTED_VAULT.hint;
  }

  document.getElementById("themeToggleBtn").addEventListener("click", () => {
    cycleNextTheme();
  });

  document.getElementById("togglePassVisibility").addEventListener("click", () => {
    const input = document.getElementById("passcodeInput");
    input.type = input.type === "password" ? "text" : "password";
  });

  document.getElementById("unlockForm").addEventListener("submit", handleUnlockSubmit);
  document.getElementById("lockBtn").addEventListener("click", lockVault);
  document.getElementById("modalCloseBtn").addEventListener("click", closeModal);
  document.getElementById("boxModal").addEventListener("click", (e) => {
    if (e.target.id === "boxModal") closeModal();
  });
});

// Web Crypto PBKDF2 + AES-GCM decryption
async function decryptVaultData(passcode, vaultObj) {
  const enc = new TextEncoder();
  const dec = new TextDecoder();

  const salt = Uint8Array.from(atob(vaultObj.salt), c => c.charCodeAt(0));
  const iv = Uint8Array.from(atob(vaultObj.iv), c => c.charCodeAt(0));
  const ciphertext = Uint8Array.from(atob(vaultObj.ciphertext), c => c.charCodeAt(0));

  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    enc.encode(passcode),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );

  const key = await window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt,
      iterations: 120000,
      hash: "SHA-256"
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"]
  );

  const decryptedBuffer = await window.crypto.subtle.decrypt(
    { name: "AES-GCM", iv: iv },
    key,
    ciphertext
  );

  return JSON.parse(dec.decode(decryptedBuffer));
}

function buildDemoBoxes() {
  const types = ["note", "photo", "audio", "coupon", "riddle", "link"];
  return Array.from({ length: 24 }, (_, i) => {
    const num = i + 1;
    const type = num === 24 ? "note" : types[i % types.length];
    return {
      id: num,
      type,
      boxTheme: "",
      teaser: num === 19 ? "The Year We Met ★" : num === 24 ? "The Grand Finale" : `Surprise #${num}`,
      title: num === 19 ? "Year 19: Where It Started" : num === 24 ? "Happy 24th Birthday!" : `Box #${num} Sample`,
      message:
        "This is a sample placeholder box. Open creator.html on your laptop to fill in all 24 boxes with your personal notes, photos, voice notes, riddles, and coupons, then export your encrypted-data.js file!",
      mediaDataUrl: "",
      couponLabel: "Redeem 1 Movie Night Pick",
      riddleQuestion: "Demo Riddle: What number birthday is this?",
      riddleAnswer: "24",
      linkUrl: "https://github.com",
      linkLabel: "Open Special Link"
    };
  });
}

async function handleUnlockSubmit(e) {
  e.preventDefault();
  const passcode = document.getElementById("passcodeInput").value.trim();
  const errorEl = document.getElementById("gateError");
  errorEl.classList.add("hidden");

  try {
    if (ENCRYPTED_VAULT.isDemoPlaceholder) {
      if (passcode !== "24birthday") throw new Error("Wrong demo password");
      decryptedPayload = {
        heroTitle: "24 Boxes for Your 24th",
        heroDesc: "Every box holds something different. Open them in any order you like.",
        boxes: buildDemoBoxes()
      };
    } else {
      decryptedPayload = await decryptVaultData(passcode, ENCRYPTED_VAULT);
    }

    document.getElementById("passcodeInput").value = "";
    showCalendarView();
    launchConfetti();
  } catch (err) {
    errorEl.classList.remove("hidden");
  }
}

function showCalendarView() {
  document.getElementById("gateView").classList.add("hidden");
  document.getElementById("calendarView").classList.remove("hidden");
  document.getElementById("lockBtn").classList.remove("hidden");

  if (decryptedPayload.heroTitle) {
    document.getElementById("heroTitle").textContent = decryptedPayload.heroTitle;
  }
  if (decryptedPayload.heroDesc) {
    document.getElementById("heroDesc").textContent = decryptedPayload.heroDesc;
  }

  renderGrid();
  updateStats();
}

function lockVault() {
  decryptedPayload = null;
  document.getElementById("calendarView").classList.add("hidden");
  document.getElementById("lockBtn").classList.add("hidden");
  document.getElementById("gateView").classList.remove("hidden");
}

function getTypeLabel(type) {
  const map = {
    note: "✉ Note",
    photo: "📸 Photo",
    audio: "🎧 Audio",
    coupon: "🎟 Voucher",
    riddle: "🔐 Riddle",
    link: "🔗 Link"
  };
  return map[type] || "✦ Surprise";
}

function getClubBadge(themeKey) {
  const labels = {
    arsenal: "🔴 ARS",
    realmadrid: "⚪ RMA",
    fifa: "🎮 EA FC",
    onepiece: "🏴‍☠️ OP"
  };
  return labels[themeKey] || "";
}

function renderGrid() {
  const grid = document.getElementById("boxesGrid");
  grid.innerHTML = "";

  decryptedPayload.boxes.forEach((box) => {
    const isOpened = openedBoxes.has(box.id);
    const tile = document.createElement("button");
    tile.type = "button";

    const themeClass = box.boxTheme ? `box-theme-${box.boxTheme}` : "";
    const specialClass =
      box.id === 19 ? "milestone-19" :
      box.id === 24 ? "featured-24" : "";

    tile.className = `box-tile ${isOpened ? "opened" : ""} ${specialClass} ${themeClass}`.trim();

    const numFormatted = String(box.id).padStart(2, "0");
    const themeBadge = box.boxTheme
      ? `<span class="box-club-tag">${getClubBadge(box.boxTheme)}</span>`
      : "";

    tile.innerHTML = `
      <div class="box-top-row">
        <span class="box-number">${numFormatted}</span>
        <span class="box-status-dot">${box.id === 19 ? "★" : isOpened ? "✓" : "✦"}</span>
      </div>
      <div class="box-bottom-row">
        <div class="box-pills-row">
          <span class="box-type-pill">${getTypeLabel(box.type)}</span>
          ${themeBadge}
        </div>
        <div class="box-teaser">${escapeHtml(box.teaser || box.title || `Box ${numFormatted}`)}</div>
      </div>
    `;

    tile.addEventListener("click", () => openBoxModal(box));
    grid.appendChild(tile);
  });
}

function openBoxModal(box) {
  const modal = document.getElementById("boxModal");
  const modalCard = modal.querySelector(".modal-card");
  const riddleGate = document.getElementById("riddleGate");
  const modalBody = document.getElementById("modalBody");

  // Auto-expand modal width when displaying a photo
  modalCard.classList.toggle("has-photo", box.type === "photo" && Boolean(box.mediaDataUrl));

  document.getElementById("modalBoxNum").textContent = `BOX #${String(box.id).padStart(2, "0")}`;
  document.getElementById("modalTypeTag").textContent = getTypeLabel(box.type);

  // Always show the riddle every time this box is opened
  if (box.type === "riddle") {
    riddleGate.classList.remove("hidden");
    modalBody.classList.add("hidden");
    document.getElementById("riddleTitle").textContent = box.title || "Secret Riddle";
    document.getElementById("riddlePrompt").textContent = box.riddleQuestion || "Answer to unlock:";
    document.getElementById("riddleAnswerInput").value = "";
    document.getElementById("riddleError").classList.add("hidden");

    const riddleForm = document.getElementById("riddleForm");
    riddleForm.onsubmit = (e) => {
      e.preventDefault();
      const guess = document.getElementById("riddleAnswerInput").value.trim().toLowerCase();
      const expected = (box.riddleAnswer || "").trim().toLowerCase();
      if (guess === expected) {
        launchConfetti();
        renderRevealedContent(box);
      } else {
        document.getElementById("riddleError").classList.remove("hidden");
      }
    };
  } else {
    renderRevealedContent(box);
  }

  modal.classList.remove("hidden");
}

function renderRevealedContent(box) {
  document.getElementById("riddleGate").classList.add("hidden");
  document.getElementById("modalBody").classList.remove("hidden");

  if (!openedBoxes.has(box.id)) {
    openedBoxes.add(box.id);
    localStorage.setItem(STORAGE_OPENED_KEY, JSON.stringify([...openedBoxes]));
    if (box.id === 19 || box.id === 24) launchConfetti();
    renderGrid();
    updateStats();
  }

  document.getElementById("modalTitle").textContent = box.title || `Box #${box.id}`;
  document.getElementById("modalMessage").textContent = box.message || "";

  const mediaSlot = document.getElementById("modalMediaSlot");
  const actionSlot = document.getElementById("modalActionSlot");
  mediaSlot.innerHTML = "";
  actionSlot.innerHTML = "";

  if (box.type === "photo" && box.mediaDataUrl) {
    const img = document.createElement("img");
    img.src = box.mediaDataUrl;
    img.alt = box.title || "Birthday memory";
    mediaSlot.appendChild(img);
  }

  if (box.type === "audio" && box.mediaDataUrl) {
    const audio = document.createElement("audio");
    audio.controls = true;
    audio.src = box.mediaDataUrl;
    mediaSlot.appendChild(audio);
  }

  if (box.type === "coupon") {
    const isClaimed = claimedCoupons.has(box.id);
    const ticket = document.createElement("div");
    ticket.className = `coupon-ticket ${isClaimed ? "claimed" : ""}`;
    ticket.innerHTML = `
      <div style="font-weight:700; font-size:1.1rem; margin-bottom:0.65rem;">
        🎟 ${escapeHtml(box.couponLabel || "Birthday Voucher")}
      </div>
      <button type="button" class="primary-btn" id="claimCouponBtn">
        ${isClaimed ? "✓ Claimed & Saved" : "Claim This Voucher"}
      </button>
    `;
    actionSlot.appendChild(ticket);

    document.getElementById("claimCouponBtn").addEventListener("click", () => {
      claimedCoupons.add(box.id);
      localStorage.setItem(STORAGE_CLAIMED_KEY, JSON.stringify([...claimedCoupons]));
      updateStats();
      renderRevealedContent(box);
      launchConfetti();
    });
  }

  if (box.type === "link" && box.linkUrl) {
    const linkBtn = document.createElement("a");
    linkBtn.href = box.linkUrl;
    linkBtn.target = "_blank";
    linkBtn.rel = "noopener noreferrer";
    linkBtn.className = "primary-btn";
    linkBtn.style.display = "inline-block";
    linkBtn.style.textDecoration = "none";
    linkBtn.textContent = box.linkLabel || "Open Surprise Link ↗";
    actionSlot.appendChild(linkBtn);
  }
}

function closeModal() {
  document.getElementById("boxModal").classList.add("hidden");
  const audio = document.querySelector("#modalMediaSlot audio");
  if (audio) audio.pause();
}

function updateStats() {
  document.getElementById("openedCount").textContent = openedBoxes.size;
  document.getElementById("redeemedCount").textContent = claimedCoupons.size;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Lightweight Confetti Celebration
function launchConfetti() {
  const canvas = document.getElementById("confettiCanvas");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ["#f5c451", "#ffffff", "#ef4444", "#38ef7d", "#3b82f6"];
  const pieces = Array.from({ length: 85 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height - canvas.height,
    w: Math.random() * 9 + 5,
    h: Math.random() * 5 + 4,
    color: colors[Math.floor(Math.random() * colors.length)],
    vy: Math.random() * 3.5 + 2.2,
    vx: (Math.random() - 0.5) * 2.2,
    rot: Math.random() * 360
  }));

  let frame = 0;
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += 4;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    frame++;
    if (frame < 130) {
      requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  animate();
}
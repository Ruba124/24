// Curated Theme Pool — randomly selected on every load, plus manual toggle!
const THEMES = [

  {
    id: "realmadrid",
    name: "Real Madrid",
    emblem: "assets/themes/realmadrid-emblem.png",
    bgImage: "assets/themes/realmadrid-bg.jpg",
    kicker: "HALA MADRID • BERNABÉU EDITION",
    subtitle: "24 championship boxes waiting on the pitch. Enter the secret passcode to kick off."
  },
  {
    id: "arsenal",
    name: "Arsenal FC",
    emblem: "assets/themes/arsenal-emblem.png",
    bgImage: "assets/themes/arsenal-bg.jpg",
    kicker: "NORTH LONDON • GUNNERS 24",
    subtitle: "24 matchday boxes waiting inside. Enter the secret passcode to enter the stadium."
  },
  {
    id: "fifa",
    name: "EA FC Ultimate 24",
    emblem: "assets/themes/cros.webp",
    bgImage: "assets/themes/fifa-bg.jpg",
    kicker: "99 OVR BIRTHDAY ICON PACK",
    subtitle: "24 Ultimate Team player-pick boxes waiting inside. Enter the secret passcode to open your walkout."
  },
  {
    id: "onepiece",
    name: "Grand Line",
    emblem: "assets/themes/onepiece-emblem.jpg",
    bgImage: "assets/themes/OIP.webp",
    kicker: "GRAND LINE LOG POSE • 24 CHESTS",
    subtitle: "24 treasure chests waiting across the Grand Line. Enter the secret passcode to set sail."
  }
];

function applyTheme(themeId) {
  const theme = THEMES.find(t => t.id === themeId) || THEMES[0];
  document.documentElement.setAttribute("data-theme", theme.id);
  document.documentElement.style.setProperty("--bg-image", `url('${theme.bgImage}')`);

  const navCrest = document.getElementById("navCrest");
  const gateCrest = document.getElementById("gateCrestImg");
  const heroCrest = document.getElementById("heroCrestImg");
  const labelEl = document.getElementById("themeLabel");
  const toggleTextEl = document.getElementById("themeToggleText");
  const gateTagEl = document.getElementById("gateThemeTag");
  const kickerEl = document.getElementById("heroKicker");
  const gateSubEl = document.getElementById("gateSubtitle");

  if (navCrest) navCrest.src = theme.emblem;
  if (gateCrest) gateCrest.src = theme.emblem;
  if (heroCrest) heroCrest.src = theme.emblem;
  if (labelEl) labelEl.textContent = theme.name;
  if (toggleTextEl) toggleTextEl.textContent = theme.name;
  if (gateTagEl) gateTagEl.textContent = theme.kicker;
  if (kickerEl) kickerEl.textContent = theme.kicker;
  if (gateSubEl) gateSubEl.textContent = theme.subtitle;

  return theme;
}

function pickRandomTheme() {
  const idx = Math.floor(Math.random() * THEMES.length);
  return applyTheme(THEMES[idx].id);
}

function cycleNextTheme() {
  const currentId = document.documentElement.getAttribute("data-theme");
  const currentIdx = THEMES.findIndex(t => t.id === currentId);
  const nextTheme = THEMES[(currentIdx + 1) % THEMES.length];
  return applyTheme(nextTheme.id);
}
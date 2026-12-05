import './style.css';
import { cosyAudio } from './audio';
import { mountEncounterCard } from './encounters';
import { ENCOUNTERS, LANDMARKS, STREET_ZONES, WORLD_LENGTH, renderPortraitSvg } from './story';
import type { EncounterDef, FloatingNote, ItemId } from './types';
import { WarsawWorldRenderer } from './world';

const app = document.querySelector<HTMLElement>('#app');
if (app === null) throw new Error('Missing #app in index.html');

const ITEM_ORDER: { id: ItemId; emoji: string; label: string }[] = [
  { id: 'paczki', emoji: '🍩', label: 'Pączki' },
  { id: 'book', emoji: '📖', label: 'Book' },
  { id: 'ribbon', emoji: '🎀', label: 'Ribbon' },
  { id: 'lantern', emoji: '🏮', label: 'Lantern' },
  { id: 'carp', emoji: '🐟', label: 'Pan Karp' },
  { id: 'grzaniec', emoji: '🍷', label: 'Grzaniec' },
];

app.innerHTML = `
  <canvas class="world-canvas" aria-label="Warsaw Christmas Bicycle Journey"></canvas>

  <header class="hud-top">
    <div class="route-card">
      <div class="route-header">
        <div>
          <div class="street-title" id="street-title">ul. Nowy Świat</div>
          <div class="street-sub" id="street-sub">Golden arches & warm bakeries</div>
        </div>
        <div class="quest-pill" id="quest-pill">🐟 Quest: Find a Christmas Carp</div>
      </div>
      <div class="route-track" aria-label="Route progress">
        <div class="route-line"><div class="route-fill" id="route-fill"></div></div>
        <span class="route-pelican-dot" id="route-pelican">🚲</span>
      </div>
    </div>
    <div class="landmark-banner" id="landmark-banner">📍 Palma na Rondzie de Gaulle’a</div>
  </header>

  <footer class="hud-bottom">
    <button type="button" class="interact-prompt" id="interact-prompt" hidden></button>
    <div class="control-dock">
      <div class="pedal-controls">
        <button type="button" class="hud-btn" id="btn-left" aria-label="Pedal left">← Left</button>
        <button type="button" class="hud-btn" id="btn-right" aria-label="Pedal right">Right →</button>
        <button type="button" class="hud-btn bell-btn" id="btn-bell" title="Ring bike bell (Space / B)">🔔 Bell</button>
        <button type="button" class="hud-btn" id="btn-audio" aria-label="Toggle cosy sound">🔊 Sound</button>
      </div>
      <div class="basket-strip" id="basket-strip">
        <span class="basket-label">Basket:</span>
      </div>
    </div>
  </footer>

  <div class="overlay-backdrop" id="modal-backdrop">
    <div id="modal-slot"></div>
  </div>
`;

const canvas = app.querySelector<HTMLCanvasElement>('.world-canvas')!;
const ctx = canvas.getContext('2d')!;
const streetTitleEl = app.querySelector<HTMLElement>('#street-title')!;
const streetSubEl = app.querySelector<HTMLElement>('#street-sub')!;
const questPillEl = app.querySelector<HTMLElement>('#quest-pill')!;
const routeTrackEl = app.querySelector<HTMLElement>('.route-track')!;
const routeFillEl = app.querySelector<HTMLElement>('#route-fill')!;
const routePelicanEl = app.querySelector<HTMLElement>('#route-pelican')!;
const landmarkBannerEl = app.querySelector<HTMLElement>('#landmark-banner')!;
const interactPromptEl = app.querySelector<HTMLButtonElement>('#interact-prompt')!;
const basketStripEl = app.querySelector<HTMLElement>('#basket-strip')!;
const modalBackdropEl = app.querySelector<HTMLElement>('#modal-backdrop')!;
const modalSlotEl = app.querySelector<HTMLElement>('#modal-slot')!;

const btnLeft = app.querySelector<HTMLButtonElement>('#btn-left')!;
const btnRight = app.querySelector<HTMLButtonElement>('#btn-right')!;
const btnBell = app.querySelector<HTMLButtonElement>('#btn-bell')!;
const btnAudio = app.querySelector<HTMLButtonElement>('#btn-audio')!;

// Populate route stop dots
const stopDots = new Map<string, HTMLElement>();
for (const enc of ENCOUNTERS) {
  const dot = document.createElement('span');
  dot.className = `route-stop${enc.id === 'plac-stefan' ? ' tree' : ''}`;
  dot.style.position = 'absolute';
  dot.style.left = `${(enc.x / WORLD_LENGTH) * 100}%`;
  dot.style.transform = 'translateX(-50%)';
  dot.title = `${enc.npcName} — ${enc.locationLabel}`;
  routeTrackEl.append(dot);
  stopDots.set(enc.id, dot);
}

const world = new WarsawWorldRenderer();

let pelicanX = 210;
let velocity = 0;
let facing: 1 | -1 = 1;
let wheelAngle = 0;
let pedalPhase = 0;
let elapsedTime = 0;
let bellRingTimer = 0;
let gameStarted = false;
let finaleActive = false;

const completedIds = new Set<string>();
const collectedItems = new Set<ItemId>();
const autoTriggeredIds = new Set<string>();
const floatingNotes: FloatingNote[] = [];

let activeEncounter: EncounterDef | null = null;
let nearestEncounter: EncounterDef | null = null;

const keys = {
  left: false,
  right: false,
};

function spawnFloatingNote(text: string, x: number, y: number, color = '#ffe588'): void {
  floatingNotes.push({
    x,
    y,
    vy: -28,
    text,
    life: 1.5,
    maxLife: 1.5,
    color,
  });
}

function ringBell(): void {
  cosyAudio.unlockAndStart();
  cosyAudio.playBikeBell();
  bellRingTimer = 0.55;
  const groundY = Math.round(window.innerHeight * 0.74);
  spawnFloatingNote('♪ Ding-ding!', pelicanX + facing * 14, groundY - 78, '#ffe78f');
}

function renderBasket(): void {
  const label = '<span class="basket-label">Basket:</span>';
  const slots = ITEM_ORDER.map((it) => {
    const filled = collectedItems.has(it.id);
    return `<span class="basket-slot${filled ? ' filled' : ''}" title="${it.label}">${it.emoji}${filled ? ` ${it.label}` : ''}</span>`;
  }).join('');
  basketStripEl.innerHTML = label + slots;

  if (finaleActive) {
    questPillEl.textContent = '🎄 Toasting Grzaniec with Pan Karp!';
    questPillEl.classList.add('has-carp');
  } else if (collectedItems.has('carp')) {
    questPillEl.textContent = '🐟 Pan Karp in basket! Ride to Plac Zamkowy';
    questPillEl.classList.add('has-carp');
  } else {
    questPillEl.textContent = `🐟 Quest: Find a Christmas Carp (${completedIds.size}/6)`;
    questPillEl.classList.remove('has-carp');
  }

  for (const enc of ENCOUNTERS) {
    const dot = stopDots.get(enc.id);
    if (dot) dot.classList.toggle('done', completedIds.has(enc.id));
  }
}

function showWelcomeModal(): void {
  modalBackdropEl.hidden = false;
  modalSlotEl.innerHTML = `
    <div class="cosy-card welcome-card">
      <span class="welcome-badge">Day 5 · Advent of AI Slop</span>
      <h1>Pelican on a Bike</h1>
      <p class="welcome-lead">
        Bundle up in your red knitted scarf! Cycle through snowy, fairy-lit Warsaw —
        chatting with friendly locals, answering questions, lending a wing with festive errands,
        and finding a friendly <strong>Christmas carp</strong> to share warm mulled wine under the
        <strong>Plac Zamkowy</strong> tree.
      </p>
      <div class="route-preview-pills">
        <span>🌴 ul. Nowy Świat</span>
        <span>✨ ul. Krakowskie Przedmieście</span>
        <span>🎄 Plac Zamkowy</span>
      </div>
      <p class="controls-hint">
        <strong>Controls:</strong> Arrow keys or <code>A</code> / <code>D</code> (or on-screen buttons) to pedal ·
        <code>Space</code> or <code>B</code> to ring your bell · Locals wave & stop you as you ride past!
      </p>
      <button type="button" class="btn-primary" id="start-ride-btn">Start Cycling Through Warsaw →</button>
    </div>
  `;
  modalSlotEl.querySelector('#start-ride-btn')?.addEventListener('click', () => {
    cosyAudio.unlockAndStart();
    cosyAudio.playBikeBell();
    gameStarted = true;
    modalBackdropEl.hidden = true;
    modalSlotEl.innerHTML = '';
    const groundY = Math.round(window.innerHeight * 0.74);
    spawnFloatingNote('Wesołych Świąt! 🚲', pelicanX, groundY - 82);
  });
}

function showFinalePostcard(): void {
  cosyAudio.playFinale();
  modalBackdropEl.hidden = false;
  modalSlotEl.innerHTML = `
    <div class="cosy-card finale-card">
      <span class="welcome-badge">Plac Zamkowy · Friendship Toast</span>
      <div class="finale-cheers">
        <span>🧣🦢</span>
        <span>🍷✨🍷</span>
        <div class="mini-carp-portrait" style="width:58px;height:58px;">${renderPortraitSvg('carp')}</div>
      </div>
      <h1>Warm Grzaniec Under the Tree!</h1>
      <p class="welcome-lead">
        Beside the glowing Royal Castle and towering Plac Zamkowy Christmas tree, Pelican and
        <strong>Pan Karp</strong> clink steaming mugs of cinnamon-and-orange mulled wine.
        Snowflakes drift softly over Warsaw — and a lonely Christmas Eve turns into the cosiest friendship in town.
      </p>
      <div class="card-actions" style="justify-content:center;">
        <button type="button" class="btn-secondary" id="keep-exploring-btn">Keep Exploring Warsaw 🚲</button>
        <button type="button" class="btn-primary" id="play-again-btn">Ride Again from Nowy Świat</button>
      </div>
    </div>
  `;
  modalSlotEl.querySelector('#keep-exploring-btn')?.addEventListener('click', () => {
    cosyAudio.playClick();
    modalBackdropEl.hidden = true;
    modalSlotEl.innerHTML = '';
  });
  modalSlotEl.querySelector('#play-again-btn')?.addEventListener('click', () => {
    cosyAudio.playClick();
    resetGame();
  });
}

function resetGame(): void {
  pelicanX = 210;
  velocity = 0;
  facing = 1;
  finaleActive = false;
  completedIds.clear();
  collectedItems.clear();
  autoTriggeredIds.clear();
  activeEncounter = null;
  modalBackdropEl.hidden = true;
  modalSlotEl.innerHTML = '';
  renderBasket();
}

function openEncounter(enc: EncounterDef): void {
  activeEncounter = enc;
  velocity = 0;
  keys.left = false;
  keys.right = false;
  modalBackdropEl.hidden = false;

  mountEncounterCard(
    modalSlotEl,
    enc,
    completedIds.has(enc.id),
    collectedItems.has('carp'),
    {
      onComplete: (doneEnc) => {
        completedIds.add(doneEnc.id);
        collectedItems.add(doneEnc.rewardItem.id);
        activeEncounter = null;
        modalBackdropEl.hidden = true;
        modalSlotEl.innerHTML = '';
        renderBasket();

        const groundY = Math.round(window.innerHeight * 0.74);
        spawnFloatingNote(
          `${doneEnc.rewardItem.emoji} ${doneEnc.rewardItem.name}!`,
          pelicanX,
          groundY - 88,
          '#b6f2c7',
        );

        if (doneEnc.id === 'plac-stefan') {
          finaleActive = true;
          renderBasket();
          window.setTimeout(showFinalePostcard, 650);
        }
      },
      onClose: () => {
        activeEncounter = null;
        modalBackdropEl.hidden = true;
        modalSlotEl.innerHTML = '';
      },
      onJumpToCarp: () => {
        activeEncounter = null;
        modalBackdropEl.hidden = true;
        modalSlotEl.innerHTML = '';
        pelicanX = 3680;
        facing = -1;
        autoTriggeredIds.delete('palace-halina');
      },
    },
  );
}

// Input listeners
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
  if ((e.key === ' ' || e.key === 'b' || e.key === 'B') && gameStarted && !activeEncounter) {
    e.preventDefault();
    ringBell();
  }
  if ((e.key === 'e' || e.key === 'E' || e.key === 'Enter') && gameStarted && !activeEncounter && nearestEncounter) {
    openEncounter(nearestEncounter);
  }
  if (e.key === 'Escape' && activeEncounter) {
    activeEncounter = null;
    modalBackdropEl.hidden = true;
    modalSlotEl.innerHTML = '';
  }
});

window.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
});

const bindHold = (btn: HTMLButtonElement, dir: 'left' | 'right'): void => {
  const start = (ev: Event) => {
    ev.preventDefault();
    cosyAudio.unlockAndStart();
    keys[dir] = true;
    btn.classList.add('is-pressed');
  };
  const end = () => {
    keys[dir] = false;
    btn.classList.remove('is-pressed');
  };
  btn.addEventListener('mousedown', start);
  btn.addEventListener('touchstart', start, { passive: false });
  window.addEventListener('mouseup', end);
  window.addEventListener('touchend', end);
  btn.addEventListener('mouseleave', end);
};

bindHold(btnLeft, 'left');
bindHold(btnRight, 'right');

btnBell.addEventListener('click', () => ringBell());
btnAudio.addEventListener('click', () => {
  cosyAudio.unlockAndStart();
  const muted = cosyAudio.toggleMute();
  btnAudio.textContent = muted ? '🔇 Muted' : '🔊 Sound';
});

interactPromptEl.addEventListener('click', () => {
  if (nearestEncounter && !activeEncounter) {
    cosyAudio.playClick();
    openEncounter(nearestEncounter);
  }
});

canvas.addEventListener('click', () => {
  if (gameStarted && nearestEncounter && !activeEncounter) {
    cosyAudio.playClick();
    openEncounter(nearestEncounter);
  }
});

function resizeCanvas(): void {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function updateHud(): void {
  const zone =
    STREET_ZONES.find((z) => pelicanX >= z.startX && pelicanX < z.endX) ?? STREET_ZONES[2]!;
  streetTitleEl.textContent = zone.name;
  streetSubEl.textContent = zone.subtitle;

  const pct = Math.max(0, Math.min(100, (pelicanX / WORLD_LENGTH) * 100));
  routeFillEl.style.width = `${pct}%`;
  routePelicanEl.style.left = `${pct}%`;

  let closestLm = LANDMARKS[0]!;
  let minLmDist = Infinity;
  for (const lm of LANDMARKS) {
    const d = Math.abs(lm.x - pelicanX);
    if (d < minLmDist) {
      minLmDist = d;
      closestLm = lm;
    }
  }
  landmarkBannerEl.textContent = `📍 ${closestLm.polishName}`;

  nearestEncounter = null;
  for (const enc of ENCOUNTERS) {
    if (Math.abs(enc.x - pelicanX) < 105) {
      nearestEncounter = enc;
      break;
    }
  }

  if (nearestEncounter && !activeEncounter && gameStarted) {
    const done = completedIds.has(nearestEncounter.id);
    interactPromptEl.hidden = false;
    interactPromptEl.textContent = done
      ? `💬 Chat again with ${nearestEncounter.npcName} [E]`
      : `👋 ${nearestEncounter.npcName} waves! Talk [E]`;
  } else {
    interactPromptEl.hidden = true;
  }
}

let lastFrame = performance.now();
function tick(now: number): void {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  elapsedTime += dt;

  if (bellRingTimer > 0) bellRingTimer = Math.max(0, bellRingTimer - dt);

  if (gameStarted && !activeEncounter) {
    const accel = 760;
    const maxSpeed = 275;
    if (keys.right) {
      velocity = Math.min(maxSpeed, velocity + accel * dt);
      facing = 1;
    } else if (keys.left) {
      velocity = Math.max(-maxSpeed, velocity - accel * dt);
      facing = -1;
    } else {
      velocity *= Math.pow(0.015, dt);
      if (Math.abs(velocity) < 3) velocity = 0;
    }

    pelicanX = Math.max(110, Math.min(WORLD_LENGTH - 150, pelicanX + velocity * dt));
    if (Math.abs(velocity) > 3) {
      wheelAngle += (velocity / 20) * dt;
      pedalPhase += (Math.abs(velocity) / 42) * dt;
    }

    // Friendly passersby automatically stop Pelican the first time he rides up to them!
    for (const enc of ENCOUNTERS) {
      if (
        !completedIds.has(enc.id) &&
        !autoTriggeredIds.has(enc.id) &&
        Math.abs(pelicanX - enc.x) < 58
      ) {
        autoTriggeredIds.add(enc.id);
        openEncounter(enc);
        break;
      }
    }
  }

  // Update floating notes
  for (let i = floatingNotes.length - 1; i >= 0; i -= 1) {
    const n = floatingNotes[i]!;
    n.y += n.vy * dt;
    n.life -= dt;
    if (n.life <= 0) floatingNotes.splice(i, 1);
  }

  world.updateSnow(dt, window.innerWidth, window.innerHeight, velocity);
  updateHud();

  world.render(ctx, window.innerWidth, window.innerHeight, {
    pelicanX,
    velocity,
    facing,
    wheelAngle,
    pedalPhase,
    time: elapsedTime,
    completedIds,
    collectedItems,
    hasCarp: collectedItems.has('carp'),
    lightsFixed: completedIds.has('bristol-janusz'),
    finaleActive,
    activeEncounterId: activeEncounter?.id ?? null,
    nearestEncounterId: nearestEncounter?.id ?? null,
    bellRingTimer,
    floatingNotes,
  });

  requestAnimationFrame(tick);
}

renderBasket();
showWelcomeModal();
requestAnimationFrame(tick);

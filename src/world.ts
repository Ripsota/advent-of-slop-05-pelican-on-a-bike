import { ENCOUNTERS, LANDMARKS, WORLD_LENGTH } from './story';
import type { FloatingNote, ItemId, Landmark, WorldParticle } from './types';

export interface WorldRenderState {
  pelicanX: number;
  velocity: number;
  facing: 1 | -1;
  wheelAngle: number;
  pedalPhase: number;
  time: number;
  completedIds: Set<string>;
  collectedItems: Set<ItemId>;
  hasCarp: boolean;
  lightsFixed: boolean;
  finaleActive: boolean;
  activeEncounterId: string | null;
  nearestEncounterId: string | null;
  bellRingTimer: number;
  floatingNotes: FloatingNote[];
}

const INK = '#2a211c';
const SNOW = '#f7f4ec';
const SNOW_SHADOW = '#d6dfea';

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  arched = false,
  warm = true,
): void {
  ctx.save();
  ctx.fillStyle = warm ? '#ffcf70' : '#4a5a73';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  if (arched) {
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + w / 2);
    ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  } else {
    ctx.rect(x, y, w, h);
  }
  ctx.fill();
  ctx.stroke();

  if (warm) {
    ctx.fillStyle = 'rgba(255, 248, 220, 0.48)';
    ctx.fillRect(x + 2, y + 3, w * 0.35, h - 6);
  }
  // Mullions
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 2);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h * 0.55);
  ctx.lineTo(x + w, y + h * 0.55);
  ctx.stroke();

  // Snow sill
  ctx.fillStyle = SNOW;
  ctx.beginPath();
  ctx.roundRect(x - 2, y + h - 2, w + 4, 5, 2.5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawWreath(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.save();
  ctx.fillStyle = '#255c42';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#c83e3b';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.36, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Red bow
  ctx.fillStyle = '#d4423f';
  ctx.beginPath();
  ctx.arc(cx, cy + r - 1, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSnowCap(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  thickness = 8,
): void {
  ctx.save();
  ctx.fillStyle = SNOW;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - 3, y);
  ctx.quadraticCurveTo(x + w * 0.25, y - thickness, x + w * 0.5, y - thickness * 0.65);
  ctx.quadraticCurveTo(x + w * 0.78, y - thickness * 1.1, x + w + 3, y);
  ctx.quadraticCurveTo(x + w * 0.5, y + 4, x - 3, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawStreetSign(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  label: string,
): void {
  ctx.save();
  const poleH = 88;
  ctx.fillStyle = '#2e3c47';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.fillRect(x - 3, groundY - poleH, 6, poleH);
  ctx.strokeRect(x - 3, groundY - poleH, 6, poleH);

  ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
  const textW = ctx.measureText(label).width;
  const signW = textW + 24;
  const signH = 26;
  const sx = x - signW / 2;
  const sy = groundY - poleH - 14;

  // Classic Warsaw blue-and-red enamel street plaque look!
  roundRectPath(ctx, sx, sy, signW, signH, 5);
  ctx.fillStyle = '#1d4b7a';
  ctx.fill();
  ctx.strokeStyle = '#f6efe2';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#b93439';
  ctx.fillRect(sx + 3, sy + signH - 6, signW - 6, 3.5);

  ctx.fillStyle = '#fff9ee';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, sy + signH / 2 - 1);
  ctx.restore();
}

function drawLampPost(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  lit: boolean,
  time: number,
): void {
  ctx.save();
  const h = 152;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fillStyle = '#2a3742';
  ctx.fillRect(x - 3.5, groundY - h, 7, h);
  ctx.strokeRect(x - 3.5, groundY - h, 7, h);

  // Decorative base
  roundRectPath(ctx, x - 9, groundY - 22, 18, 22, 4);
  ctx.fill();
  ctx.stroke();

  // Warm lantern head
  const ly = groundY - h - 18;
  if (lit) {
    const pulse = 0.85 + Math.sin(time * 3 + x * 0.01) * 0.12;
    const grad = ctx.createRadialGradient(x, ly + 8, 4, x, ly + 8, 56);
    grad.addColorStop(0, `rgba(255, 222, 130, ${0.52 * pulse})`);
    grad.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, ly + 8, 56, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = lit ? '#ffe08a' : '#556173';
  ctx.beginPath();
  ctx.moveTo(x - 10, ly);
  ctx.lineTo(x + 10, ly);
  ctx.lineTo(x + 7, ly + 18);
  ctx.lineTo(x - 7, ly + 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Snow cap on lamp
  ctx.fillStyle = '#2a3742';
  ctx.beginPath();
  ctx.moveTo(x - 13, ly);
  ctx.lineTo(x, ly - 10);
  ctx.lineTo(x + 13, ly);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export class WarsawWorldRenderer {
  private snowflakes: WorldParticle[] = [];
  private stars: { x: number; y: number; r: number; phase: number }[] = [];

  constructor() {
    for (let i = 0; i < 150; i += 1) {
      this.snowflakes.push({
        x: Math.random() * 1600,
        y: Math.random() * 900,
        vx: -14 - Math.random() * 22,
        vy: 24 + Math.random() * 34,
        radius: 1.5 + Math.random() * 3.1,
        alpha: 0.45 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
      });
    }
    for (let i = 0; i < 75; i += 1) {
      this.stars.push({
        x: Math.random(),
        y: Math.random() * 0.48,
        r: 0.9 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public updateSnow(dt: number, width: number, height: number, windX: number): void {
    for (const s of this.snowflakes) {
      s.phase += dt * 1.6;
      s.x += (s.vx + windX * 0.14 + Math.sin(s.phase) * 14) * dt;
      s.y += s.vy * dt;
      if (s.y > height + 10) {
        s.y = -10;
        s.x = Math.random() * (width + 80);
      }
      if (s.x < -20) s.x += width + 40;
      if (s.x > width + 20) s.x -= width + 40;
    }
  }

  public render(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    state: WorldRenderState,
  ): void {
    const groundY = Math.round(height * 0.74);
    const roadH = height - groundY;
    const camX = Math.max(
      0,
      Math.min(WORLD_LENGTH - width, state.pelicanX - width * 0.42),
    );

    // 1. Cosy winter twilight sky
    const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
    skyGrad.addColorStop(0, '#18243b');
    skyGrad.addColorStop(0.55, '#2b3e60');
    skyGrad.addColorStop(0.88, '#535878');
    skyGrad.addColorStop(1, '#826a73');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, groundY);

    // Twinkling stars & crescent moon
    for (const star of this.stars) {
      const tw = 0.45 + 0.55 * Math.sin(state.time * 2.1 + star.phase);
      ctx.fillStyle = `rgba(255, 245, 214, ${tw * 0.85})`;
      ctx.beginPath();
      ctx.arc(star.x * width, star.y * groundY, star.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const moonX = width * 0.82 - camX * 0.03;
    const moonY = groundY * 0.19;
    ctx.save();
    ctx.fillStyle = '#fbe9b8';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e2c48';
    ctx.beginPath();
    ctx.arc(moonX + 10, moonY - 5, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. Distant Warsaw skyline silhouette (Palace of Culture far back + Old Town rooftops)
    this.drawDistantSkyline(ctx, width, groundY, camX);

    // 3. Midground snow-dusted lindens wrapped in fairy lights
    this.drawMidgroundTrees(ctx, width, groundY, camX, state.time);

    // 4. Cobblestone road & snowy sidewalk
    this.drawRoad(ctx, width, height, groundY, roadH, camX, state);

    // 5. Landmarks & buildings in world coordinates
    ctx.save();
    ctx.translate(-camX, 0);

    for (const lm of LANDMARKS) {
      if (lm.x < camX - 480 || lm.x > camX + width + 480) continue;
      this.drawLandmark(ctx, lm, groundY, state);
    }

    // Street signs
    drawStreetSign(ctx, 130, groundY, 'ul. Nowy Świat');
    drawStreetSign(ctx, 1985, groundY, 'ul. Krakowskie Przedmieście');
    drawStreetSign(ctx, 4585, groundY, 'Plac Zamkowy');

    // Lamp posts & overhead Warsaw Christmas illuminations
    this.drawStreetLightsAndArches(ctx, camX, width, groundY, state);

    // Friendly NPCs along the route
    this.drawWorldNpcs(ctx, groundY, state);

    // 6. Pelican & Bicycle (or finale toast when resting under the tree!)
    if (state.finaleActive && state.pelicanX >= 5060) {
      this.drawFinaleUnderTree(ctx, 5135, groundY + 24, state);
    } else {
      this.drawPelicanOnBike(ctx, state.pelicanX, groundY + 26, state);
    }

    // Floating bell notes & cheerful remarks
    for (const note of state.floatingNotes) {
      const alpha = Math.max(0, Math.min(1, note.life / note.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '700 18px "Fraunces", Georgia, serif';
      ctx.fillStyle = note.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.strokeText(note.text, note.x, note.y);
      ctx.fillText(note.text, note.x, note.y);
      ctx.restore();
    }

    ctx.restore();

    // 7. Foreground drifting snow
    for (const s of this.snowflakes) {
      ctx.fillStyle = `rgba(255, 252, 245, ${s.alpha})`;
      ctx.beginPath();
      ctx.arc(s.x % (width + 20), s.y, s.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawDistantSkyline(
    ctx: CanvasRenderingContext2D,
    width: number,
    groundY: number,
    camX: number,
  ): void {
    ctx.save();
    const offset = -(camX * 0.16);
    ctx.fillStyle = '#25344f';
    // Repeating distant roofs
    for (let x = -200; x < width + 400; x += 95) {
      const worldTile = x + (offset % 95);
      const h = 55 + ((Math.abs(Math.floor((x - offset) / 95)) * 37) % 48);
      ctx.fillRect(worldTile, groundY - h, 88, h);
      ctx.beginPath();
      ctx.moveTo(worldTile - 4, groundY - h);
      ctx.lineTo(worldTile + 44, groundY - h - 22);
      ctx.lineTo(worldTile + 92, groundY - h);
      ctx.closePath();
      ctx.fill();
    }

    // Iconic Palace of Culture and Science silhouette softly visible far behind Nowy Świat
    const pkinX = 480 - camX * 0.12;
    if (pkinX > -200 && pkinX < width + 200) {
      ctx.fillStyle = '#202e47';
      ctx.fillRect(pkinX - 52, groundY - 125, 104, 125);
      ctx.fillRect(pkinX - 32, groundY - 175, 64, 50);
      ctx.fillRect(pkinX - 18, groundY - 215, 36, 40);
      ctx.beginPath();
      ctx.moveTo(pkinX - 7, groundY - 215);
      ctx.lineTo(pkinX, groundY - 258);
      ctx.lineTo(pkinX + 7, groundY - 215);
      ctx.closePath();
      ctx.fill();
      // Tiny spire light
      ctx.fillStyle = '#ffcf70';
      ctx.beginPath();
      ctx.arc(pkinX, groundY - 260, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawMidgroundTrees(
    ctx: CanvasRenderingContext2D,
    width: number,
    groundY: number,
    camX: number,
    time: number,
  ): void {
    ctx.save();
    const parallax = camX * 0.45;
    for (let wx = 80; wx < 3400; wx += 260) {
      const sx = wx - parallax;
      if (sx < -100 || sx > width + 100) continue;
      ctx.strokeStyle = '#334257';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, groundY);
      ctx.lineTo(sx, groundY - 78);
      ctx.moveTo(sx, groundY - 48);
      ctx.lineTo(sx - 22, groundY - 78);
      ctx.moveTo(sx, groundY - 54);
      ctx.lineTo(sx + 20, groundY - 82);
      ctx.stroke();

      // Tiny fairy lights on winter branches
      for (let i = 0; i < 4; i += 1) {
        const lx = sx - 16 + i * 11;
        const ly = groundY - 62 - (i % 2) * 16;
        const glow = 0.55 + 0.45 * Math.sin(time * 3 + i + wx);
        ctx.fillStyle = `rgba(255, 224, 130, ${glow})`;
        ctx.beginPath();
        ctx.arc(lx, ly, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawRoad(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    groundY: number,
    roadH: number,
    camX: number,
    state: WorldRenderState,
  ): void {
    // Snowy sidewalk bank
    ctx.fillStyle = '#e8eef5';
    ctx.fillRect(0, groundY - 10, width, 16);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, groundY + 6);
    ctx.lineTo(width, groundY + 6);
    ctx.stroke();

    // Cobblestone avenue
    const roadGrad = ctx.createLinearGradient(0, groundY + 6, 0, height);
    roadGrad.addColorStop(0, '#464d5c');
    roadGrad.addColorStop(1, '#313745');
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, groundY + 6, width, roadH);

    // Subtle cobblestone arcs + snow dust along curb
    ctx.save();
    const step = 46;
    const startTile = Math.floor(camX / step) * step;
    for (let wx = startTile; wx < camX + width + step; wx += step) {
      const sx = wx - camX;
      ctx.strokeStyle = 'rgba(25, 28, 36, 0.32)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(sx, groundY + 26, 12, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx + 22, groundY + 46, 12, Math.PI, 0);
      ctx.stroke();

      // Warm reflection pool from overhead lights
      if (wx % (step * 4) === 0) {
        const lanternBoost = state.collectedItems.has('lantern') ? 0.22 : 0.13;
        ctx.fillStyle = `rgba(255, 212, 118, ${lanternBoost})`;
        ctx.beginPath();
        ctx.ellipse(sx, groundY + 34, 34, 9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Snowdrift border at very bottom
    ctx.fillStyle = SNOW_SHADOW;
    ctx.fillRect(0, height - 18, width, 18);
    ctx.fillStyle = SNOW;
    ctx.fillRect(0, height - 12, width, 12);
    ctx.restore();
  }

  private drawStreetLightsAndArches(
    ctx: CanvasRenderingContext2D,
    camX: number,
    width: number,
    groundY: number,
    state: WorldRenderState,
  ): void {
    const startPost = Math.floor(Math.max(0, camX - 240) / 260) * 260 + 80;
    const endPost = Math.min(WORLD_LENGTH - 120, camX + width + 260);

    for (let x = startPost; x <= endPost; x += 260) {
      const isDarkSection =
        !state.lightsFixed && x >= 2940 && x <= 3460;
      drawLampPost(ctx, x, groundY, !isDarkSection, state.time);

      // Draw festive arch between consecutive posts
      const nextX = x + 260;
      if (nextX <= endPost && x < 4550) {
        const archLit = !(!state.lightsFixed && x >= 2880 && x <= 3250);
        this.drawFestiveArch(ctx, x, nextX, groundY - 160, archLit, state.time, x);
      }
    }
  }

  private drawFestiveArch(
    ctx: CanvasRenderingContext2D,
    x1: number,
    x2: number,
    y: number,
    lit: boolean,
    time: number,
    seed: number,
  ): void {
    ctx.save();
    const midX = (x1 + x2) / 2;
    const sagY = y + 32;

    // Pine garland curve
    ctx.strokeStyle = '#1f4e39';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.quadraticCurveTo(midX, sagY, x2, y);
    ctx.stroke();

    // Bulbs along the garland
    const bulbs = 9;
    for (let i = 1; i < bulbs; i += 1) {
      const t = i / bulbs;
      const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * midX + t * t * x2;
      const by = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * sagY + t * t * y;
      if (lit) {
        const tw = 0.7 + 0.3 * Math.sin(time * 4 + i + seed);
        ctx.fillStyle = `rgba(255, 217, 108, ${0.32 * tw})`;
        ctx.beginPath();
        ctx.arc(bx, by + 3, 12, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = i % 3 === 0 ? '#ff9f68' : '#ffe48f';
      } else {
        ctx.fillStyle = '#5c6678';
      }
      ctx.beginPath();
      ctx.arc(bx, by + 3, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center Royal Route golden ornament/crown on Krakowskie Przedmieście
    if (seed > 1900) {
      const crownY = y + 20;
      ctx.strokeStyle = lit ? '#ffd875' : '#657084';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(midX, crownY + 12, 11, 0, Math.PI * 2);
      ctx.stroke();
      if (lit) {
        ctx.fillStyle = '#ffe99b';
        ctx.beginPath();
        ctx.arc(midX, crownY + 12, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawLandmark(
    ctx: CanvasRenderingContext2D,
    lm: Landmark,
    groundY: number,
    state: WorldRenderState,
  ): void {
    const x = lm.x;
    switch (lm.kind) {
      case 'palm':
        this.drawPalmTree(ctx, x, groundY, state.time);
        break;
      case 'blikle':
        this.drawBlikle(ctx, x, groundY);
        break;
      case 'kamienice':
        this.drawKamienice(ctx, x, groundY);
        break;
      case 'copernicus':
        this.drawCopernicusAndBookstall(ctx, x, groundY);
        break;
      case 'holy-cross':
        this.drawHolyCross(ctx, x, groundY);
        break;
      case 'university':
        this.drawUniversityGate(ctx, x, groundY);
        break;
      case 'bristol':
        this.drawBristolAndMickiewicz(ctx, x, groundY);
        break;
      case 'presidential':
        this.drawPresidentialPalace(ctx, x, groundY, state);
        break;
      case 'st-anne':
        this.drawStAnne(ctx, x, groundY);
        break;
      case 'column':
        this.drawSigismundColumn(ctx, x, groundY);
        break;
      case 'castle':
        this.drawRoyalCastle(ctx, x, groundY);
        break;
      case 'tree':
        this.drawGreatChristmasTree(ctx, x, groundY, state.time);
        break;
    }
  }

  private drawPalmTree(
    ctx: CanvasRenderingContext2D,
    x: number,
    groundY: number,
    time: number,
  ): void {
    ctx.save();
    // Snowy traffic island planter
    roundRectPath(ctx, x - 34, groundY - 22, 68, 22, 6);
    ctx.fillStyle = '#c8baa6';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    drawSnowCap(ctx, x - 34, groundY - 22, 68, 8);

    // Curved trunk
    ctx.strokeStyle = '#7e5c3e';
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, groundY - 22);
    ctx.quadraticCurveTo(x + 14, groundY - 95, x - 4, groundY - 172);
    ctx.stroke();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 7, groundY - 22);
    ctx.quadraticCurveTo(x + 6, groundY - 95, x - 11, groundY - 172);
    ctx.moveTo(x + 7, groundY - 22);
    ctx.quadraticCurveTo(x + 21, groundY - 95, x + 3, groundY - 172);
    ctx.stroke();

    // Knitted red Christmas scarf on the palm trunk!
    ctx.fillStyle = '#c93a3a';
    ctx.strokeStyle = INK;
    roundRectPath(ctx, x - 5, groundY - 112, 24, 14, 5);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(x + 10, groundY - 103, 9, 26, 4);
    ctx.fill();
    ctx.stroke();

    // Palm fronds dusted with snow + fairy lights
    const topX = x - 4;
    const topY = groundY - 174;
    const angles = [-2.6, -2.0, -1.2, -0.5, 0.25, 0.85];
    for (const a of angles) {
      const sway = Math.sin(time * 1.4 + a) * 0.04;
      const fx = topX + Math.cos(a + sway) * 58;
      const fy = topY + Math.sin(a + sway) * 44 + 14;
      ctx.fillStyle = '#336b4a';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.quadraticCurveTo((topX + fx) / 2, topY - 16, fx, fy);
      ctx.quadraticCurveTo((topX + fx) / 2, topY + 6, topX, topY);
      ctx.fill();
      ctx.stroke();
    }

    // Twinkling lights around palm
    for (let i = 0; i < 6; i += 1) {
      const tw = 0.6 + 0.4 * Math.sin(time * 4 + i);
      ctx.fillStyle = `rgba(255, 224, 120, ${tw})`;
      ctx.beginPath();
      ctx.arc(x - 1 + (i % 2 === 0 ? -5 : 8), groundY - 45 - i * 20, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawBlikle(ctx: CanvasRenderingContext2D, x: number, groundY: number): void {
    ctx.save();
    const w = 188;
    const h = 195;
    const left = x - w / 2;
    const top = groundY - h;

    // Warm cream kamienica facade
    ctx.fillStyle = '#f2e2c6';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.fillRect(left, top, w, h);
    ctx.strokeRect(left, top, w, h);

    // Pitched roof + snow
    ctx.fillStyle = '#8b473e';
    ctx.beginPath();
    ctx.moveTo(left - 8, top);
    ctx.lineTo(x, top - 42);
    ctx.lineTo(left + w + 8, top);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawSnowCap(ctx, left - 6, top, w + 12, 9);

    // Upper windows
    for (let i = 0; i < 3; i += 1) {
      drawWindow(ctx, left + 22 + i * 54, top + 20, 32, 38, true, true);
    }

    // Burgundy A. Blikle sign & striped awning
    roundRectPath(ctx, left + 18, top + 76, w - 36, 22, 4);
    ctx.fillStyle = '#6c1f29';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8dfa0';
    ctx.font = '700 13px "Fraunces", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('A. BLIKLE · 1869', x, top + 91);

    // Pastry window
    roundRectPath(ctx, left + 22, groundY - 70, 96, 56, 5);
    ctx.fillStyle = '#ffdb8c';
    ctx.fill();
    ctx.stroke();
    // Pączki stacked inside!
    for (let r = 0; r < 2; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        ctx.fillStyle = '#c87f3c';
        ctx.beginPath();
        ctx.arc(left + 38 + c * 18, groundY - 24 - r * 14, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Striped awning
    for (let i = 0; i < 6; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? '#9c2d35' : '#f7ecda';
      ctx.fillRect(left + 16 + i * 26, groundY - 82, 26, 14);
      ctx.strokeRect(left + 16 + i * 26, groundY - 82, 26, 14);
    }
    drawSnowCap(ctx, left + 16, groundY - 82, 156, 6);

    // Shop door + wreath
    roundRectPath(ctx, left + 128, groundY - 68, 38, 68, 4);
    ctx.fillStyle = '#3b2b25';
    ctx.fill();
    ctx.stroke();
    drawWreath(ctx, left + 147, groundY - 42, 10);
    ctx.restore();
  }

  private drawKamienice(ctx: CanvasRenderingContext2D, x: number, groundY: number): void {
    ctx.save();
    const houses = [
      { dx: -140, w: 120, h: 185, wall: '#d9c5b2', roof: '#6b4d42' },
      { dx: -20, w: 125, h: 205, wall: '#b8cbbd', roof: '#4c5f58' },
      { dx: 105, w: 118, h: 175, wall: '#e4b8aa', roof: '#7c4541' },
    ];
    for (const house of houses) {
      const lx = x + house.dx;
      const top = groundY - house.h;
      ctx.fillStyle = house.wall;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.fillRect(lx, top, house.w, house.h);
      ctx.strokeRect(lx, top, house.w, house.h);

      ctx.fillStyle = house.roof;
      ctx.beginPath();
      ctx.moveTo(lx - 5, top);
      ctx.lineTo(lx + house.w / 2, top - 34);
      ctx.lineTo(lx + house.w + 5, top);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawSnowCap(ctx, lx - 4, top, house.w + 8, 8);

      for (let row = 0; row < 2; row += 1) {
        for (let col = 0; col < 2; col += 1) {
          drawWindow(
            ctx,
            lx + 20 + col * 52,
            top + 28 + row * 60,
            28,
            38,
            row === 0,
            true,
          );
        }
      }
    }
    ctx.restore();
  }

  private drawCopernicusAndBookstall(
    ctx: CanvasRenderingContext2D,
    x: number,
    groundY: number,
  ): void {
    ctx.save();
    // Pałac Staszica behind
    const pw = 230;
    const ph = 180;
    const pl = x - pw / 2;
    const pt = groundY - ph;
    ctx.fillStyle = '#ece2cd';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fillRect(pl, pt, pw, ph);
    ctx.strokeRect(pl, pt, pw, ph);

    // Classical columns & dome
    ctx.fillStyle = '#4e6f67';
    ctx.beginPath();
    ctx.arc(x, pt, 42, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    drawSnowCap(ctx, x - 44, pt, 88, 8);

    for (let i = 0; i < 4; i += 1) {
      ctx.fillStyle = '#f8f0df';
      ctx.fillRect(x - 52 + i * 32, pt + 32, 10, ph - 32);
      ctx.strokeRect(x - 52 + i * 32, pt + 32, 10, ph - 32);
    }

    // Copernicus Pedestal & Statue
    const sx = x - 18;
    roundRectPath(ctx, sx - 24, groundY - 58, 48, 58, 3);
    ctx.fillStyle = '#998b7c';
    ctx.fill();
    ctx.stroke();
    drawSnowCap(ctx, sx - 26, groundY - 58, 52, 6);

    // Seated bronze figure + golden armillary sphere
    ctx.fillStyle = '#4f6d61';
    ctx.beginPath();
    ctx.roundRect(sx - 14, groundY - 102, 28, 44, 8);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(sx, groundY - 112, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Armillary sphere
    ctx.strokeStyle = '#f1bf54';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(sx - 18, groundY - 90, 10, 0, Math.PI * 2);
    ctx.stroke();

    // Pan Marek's Tiny Winter Bookstall next to the statue!
    const bx = x + 68;
    roundRectPath(ctx, bx - 42, groundY - 64, 84, 64, 4);
    ctx.fillStyle = '#754d34';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
    // Bookshop striped roof
    ctx.fillStyle = '#235946';
    ctx.beginPath();
    ctx.moveTo(bx - 50, groundY - 64);
    ctx.lineTo(bx, groundY - 98);
    ctx.lineTo(bx + 50, groundY - 64);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawSnowCap(ctx, bx - 48, groundY - 64, 96, 7);
    // Tiny colourful book spines
    const colors = ['#c7443f', '#e5b048', '#3c6e85', '#4b7a5a', '#b86843'];
    colors.forEach((col, idx) => {
      ctx.fillStyle = col;
      ctx.fillRect(bx - 30 + idx * 12, groundY - 40, 10, 22);
      ctx.strokeRect(bx - 30 + idx * 12, groundY - 40, 10, 22);
    });
    ctx.restore();
  }

  private drawHolyCross(ctx: CanvasRenderingContext2D, x: number, groundY: number): void {
    ctx.save();
    const w = 210;
    const h = 195;
    const left = x - w / 2;
    const top = groundY - h;

    ctx.fillStyle = '#eadbc5';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.fillRect(left, top, w, h);
    ctx.strokeRect(left, top, w, h);

    // Twin baroque towers
    [-78, 48].forEach((dx) => {
      const tx = x + dx;
      ctx.fillStyle = '#e5d4ba';
      ctx.fillRect(tx, top - 62, 34, 62);
      ctx.strokeRect(tx, top - 62, 34, 62);
      ctx.fillStyle = '#4e7366';
      ctx.beginPath();
      ctx.moveTo(tx - 2, top - 62);
      ctx.quadraticCurveTo(tx + 17, top - 102, tx + 36, top - 62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Rose stained window & warm arched portal
    ctx.fillStyle = '#ffcf70';
    ctx.beginPath();
    ctx.arc(x, top + 64, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawWindow(ctx, x - 20, groundY - 74, 40, 74, true, true);
    drawSnowCap(ctx, left - 4, top, w + 8, 8);
    ctx.restore();
  }

  private drawUniversityGate(ctx: CanvasRenderingContext2D, x: number, groundY: number): void {
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;

    // Two grand neoclassical stone piers
    [-76, 46].forEach((dx) => {
      const px = x + dx;
      ctx.fillStyle = '#e6d8be';
      ctx.fillRect(px, groundY - 148, 30, 148);
      ctx.strokeRect(px, groundY - 148, 30, 148);
      // Golden eagle crest on top
      ctx.fillStyle = '#e6b446';
      ctx.beginPath();
      ctx.arc(px + 15, groundY - 160, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawSnowCap(ctx, px - 2, groundY - 148, 34, 6);
    });

    // Decorative ironwork arch & festive wreath
    ctx.strokeStyle = '#25313c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, groundY - 115, 62, Math.PI, 0);
    ctx.stroke();

    drawWreath(ctx, x, groundY - 175, 14);
    ctx.restore();
  }

  private drawBristolAndMickiewicz(
    ctx: CanvasRenderingContext2D,
    x: number,
    groundY: number,
  ): void {
    ctx.save();
    // Grand Hotel Bristol
    const w = 260;
    const h = 215;
    const left = x - w / 2;
    const top = groundY - h;

    ctx.fillStyle = '#f0dec2';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.fillRect(left, top, w, h);
    ctx.strokeRect(left, top, w, h);

    // Ornate corner dome
    ctx.fillStyle = '#486a5e';
    ctx.beginPath();
    ctx.arc(left + 44, top, 36, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    drawSnowCap(ctx, left - 4, top, w + 8, 9);

    for (let r = 0; r < 2; r += 1) {
      for (let c = 0; c < 5; c += 1) {
        drawWindow(ctx, left + 22 + c * 46, top + 30 + r * 62, 26, 38, r === 0, true);
      }
    }

    // Glowing entrance canopy
    roundRectPath(ctx, x - 44, groundY - 68, 88, 68, 8);
    ctx.fillStyle = '#ffe08a';
    ctx.fill();
    ctx.stroke();
    drawWreath(ctx, x, groundY - 82, 12);

    // Adam Mickiewicz monument in foreground left
    const mx = x - 118;
    roundRectPath(ctx, mx - 18, groundY - 54, 36, 54, 4);
    ctx.fillStyle = '#8b7b6c';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#445954';
    ctx.fillRect(mx - 9, groundY - 102, 18, 48);
    ctx.strokeRect(mx - 9, groundY - 102, 18, 48);
    ctx.beginPath();
    ctx.arc(mx, groundY - 110, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawPresidentialPalace(
    ctx: CanvasRenderingContext2D,
    x: number,
    groundY: number,
    state: WorldRenderState,
  ): void {
    ctx.save();
    const w = 270;
    const h = 178;
    const left = x - w / 2;
    const top = groundY - h;

    ctx.fillStyle = '#f3ebd8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.fillRect(left, top, w, h);
    ctx.strokeRect(left, top, w, h);

    // Pediment
    ctx.fillStyle = '#e5d9bf';
    ctx.beginPath();
    ctx.moveTo(x - 68, top);
    ctx.lineTo(x, top - 34);
    ctx.lineTo(x + 68, top);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawSnowCap(ctx, left - 4, top, w + 8, 8);

    for (let i = 0; i < 6; i += 1) {
      drawWindow(ctx, left + 22 + i * 40, top + 30, 24, 36, false, true);
    }

    // Two friendly stone lions with red Santa scarves!
    [-86, 86].forEach((dx) => {
      const lx = x + dx;
      roundRectPath(ctx, lx - 16, groundY - 26, 32, 26, 6);
      ctx.fillStyle = '#c5bfb4';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(lx, groundY - 34, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Tiny red scarf
      ctx.fillStyle = '#c93a3a';
      ctx.fillRect(lx - 8, groundY - 27, 16, 5);
    });

    // Pani Halina's Winter Fish Cart & Crystal Bowl!
    const cx = x + 36;
    roundRectPath(ctx, cx - 38, groundY - 54, 76, 44, 5);
    ctx.fillStyle = '#5c4230';
    ctx.fill();
    ctx.stroke();
    // Wooden wheels
    ctx.fillStyle = '#3b291d';
    ctx.beginPath();
    ctx.arc(cx - 22, groundY - 10, 10, 0, Math.PI * 2);
    ctx.arc(cx + 22, groundY - 10, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing glass bowl on top of cart
    ctx.fillStyle = '#bfe7f2';
    ctx.beginPath();
    ctx.arc(cx, groundY - 68, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (!state.hasCarp) {
      // Pan Karp swimming visibly in the bowl waiting for a friend!
      const bob = Math.sin(state.time * 3) * 2.5;
      ctx.fillStyle = '#e59646';
      ctx.beginPath();
      ctx.ellipse(cx, groundY - 67 + bob, 10, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#c93a3a';
      ctx.beginPath();
      ctx.arc(cx - 2, groundY - 74 + bob, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawStAnne(ctx: CanvasRenderingContext2D, x: number, groundY: number): void {
    ctx.save();
    const w = 176;
    const h = 190;
    const left = x - w / 2;
    const top = groundY - h;

    ctx.fillStyle = '#e8c4a8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.fillRect(left, top, w, h);
    ctx.strokeRect(left, top, w, h);

    // Tall bell tower beside it
    ctx.fillStyle = '#edd0b6';
    ctx.fillRect(left + w - 26, top - 64, 48, 254);
    ctx.strokeRect(left + w - 26, top - 64, 48, 254);
    ctx.fillStyle = '#4f7364';
    ctx.beginPath();
    ctx.moveTo(left + w - 28, top - 64);
    ctx.lineTo(left + w - 2, top - 112);
    ctx.lineTo(left + w + 24, top - 64);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    drawSnowCap(ctx, left - 4, top, w - 18, 8);
    drawWindow(ctx, x - 28, top + 34, 40, 56, true, true);
    drawWreath(ctx, x - 8, groundY - 52, 13);
    ctx.restore();
  }

  private drawSigismundColumn(ctx: CanvasRenderingContext2D, x: number, groundY: number): void {
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;

    // Stepped base
    roundRectPath(ctx, x - 34, groundY - 22, 68, 22, 3);
    ctx.fillStyle = '#a3998f';
    ctx.fill();
    ctx.stroke();

    roundRectPath(ctx, x - 20, groundY - 62, 40, 40, 3);
    ctx.fillStyle = '#b4a89d';
    ctx.fill();
    ctx.stroke();
    drawSnowCap(ctx, x - 22, groundY - 62, 44, 6);

    // Tall rose-granite shaft
    ctx.fillStyle = '#b7796e';
    ctx.fillRect(x - 10, groundY - 248, 20, 186);
    ctx.strokeRect(x - 10, groundY - 248, 20, 186);

    // Corinthian capital
    roundRectPath(ctx, x - 16, groundY - 260, 32, 14, 3);
    ctx.fillStyle = '#d6c6ad';
    ctx.fill();
    ctx.stroke();

    // King Sigismund statue
    ctx.fillStyle = '#476158';
    ctx.fillRect(x - 7, groundY - 294, 14, 34);
    ctx.strokeRect(x - 7, groundY - 294, 14, 34);
    ctx.beginPath();
    ctx.arc(x, groundY - 301, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Sword & cross silhouettes
    ctx.strokeStyle = '#e7b84e';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x - 8, groundY - 282);
    ctx.lineTo(x - 20, groundY - 302);
    ctx.moveTo(x + 8, groundY - 280);
    ctx.lineTo(x + 15, groundY - 306);
    ctx.stroke();
    ctx.restore();
  }

  private drawRoyalCastle(ctx: CanvasRenderingContext2D, x: number, groundY: number): void {
    ctx.save();
    const w = 310;
    const h = 195;
    const left = x - w / 2;
    const top = groundY - h;

    // Terracotta-pink Royal Castle facade!
    ctx.fillStyle = '#ca6b5c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.fillRect(left, top, w, h);
    ctx.strokeRect(left, top, w, h);

    // Mansard roof
    ctx.fillStyle = '#733834';
    ctx.beginPath();
    ctx.moveTo(left - 6, top);
    ctx.lineTo(left + 16, top - 32);
    ctx.lineTo(left + w - 16, top - 32);
    ctx.lineTo(left + w + 6, top);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawSnowCap(ctx, left - 4, top, w + 8, 8);

    // Central Clock Tower (Wieża Zegarowa)
    const tx = x - 26;
    ctx.fillStyle = '#d37667';
    ctx.fillRect(tx, top - 78, 52, 78);
    ctx.strokeRect(tx, top - 78, 52, 78);
    // Copper spire
    ctx.fillStyle = '#477263';
    ctx.beginPath();
    ctx.moveTo(tx - 2, top - 78);
    ctx.lineTo(x, top - 148);
    ctx.lineTo(tx + 54, top - 78);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing clock face
    ctx.fillStyle = '#ffeab0';
    ctx.beginPath();
    ctx.arc(x, top - 44, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, top - 44);
    ctx.lineTo(x, top - 52);
    ctx.moveTo(x, top - 44);
    ctx.lineTo(x + 6, top - 44);
    ctx.stroke();

    // Windows
    for (let r = 0; r < 2; r += 1) {
      for (let c = 0; c < 6; c += 1) {
        drawWindow(ctx, left + 22 + c * 46, top + 28 + r * 62, 24, 38, r === 0, true);
      }
    }
    ctx.restore();
  }

  private drawGreatChristmasTree(
    ctx: CanvasRenderingContext2D,
    x: number,
    groundY: number,
    time: number,
  ): void {
    ctx.save();

    // Stefan's cosy wooden Grzaniec (Mulled Wine) Stall right beside the tree!
    const sx = x + 138;
    roundRectPath(ctx, sx - 50, groundY - 92, 100, 92, 5);
    ctx.fillStyle = '#6f4830';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.fill();
    ctx.stroke();
    // Glowing stall window
    roundRectPath(ctx, sx - 36, groundY - 76, 72, 42, 4);
    ctx.fillStyle = '#ffda86';
    ctx.fill();
    ctx.stroke();
    // Pitched wooden roof + snow
    ctx.fillStyle = '#8b3332';
    ctx.beginPath();
    ctx.moveTo(sx - 58, groundY - 92);
    ctx.lineTo(sx, groundY - 128);
    ctx.lineTo(sx + 58, groundY - 92);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawSnowCap(ctx, sx - 56, groundY - 92, 112, 8);
    ctx.fillStyle = '#fff8ea';
    ctx.font = '700 11px "Fraunces", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('GRZANIEC', sx, groundY - 98);

    // Big Golden Halo behind the Christmas Tree!
    const treeGlow = ctx.createRadialGradient(x, groundY - 165, 20, x, groundY - 165, 210);
    treeGlow.addColorStop(0, 'rgba(255, 224, 128, 0.34)');
    treeGlow.addColorStop(1, 'rgba(255, 210, 90, 0)');
    ctx.fillStyle = treeGlow;
    ctx.beginPath();
    ctx.arc(x, groundY - 165, 210, 0, Math.PI * 2);
    ctx.fill();

    // Trunk & wrapped presents
    ctx.fillStyle = '#5c3c28';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.fillRect(x - 16, groundY - 34, 32, 34);
    ctx.strokeRect(x - 16, groundY - 34, 32, 34);

    // Presents under the tree
    const gifts = [
      { gx: x - 62, gw: 28, gh: 22, c: '#c83e3b' },
      { gx: x - 34, gw: 24, gh: 18, c: '#e3ad44' },
      { gx: x + 22, gw: 30, gh: 24, c: '#2e6a73' },
      { gx: x + 54, gw: 22, gh: 16, c: '#b83c54' },
    ];
    for (const g of gifts) {
      roundRectPath(ctx, g.gx, groundY - g.gh, g.gw, g.gh, 3);
      ctx.fillStyle = g.c;
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f8e6b4';
      ctx.fillRect(g.gx + g.gw / 2 - 2.5, groundY - g.gh, 5, g.gh);
    }

    // Towering 5-tier decorated spruce tree!
    const tiers = [
      { y: groundY - 30, w: 175, h: 78 },
      { y: groundY - 82, w: 146, h: 72 },
      { y: groundY - 134, w: 118, h: 68 },
      { y: groundY - 182, w: 88, h: 62 },
      { y: groundY - 226, w: 58, h: 56 },
    ];
    for (const t of tiers) {
      ctx.fillStyle = '#1b573e';
      ctx.beginPath();
      ctx.moveTo(x - t.w / 2, t.y);
      ctx.lineTo(x, t.y - t.h);
      ctx.lineTo(x + t.w / 2, t.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Golden garland curve
      ctx.strokeStyle = '#f4c55c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - t.w * 0.34, t.y - t.h * 0.28);
      ctx.quadraticCurveTo(x, t.y - t.h * 0.05, x + t.w * 0.34, t.y - t.h * 0.28);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
    }

    // Twinkling ornaments & lights across the tree
    const ornamentCols = ['#e04b47', '#ffd666', '#56b4c4', '#fff3c4'];
    for (let i = 0; i < 24; i += 1) {
      const frac = i / 24;
      const oy = groundY - 48 - frac * 210;
      const maxSpread = (1 - frac) * 66 + 10;
      const ox = x + Math.sin(i * 2.4) * maxSpread;
      const tw = 0.65 + 0.35 * Math.sin(time * 4.5 + i);
      ctx.fillStyle = ornamentCols[i % ornamentCols.length] ?? '#ffd666';
      ctx.globalAlpha = 0.78 + 0.22 * tw;
      ctx.beginPath();
      ctx.arc(ox, oy, i % 2 === 0 ? 5.2 : 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Big bright Christmas star on top!
    const starY = groundY - 294;
    const starPulse = 1 + Math.sin(time * 3.2) * 0.08;
    ctx.save();
    ctx.translate(x, starY);
    ctx.scale(starPulse, starPulse);
    ctx.fillStyle = '#ffe072';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let p = 0; p < 10; p += 1) {
      const r = p % 2 === 0 ? 18 : 8;
      const ang = (p * Math.PI) / 5 - Math.PI / 2;
      if (p === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
      else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  private drawWorldNpcs(
    ctx: CanvasRenderingContext2D,
    groundY: number,
    state: WorldRenderState,
  ): void {
    const coatColors: Record<string, string> = {
      zosia: '#255444',
      marek: '#7c4f33',
      carolers: '#8b3b3b',
      janusz: '#2c3a52',
      halina: '#2b5d66',
      stefan: '#9a2f32',
    };
    const hatColors: Record<string, string> = {
      zosia: '#b9383c',
      marek: '#2c5f4c',
      carolers: '#d99a3a',
      janusz: '#2c3a52',
      halina: '#f5efe4',
      stefan: '#593a2b',
    };

    for (const enc of ENCOUNTERS) {
      if (state.finaleActive && enc.id === 'plac-stefan') continue;
      const done = state.completedIds.has(enc.id);
      const near = state.nearestEncounterId === enc.id;
      const nx = enc.x + 18;
      const ny = groundY + 12;
      const wave = Math.sin(state.time * 4 + enc.order) * (near ? 8 : 3);

      ctx.save();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;

      // Shadow
      ctx.fillStyle = 'rgba(20, 22, 30, 0.25)';
      ctx.beginPath();
      ctx.ellipse(nx, ny + 2, 16, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Coat body
      ctx.fillStyle = coatColors[enc.portrait] ?? '#3b5c4f';
      roundRectPath(ctx, nx - 13, ny - 46, 26, 40, 8);
      ctx.fill();
      ctx.stroke();

      // Waving arm
      ctx.beginPath();
      ctx.moveTo(nx - 11, ny - 36);
      ctx.lineTo(nx - 22, ny - 44 + wave);
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.strokeStyle = coatColors[enc.portrait] ?? '#3b5c4f';
      ctx.stroke();

      // Head & Hat
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.fillStyle = '#fad8be';
      ctx.beginPath();
      ctx.arc(nx, ny - 57, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = hatColors[enc.portrait] ?? '#b9383c';
      ctx.beginPath();
      ctx.arc(nx, ny - 62, 11, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Friendly speech / status indicator bubble above NPC
      const bob = Math.sin(state.time * 2.8 + enc.order) * 3;
      const bx = nx;
      const by = ny - 92 + bob;
      roundRectPath(ctx, bx - 16, by - 14, 32, 24, 10);
      ctx.fillStyle = done ? '#dff2e4' : near ? '#fff5c4' : '#f9f1e1';
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = done ? '#216944' : '#b83735';
      ctx.font = '700 13px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(done ? '✓' : '!', bx, by - 2);
      ctx.restore();
    }
  }

  private drawPelicanOnBike(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    state: WorldRenderState,
  ): void {
    ctx.save();
    ctx.translate(x, y);
    if (state.facing === -1) ctx.scale(-1, 1);

    const bob = Math.sin(state.pedalPhase * 2) * (Math.abs(state.velocity) > 8 ? 2 : 0.6);

    // Ground shadow
    ctx.fillStyle = 'rgba(18, 22, 32, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 20, 56, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lantern glow beam ahead if collected!
    if (state.collectedItems.has('lantern')) {
      const beam = ctx.createRadialGradient(44, -22, 4, 72, -16, 110);
      beam.addColorStop(0, 'rgba(255, 220, 120, 0.36)');
      beam.addColorStop(1, 'rgba(255, 220, 120, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.arc(68, -16, 110, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wheels
    this.drawBikeWheel(ctx, -32, 0, 20, state.wheelAngle);
    this.drawBikeWheel(ctx, 34, 0, 20, state.wheelAngle);

    // Vintage teal bicycle frame
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-32, 0);
    ctx.lineTo(-4, 0);
    ctx.lineTo(20, -28);
    ctx.lineTo(-14, -28);
    ctx.closePath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(-16, -34);
    ctx.moveTo(34, 0);
    ctx.lineTo(18, -36);
    ctx.stroke();

    ctx.strokeStyle = '#2d7a78';
    ctx.lineWidth = 3.8;
    ctx.stroke();

    // Leather saddle & chrome handlebars
    ctx.fillStyle = '#7c482b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    roundRectPath(ctx, -26, -39, 18, 7, 3.5);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#d4dde3';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(18, -36);
    ctx.lineTo(15, -46);
    ctx.lineTo(6, -46);
    ctx.stroke();

    // Velvet carol ribbon on handlebars if earned
    if (state.collectedItems.has('ribbon')) {
      const flutter = Math.sin(state.time * 7) * 4;
      ctx.strokeStyle = '#d44545';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(15, -45);
      ctx.quadraticCurveTo(6, -42 + flutter, -2, -37 + flutter);
      ctx.stroke();
    }

    // Tiny brass bell on handlebar!
    ctx.fillStyle = '#f2c14e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(14, -49, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (state.bellRingTimer > 0) {
      ctx.strokeStyle = '#ffe588';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(14, -49, 9, -Math.PI * 0.8, -Math.PI * 0.1);
      ctx.stroke();
    }

    // Front wicker basket!
    roundRectPath(ctx, 24, -40, 26, 20, 4);
    ctx.fillStyle = '#c89b62';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#99703d';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(26, -33);
    ctx.lineTo(48, -33);
    ctx.moveTo(26, -27);
    ctx.lineTo(48, -27);
    ctx.stroke();

    // Basket goodies!
    if (state.collectedItems.has('paczki') && !state.hasCarp) {
      ctx.fillStyle = '#e8c49a';
      ctx.strokeStyle = INK;
      ctx.fillRect(28, -46, 12, 8);
      ctx.strokeRect(28, -46, 12, 8);
    }
    if (state.collectedItems.has('book') && !state.hasCarp) {
      ctx.fillStyle = '#386b5e';
      ctx.strokeStyle = INK;
      ctx.fillRect(39, -47, 8, 9);
      ctx.strokeRect(39, -47, 8, 9);
    }
    if (state.collectedItems.has('lantern')) {
      ctx.fillStyle = '#ffd66b';
      ctx.strokeStyle = INK;
      ctx.beginPath();
      ctx.arc(49, -30, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // PAN KARP riding happily in the front basket!
    if (state.hasCarp) {
      const fishBob = Math.sin(state.time * 4) * 1.8;
      // Glass bowl
      ctx.fillStyle = 'rgba(186, 232, 247, 0.82)';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(37, -45, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Carp peeking out!
      ctx.fillStyle = '#e89848';
      ctx.beginPath();
      ctx.ellipse(37, -47 + fishBob, 8.5, 5.5, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Tail
      ctx.beginPath();
      ctx.moveTo(29, -46 + fishBob);
      ctx.lineTo(24, -52 + fishBob);
      ctx.lineTo(25, -42 + fishBob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Eye & red bow
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(42, -48 + fishBob, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(42.5, -48 + fishBob, 1.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cc3838';
      ctx.beginPath();
      ctx.arc(37, -53 + fishBob, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pedals & Pelican's webbed feet
    const pedX = -4 + Math.cos(state.pedalPhase) * 9;
    const pedY = Math.sin(state.pedalPhase) * 9;
    ctx.strokeStyle = '#df8d3a';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-14, -34 + bob);
    ctx.lineTo(pedX, pedY);
    ctx.stroke();
    ctx.fillStyle = '#eb953b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(pedX + 3, pedY, 7, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pelican body!
    ctx.save();
    ctx.translate(0, bob);

    // Trailing knitted scarf!
    const scarfWave = Math.sin(state.time * 6) * 4 + (Math.abs(state.velocity) > 10 ? -4 : 0);
    ctx.fillStyle = '#c83939';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, -58);
    ctx.quadraticCurveTo(-28, -62 + scarfWave, -44, -55 + scarfWave * 1.4);
    ctx.lineTo(-42, -46 + scarfWave * 1.4);
    ctx.quadraticCurveTo(-26, -52 + scarfWave, -10, -50);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Plump cream pelican torso
    ctx.fillStyle = '#fcf6e8';
    ctx.beginPath();
    ctx.ellipse(-10, -45, 17, 13, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Folded wing reaching toward handlebar
    ctx.fillStyle = '#e7dfd0';
    ctx.beginPath();
    ctx.ellipse(-7, -46, 13, 7.5, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Neck & head
    ctx.fillStyle = '#fcf6e8';
    ctx.beginPath();
    ctx.roundRect(-13, -76, 14, 24, 7);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-4, -76, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Iconic long pelican beak + rosy winter pouch!
    ctx.fillStyle = '#f2a944';
    ctx.beginPath();
    ctx.moveTo(4, -80);
    ctx.lineTo(31, -74);
    ctx.lineTo(29, -69);
    ctx.lineTo(4, -71);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Pelican pouch
    ctx.fillStyle = '#f7be68';
    ctx.beginPath();
    ctx.moveTo(5, -71);
    ctx.quadraticCurveTo(18, -61, 29, -69);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Expressive eye + rosy cheek
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-1, -78, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(235, 130, 120, 0.55)';
    ctx.beginPath();
    ctx.arc(-4, -74, 3, 0, Math.PI * 2);
    ctx.fill();

    // Cosy winter knit hat with pom-pom!
    ctx.fillStyle = '#c83939';
    ctx.beginPath();
    ctx.arc(-5, -82, 10.5, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f7efe0';
    roundRectPath(ctx, -16, -84, 22, 5, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-5, -94, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Red scarf collar
    ctx.fillStyle = '#c83939';
    roundRectPath(ctx, -14, -61, 17, 7, 3.5);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  private drawBikeWheel(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    angle: number,
  ): void {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#d3dbe2';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 6; i += 1) {
      const a = angle + (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * -r, Math.sin(a) * -r);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }

    ctx.fillStyle = '#e7be56';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawFinaleUnderTree(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    state: WorldRenderState,
  ): void {
    ctx.save();
    // Draw parked bike slightly behind
    this.drawPelicanOnBike(ctx, x - 34, y, {
      ...state,
      pelicanX: x - 34,
      velocity: 0,
      facing: 1,
      finaleActive: false,
      hasCarp: false,
    });

    // Draw cosy wooden table & bowl beside the Great Christmas Tree with Pelican & Pan Karp toasting Grzaniec!
    const tx = x + 68;
    const ty = y + 18;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fillStyle = '#6c4731';
    roundRectPath(ctx, tx - 26, ty - 28, 52, 8, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(tx - 4, ty - 20, 8, 20);
    ctx.strokeRect(tx - 4, ty - 20, 8, 20);

    // Pan Karp in his festive bowl on the table!
    const bob = Math.sin(state.time * 3) * 2;
    ctx.fillStyle = 'rgba(190, 236, 248, 0.85)';
    ctx.beginPath();
    ctx.arc(tx + 8, ty - 42, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e89848';
    ctx.beginPath();
    ctx.ellipse(tx + 8, ty - 42 + bob, 9.5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#cc3838';
    ctx.beginPath();
    ctx.arc(tx + 8, ty - 49 + bob, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Two steaming mugs of mulled wine (Grzaniec)!
    const mugPositions = [tx - 15, tx - 3];
    mugPositions.forEach((mx, idx) => {
      const my = idx === 0 ? ty - 39 : ty - 36;
      ctx.fillStyle = idx === 0 ? '#b9383c' : '#d99e3e';
      roundRectPath(ctx, mx, my, 10, 11, 2.5);
      ctx.fill();
      ctx.stroke();

      // Steam curls
      const steam = (state.time * 16 + idx * 10) % 18;
      ctx.strokeStyle = 'rgba(255, 248, 232, 0.72)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(mx + 5, my - 2);
      ctx.quadraticCurveTo(mx + 2, my - 8 - steam * 0.4, mx + 6, my - 14 - steam * 0.5);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
    });

    // Floating warm heart above the friends!
    const heartY = ty - 74 + Math.sin(state.time * 2.5) * 4;
    ctx.fillStyle = '#e34b4b';
    ctx.font = '700 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('♥', tx, heartY);
    ctx.restore();
  }
}

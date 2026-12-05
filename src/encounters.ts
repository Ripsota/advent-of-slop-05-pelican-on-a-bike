import { cosyAudio } from './audio';
import { renderPortraitSvg } from './story';
import type { EncounterDef, QuizChoice } from './types';

export interface EncounterHandlers {
  onComplete: (enc: EncounterDef) => void;
  onClose: () => void;
  onJumpToCarp: () => void;
}

export function mountEncounterCard(
  container: HTMLElement,
  enc: EncounterDef,
  alreadyCompleted: boolean,
  hasCarp: boolean,
  handlers: EncounterHandlers,
): void {
  container.innerHTML = '';

  const card = document.createElement('div');
  card.className = 'cosy-card encounter-card';

  const header = document.createElement('div');
  header.className = 'encounter-header';
  header.innerHTML = `
    <div class="portrait-frame">${renderPortraitSvg(enc.portrait)}</div>
    <div class="encounter-meta">
      <span class="location-pill">${enc.locationLabel}</span>
      <h2>${enc.npcName}</h2>
      <p class="npc-role">${enc.npcRole}</p>
    </div>
    <button type="button" class="close-btn" aria-label="Close dialogue">✕</button>
  `;
  header.querySelector('.close-btn')?.addEventListener('click', () => {
    cosyAudio.playClick();
    handlers.onClose();
  });

  const body = document.createElement('div');
  body.className = 'encounter-body';

  // Friendly guard at the very end if Pelican reached Plac Zamkowy without Pan Karp yet!
  if (enc.id === 'plac-stefan' && !hasCarp && !alreadyCompleted) {
    body.innerHTML = `
      <p class="dialogue-quote">${enc.greeting}</p>
      <div class="feedback-banner warm">
        <strong>One cosy errand left!</strong> Stefan leans over the steaming kettle:
        “You’re right on time for mulled wine under the tree, friend — but it looks like you haven’t met <strong>Pan Karp</strong> yet!
        Ride back just a little down <em>ul. Krakowskie Przedmieście</em> to the <strong>Presidential Palace</strong> where Pani Halina is keeping his crystal bowl.”
      </div>
      <div class="card-actions">
        <button type="button" class="btn-secondary" data-action="back">Ride back myself</button>
        <button type="button" class="btn-primary" data-action="jump">Pedal straight to Pani Halina →</button>
      </div>
    `;
    body.querySelector('[data-action="back"]')?.addEventListener('click', () => {
      cosyAudio.playClick();
      handlers.onClose();
    });
    body.querySelector('[data-action="jump"]')?.addEventListener('click', () => {
      cosyAudio.playClick();
      handlers.onJumpToCarp();
    });
    card.append(header, body);
    container.append(card);
    return;
  }

  if (alreadyCompleted) {
    body.innerHTML = `
      <p class="dialogue-quote">${enc.completionText}</p>
      <div class="reward-strip">
        <span class="reward-emoji">${enc.rewardItem.emoji}</span>
        <div>
          <strong>${enc.rewardItem.name}</strong>
          <span>${enc.rewardItem.description}</span>
        </div>
      </div>
      <div class="card-actions">
        <button type="button" class="btn-primary" data-action="done">Wave goodbye & keep riding</button>
      </div>
    `;
    body.querySelector('[data-action="done"]')?.addEventListener('click', () => {
      cosyAudio.playClick();
      handlers.onClose();
    });
    card.append(header, body);
    container.append(card);
    return;
  }

  // Interactive 2-step cosy flow: (1) Friendly Question -> (2) Hands-on Cosy Task
  let questionSolved = false;
  let taskDone = false;

  const greetingEl = document.createElement('p');
  greetingEl.className = 'dialogue-quote';
  greetingEl.textContent = enc.greeting;

  const stageArea = document.createElement('div');
  stageArea.className = 'encounter-stage';

  const renderQuestionStep = (): void => {
    stageArea.innerHTML = `
      <div class="step-badge">Question</div>
      <p class="stage-prompt">${enc.questionPrompt}</p>
      <div class="choice-list"></div>
      <div class="feedback-slot" aria-live="polite"></div>
    `;
    const list = stageArea.querySelector('.choice-list')!;
    const feedbackSlot = stageArea.querySelector('.feedback-slot')!;

    enc.choices.forEach((choice: QuizChoice) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.textContent = choice.label;
      btn.addEventListener('click', () => {
        if (questionSolved) return;
        if (choice.correct) {
          questionSolved = true;
          cosyAudio.playSparkle();
          btn.classList.add('is-correct');
          feedbackSlot.innerHTML = `<div class="feedback-banner success">${choice.feedback}</div>`;
          const nextBtn = document.createElement('button');
          nextBtn.type = 'button';
          nextBtn.className = 'btn-primary mt-sm';
          nextBtn.textContent = 'Continue to cosy task →';
          nextBtn.addEventListener('click', () => {
            cosyAudio.playClick();
            renderTaskStep();
          });
          feedbackSlot.append(nextBtn);
        } else {
          cosyAudio.playSoftNudge();
          btn.classList.add('is-hint');
          feedbackSlot.innerHTML = `<div class="feedback-banner warm">${choice.feedback}</div>`;
        }
      });
      list.append(btn);
    });
  };

  const finishTask = (): void => {
    if (taskDone) return;
    taskDone = true;
    cosyAudio.playTaskComplete();

    const carpSection = enc.carpLine
      ? `
        <div class="carp-callout">
          <div class="mini-carp-portrait">${renderPortraitSvg('carp')}</div>
          <p><strong>Pan Karp:</strong> ${enc.carpLine}</p>
        </div>`
      : '';

    stageArea.innerHTML = `
      <div class="step-badge done">Task Complete!</div>
      <p class="dialogue-quote">${enc.completionText}</p>
      ${carpSection}
      <div class="reward-strip">
        <span class="reward-emoji">${enc.rewardItem.emoji}</span>
        <div>
          <strong>Added to basket: ${enc.rewardItem.name}</strong>
          <span>${enc.rewardItem.description}</span>
        </div>
      </div>
      <div class="card-actions">
        <button type="button" class="btn-primary" data-action="collect">
          ${enc.id === 'plac-stefan' ? 'Clink mugs under the Christmas tree! ✨' : 'Tuck into basket & ride on →'}
        </button>
      </div>
    `;
    stageArea.querySelector('[data-action="collect"]')?.addEventListener('click', () => {
      cosyAudio.playClick();
      handlers.onComplete(enc);
    });
  };

  const renderTaskStep = (): void => {
    stageArea.innerHTML = `
      <div class="step-badge">Cosy Task</div>
      <p class="stage-prompt">${enc.taskPrompt}</p>
      <div class="task-board"></div>
      <div class="feedback-slot" aria-live="polite"></div>
    `;
    const board = stageArea.querySelector('.task-board') as HTMLElement;
    const feedback = stageArea.querySelector('.feedback-slot') as HTMLElement;

    switch (enc.taskKind) {
      case 'pastry-box': {
        const items = [
          { id: 'p1', icon: '🍩', label: 'Rose-jam Pączek' },
          { id: 'p2', icon: '🥨', label: 'Cinnamon Piernik' },
          { id: 'p3', icon: '🍊', label: 'Candied Orange Ring' },
        ];
        const packed = new Set<string>();
        board.classList.add('grid-3');
        items.forEach((it) => {
          const tile = document.createElement('button');
          tile.type = 'button';
          tile.className = 'task-tile';
          tile.innerHTML = `<span class="tile-emoji">${it.icon}</span><span>${it.label}</span>`;
          tile.addEventListener('click', () => {
            if (packed.has(it.id)) return;
            packed.add(it.id);
            cosyAudio.playSparkle();
            tile.classList.add('is-selected');
            feedback.innerHTML = `<div class="feedback-banner success">Packed ${packed.size} of 3 treats into the striped Blikle box!</div>`;
            if (packed.size === 3) {
              window.setTimeout(finishTask, 420);
            }
          });
          board.append(tile);
        });
        break;
      }

      case 'book-match': {
        const books = [
          {
            id: 'b1',
            title: 'Winter Tales of the Vistula',
            tag: 'Warm folklore & snowy river walks',
            good: true,
          },
          {
            id: 'b2',
            title: '101 Ways to Defrost a Submarine',
            tag: 'A bit too chilly for Christmas Eve!',
            good: false,
          },
          {
            id: 'b3',
            title: 'July Beach Volleyball Tactics',
            tag: 'Wrong season entirely!',
            good: false,
          },
        ];
        board.classList.add('stack');
        books.forEach((b) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'choice-btn book-option';
          btn.innerHTML = `<strong>📖 ${b.title}</strong><small>${b.tag}</small>`;
          btn.addEventListener('click', () => {
            if (b.good) {
              btn.classList.add('is-correct');
              finishTask();
            } else {
              cosyAudio.playSoftNudge();
              btn.classList.add('is-hint');
              feedback.innerHTML = `<div class="feedback-banner warm">The shivering shopper smiles: “Maybe something cosier and full of winter Warsaw spirit?”</div>`;
            }
          });
          board.append(btn);
        });
        break;
      }

      case 'bell-rhythm': {
        const chimes = [
          { n: 1, label: 'Chime 1 · Wśród', freq: 523.25 },
          { n: 2, label: 'Chime 2 · nocnej', freq: 587.33 },
          { n: 3, label: 'Chime 3 · ci-', freq: 659.25 },
          { n: 4, label: 'Chime 4 · -szy!', freq: 783.99 },
        ];
        let nextNum = 1;
        board.classList.add('grid-2');
        const buttons: HTMLButtonElement[] = [];
        chimes.forEach((ch) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'task-tile chime-tile';
          btn.innerHTML = `<span class="tile-emoji">🔔</span><span>${ch.label}</span>`;
          btn.addEventListener('click', () => {
            if (ch.n === nextNum) {
              cosyAudio.playChime(ch.freq);
              btn.classList.add('is-selected');
              nextNum += 1;
              if (nextNum > 4) {
                feedback.innerHTML = `<div class="feedback-banner success">Sweet harmony echoes under the University Gate!</div>`;
                window.setTimeout(finishTask, 450);
              }
            } else if (ch.n > nextNum) {
              cosyAudio.playSoftNudge();
              feedback.innerHTML = `<div class="feedback-banner warm">Tap chime #${nextNum} next so the melody flows smoothly!</div>`;
            }
          });
          buttons.push(btn);
          board.append(btn);
        });
        break;
      }

      case 'light-strand': {
        const bulbs = ['Star Bulb', 'Crown Bulb', 'Lantern Bulb', 'Snowflake Bulb'];
        const litSet = new Set<number>();
        board.classList.add('grid-2');
        bulbs.forEach((name, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'task-tile bulb-tile';
          btn.innerHTML = `<span class="tile-emoji">💡</span><span>${name}</span>`;
          btn.addEventListener('click', () => {
            if (litSet.has(idx)) return;
            litSet.add(idx);
            cosyAudio.playSparkle();
            btn.classList.add('is-selected');
            btn.querySelector('.tile-emoji')!.textContent = '✨';
            feedback.innerHTML = `<div class="feedback-banner success">${litSet.size} / 4 golden lights glowing above Krakowskie Przedmieście!</div>`;
            if (litSet.size === bulbs.length) {
              window.setTimeout(finishTask, 450);
            }
          });
          board.append(btn);
        });
        break;
      }

      case 'carp-bowl': {
        const steps = [
          { id: 'water', icon: '💧', label: 'Fresh Cool Vistula Water' },
          { id: 'pine', icon: '🌲', label: 'Soft Cushioned Pine Sprig' },
          { id: 'crumb', icon: '🍪', label: 'Tiny Gingerbread Snack' },
        ];
        const added = new Set<string>();
        board.classList.add('grid-3');
        steps.forEach((s) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'task-tile';
          btn.innerHTML = `<span class="tile-emoji">${s.icon}</span><span>${s.label}</span>`;
          btn.addEventListener('click', () => {
            if (added.has(s.id)) return;
            added.add(s.id);
            cosyAudio.playSparkle();
            btn.classList.add('is-selected');
            feedback.innerHTML = `<div class="feedback-banner success">Pan Karp blows happy bubbles! (${added.size}/3 ready)</div>`;
            if (added.size === 3) {
              window.setTimeout(finishTask, 480);
            }
          });
          board.append(btn);
        });
        break;
      }

      case 'mulled-wine': {
        const spices = [
          { id: 'cinnamon', icon: '🪵', label: 'Cinnamon Stick' },
          { id: 'cloves', icon: '✨', label: 'Aromatic Cloves' },
          { id: 'orange', icon: '🍊', label: 'Sweet Orange Slice' },
        ];
        const stirred = new Set<string>();
        board.classList.add('grid-3');
        spices.forEach((sp) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'task-tile';
          btn.innerHTML = `<span class="tile-emoji">${sp.icon}</span><span>${sp.label}</span>`;
          btn.addEventListener('click', () => {
            if (stirred.has(sp.id)) return;
            stirred.add(sp.id);
            cosyAudio.playSparkle();
            btn.classList.add('is-selected');
            feedback.innerHTML = `<div class="feedback-banner success">Warm cinnamon & citrus aroma rises into the snowy air! (${stirred.size}/3)</div>`;
            if (stirred.size === 3) {
              window.setTimeout(finishTask, 520);
            }
          });
          board.append(btn);
        });
        break;
      }
    }
  };

  renderQuestionStep();
  body.append(greetingEl, stageArea);
  card.append(header, body);
  container.append(card);
}

# Pelican on a Bike — A Cosy Warsaw Christmas Tale (Advent of AI Slop, Day 5)

A cosy, *Tiny Bookshop*-inspired interactive cycling adventure through Christmas-lit Warsaw, built for Day 5 ("Pelican on a bike") of [Advent of AI Slop](https://advent-of-slop.quesma.com/day/5/).

## What was built

- **Festive Warsaw Royal Route (`src/world.ts`)**:
  - Side-scrolling 2D storybook canvas across **ul. Nowy Świat**, **ul. Krakowskie Przedmieście**, and **Plac Zamkowy**, complete with snow-dusted eaves, golden fairy-light arches, falling snowflakes, and Warsaw landmarks:
    - **Palma na Rondzie de Gaulle’a** (wearing a red knitted winter scarf)
    - **Cukiernia A. Blikle**, Nowy Świat townhouses, **Pałac Staszica & Pomnik Mikołaja Kopernika**
    - **Kościół Świętego Krzyża**, **Brama Uniwersytetu Warszawskiego**, **Hotel Bristol & Pomnik Adama Mickiewicza**, **Pałac Prezydencki**, and **Kościół św. Anny**
    - **Kolumna Zygmunta III Wazy**, **Zamek Królewski**, and the **Great Christmas Tree on Plac Zamkowy**
  - Animated pelican in a winter knit hat and trailing scarf pedaling a vintage teal bicycle with a front wicker basket and working brass bell (`Space` / `B`).
- **Friendly Encounters & Cosy Tasks (`src/encounters.ts`, `src/story.ts`)**:
  - 6 warm locals stop Pelican along the route with Warsaw & Christmas questions and interactive tasks (packing Blikle *pączki*, recommending a winter book, ringing chimes to *Wśród nocnej ciszy*, relighting the street canopy, preparing a travel bowl for **Pan Karp**, and stirring spices into **Grzaniec** mulled wine).
  - Once befriended at the Presidential Palace, **Pan Karp** rides in Pelican's front basket to Plac Zamkowy, where they toast mulled wine together beneath the Great Christmas Tree.
- **Procedural Cosy Audio (`src/audio.ts`)**:
  - Web Audio synthesizer for the bike bell, carol chimes, task sparkles, and gentle winter music-box chords (with a sound toggle in the dock).

## Sources

- **Typography**: [Fraunces](https://fonts.google.com/specimen/Fraunces) and [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) via Google Fonts
- **Illustrations & Audio**: Custom self-contained HTML5 Canvas 2D artwork, inline SVG character portraits, and procedural Web Audio synthesis (no external image or audio assets)
- **Warsaw Landmarks Reference**: Historic Royal Route (*Trakt Królewski*) — ul. Nowy Świat, ul. Krakowskie Przedmieście, and Plac Zamkowy

## How it was made

- **Model**: Gemini 4 Hydrogen (High)
- **Agent**: Antigravity
- **Tokens used**: Not exposed inside the agent runtime (tracked in the Antigravity session UI)

## Commands

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm build    # typecheck and build to dist/
```

# Divine Tether – Compact Game Design Document

## 1. High Concept

- Title (working): Divine Tether
- Elevator pitch: 
  - You care for a fragile, dream-touched creature that is secretly tethered to a distant god. 
  - Each short run spans a handful of nights where you siphon power from mortal dreams while managing divine suspicion.
  - Push your luck for power and risk divine wrath, or stay small and safe; rare outcomes can elevate the creature into a demideity or even a scarred celestial being.

## 2. Core Fantasy

- You are a quiet caretaker rather than a traditional hero.
- The creature is rare, soft, and vulnerable, but capable of channeling immense power through a “divine tether.”
- Gods are distant, petty, and paranoid; if your creature’s power grows too obvious, they may intervene violently.
- Extremely rare runs can produce the “ultimate celestial form,” scarred by divine magic and embodying everything the gods fear.

## 3. Platform and Scope

- Target: Desktop and mobile web (single-screen, no scrolling).
- Session length: 
  - 1 run = 5–10 short rounds (“nights”).
  - Each night lasts ~30–90 seconds.
- Jam scope: Designed to be feasibly implemented by a solo dev in ~1 week.
  - Minimal UI.
  - No complex meta-systems.
  - Reusable event variations instead of large content trees.

## 4. Core Loop – Nightly Play

Each run is a sequence of nights; each night follows this loop:

1) Setup:
   - The night begins with a calm state: the creature rests, the tether glows softly.
   - A small set (e.g., 3–5) of “dream fragments” appears, each with:
     - Power yield (how much energy it grants).
     - Volatility (how much it increases divine suspicion).
     - Optional tag (e.g., “shielding,” “redirecting,” “unstable”).

2) Choice:
   - Player taps/drags to select 1–3 dream fragments to siphon.
   - Each selected fragment:
     - Increases the creature’s power meter.
     - Adjusts a visible “divine suspicion” meter.

3) Tension:
   - As suspicion rises, subtle visual/audio cues intensify (tether pulses, distant rumble).
   - Certain thresholds might:
     - Unlock special abilities for the night.
     - Increase chance of a god encounter.

4) Resolution:
   - If suspicion stays below a danger threshold:
     - The night ends peacefully.
     - Small narrative / cosmetic feedback appears.
   - If suspicion spikes or crosses a danger threshold:
     - A brief clash event triggers (single-screen “crisis” segment).
     - Player decides which powers/energy to sacrifice to survive.

5) Progression:
   - Persistent run-level stats update:
     - Creature form can shift (e.g., subtle markings, glow).
     - Some abilities might be permanently altered (for this run).
   - Move to the next night, with slightly adjusted difficulty and stakes.

6) End of Run:
   - After the final night, an ending is selected based on:
     - Total power reached.
     - Number/severity of clashes survived.
     - How often you chose safety vs. risk.
   - Endings range from:
     - Quiet obscurity.
     - Stable demideity.
     - Scarred celestial ascension (rare, high-risk outcome).

## 5. Mechanics – Powers, Risk, and Divine Attention

### 5.1 Dream Fragments

- Representation:
  - Small, abstract icons/cards on a single screen, each with 2–3 simple stats.
- Properties:
  - Power: numeric value added to creature power.
  - Volatility: numeric value added to divine suspicion.
  - Tag (optional): modifies effects, e.g.:
    - “Shielding”: grants a temporary buffer against suspicion spikes.
    - “Redirect”: partially transfers risk into a later night.
    - “Chaotic”: random bonus or penalty to power or suspicion.

### 5.2 Divine Suspicion Meter

- A single visible bar or ring that:
  - Fills when volatile dreams are chosen.
  - Slowly decays between nights or with certain dream tags.
- Thresholds:
  - Low: purely cosmetic warning (tether flickers).
  - Medium: increased chance of a clash next night.
  - High: immediate or near-immediate clash with a god.

### 5.3 Powers and Abilities

Simple, limited, one-tap actions to keep scope small:

- Shield:
  - Effect: temporarily reduce incoming suspicion gain or absorb a single spike.
  - Cost: consume some stored power for that night.
- Redirect:
  - Effect: push part of current suspicion into a “latent” pool that might trigger later.
  - Cost: slight penalty to future dream power yields.
- Sever:
  - Effect: briefly cut the tether:
    - Suspicion stops increasing for a short window.
    - Power gain is also blocked.
  - Cost: risk of scarring the creature, potentially altering abilities in future nights.

Abilities are unlocked or improved by reaching specific power milestones during the run (not across runs).

### 5.4 Clash Events (Micro-Encounters)

When suspicion spikes high:

- Duration: a few seconds of focused choice, no twitch skills required.
- Mechanics:
  - The player is presented with 2–3 sacrifice options, e.g.:
    - Burn stored power to stay tethered but weakened.
    - Sacrifice an ability (e.g., lose Shield for the rest of the run).
    - Accept a “scar,” which:
      - Permanently alters creature visuals.
      - Modifies the next nights (e.g., higher base suspicion but more power per dream).
- Outcome:
  - Surviving the clash may:
    - Push creature closer to demideity status.
    - Unlock rare narrative beats.
    - Increase the chance of a celestial ending.

## 6. Structure – Runs, Progression, and Endings

### 6.1 Run Structure

- Nights per run: 5–10 (tunable).
- Night difficulty:
  - Gradual increase in average dream volatility and power.
  - Slightly higher baseline suspicion risk as the run progresses.

### 6.2 Progress Within a Run

- Creature states (visual + mechanical):
  - Base: small, sleeping/low-energy creature.
  - Demideity: standing, faint glow, small tether halo.
  - Celestial: fractured, glowing internal light, multiple radiant threads.
- Transitions:
  - Triggered by reaching power thresholds and surviving clashes.
  - Each form change:
    - Slightly alters dream distributions (e.g., more high-risk dreams).
    - Adjusts ability potency.

### 6.3 Endings (Small Set, Reusable)

- Example minimal set:
  - Ending A – Hidden Pet:
    - Low total power, few or no clashes.
  - Ending B – Quiet Demideity:
    - Medium power, managed suspicion, stable demideity form.
  - Ending C – Hunted and Broken:
    - High suspicion, multiple clashes, creature heavily scarred but not fully ascended.
  - Ending D – Scarred Celestial:
    - Very high power, survived severe clashes, ultimate celestial form achieved.
- Implementation scope:
  - 4–6 short text variants plus small visual changes are sufficient.
  - Reuse the same clash logic; only narrative dressing changes.

## 7. Aesthetic and Presentation

- Visual tone:
  - Soft, muted greens/creams, warm white-gold highlights.
  - Dark, subtle background with gentle radial glows (no garish gradients).
- Creature art:
  - 3 primary states:
    - Base (resting).
    - Demideity (alert, tether thread visible).
    - Celestial (fractured, internal light).
- UI:
  - Single-screen layout:
    - Top: tether and nodes (mortal vs divine).
    - Middle: creature art.
    - Bottom: text area and minimal controls.
  - Controls:
    - Tap/click to select dream fragments.
    - One-tap abilities with small, clear icons.
- Audio (optional for jam scope):
  - Soft ambient pad.
  - Gentle hum that intensifies with suspicion.
  - Short, distinct stingers for clashes and form changes.

## 8. Technical Scope and Implementation Notes

- Tech: 
  - Web-based, single HTML page with modular JS sections.
  - No back-end; all state is client-side.
- Systems to implement:
  - Run manager: tracks nights, suspicion, power, creature form, and endings.
  - Dream generator: small set of dream templates with randomized values.
  - Ability system: 2–3 simple abilities with clear trade-offs.
  - Clash manager: triggers, choices, and outcomes for god encounters.
- Content minimalism:
  - Only a handful of dream fragment types (e.g., 6–10).
  - 3–4 clash templates with re-usable text.
  - 4 main endings with small variants.

## 9. Stretch Ideas (If Time Allows)

- Light meta-progression:
  - Unlock new dream fragment types after certain endings.
  - Cosmetic skins or background variations.
- Simple log or codex:
  - Shows discovered scars, endings, and god “rumors.”
- Additional deity personalities:
  - Slight variations in clash behavior depending on which god noticed you.



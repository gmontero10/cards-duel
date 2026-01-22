# Cards Duel

A Yu-Gi-Oh inspired card duel game built with vanilla HTML, CSS, and JavaScript.

## How to Play

Open `index.html` in any modern web browser to start playing.

## Game Rules

### Objective
Reduce your opponent's Life Points (LP) from 8000 to 0 to win!

### Card Types

**Monster Cards**
- Normal Monsters: Basic monsters with ATK and DEF stats
- Effect Monsters: Monsters with special abilities that trigger under certain conditions
- Monsters have Levels (1-8) and Attributes (LIGHT, DARK, FIRE, WATER, EARTH, WIND)

**Spell Cards**
- Normal Spells: Activate and resolve immediately
- Quick-Play Spells: Can be set and activated later
- Equip Spells: Attach to monsters to boost their stats
- Field Spells: Affect all monsters on the field

**Trap Cards**
- Normal Traps: Activate when conditions are met
- Counter Traps: Negate opponent's card effects
- Continuous Traps: Stay on the field with ongoing effects

### Turn Phases

1. **Draw Phase** - Draw 1 card from your deck
2. **Main Phase 1** - Summon monsters, activate spells, set traps
3. **Battle Phase** - Attack with your monsters
4. **Main Phase 2** - Additional summons and card plays
5. **End Phase** - End your turn

### Summoning Monsters

- **Normal Summon**: Once per turn, summon a Level 1-4 monster from your hand
- **Set**: Place a monster face-down in Defense Position
- **Tribute Summon**:
  - Level 5-6 monsters require 1 tribute
  - Level 7+ monsters require 2 tributes

### Battle

- **Attack Position**: Monster can attack; battles use ATK values
- **Defense Position**: Monster cannot attack; battles use DEF values
- When attacking:
  - ATK vs ATK: Lower ATK monster is destroyed, difference dealt as damage
  - ATK vs DEF: If ATK > DEF, defender is destroyed (no damage)
  - If no monsters, attack directly for full ATK damage

### Controls

- **Click cards in hand** to see available actions
- **Click phase buttons** to advance through turn phases
- **Click monsters** during Battle Phase to select attackers
- **Click opponent's monsters** to target them for attack
- **Hover over cards** to see card details

## Card List

### Monster Cards
| Name | Level | ATK | DEF | Effect |
|------|-------|-----|-----|--------|
| Dragon Warrior | 4 | 1800 | 1200 | - |
| Shadow Knight | 4 | 1700 | 1400 | - |
| Thunder Beast | 4 | 1600 | 1500 | - |
| Healing Angel | 4 | 1200 | 1600 | Gain 500 LP when summoned |
| Berserker Ogre | 4 | 2000 | 0 | Cannot change to Defense |
| Spell Thief | 3 | 1000 | 800 | Draw 1 card when destroying a monster |
| Inferno Dragon | 6 | 2400 | 2000 | Requires 1 tribute |
| Celestial Dragon | 8 | 3000 | 2500 | Requires 2 tributes |
| Doom Reaper | 7 | 2800 | 2100 | Destroy 1 opponent monster when summoned |

### Spell Cards
| Name | Type | Effect |
|------|------|--------|
| Mystic Blast | Normal | Destroy 1 monster |
| Power Surge | Normal | +500 ATK to 1 monster |
| Healing Light | Normal | Gain 1000 LP |
| Card of Greed | Normal | Draw 2 cards |
| Dark Hole | Normal | Destroy all monsters |
| Monster Rebirth | Normal | Revive 1 monster from graveyard |

### Trap Cards
| Name | Type | Effect |
|------|------|--------|
| Mirror Force | Normal | Destroy all attacking monsters |
| Trap Hole | Normal | Destroy summoned monster with 1000+ ATK |
| Magic Cylinder | Normal | Negate attack and deal damage |
| Counter Strike | Counter | Negate opponent's spell |

## Project Structure

```
cards-duel/
├── index.html    # Game interface
├── styles.css    # Visual styling
├── cards.js      # Card database and deck creation
├── game.js       # Game engine and AI logic
└── README.md     # This file
```

## Features

- Full turn-based gameplay with proper phases
- Monster summoning with tribute system
- Spell and Trap card activation
- Battle system with ATK/DEF mechanics
- Card effects and triggers
- AI opponent with strategic decision-making
- Card preview on hover
- Game log for tracking actions
- Responsive design

## Browser Support

Works in all modern browsers (Chrome, Firefox, Safari, Edge).

## License

MIT License - Feel free to use and modify!

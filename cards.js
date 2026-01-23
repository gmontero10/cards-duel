// Card Database for Cards Duel
// Inspired by Yu-Gi-Oh card types and mechanics

const CardType = {
    MONSTER: 'monster',
    SPELL: 'spell',
    TRAP: 'trap'
};

const MonsterType = {
    NORMAL: 'normal',
    EFFECT: 'effect'
};

const SpellType = {
    NORMAL: 'normal',
    QUICKPLAY: 'quickplay',
    CONTINUOUS: 'continuous',
    EQUIP: 'equip',
    FIELD: 'field'
};

const TrapType = {
    NORMAL: 'normal',
    CONTINUOUS: 'continuous',
    COUNTER: 'counter'
};

const Attribute = {
    LIGHT: 'LIGHT',
    DARK: 'DARK',
    FIRE: 'FIRE',
    WATER: 'WATER',
    EARTH: 'EARTH',
    WIND: 'WIND'
};

// Card Database
const CARD_DATABASE = {
    // ============ MONSTER CARDS ============

    // Normal Monsters (Level 1-4, no tribute needed)
    'dragon-warrior': {
        id: 'dragon-warrior',
        name: 'Dragon Warrior',
        type: CardType.MONSTER,
        monsterType: MonsterType.NORMAL,
        attribute: Attribute.FIRE,
        level: 4,
        atk: 1800,
        def: 1200,
        description: 'A fierce warrior who wields the power of dragons in battle.',
        icon: '🐉',
        image: 'images/Dragon Warrior.png'
    },
    'shadow-knight': {
        id: 'shadow-knight',
        name: 'Shadow Knight',
        type: CardType.MONSTER,
        monsterType: MonsterType.NORMAL,
        attribute: Attribute.DARK,
        level: 4,
        atk: 1700,
        def: 1400,
        description: 'A knight from the realm of shadows, cloaked in eternal darkness.',
        icon: '⚔️',
        image: 'images/Shadow Knight.png'
    },
    'thunder-beast': {
        id: 'thunder-beast',
        name: 'Thunder Beast',
        type: CardType.MONSTER,
        monsterType: MonsterType.NORMAL,
        attribute: Attribute.LIGHT,
        level: 4,
        atk: 1600,
        def: 1500,
        description: 'A legendary beast that commands lightning and storms.',
        icon: '⚡',
        image: 'images/Thunder Beast.png'
    },
    'aqua-serpent': {
        id: 'aqua-serpent',
        name: 'Aqua Serpent',
        type: CardType.MONSTER,
        monsterType: MonsterType.NORMAL,
        attribute: Attribute.WATER,
        level: 4,
        atk: 1500,
        def: 1700,
        description: 'A majestic sea serpent that rules the ocean depths.',
        icon: '🐍',
        image: 'images/Aqua Serpent.png'
    },
    'forest-guardian': {
        id: 'forest-guardian',
        name: 'Forest Guardian',
        type: CardType.MONSTER,
        monsterType: MonsterType.NORMAL,
        attribute: Attribute.EARTH,
        level: 4,
        atk: 1400,
        def: 1800,
        description: 'An ancient spirit that protects the sacred forest.',
        icon: '🌲',
        image: 'images/Forest Guardian.png'
    },
    'wind-falcon': {
        id: 'wind-falcon',
        name: 'Wind Falcon',
        type: CardType.MONSTER,
        monsterType: MonsterType.NORMAL,
        attribute: Attribute.WIND,
        level: 3,
        atk: 1400,
        def: 1000,
        description: 'A swift falcon that soars through the skies with incredible speed.',
        icon: '🦅',
        image: 'images/Wind Falcon.png'
    },
    'stone-golem': {
        id: 'stone-golem',
        name: 'Stone Golem',
        type: CardType.MONSTER,
        monsterType: MonsterType.NORMAL,
        attribute: Attribute.EARTH,
        level: 4,
        atk: 1300,
        def: 2000,
        description: 'A massive golem made of enchanted stone, nearly indestructible.',
        icon: '🗿',
        image: 'images/Stone Golem.png'
    },
    'flame-imp': {
        id: 'flame-imp',
        name: 'Flame Imp',
        type: CardType.MONSTER,
        monsterType: MonsterType.NORMAL,
        attribute: Attribute.FIRE,
        level: 2,
        atk: 1000,
        def: 600,
        description: 'A mischievous imp that plays with fire.',
        icon: '🔥',
        image: 'images/Flame Imp.png'
    },
    'ice-fairy': {
        id: 'ice-fairy',
        name: 'Ice Fairy',
        type: CardType.MONSTER,
        monsterType: MonsterType.NORMAL,
        attribute: Attribute.WATER,
        level: 3,
        atk: 1100,
        def: 1300,
        description: 'A delicate fairy born from eternal ice.',
        icon: '❄️',
        image: 'images/Ice Fairy.png'
    },
    'dark-bat': {
        id: 'dark-bat',
        name: 'Dark Bat',
        type: CardType.MONSTER,
        monsterType: MonsterType.NORMAL,
        attribute: Attribute.DARK,
        level: 2,
        atk: 900,
        def: 700,
        description: 'A bat that lurks in the darkest caves.',
        icon: '🦇',
        image: 'images/Dark Bat.png'
    },

    // Effect Monsters (Level 1-4)
    'spell-thief': {
        id: 'spell-thief',
        name: 'Spell Thief',
        type: CardType.MONSTER,
        monsterType: MonsterType.EFFECT,
        attribute: Attribute.DARK,
        level: 3,
        atk: 1000,
        def: 800,
        description: 'When this card destroys a monster by battle: Draw 1 card.',
        icon: '🎭',
        image: 'images/Spell Thief.png',
        effect: {
            trigger: 'onDestroy',
            action: 'drawCard',
            value: 1
        }
    },
    'healing-angel': {
        id: 'healing-angel',
        name: 'Healing Angel',
        type: CardType.MONSTER,
        monsterType: MonsterType.EFFECT,
        attribute: Attribute.LIGHT,
        level: 4,
        atk: 1200,
        def: 1600,
        description: 'When summoned: Gain 500 Life Points.',
        icon: '👼',
        image: 'images/Healing Angel.png',
        effect: {
            trigger: 'onSummon',
            action: 'gainLP',
            value: 500
        }
    },
    'berserker-ogre': {
        id: 'berserker-ogre',
        name: 'Berserker Ogre',
        type: CardType.MONSTER,
        monsterType: MonsterType.EFFECT,
        attribute: Attribute.EARTH,
        level: 4,
        atk: 2000,
        def: 0,
        description: 'This card cannot be changed to Defense Position.',
        icon: '👹',
        image: 'images/Berserker Ogre.png',
        effect: {
            trigger: 'continuous',
            action: 'cannotDefend'
        }
    },
    'mirror-mage': {
        id: 'mirror-mage',
        name: 'Mirror Mage',
        type: CardType.MONSTER,
        monsterType: MonsterType.EFFECT,
        attribute: Attribute.LIGHT,
        level: 3,
        atk: 800,
        def: 1500,
        description: 'Once per turn: You can switch this card\'s ATK and DEF until end of turn.',
        icon: '🪞',
        image: 'images/Mirror Mage.png',
        effect: {
            trigger: 'activated',
            action: 'swapStats',
            usesPerTurn: 1
        }
    },
    'poison-spider': {
        id: 'poison-spider',
        name: 'Poison Spider',
        type: CardType.MONSTER,
        monsterType: MonsterType.EFFECT,
        attribute: Attribute.DARK,
        level: 2,
        atk: 700,
        def: 500,
        description: 'When this card inflicts battle damage: Opponent loses 300 additional LP.',
        icon: '🕷️',
        image: 'images/Poison Spider.png',
        effect: {
            trigger: 'onDamage',
            action: 'burnLP',
            value: 300
        }
    },

    // Tribute Monsters (Level 5-6, need 1 tribute)
    'inferno-dragon': {
        id: 'inferno-dragon',
        name: 'Inferno Dragon',
        type: CardType.MONSTER,
        monsterType: MonsterType.NORMAL,
        attribute: Attribute.FIRE,
        level: 6,
        atk: 2400,
        def: 2000,
        description: 'A mighty dragon born from the flames of the underworld.',
        icon: '🔥',
        image: 'images/Inferno Dragon.png',
        tributesRequired: 1
    },
    'ocean-titan': {
        id: 'ocean-titan',
        name: 'Ocean Titan',
        type: CardType.MONSTER,
        monsterType: MonsterType.NORMAL,
        attribute: Attribute.WATER,
        level: 5,
        atk: 2200,
        def: 1800,
        description: 'An ancient titan that commands the seven seas.',
        icon: '🌊',
        image: 'images/Ocean Titan.png',
        tributesRequired: 1
    },
    'vampire-lord': {
        id: 'vampire-lord',
        name: 'Vampire Lord',
        type: CardType.MONSTER,
        monsterType: MonsterType.EFFECT,
        attribute: Attribute.DARK,
        level: 5,
        atk: 2000,
        def: 1500,
        description: 'When this card inflicts battle damage: Opponent discards 1 card.',
        icon: '🧛',
        image: 'images/Vampire Lord.png',
        tributesRequired: 1,
        effect: {
            trigger: 'onDamage',
            action: 'opponentDiscard',
            value: 1
        }
    },

    // Higher Level Tribute Monsters (Level 7+, need 2 tributes)
    'celestial-dragon': {
        id: 'celestial-dragon',
        name: 'Celestial Dragon',
        type: CardType.MONSTER,
        monsterType: MonsterType.NORMAL,
        attribute: Attribute.LIGHT,
        level: 8,
        atk: 3000,
        def: 2500,
        description: 'The legendary dragon that rules the heavens above.',
        icon: '✨',
        image: 'images/Celestial Dragon.png',
        tributesRequired: 2
    },
    'doom-reaper': {
        id: 'doom-reaper',
        name: 'Doom Reaper',
        type: CardType.MONSTER,
        monsterType: MonsterType.EFFECT,
        attribute: Attribute.DARK,
        level: 7,
        atk: 2800,
        def: 2100,
        description: 'When summoned: Destroy 1 monster your opponent controls.',
        icon: '💀',
        image: 'images/Doom Reaper.png',
        tributesRequired: 2,
        effect: {
            trigger: 'onSummon',
            action: 'destroyMonster',
            target: 'opponent',
            value: 1
        }
    },

    // ============ SPELL CARDS ============

    'mystic-blast': {
        id: 'mystic-blast',
        name: 'Mystic Blast',
        type: CardType.SPELL,
        spellType: SpellType.NORMAL,
        description: 'Destroy 1 monster on the field.',
        icon: '💥',
        image: 'images/Mystic Blast.png',
        effect: {
            action: 'destroyMonster',
            target: 'any',
            value: 1
        }
    },
    'power-surge': {
        id: 'power-surge',
        name: 'Power Surge',
        type: CardType.SPELL,
        spellType: SpellType.NORMAL,
        description: 'One monster you control gains 500 ATK until end of turn.',
        icon: '⚡',
        image: 'images/Power Surge.png',
        effect: {
            action: 'boostATK',
            target: 'own',
            value: 500,
            duration: 'endOfTurn'
        }
    },
    'healing-light': {
        id: 'healing-light',
        name: 'Healing Light',
        type: CardType.SPELL,
        spellType: SpellType.NORMAL,
        description: 'Gain 1000 Life Points.',
        icon: '💚',
        image: 'images/Healing Light.png',
        effect: {
            action: 'gainLP',
            value: 1000
        }
    },
    'card-of-greed': {
        id: 'card-of-greed',
        name: 'Card of Greed',
        type: CardType.SPELL,
        spellType: SpellType.NORMAL,
        description: 'Draw 2 cards from your deck.',
        icon: '🃏',
        image: 'images/Card of Greed.png',
        effect: {
            action: 'drawCard',
            value: 2
        }
    },
    'monster-rebirth': {
        id: 'monster-rebirth',
        name: 'Monster Rebirth',
        type: CardType.SPELL,
        spellType: SpellType.NORMAL,
        description: 'Special Summon 1 monster from your Graveyard.',
        icon: '♻️',
        image: 'images/Monster Rebirth.png',
        effect: {
            action: 'reviveMonster',
            target: 'ownGraveyard'
        }
    },
    'dark-hole': {
        id: 'dark-hole',
        name: 'Dark Hole',
        type: CardType.SPELL,
        spellType: SpellType.NORMAL,
        description: 'Destroy all monsters on the field.',
        icon: '🕳️',
        image: 'images/Black Hole.png',
        effect: {
            action: 'destroyAllMonsters'
        }
    },
    'quick-attack': {
        id: 'quick-attack',
        name: 'Quick Attack',
        type: CardType.SPELL,
        spellType: SpellType.QUICKPLAY,
        description: 'Target monster can attack directly this turn.',
        icon: '💨',
        image: 'images/Quick Attack.png',
        effect: {
            action: 'directAttack',
            target: 'ownMonster'
        }
    },
    'shield-wall': {
        id: 'shield-wall',
        name: 'Shield Wall',
        type: CardType.SPELL,
        spellType: SpellType.QUICKPLAY,
        description: 'One monster you control gains 1000 DEF until end of turn.',
        icon: '🛡️',
        image: 'images/Shield Wall.png',
        effect: {
            action: 'boostDEF',
            target: 'own',
            value: 1000,
            duration: 'endOfTurn'
        }
    },
    'sword-of-power': {
        id: 'sword-of-power',
        name: 'Sword of Power',
        type: CardType.SPELL,
        spellType: SpellType.EQUIP,
        description: 'Equipped monster gains 700 ATK.',
        icon: '🗡️',
        image: 'images/Sword of Power.png',
        effect: {
            action: 'equipBoostATK',
            value: 700
        }
    },
    'burning-land': {
        id: 'burning-land',
        name: 'Burning Land',
        type: CardType.SPELL,
        spellType: SpellType.FIELD,
        description: 'All FIRE monsters gain 300 ATK. All WATER monsters lose 300 ATK.',
        icon: '🏜️',
        image: 'images/Burning Land.png',
        effect: {
            action: 'fieldEffect',
            boost: { attribute: Attribute.FIRE, atk: 300 },
            reduce: { attribute: Attribute.WATER, atk: 300 }
        }
    },

    // ============ TRAP CARDS ============

    'mirror-force': {
        id: 'mirror-force',
        name: 'Mirror Force',
        type: CardType.TRAP,
        trapType: TrapType.NORMAL,
        description: 'When an opponent\'s monster attacks: Destroy all Attack Position monsters your opponent controls.',
        icon: '🪞',
        image: 'images/Mirror Force.png',
        effect: {
            trigger: 'onOpponentAttack',
            action: 'destroyAllAttackPosition',
            target: 'opponent'
        }
    },
    'trap-hole': {
        id: 'trap-hole',
        name: 'Trap Hole',
        type: CardType.TRAP,
        trapType: TrapType.NORMAL,
        description: 'When your opponent summons a monster with 1000+ ATK: Destroy that monster.',
        icon: '🕳️',
        image: 'images/Trap Hole.png',
        effect: {
            trigger: 'onOpponentSummon',
            condition: { minATK: 1000 },
            action: 'destroyMonster',
            target: 'summonedMonster'
        }
    },
    'magic-cylinder': {
        id: 'magic-cylinder',
        name: 'Magic Cylinder',
        type: CardType.TRAP,
        trapType: TrapType.NORMAL,
        description: 'When an opponent\'s monster attacks: Negate the attack and inflict damage equal to attacker\'s ATK.',
        icon: '🎯',
        image: 'images/Magic Cylinder.png',
        effect: {
            trigger: 'onOpponentAttack',
            action: 'negateAndBurn'
        }
    },
    'life-barrier': {
        id: 'life-barrier',
        name: 'Life Barrier',
        type: CardType.TRAP,
        trapType: TrapType.NORMAL,
        description: 'Gain Life Points equal to the ATK of one monster your opponent controls.',
        icon: '💫',
        image: 'images/Life Barrier.png',
        effect: {
            trigger: 'manual',
            action: 'gainLPFromOpponentATK'
        }
    },
    'counter-strike': {
        id: 'counter-strike',
        name: 'Counter Strike',
        type: CardType.TRAP,
        trapType: TrapType.COUNTER,
        description: 'When your opponent activates a Spell: Negate its activation and destroy it.',
        icon: '🚫',
        image: 'images/Counter Strike.png',
        effect: {
            trigger: 'onOpponentSpell',
            action: 'negateSpell'
        }
    },
    'reinforcements': {
        id: 'reinforcements',
        name: 'Reinforcements',
        type: CardType.TRAP,
        trapType: TrapType.NORMAL,
        description: 'One monster you control gains 500 ATK until end of turn.',
        icon: '📯',
        image: 'images/Reinforcements.png',
        effect: {
            trigger: 'manual',
            action: 'boostATK',
            target: 'own',
            value: 500
        }
    },
    'shadow-spell': {
        id: 'shadow-spell',
        name: 'Shadow Spell',
        type: CardType.TRAP,
        trapType: TrapType.CONTINUOUS,
        description: 'Target 1 opponent\'s monster; it loses 700 ATK and cannot attack.',
        icon: '⛓️',
        image: 'images/Shadow Spell.png',
        effect: {
            trigger: 'manual',
            action: 'weakenAndDisable',
            value: 700
        }
    }
};

// Function to create a card instance from database
function createCard(cardId) {
    const cardData = CARD_DATABASE[cardId];
    if (!cardData) {
        console.error(`Card not found: ${cardId}`);
        return null;
    }
    // Return a copy to avoid modifying the database
    return {
        ...cardData,
        instanceId: `${cardId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        position: 'attack', // 'attack' or 'defense'
        faceDown: false,
        canAttack: false,
        hasAttacked: false,
        turnSummoned: -1,
        equippedCards: [],
        atkModifier: 0,
        defModifier: 0
    };
}

// Function to create a starter deck
function createStarterDeck() {
    const deckList = [
        // Monsters (24)
        'dragon-warrior', 'dragon-warrior',
        'shadow-knight', 'shadow-knight',
        'thunder-beast', 'thunder-beast',
        'aqua-serpent', 'aqua-serpent',
        'forest-guardian',
        'wind-falcon', 'wind-falcon',
        'stone-golem',
        'flame-imp', 'flame-imp',
        'ice-fairy',
        'dark-bat',
        'spell-thief',
        'healing-angel',
        'berserker-ogre',
        'mirror-mage',
        'poison-spider',
        'inferno-dragon',
        'ocean-titan',
        'vampire-lord',

        // Spells (10)
        'mystic-blast', 'mystic-blast',
        'power-surge', 'power-surge',
        'healing-light',
        'card-of-greed',
        'monster-rebirth',
        'dark-hole',
        'quick-attack',
        'sword-of-power',

        // Traps (6)
        'mirror-force',
        'trap-hole', 'trap-hole',
        'magic-cylinder',
        'reinforcements',
        'shadow-spell'
    ];

    return deckList.map(cardId => createCard(cardId));
}

// Function to create AI deck (slightly different composition)
function createAIDeck() {
    const deckList = [
        // Monsters (24)
        'shadow-knight', 'shadow-knight', 'shadow-knight',
        'dark-bat', 'dark-bat',
        'poison-spider', 'poison-spider',
        'thunder-beast', 'thunder-beast',
        'aqua-serpent',
        'forest-guardian', 'forest-guardian',
        'stone-golem', 'stone-golem',
        'flame-imp',
        'spell-thief', 'spell-thief',
        'berserker-ogre',
        'vampire-lord',
        'inferno-dragon',
        'doom-reaper',
        'celestial-dragon',
        'healing-angel',
        'mirror-mage',

        // Spells (10)
        'mystic-blast', 'mystic-blast',
        'power-surge',
        'healing-light',
        'card-of-greed',
        'dark-hole',
        'shield-wall',
        'quick-attack',
        'monster-rebirth',
        'burning-land',

        // Traps (6)
        'mirror-force',
        'trap-hole',
        'magic-cylinder',
        'counter-strike',
        'reinforcements',
        'life-barrier'
    ];

    return deckList.map(cardId => createCard(cardId));
}

// Shuffle function
function shuffleDeck(deck) {
    const shuffled = [...deck];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// Export for use in game.js
window.CardType = CardType;
window.MonsterType = MonsterType;
window.SpellType = SpellType;
window.TrapType = TrapType;
window.Attribute = Attribute;
window.CARD_DATABASE = CARD_DATABASE;
window.createCard = createCard;
window.createStarterDeck = createStarterDeck;
window.createAIDeck = createAIDeck;
window.shuffleDeck = shuffleDeck;

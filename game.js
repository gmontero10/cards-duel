// Cards Duel - Game Engine
// A Yu-Gi-Oh Inspired Card Game

class CardsDuel {
    constructor() {
        this.gameState = {
            turn: 0,
            phase: 'draw', // draw, main, battle, main2, end
            currentPlayer: 'player', // 'player' or 'opponent'
            hasNormalSummoned: false,
            hasDrawn: false,
            gameOver: false,
            winner: null
        };

        this.player = {
            lp: 8000,
            deck: [],
            hand: [],
            field: {
                monsters: [null, null, null, null, null],
                spellTraps: [null, null, null, null, null],
                fieldSpell: null
            },
            graveyard: []
        };

        this.opponent = {
            lp: 8000,
            deck: [],
            hand: [],
            field: {
                monsters: [null, null, null, null, null],
                spellTraps: [null, null, null, null, null],
                fieldSpell: null
            },
            graveyard: []
        };

        this.selectedCard = null;
        this.attackingMonster = null;
        this.pendingEffect = null;

        this.initEventListeners();
    }

    // Initialize the game
    init() {
        // Create and shuffle decks
        this.player.deck = shuffleDeck(createStarterDeck());
        this.opponent.deck = shuffleDeck(createAIDeck());

        // Draw initial hands (5 cards each)
        for (let i = 0; i < 5; i++) {
            this.drawCard('player', false);
            this.drawCard('opponent', false);
        }

        // Set initial state
        this.gameState.turn = 1;
        this.gameState.phase = 'draw';
        this.gameState.currentPlayer = 'player';
        this.gameState.hasDrawn = false;
        this.gameState.hasNormalSummoned = false;

        // Update UI
        this.updateAllUI();
        this.log('Duel Start! Your turn.', 'phase');
        this.log('Draw Phase - Draw a card!', 'phase');

        // Hide start screen
        document.getElementById('start-screen').classList.add('hidden');
    }

    // Draw a card
    drawCard(player, updateUI = true) {
        const p = player === 'player' ? this.player : this.opponent;

        if (p.deck.length === 0) {
            this.endGame(player === 'player' ? 'opponent' : 'player', 'Deck out!');
            return null;
        }

        const card = p.deck.pop();
        p.hand.push(card);

        if (updateUI) {
            this.updateAllUI();
            if (player === 'player') {
                this.log(`Drew: ${card.name}`, 'phase');
            } else {
                this.log('Opponent drew a card.', 'phase');
            }
        }

        return card;
    }

    // Phase management
    setPhase(phase) {
        const validTransitions = {
            'draw': ['main'],
            'main': ['battle', 'end'],
            'battle': ['main2', 'end'],
            'main2': ['end'],
            'end': ['draw']
        };

        if (this.gameState.currentPlayer !== 'player') return;

        // Check valid transition
        if (!validTransitions[this.gameState.phase]?.includes(phase)) {
            return;
        }

        // Special checks
        if (this.gameState.phase === 'draw' && !this.gameState.hasDrawn) {
            this.log('You must draw a card first!', 'phase');
            return;
        }

        this.gameState.phase = phase;
        this.updatePhaseButtons();

        switch (phase) {
            case 'main':
                this.log('Main Phase 1', 'phase');
                break;
            case 'battle':
                this.log('Battle Phase', 'phase');
                this.enableAttacks();
                break;
            case 'main2':
                this.log('Main Phase 2', 'phase');
                this.disableAttacks();
                break;
            case 'end':
                this.endTurn();
                break;
        }

        this.updateAllUI();
    }

    // End turn
    endTurn() {
        // Reset turn state
        this.resetTurnState();

        // Switch to opponent
        this.gameState.currentPlayer = 'opponent';
        this.gameState.phase = 'draw';

        this.log("Opponent's Turn", 'phase');
        this.updateAllUI();

        // AI takes turn
        setTimeout(() => this.aiTurn(), 1000);
    }

    // Reset turn-specific states
    resetTurnState() {
        this.gameState.hasNormalSummoned = false;
        this.gameState.hasDrawn = false;
        this.selectedCard = null;
        this.attackingMonster = null;
        this.hideActionMenu();

        // Reset attack states for current player's monsters
        const currentPlayerData = this.gameState.currentPlayer === 'player' ? this.player : this.opponent;
        currentPlayerData.field.monsters.forEach(monster => {
            if (monster) {
                monster.hasAttacked = false;
                monster.canAttack = false;
            }
        });

        // Reset temporary stat modifiers at end of turn
        this.player.field.monsters.forEach(m => {
            if (m) {
                m.atkModifier = m.equippedCards.reduce((sum, eq) => sum + (eq.effect?.value || 0), 0);
                m.defModifier = 0;
            }
        });
        this.opponent.field.monsters.forEach(m => {
            if (m) {
                m.atkModifier = m.equippedCards.reduce((sum, eq) => sum + (eq.effect?.value || 0), 0);
                m.defModifier = 0;
            }
        });
    }

    // Enable attacks for monsters
    enableAttacks() {
        const playerData = this.gameState.currentPlayer === 'player' ? this.player : this.opponent;
        playerData.field.monsters.forEach(monster => {
            if (monster && monster.position === 'attack' && !monster.hasAttacked) {
                // Monsters can attack if they weren't summoned this turn (unless they have an effect)
                if (monster.turnSummoned < this.gameState.turn) {
                    monster.canAttack = true;
                }
            }
        });
        this.updateAllUI();
    }

    // Disable attacks
    disableAttacks() {
        this.player.field.monsters.forEach(m => { if (m) m.canAttack = false; });
        this.opponent.field.monsters.forEach(m => { if (m) m.canAttack = false; });
        this.updateAllUI();
    }

    // Summon a monster
    summonMonster(card, zoneIndex, position = 'attack', isTribute = false, tributeIndices = []) {
        const playerData = this.gameState.currentPlayer === 'player' ? this.player : this.opponent;
        const zone = playerData.field.monsters[zoneIndex];

        if (zone !== null) {
            this.log('Zone is occupied!', 'damage');
            return false;
        }

        // Check tribute requirements
        const tributesNeeded = card.tributesRequired || (card.level >= 7 ? 2 : (card.level >= 5 ? 1 : 0));

        if (tributesNeeded > 0 && !isTribute) {
            this.log(`This monster requires ${tributesNeeded} tribute(s)!`, 'damage');
            return false;
        }

        // Send tributes to graveyard
        tributeIndices.forEach(idx => {
            const tribute = playerData.field.monsters[idx];
            if (tribute) {
                playerData.graveyard.push(tribute);
                playerData.field.monsters[idx] = null;
            }
        });

        // Remove from hand
        const handIndex = playerData.hand.findIndex(c => c.instanceId === card.instanceId);
        if (handIndex !== -1) {
            playerData.hand.splice(handIndex, 1);
        }

        // Place on field
        card.position = position;
        card.faceDown = position === 'defense' && this.gameState.phase === 'main';
        card.canAttack = false;
        card.hasAttacked = false;
        card.turnSummoned = this.gameState.turn;
        playerData.field.monsters[zoneIndex] = card;

        this.gameState.hasNormalSummoned = true;

        // Log
        if (position === 'defense' && card.faceDown) {
            this.log(`${this.gameState.currentPlayer === 'player' ? 'You' : 'Opponent'} set a monster.`, 'summon');
        } else {
            this.log(`${this.gameState.currentPlayer === 'player' ? 'You' : 'Opponent'} summoned ${card.name}!`, 'summon');
        }

        // Trigger summon effects
        this.triggerEffect(card, 'onSummon');

        // Check opponent's traps
        if (this.gameState.currentPlayer === 'player') {
            this.checkOpponentTraps('onOpponentSummon', card);
        }

        this.updateAllUI();
        return true;
    }

    // Activate a spell card
    activateSpell(card, targetInfo = null) {
        const playerData = this.gameState.currentPlayer === 'player' ? this.player : this.opponent;
        const opponentData = this.gameState.currentPlayer === 'player' ? this.opponent : this.player;

        // Remove from hand
        const handIndex = playerData.hand.findIndex(c => c.instanceId === card.instanceId);
        if (handIndex !== -1) {
            playerData.hand.splice(handIndex, 1);
        }

        this.log(`${this.gameState.currentPlayer === 'player' ? 'You' : 'Opponent'} activated ${card.name}!`, 'spell');

        // Check for counter traps
        if (this.gameState.currentPlayer === 'player') {
            const counterTrap = this.checkCounterTraps(card);
            if (counterTrap) {
                this.log(`${card.name} was negated by ${counterTrap.name}!`, 'trap');
                playerData.graveyard.push(card);
                this.updateAllUI();
                return;
            }
        }

        // Apply effect
        this.applySpellEffect(card, playerData, opponentData, targetInfo);

        // Send to graveyard (unless continuous/equip/field)
        if (card.spellType !== SpellType.CONTINUOUS &&
            card.spellType !== SpellType.EQUIP &&
            card.spellType !== SpellType.FIELD) {
            playerData.graveyard.push(card);
        }

        this.updateAllUI();
    }

    // Apply spell effect
    applySpellEffect(card, playerData, opponentData, targetInfo) {
        const effect = card.effect;
        if (!effect) return;

        switch (effect.action) {
            case 'destroyMonster':
                if (targetInfo?.zoneIndex !== undefined) {
                    const targetField = targetInfo.isOpponent ? opponentData : playerData;
                    const destroyed = targetField.field.monsters[targetInfo.zoneIndex];
                    if (destroyed) {
                        targetField.graveyard.push(destroyed);
                        targetField.field.monsters[targetInfo.zoneIndex] = null;
                        this.log(`${destroyed.name} was destroyed!`, 'damage');
                    }
                }
                break;

            case 'destroyAllMonsters':
                [...playerData.field.monsters, ...opponentData.field.monsters].forEach((m, i) => {
                    if (m) {
                        const isOpponent = i >= 5;
                        const field = isOpponent ? opponentData : playerData;
                        const idx = i % 5;
                        field.graveyard.push(m);
                        field.field.monsters[idx] = null;
                    }
                });
                this.log('All monsters were destroyed!', 'damage');
                break;

            case 'gainLP':
                playerData.lp += effect.value;
                this.log(`Gained ${effect.value} LP!`, 'spell');
                break;

            case 'drawCard':
                for (let i = 0; i < effect.value; i++) {
                    this.drawCard(this.gameState.currentPlayer);
                }
                break;

            case 'boostATK':
                if (targetInfo?.zoneIndex !== undefined) {
                    const monster = playerData.field.monsters[targetInfo.zoneIndex];
                    if (monster) {
                        monster.atkModifier += effect.value;
                        this.log(`${monster.name} gained ${effect.value} ATK!`, 'spell');
                    }
                }
                break;

            case 'boostDEF':
                if (targetInfo?.zoneIndex !== undefined) {
                    const monster = playerData.field.monsters[targetInfo.zoneIndex];
                    if (monster) {
                        monster.defModifier += effect.value;
                        this.log(`${monster.name} gained ${effect.value} DEF!`, 'spell');
                    }
                }
                break;

            case 'reviveMonster':
                if (playerData.graveyard.length > 0) {
                    const monsters = playerData.graveyard.filter(c => c.type === CardType.MONSTER);
                    if (monsters.length > 0 && targetInfo?.graveyardIndex !== undefined) {
                        const monster = monsters[targetInfo.graveyardIndex];
                        const gyIndex = playerData.graveyard.indexOf(monster);
                        playerData.graveyard.splice(gyIndex, 1);

                        // Find empty zone
                        const emptyZone = playerData.field.monsters.findIndex(z => z === null);
                        if (emptyZone !== -1) {
                            monster.position = 'attack';
                            monster.canAttack = false;
                            monster.turnSummoned = this.gameState.turn;
                            playerData.field.monsters[emptyZone] = monster;
                            this.log(`${monster.name} was special summoned from the graveyard!`, 'summon');
                        }
                    }
                }
                break;

            case 'equipBoostATK':
                if (targetInfo?.zoneIndex !== undefined) {
                    const monster = playerData.field.monsters[targetInfo.zoneIndex];
                    if (monster) {
                        monster.equippedCards.push(card);
                        monster.atkModifier += effect.value;
                        this.log(`${monster.name} is now equipped with ${card.name}!`, 'spell');
                    }
                }
                break;

            case 'directAttack':
                if (targetInfo?.zoneIndex !== undefined) {
                    const monster = playerData.field.monsters[targetInfo.zoneIndex];
                    if (monster) {
                        monster.canDirectAttack = true;
                        this.log(`${monster.name} can attack directly this turn!`, 'spell');
                    }
                }
                break;
        }
    }

    // Set a trap card
    setTrap(card, zoneIndex) {
        const playerData = this.gameState.currentPlayer === 'player' ? this.player : this.opponent;

        if (playerData.field.spellTraps[zoneIndex] !== null) {
            this.log('Zone is occupied!', 'damage');
            return false;
        }

        // Remove from hand
        const handIndex = playerData.hand.findIndex(c => c.instanceId === card.instanceId);
        if (handIndex !== -1) {
            playerData.hand.splice(handIndex, 1);
        }

        card.faceDown = true;
        card.turnSet = this.gameState.turn;
        playerData.field.spellTraps[zoneIndex] = card;

        this.log(`${this.gameState.currentPlayer === 'player' ? 'You' : 'Opponent'} set a card.`, 'trap');
        this.updateAllUI();
        return true;
    }

    // Check opponent traps on summon
    checkOpponentTraps(trigger, card) {
        const opponentData = this.opponent;

        for (let i = 0; i < opponentData.field.spellTraps.length; i++) {
            const trap = opponentData.field.spellTraps[i];
            if (trap && trap.type === CardType.TRAP && trap.faceDown && trap.turnSet < this.gameState.turn) {
                if (trap.effect?.trigger === trigger) {
                    // Check condition
                    if (trigger === 'onOpponentSummon' && trap.effect.condition?.minATK) {
                        if (card.atk < trap.effect.condition.minATK) continue;
                    }

                    // Activate trap
                    trap.faceDown = false;
                    this.log(`Opponent activated ${trap.name}!`, 'trap');

                    if (trap.effect.action === 'destroyMonster') {
                        // Find the summoned monster
                        const zoneIndex = this.player.field.monsters.findIndex(m => m?.instanceId === card.instanceId);
                        if (zoneIndex !== -1) {
                            this.player.graveyard.push(card);
                            this.player.field.monsters[zoneIndex] = null;
                            this.log(`${card.name} was destroyed by ${trap.name}!`, 'damage');
                        }
                    }

                    // Send trap to graveyard
                    opponentData.graveyard.push(trap);
                    opponentData.field.spellTraps[i] = null;
                    this.updateAllUI();
                    return true;
                }
            }
        }
        return false;
    }

    // Check counter traps
    checkCounterTraps(spellCard) {
        const opponentData = this.gameState.currentPlayer === 'player' ? this.opponent : this.player;

        for (let i = 0; i < opponentData.field.spellTraps.length; i++) {
            const trap = opponentData.field.spellTraps[i];
            if (trap && trap.type === CardType.TRAP && trap.faceDown &&
                trap.effect?.trigger === 'onOpponentSpell' && trap.turnSet < this.gameState.turn) {

                trap.faceDown = false;
                opponentData.graveyard.push(trap);
                opponentData.field.spellTraps[i] = null;
                return trap;
            }
        }
        return null;
    }

    // Attack
    attack(attackerIndex, targetIndex = null) {
        const attackerData = this.gameState.currentPlayer === 'player' ? this.player : this.opponent;
        const defenderData = this.gameState.currentPlayer === 'player' ? this.opponent : this.player;
        const attacker = attackerData.field.monsters[attackerIndex];

        if (!attacker || !attacker.canAttack || attacker.hasAttacked) {
            return false;
        }

        // Check for attack-blocking traps
        if (this.gameState.currentPlayer === 'player') {
            const attackTrap = this.checkAttackTraps(attacker, attackerIndex);
            if (attackTrap) {
                attacker.hasAttacked = true;
                attacker.canAttack = false;
                this.updateAllUI();
                return true;
            }
        }

        const attackerATK = attacker.atk + attacker.atkModifier;

        // Direct attack
        if (targetIndex === null || targetIndex === 'direct') {
            // Check if opponent has monsters
            const hasDefenders = defenderData.field.monsters.some(m => m !== null);
            if (hasDefenders && !attacker.canDirectAttack) {
                this.log('Cannot attack directly while opponent has monsters!', 'damage');
                return false;
            }

            defenderData.lp -= attackerATK;
            this.log(`${attacker.name} attacks directly for ${attackerATK} damage!`, 'damage');

            // Trigger damage effects
            this.triggerEffect(attacker, 'onDamage');

            this.checkGameOver();
        } else {
            // Attack a monster
            const defender = defenderData.field.monsters[targetIndex];
            if (!defender) return false;

            this.log(`${attacker.name} attacks ${defender.faceDown ? 'face-down monster' : defender.name}!`, 'damage');

            // Flip face-down monster
            if (defender.faceDown) {
                defender.faceDown = false;
                this.log(`Revealed: ${defender.name}!`, 'summon');
            }

            const defenderValue = defender.position === 'attack' ?
                defender.atk + defender.atkModifier :
                defender.def + defender.defModifier;

            if (defender.position === 'attack') {
                // Battle between ATK values
                if (attackerATK > defenderValue) {
                    const damage = attackerATK - defenderValue;
                    defenderData.lp -= damage;
                    defenderData.graveyard.push(defender);
                    defenderData.field.monsters[targetIndex] = null;
                    this.log(`${defender.name} destroyed! ${damage} damage dealt!`, 'damage');
                    this.triggerEffect(attacker, 'onDestroy');
                    this.triggerEffect(attacker, 'onDamage');
                } else if (attackerATK < defenderValue) {
                    const damage = defenderValue - attackerATK;
                    attackerData.lp -= damage;
                    attackerData.graveyard.push(attacker);
                    attackerData.field.monsters[attackerIndex] = null;
                    this.log(`${attacker.name} destroyed! ${damage} damage to you!`, 'damage');
                } else {
                    // Tie - both destroyed
                    attackerData.graveyard.push(attacker);
                    attackerData.field.monsters[attackerIndex] = null;
                    defenderData.graveyard.push(defender);
                    defenderData.field.monsters[targetIndex] = null;
                    this.log('Both monsters destroyed!', 'damage');
                }
            } else {
                // Attacking defense position
                if (attackerATK > defenderValue) {
                    defenderData.graveyard.push(defender);
                    defenderData.field.monsters[targetIndex] = null;
                    this.log(`${defender.name} destroyed!`, 'damage');
                    this.triggerEffect(attacker, 'onDestroy');
                } else if (attackerATK < defenderValue) {
                    const damage = defenderValue - attackerATK;
                    attackerData.lp -= damage;
                    this.log(`Defense too strong! ${damage} damage to you!`, 'damage');
                } else {
                    this.log('No damage dealt.', 'phase');
                }
            }

            this.checkGameOver();
        }

        attacker.hasAttacked = true;
        attacker.canAttack = false;
        attacker.canDirectAttack = false;
        this.attackingMonster = null;
        this.updateAllUI();
        return true;
    }

    // Check attack traps
    checkAttackTraps(attacker, attackerIndex) {
        for (let i = 0; i < this.opponent.field.spellTraps.length; i++) {
            const trap = this.opponent.field.spellTraps[i];
            if (trap && trap.type === CardType.TRAP && trap.faceDown &&
                trap.effect?.trigger === 'onOpponentAttack' && trap.turnSet < this.gameState.turn) {

                trap.faceDown = false;
                this.log(`Opponent activated ${trap.name}!`, 'trap');

                switch (trap.effect.action) {
                    case 'destroyAllAttackPosition':
                        this.player.field.monsters.forEach((m, idx) => {
                            if (m && m.position === 'attack') {
                                this.player.graveyard.push(m);
                                this.player.field.monsters[idx] = null;
                            }
                        });
                        this.log('All attack position monsters destroyed!', 'damage');
                        break;

                    case 'negateAndBurn':
                        const damage = attacker.atk + attacker.atkModifier;
                        this.player.lp -= damage;
                        this.log(`Attack negated! You take ${damage} damage!`, 'damage');
                        this.checkGameOver();
                        break;
                }

                this.opponent.graveyard.push(trap);
                this.opponent.field.spellTraps[i] = null;
                this.updateAllUI();
                return trap;
            }
        }
        return null;
    }

    // Trigger monster effects
    triggerEffect(card, trigger) {
        if (!card.effect || card.effect.trigger !== trigger) return;

        const playerData = this.gameState.currentPlayer === 'player' ? this.player : this.opponent;
        const opponentData = this.gameState.currentPlayer === 'player' ? this.opponent : this.player;

        switch (card.effect.action) {
            case 'gainLP':
                playerData.lp += card.effect.value;
                this.log(`${card.name}'s effect: Gained ${card.effect.value} LP!`, 'spell');
                break;

            case 'drawCard':
                for (let i = 0; i < card.effect.value; i++) {
                    this.drawCard(this.gameState.currentPlayer);
                }
                this.log(`${card.name}'s effect: Drew ${card.effect.value} card(s)!`, 'spell');
                break;

            case 'burnLP':
                opponentData.lp -= card.effect.value;
                this.log(`${card.name}'s effect: Opponent loses ${card.effect.value} LP!`, 'damage');
                this.checkGameOver();
                break;

            case 'opponentDiscard':
                if (opponentData.hand.length > 0) {
                    const discarded = opponentData.hand.pop();
                    opponentData.graveyard.push(discarded);
                    this.log(`${card.name}'s effect: Opponent discarded a card!`, 'spell');
                }
                break;

            case 'destroyMonster':
                if (card.effect.target === 'opponent') {
                    const targets = opponentData.field.monsters.filter(m => m !== null);
                    if (targets.length > 0) {
                        const targetIndex = opponentData.field.monsters.findIndex(m => m !== null);
                        const destroyed = opponentData.field.monsters[targetIndex];
                        opponentData.graveyard.push(destroyed);
                        opponentData.field.monsters[targetIndex] = null;
                        this.log(`${card.name}'s effect: ${destroyed.name} destroyed!`, 'damage');
                    }
                }
                break;
        }

        this.updateAllUI();
    }

    // Change monster position
    changePosition(zoneIndex) {
        const playerData = this.gameState.currentPlayer === 'player' ? this.player : this.opponent;
        const monster = playerData.field.monsters[zoneIndex];

        if (!monster) return false;

        if (monster.turnSummoned === this.gameState.turn) {
            this.log('Cannot change position on the turn summoned!', 'damage');
            return false;
        }

        if (monster.effect?.action === 'cannotDefend') {
            this.log('This monster cannot be switched to Defense Position!', 'damage');
            return false;
        }

        monster.position = monster.position === 'attack' ? 'defense' : 'attack';
        monster.faceDown = false;
        this.log(`${monster.name} changed to ${monster.position} position.`, 'phase');
        this.updateAllUI();
        return true;
    }

    // Check game over
    checkGameOver() {
        if (this.player.lp <= 0) {
            this.endGame('opponent', 'Your Life Points reached 0!');
        } else if (this.opponent.lp <= 0) {
            this.endGame('player', "Opponent's Life Points reached 0!");
        }
    }

    // End game
    endGame(winner, reason) {
        this.gameState.gameOver = true;
        this.gameState.winner = winner;

        const resultEl = document.getElementById('game-result');
        const reasonEl = document.getElementById('game-result-reason');
        const modal = document.getElementById('game-over-modal');

        if (winner === 'player') {
            resultEl.textContent = 'VICTORY!';
            resultEl.className = 'victory';
        } else {
            resultEl.textContent = 'DEFEAT';
            resultEl.className = 'defeat';
        }

        reasonEl.textContent = reason;
        modal.classList.remove('hidden');
    }

    // AI Turn
    aiTurn() {
        if (this.gameState.gameOver) return;

        // Draw phase
        this.log('Opponent draws a card.', 'phase');
        this.drawCard('opponent');
        this.gameState.hasDrawn = true;

        setTimeout(() => {
            if (this.gameState.gameOver) return;

            // Main phase
            this.gameState.phase = 'main';
            this.log("Opponent's Main Phase", 'phase');
            this.updateAllUI();

            setTimeout(() => {
                this.aiMainPhase();
            }, 800);
        }, 800);
    }

    aiMainPhase() {
        if (this.gameState.gameOver) return;

        // Try to summon a monster
        const monstersInHand = this.opponent.hand.filter(c => c.type === CardType.MONSTER);
        const emptyZones = this.opponent.field.monsters.map((m, i) => m === null ? i : -1).filter(i => i !== -1);
        const monstersOnField = this.opponent.field.monsters.filter(m => m !== null);

        if (monstersInHand.length > 0 && emptyZones.length > 0 && !this.gameState.hasNormalSummoned) {
            // Find best monster to summon
            let bestMonster = null;
            let tributeIndices = [];

            // Check for tribute summons first
            const highLevelMonsters = monstersInHand.filter(m => (m.level >= 5 && monstersOnField.length >= 1) || (m.level >= 7 && monstersOnField.length >= 2));

            if (highLevelMonsters.length > 0) {
                highLevelMonsters.sort((a, b) => b.atk - a.atk);
                const tributable = monstersOnField.filter(m => m !== null);
                const tributesNeeded = highLevelMonsters[0].level >= 7 ? 2 : 1;

                if (tributable.length >= tributesNeeded) {
                    bestMonster = highLevelMonsters[0];
                    // Pick weakest monsters as tributes
                    tributable.sort((a, b) => a.atk - b.atk);
                    for (let i = 0; i < tributesNeeded; i++) {
                        const idx = this.opponent.field.monsters.indexOf(tributable[i]);
                        if (idx !== -1) tributeIndices.push(idx);
                    }
                }
            }

            // If no tribute summon, normal summon
            if (!bestMonster) {
                const normalSummons = monstersInHand.filter(m => m.level <= 4);
                if (normalSummons.length > 0) {
                    normalSummons.sort((a, b) => b.atk - a.atk);
                    bestMonster = normalSummons[0];
                }
            }

            if (bestMonster) {
                const zone = emptyZones[0];
                this.summonMonster(bestMonster, zone, 'attack', tributeIndices.length > 0, tributeIndices);
            }
        }

        // Set spell/trap cards
        const settableCards = this.opponent.hand.filter(c => c.type === CardType.TRAP || (c.type === CardType.SPELL && c.spellType === SpellType.QUICKPLAY));
        const emptySpellZones = this.opponent.field.spellTraps.map((s, i) => s === null ? i : -1).filter(i => i !== -1);

        if (settableCards.length > 0 && emptySpellZones.length > 0) {
            this.setTrap(settableCards[0], emptySpellZones[0]);
        }

        // Activate spells
        const activatableSpells = this.opponent.hand.filter(c =>
            c.type === CardType.SPELL &&
            c.spellType === SpellType.NORMAL &&
            this.canAIActivateSpell(c)
        );

        activatableSpells.forEach(spell => {
            setTimeout(() => this.aiActivateSpell(spell), 500);
        });

        // Battle phase
        setTimeout(() => {
            if (this.gameState.gameOver) return;
            this.aiBattlePhase();
        }, 1500);
    }

    canAIActivateSpell(spell) {
        switch (spell.effect?.action) {
            case 'destroyMonster':
                return this.player.field.monsters.some(m => m !== null);
            case 'destroyAllMonsters':
                return this.player.field.monsters.some(m => m !== null);
            case 'gainLP':
                return this.opponent.lp < 6000;
            case 'drawCard':
                return true;
            case 'boostATK':
                return this.opponent.field.monsters.some(m => m !== null);
            case 'reviveMonster':
                return this.opponent.graveyard.some(c => c.type === CardType.MONSTER) &&
                       this.opponent.field.monsters.some(m => m === null);
            default:
                return false;
        }
    }

    aiActivateSpell(spell) {
        if (this.gameState.gameOver) return;

        let targetInfo = null;

        switch (spell.effect?.action) {
            case 'destroyMonster':
                const playerMonsters = this.player.field.monsters
                    .map((m, i) => ({ monster: m, index: i }))
                    .filter(x => x.monster !== null)
                    .sort((a, b) => (b.monster.atk + b.monster.atkModifier) - (a.monster.atk + a.monster.atkModifier));

                if (playerMonsters.length > 0) {
                    targetInfo = { zoneIndex: playerMonsters[0].index, isOpponent: true };
                }
                break;

            case 'boostATK':
                const ownMonsters = this.opponent.field.monsters
                    .map((m, i) => ({ monster: m, index: i }))
                    .filter(x => x.monster !== null);

                if (ownMonsters.length > 0) {
                    targetInfo = { zoneIndex: ownMonsters[0].index };
                }
                break;

            case 'reviveMonster':
                const deadMonsters = this.opponent.graveyard
                    .map((c, i) => ({ card: c, index: i }))
                    .filter(x => x.card.type === CardType.MONSTER)
                    .sort((a, b) => b.card.atk - a.card.atk);

                if (deadMonsters.length > 0) {
                    targetInfo = { graveyardIndex: 0 };
                }
                break;
        }

        this.activateSpell(spell, targetInfo);
    }

    aiBattlePhase() {
        if (this.gameState.gameOver) return;

        this.gameState.phase = 'battle';
        this.log("Opponent's Battle Phase", 'phase');
        this.enableAttacks();
        this.updateAllUI();

        // Find attackers
        const attackers = this.opponent.field.monsters
            .map((m, i) => ({ monster: m, index: i }))
            .filter(x => x.monster && x.monster.canAttack && x.monster.position === 'attack')
            .sort((a, b) => (b.monster.atk + b.monster.atkModifier) - (a.monster.atk + a.monster.atkModifier));

        let attackDelay = 0;

        attackers.forEach(({ monster, index }) => {
            setTimeout(() => {
                if (this.gameState.gameOver) return;

                // Find best target
                const playerMonsters = this.player.field.monsters
                    .map((m, i) => ({ monster: m, index: i }))
                    .filter(x => x.monster !== null);

                if (playerMonsters.length === 0) {
                    // Direct attack
                    this.attack(index, 'direct');
                } else {
                    // Find target we can beat
                    const attackerATK = monster.atk + monster.atkModifier;
                    const beatable = playerMonsters.filter(p => {
                        const defValue = p.monster.position === 'attack' ?
                            p.monster.atk + p.monster.atkModifier :
                            p.monster.def + p.monster.defModifier;
                        return attackerATK > defValue;
                    });

                    if (beatable.length > 0) {
                        // Attack the strongest we can beat
                        beatable.sort((a, b) => {
                            const aVal = a.monster.position === 'attack' ? a.monster.atk : a.monster.def;
                            const bVal = b.monster.position === 'attack' ? b.monster.atk : b.monster.def;
                            return bVal - aVal;
                        });
                        this.attack(index, beatable[0].index);
                    }
                    // If can't beat anything, don't attack
                }
            }, attackDelay);
            attackDelay += 1000;
        });

        // End turn
        setTimeout(() => {
            if (this.gameState.gameOver) return;
            this.aiEndTurn();
        }, attackDelay + 1000);
    }

    aiEndTurn() {
        if (this.gameState.gameOver) return;

        this.gameState.phase = 'end';
        this.log("Opponent's End Phase", 'phase');
        this.resetTurnState();

        // Switch to player
        this.gameState.turn++;
        this.gameState.currentPlayer = 'player';
        this.gameState.phase = 'draw';
        this.gameState.hasDrawn = false;

        this.log(`Turn ${this.gameState.turn} - Your Turn!`, 'phase');
        this.log('Draw Phase - Draw a card!', 'phase');
        this.updateAllUI();
    }

    // Logging
    log(message, type = '') {
        const logContent = document.getElementById('log-content');
        const entry = document.createElement('div');
        entry.className = `log-entry ${type}`;
        entry.textContent = message;
        logContent.insertBefore(entry, logContent.firstChild);

        // Keep only last 50 entries
        while (logContent.children.length > 50) {
            logContent.removeChild(logContent.lastChild);
        }
    }

    // UI Updates
    updateAllUI() {
        this.updateLifePoints();
        this.updateDeckCounts();
        this.updateHands();
        this.updateFields();
        this.updateGraveyards();
        this.updatePhaseButtons();
        this.updateTurnInfo();
    }

    updateLifePoints() {
        document.getElementById('player-lp').textContent = Math.max(0, this.player.lp);
        document.getElementById('opponent-lp').textContent = Math.max(0, this.opponent.lp);
    }

    updateDeckCounts() {
        document.getElementById('player-deck-count').textContent = this.player.deck.length;
        document.getElementById('opponent-deck-count').textContent = this.opponent.deck.length;
    }

    updateHands() {
        // Player hand
        const playerHand = document.getElementById('player-hand');
        playerHand.innerHTML = '';
        this.player.hand.forEach(card => {
            const cardEl = this.createCardElement(card, false);
            cardEl.addEventListener('click', (e) => this.onCardClick(e, card, 'hand'));
            cardEl.addEventListener('mouseenter', () => this.showCardPreview(card));
            cardEl.addEventListener('mouseleave', () => this.hideCardPreview());
            playerHand.appendChild(cardEl);
        });

        // Opponent hand (face down)
        const opponentHand = document.getElementById('opponent-hand');
        opponentHand.innerHTML = '';
        this.opponent.hand.forEach(() => {
            const cardEl = document.createElement('div');
            cardEl.className = 'card face-down';
            cardEl.innerHTML = '<div class="card-face"></div>';
            opponentHand.appendChild(cardEl);
        });
    }

    updateFields() {
        // Player monsters
        this.player.field.monsters.forEach((card, i) => {
            const zone = document.querySelector(`[data-zone="player-monster-${i}"]`);
            zone.innerHTML = '';
            if (card) {
                const cardEl = this.createCardElement(card, card.faceDown);
                if (card.position === 'defense') cardEl.classList.add('defense');
                if (card.canAttack) cardEl.classList.add('can-attack');
                cardEl.addEventListener('click', (e) => this.onFieldCardClick(e, card, i, 'monster'));
                cardEl.addEventListener('mouseenter', () => !card.faceDown && this.showCardPreview(card));
                cardEl.addEventListener('mouseleave', () => this.hideCardPreview());
                zone.appendChild(cardEl);
            }
        });

        // Player spells/traps
        this.player.field.spellTraps.forEach((card, i) => {
            const zone = document.querySelector(`[data-zone="player-spell-${i}"]`);
            zone.innerHTML = '';
            if (card) {
                const cardEl = this.createCardElement(card, card.faceDown);
                cardEl.addEventListener('click', (e) => this.onFieldCardClick(e, card, i, 'spellTrap'));
                cardEl.addEventListener('mouseenter', () => !card.faceDown && this.showCardPreview(card));
                cardEl.addEventListener('mouseleave', () => this.hideCardPreview());
                zone.appendChild(cardEl);
            }
        });

        // Opponent monsters
        this.opponent.field.monsters.forEach((card, i) => {
            const zone = document.querySelector(`[data-zone="opponent-monster-${i}"]`);
            zone.innerHTML = '';
            zone.classList.remove('attack-target');
            if (card) {
                const cardEl = this.createCardElement(card, card.faceDown);
                if (card.position === 'defense') cardEl.classList.add('defense');
                cardEl.addEventListener('click', (e) => this.onOpponentFieldClick(e, card, i));
                cardEl.addEventListener('mouseenter', () => !card.faceDown && this.showCardPreview(card));
                cardEl.addEventListener('mouseleave', () => this.hideCardPreview());
                zone.appendChild(cardEl);

                // Highlight as attack target
                if (this.attackingMonster !== null) {
                    zone.classList.add('attack-target');
                }
            } else if (this.attackingMonster !== null) {
                // Empty zone during attack = can be direct attack target indicator
            }
        });

        // Opponent spells/traps
        this.opponent.field.spellTraps.forEach((card, i) => {
            const zone = document.querySelector(`[data-zone="opponent-spell-${i}"]`);
            zone.innerHTML = '';
            if (card) {
                const cardEl = this.createCardElement(card, card.faceDown);
                zone.appendChild(cardEl);
            }
        });
    }

    updateGraveyards() {
        document.querySelector('#player-graveyard .card-count').textContent = this.player.graveyard.length;
        document.querySelector('#opponent-graveyard .card-count').textContent = this.opponent.graveyard.length;
    }

    updatePhaseButtons() {
        const buttons = {
            'btn-draw': 'draw',
            'btn-main': 'main',
            'btn-battle': 'battle',
            'btn-main2': 'main2',
            'btn-end': 'end'
        };

        Object.entries(buttons).forEach(([btnId, phase]) => {
            const btn = document.getElementById(btnId);
            btn.classList.remove('active');
            btn.disabled = this.gameState.currentPlayer !== 'player';

            if (this.gameState.phase === phase) {
                btn.classList.add('active');
            }
        });
    }

    updateTurnInfo() {
        document.getElementById('turn-count').textContent = this.gameState.turn;
        document.getElementById('current-phase').textContent = this.getPhaseDisplayName();
        document.getElementById('current-player').textContent =
            this.gameState.currentPlayer === 'player' ? 'Your Turn' : "Opponent's Turn";
    }

    getPhaseDisplayName() {
        const names = {
            'draw': 'Draw Phase',
            'main': 'Main Phase',
            'battle': 'Battle Phase',
            'main2': 'Main Phase 2',
            'end': 'End Phase'
        };
        return names[this.gameState.phase] || this.gameState.phase;
    }

    createCardElement(card, faceDown = false) {
        const el = document.createElement('div');
        el.className = `card ${card.type}`;
        if (card.monsterType === MonsterType.EFFECT) el.classList.add('effect');
        if (faceDown) el.classList.add('face-down');
        if (card.selected) el.classList.add('selected');

        if (faceDown) {
            el.innerHTML = '<div class="card-face"></div>';
        } else {
            let statsHtml = '';
            if (card.type === CardType.MONSTER) {
                const currentATK = card.atk + (card.atkModifier || 0);
                const currentDEF = card.def + (card.defModifier || 0);
                statsHtml = `
                    <div class="card-level">${'★'.repeat(card.level)}</div>
                    <div class="card-stats">
                        <span class="card-atk">ATK ${currentATK}</span>
                        <span class="card-def">DEF ${currentDEF}</span>
                    </div>
                `;
            }

            const cardImage = card.image
                ? `<img src="${card.image}" alt="${card.name}">`
                : card.icon;
            el.innerHTML = `
                <div class="card-face">
                    <div class="card-image">${cardImage}</div>
                    <div class="card-name">${card.name}</div>
                    ${statsHtml}
                </div>
            `;
        }

        return el;
    }

    showCardPreview(card) {
        const preview = document.getElementById('card-preview');
        const previewImage = document.getElementById('preview-image');
        const previewName = document.getElementById('preview-name');
        const previewType = document.getElementById('preview-type');
        const previewStats = document.getElementById('preview-stats');
        const previewDesc = document.getElementById('preview-description');

        if (card.image) {
            previewImage.innerHTML = `<img src="${card.image}" alt="${card.name}">`;
        } else {
            previewImage.textContent = card.icon;
        }
        previewName.textContent = card.name;

        let typeText = card.type.charAt(0).toUpperCase() + card.type.slice(1);
        if (card.type === CardType.MONSTER) {
            typeText += ` / ${card.attribute} / Level ${card.level}`;
            if (card.monsterType === MonsterType.EFFECT) typeText += ' / Effect';
        } else if (card.type === CardType.SPELL) {
            typeText += ` / ${card.spellType}`;
        } else if (card.type === CardType.TRAP) {
            typeText += ` / ${card.trapType}`;
        }
        previewType.textContent = typeText;

        if (card.type === CardType.MONSTER) {
            const currentATK = card.atk + (card.atkModifier || 0);
            const currentDEF = card.def + (card.defModifier || 0);
            previewStats.innerHTML = `<span class="atk">ATK ${currentATK}</span> / <span class="def">DEF ${currentDEF}</span>`;
        } else {
            previewStats.textContent = '';
        }

        previewDesc.textContent = card.description;
        preview.classList.remove('hidden');
    }

    hideCardPreview() {
        document.getElementById('card-preview').classList.add('hidden');
    }

    // Event handlers
    initEventListeners() {
        // Start button
        document.getElementById('btn-start-game').addEventListener('click', () => this.init());
        document.getElementById('btn-new-game').addEventListener('click', () => {
            document.getElementById('game-over-modal').classList.add('hidden');
            document.getElementById('start-screen').classList.remove('hidden');
            this.resetGame();
        });

        // Phase buttons
        document.getElementById('btn-draw').addEventListener('click', () => {
            if (this.gameState.phase === 'draw' && !this.gameState.hasDrawn) {
                this.drawCard('player');
                this.gameState.hasDrawn = true;
            }
        });
        document.getElementById('btn-main').addEventListener('click', () => this.setPhase('main'));
        document.getElementById('btn-battle').addEventListener('click', () => this.setPhase('battle'));
        document.getElementById('btn-main2').addEventListener('click', () => this.setPhase('main2'));
        document.getElementById('btn-end').addEventListener('click', () => this.setPhase('end'));

        // Monster zones (for summoning)
        document.querySelectorAll('[data-zone^="player-monster-"]').forEach(zone => {
            zone.addEventListener('click', (e) => {
                if (e.target === zone && this.selectedCard && this.pendingEffect === 'summon') {
                    const zoneIndex = parseInt(zone.dataset.zone.split('-')[2]);
                    this.completeSummon(zoneIndex);
                }
            });
        });

        // Spell/Trap zones (for setting)
        document.querySelectorAll('[data-zone^="player-spell-"]').forEach(zone => {
            zone.addEventListener('click', (e) => {
                if (e.target === zone && this.selectedCard && this.pendingEffect === 'set') {
                    const zoneIndex = parseInt(zone.dataset.zone.split('-')[2]);
                    this.completeSet(zoneIndex);
                }
            });
        });

        // Action menu buttons
        document.querySelectorAll('.action-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleAction(e.target.dataset.action));
        });

        // Click outside to close action menu
        document.addEventListener('click', (e) => {
            if (!e.target.closest('#action-menu') && !e.target.closest('.card')) {
                this.hideActionMenu();
                this.cancelSelection();
            }
        });

        // Direct attack zone
        document.getElementById('opponent-side').addEventListener('click', (e) => {
            if (this.attackingMonster !== null && e.target.id === 'opponent-side') {
                // Check if opponent has no monsters
                if (!this.opponent.field.monsters.some(m => m !== null)) {
                    const attackerIndex = this.player.field.monsters.findIndex(m => m?.instanceId === this.attackingMonster.instanceId);
                    if (attackerIndex !== -1) {
                        this.attack(attackerIndex, 'direct');
                    }
                }
            }
        });
    }

    onCardClick(e, card, location) {
        e.stopPropagation();

        if (this.gameState.currentPlayer !== 'player') return;
        if (this.gameState.phase !== 'main' && this.gameState.phase !== 'main2') return;

        this.selectedCard = card;
        this.showActionMenu(e, card, location);
    }

    onFieldCardClick(e, card, zoneIndex, zoneType) {
        e.stopPropagation();

        if (this.gameState.currentPlayer !== 'player') return;

        if (this.pendingEffect === 'selectTarget' && zoneType === 'monster') {
            this.completeSpellTarget(zoneIndex, false);
            return;
        }

        // Battle phase - select attacker
        if (this.gameState.phase === 'battle' && zoneType === 'monster') {
            if (card.canAttack && !card.hasAttacked && card.position === 'attack') {
                this.attackingMonster = card;
                this.log(`Select target for ${card.name}`, 'phase');
                this.updateAllUI();
                return;
            }
        }

        // Main phase - show options
        if ((this.gameState.phase === 'main' || this.gameState.phase === 'main2') && zoneType === 'monster') {
            this.selectedCard = card;
            this.showFieldActionMenu(e, card, zoneIndex);
        }
    }

    onOpponentFieldClick(e, card, zoneIndex) {
        e.stopPropagation();

        // Attack target selection
        if (this.attackingMonster !== null && this.gameState.phase === 'battle') {
            const attackerIndex = this.player.field.monsters.findIndex(m => m?.instanceId === this.attackingMonster.instanceId);
            if (attackerIndex !== -1) {
                this.attack(attackerIndex, zoneIndex);
            }
            return;
        }

        // Spell target selection
        if (this.pendingEffect === 'selectTarget') {
            this.completeSpellTarget(zoneIndex, true);
        }
    }

    showActionMenu(e, card, location) {
        const menu = document.getElementById('action-menu');

        // Position menu
        menu.style.left = `${e.clientX + 10}px`;
        menu.style.top = `${e.clientY}px`;

        // Show/hide appropriate buttons
        const summonBtn = menu.querySelector('[data-action="summon"]');
        const setMonsterBtn = menu.querySelector('[data-action="set-monster"]');
        const activateBtn = menu.querySelector('[data-action="activate"]');
        const setSpellBtn = menu.querySelector('[data-action="set-spell"]');
        const attackBtn = menu.querySelector('[data-action="attack"]');
        const positionBtn = menu.querySelector('[data-action="change-position"]');

        // Hide all first
        [summonBtn, setMonsterBtn, activateBtn, setSpellBtn, attackBtn, positionBtn].forEach(b => b.style.display = 'none');

        if (location === 'hand') {
            if (card.type === CardType.MONSTER) {
                if (!this.gameState.hasNormalSummoned) {
                    const tributesNeeded = card.tributesRequired || (card.level >= 7 ? 2 : (card.level >= 5 ? 1 : 0));
                    const monstersOnField = this.player.field.monsters.filter(m => m !== null).length;
                    const emptyZones = this.player.field.monsters.filter(m => m === null).length;

                    if (tributesNeeded <= monstersOnField && emptyZones > 0) {
                        summonBtn.style.display = 'block';
                        setMonsterBtn.style.display = 'block';
                    } else if (tributesNeeded === 0 && emptyZones > 0) {
                        summonBtn.style.display = 'block';
                        setMonsterBtn.style.display = 'block';
                    }
                }
            } else if (card.type === CardType.SPELL) {
                activateBtn.style.display = 'block';
                if (card.spellType === SpellType.QUICKPLAY || card.spellType === SpellType.CONTINUOUS) {
                    setSpellBtn.style.display = 'block';
                }
            } else if (card.type === CardType.TRAP) {
                setSpellBtn.style.display = 'block';
            }
        }

        menu.classList.remove('hidden');
    }

    showFieldActionMenu(e, card, zoneIndex) {
        const menu = document.getElementById('action-menu');

        menu.style.left = `${e.clientX + 10}px`;
        menu.style.top = `${e.clientY}px`;

        const positionBtn = menu.querySelector('[data-action="change-position"]');
        const attackBtn = menu.querySelector('[data-action="attack"]');

        // Hide all
        menu.querySelectorAll('.action-btn').forEach(b => b.style.display = 'none');

        // Show position change if valid
        if (card.turnSummoned < this.gameState.turn && !card.effect?.action?.includes('cannotDefend')) {
            positionBtn.style.display = 'block';
            positionBtn.dataset.zoneIndex = zoneIndex;
        }

        menu.querySelector('[data-action="cancel"]').style.display = 'block';
        menu.classList.remove('hidden');
    }

    hideActionMenu() {
        document.getElementById('action-menu').classList.add('hidden');
    }

    handleAction(action) {
        this.hideActionMenu();

        switch (action) {
            case 'summon':
                this.startSummon('attack');
                break;
            case 'set-monster':
                this.startSummon('defense');
                break;
            case 'activate':
                this.activateFromHand();
                break;
            case 'set-spell':
                this.startSet();
                break;
            case 'change-position':
                const btn = document.querySelector('[data-action="change-position"]');
                const zoneIndex = parseInt(btn.dataset.zoneIndex);
                this.changePosition(zoneIndex);
                break;
            case 'cancel':
                this.cancelSelection();
                break;
        }
    }

    startSummon(position) {
        if (!this.selectedCard) return;

        const card = this.selectedCard;
        const tributesNeeded = card.tributesRequired || (card.level >= 7 ? 2 : (card.level >= 5 ? 1 : 0));

        if (tributesNeeded > 0) {
            // Need to select tributes
            this.pendingEffect = 'selectTribute';
            this.pendingTributes = [];
            this.tributesNeeded = tributesNeeded;
            this.summonPosition = position;
            this.log(`Select ${tributesNeeded} monster(s) to tribute...`, 'phase');
            this.highlightTributeTargets();
        } else {
            // Direct summon - highlight zones
            this.pendingEffect = 'summon';
            this.summonPosition = position;
            this.highlightEmptyMonsterZones();
            this.log('Select a zone to summon...', 'phase');
        }
    }

    highlightEmptyMonsterZones() {
        this.player.field.monsters.forEach((m, i) => {
            if (m === null) {
                document.querySelector(`[data-zone="player-monster-${i}"]`).classList.add('highlight');
            }
        });
    }

    highlightTributeTargets() {
        this.player.field.monsters.forEach((m, i) => {
            if (m !== null) {
                const zone = document.querySelector(`[data-zone="player-monster-${i}"]`);
                zone.classList.add('highlight');
                zone.querySelector('.card')?.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.selectTribute(i);
                }, { once: true });
            }
        });
    }

    selectTribute(zoneIndex) {
        if (!this.pendingTributes.includes(zoneIndex)) {
            this.pendingTributes.push(zoneIndex);
            this.log(`Selected ${this.player.field.monsters[zoneIndex].name} as tribute.`, 'phase');
        }

        if (this.pendingTributes.length >= this.tributesNeeded) {
            this.clearHighlights();
            this.pendingEffect = 'summon';
            this.highlightEmptyMonsterZones();
            this.log('Select a zone to summon...', 'phase');
        }
    }

    completeSummon(zoneIndex) {
        if (!this.selectedCard) return;

        this.clearHighlights();
        this.summonMonster(
            this.selectedCard,
            zoneIndex,
            this.summonPosition,
            this.pendingTributes?.length > 0,
            this.pendingTributes || []
        );

        this.cancelSelection();
    }

    activateFromHand() {
        if (!this.selectedCard) return;

        const card = this.selectedCard;

        // Check if effect needs target
        if (card.effect?.action === 'destroyMonster' ||
            card.effect?.action === 'boostATK' ||
            card.effect?.action === 'boostDEF' ||
            card.effect?.action === 'equipBoostATK' ||
            card.effect?.action === 'directAttack') {

            this.pendingEffect = 'selectTarget';
            this.pendingSpell = card;

            if (card.effect.target === 'own' || card.effect.target === 'ownMonster') {
                this.highlightOwnMonsters();
            } else {
                this.highlightAllMonsters();
            }
            this.log('Select a target...', 'phase');
        } else if (card.effect?.action === 'reviveMonster') {
            // Auto-select first monster in graveyard for simplicity
            const monsters = this.player.graveyard.filter(c => c.type === CardType.MONSTER);
            if (monsters.length > 0) {
                this.activateSpell(card, { graveyardIndex: 0 });
            } else {
                this.log('No monsters in graveyard!', 'damage');
            }
            this.cancelSelection();
        } else {
            this.activateSpell(card);
            this.cancelSelection();
        }
    }

    highlightOwnMonsters() {
        this.player.field.monsters.forEach((m, i) => {
            if (m !== null) {
                document.querySelector(`[data-zone="player-monster-${i}"]`).classList.add('highlight');
            }
        });
    }

    highlightAllMonsters() {
        this.player.field.monsters.forEach((m, i) => {
            if (m !== null) {
                document.querySelector(`[data-zone="player-monster-${i}"]`).classList.add('highlight');
            }
        });
        this.opponent.field.monsters.forEach((m, i) => {
            if (m !== null) {
                document.querySelector(`[data-zone="opponent-monster-${i}"]`).classList.add('attack-target');
            }
        });
    }

    completeSpellTarget(zoneIndex, isOpponent) {
        if (!this.pendingSpell) return;

        this.clearHighlights();
        this.activateSpell(this.pendingSpell, { zoneIndex, isOpponent });
        this.cancelSelection();
    }

    startSet() {
        if (!this.selectedCard) return;

        this.pendingEffect = 'set';
        this.highlightEmptySpellZones();
        this.log('Select a zone to set...', 'phase');
    }

    highlightEmptySpellZones() {
        this.player.field.spellTraps.forEach((s, i) => {
            if (s === null) {
                document.querySelector(`[data-zone="player-spell-${i}"]`).classList.add('highlight');
            }
        });
    }

    completeSet(zoneIndex) {
        if (!this.selectedCard) return;

        this.clearHighlights();
        this.setTrap(this.selectedCard, zoneIndex);
        this.cancelSelection();
    }

    clearHighlights() {
        document.querySelectorAll('.card-zone').forEach(zone => {
            zone.classList.remove('highlight', 'attack-target');
        });
    }

    cancelSelection() {
        this.selectedCard = null;
        this.pendingEffect = null;
        this.pendingSpell = null;
        this.pendingTributes = [];
        this.tributesNeeded = 0;
        this.summonPosition = null;
        this.attackingMonster = null;
        this.clearHighlights();
        this.updateAllUI();
    }

    resetGame() {
        this.gameState = {
            turn: 0,
            phase: 'draw',
            currentPlayer: 'player',
            hasNormalSummoned: false,
            hasDrawn: false,
            gameOver: false,
            winner: null
        };

        this.player = {
            lp: 8000,
            deck: [],
            hand: [],
            field: {
                monsters: [null, null, null, null, null],
                spellTraps: [null, null, null, null, null],
                fieldSpell: null
            },
            graveyard: []
        };

        this.opponent = {
            lp: 8000,
            deck: [],
            hand: [],
            field: {
                monsters: [null, null, null, null, null],
                spellTraps: [null, null, null, null, null],
                fieldSpell: null
            },
            graveyard: []
        };

        this.selectedCard = null;
        this.attackingMonster = null;
        this.pendingEffect = null;

        document.getElementById('log-content').innerHTML = '';
        this.updateAllUI();
    }
}

// Initialize game when page loads
const game = new CardsDuel();

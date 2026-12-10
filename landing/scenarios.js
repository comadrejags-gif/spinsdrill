const scenarios = [
    {
        id: 1,
        gameType: 'HU',
        heroPosition: 'BTN',    // en HU, BTN actúa como SB
        stacks: [940, 0, 560],  // BTN=940, SB=0 (eliminado), BB=560
        bigBlind: 80, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'T', suit: 'hearts' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: '9', suit: 'diamonds' }
        ],
        actions: [
            { position: 'BTN', type: 'pending' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: 'Heads-up. BTN (héroe) con T9o.',
        validActions: ['allin'], // acciones correctas call, raise, allin, fold
        explanation: 'En heads-up, T9o es una mano suficientemente fuerte para hacer Open Shove con stacks cortos. Call o raise no son óptimos.'
    },
    {
        id: 2,
        gameType: 'HU',
        heroPosition: 'BTN',    // en HU, BTN actúa como SB
        stacks: [1020, 0, 480], // BTN=1020, SB=0 (eliminado), BB=480
        bigBlind: 80, // define el tamaño de la ciega grande
        heroCards: [
            { rank: '7', suit: 'diamonds' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: 'T', suit: 'diamonds' }
        ],
        actions: [
            { position: 'BTN', type: 'pending' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: 'Heads-up. BTN (héroe) con T7s.',
        validActions: ['allin'], // acciones correctas call, raise, allin, fold
        explanation: 'En heads-up, T7s es una mano muy suficientemente fuerte para hacer Open Shove con stacks cortos. Call o raise no son óptimos.'
    },
    {
        id: 3,
        gameType: 'HU',
        heroPosition: 'BB',    // en HU, BTN actúa como SB
        stacks: [990, 0, 510],  // BTN=940, SB=0 (eliminado), BB=560
        bigBlind: 60, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'A', suit: 'diamonds' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: '6', suit: 'spades' }
        ],
        actions: [
            { position: 'BTN', type: 'raise' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: 'Heads-up. heroe en BB con A6o.',
        validActions: ['allin'], // acciones correctas call, raise, allin, fold
        explanation: 'En heads-up, A6o es una mano muy suficientemente fuerte para defender con All-in contra un raise del BTN. Call o raise son errores.'
    },
    {
        id: 4,
        gameType: 'HU',
        heroPosition: 'BTN',    // en HU, BTN actúa como SB
        stacks: [255, 0, 1245],  // BTN=255, SB=0 (eliminado), BB=1245
        bigBlind: 60, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'T', suit: 'hearts' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: '5', suit: 'diamonds' }
        ],
        actions: [
            { position: 'BTN', type: 'pending' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: 'Heads-up. BTN (héroe) con T5o.',
        validActions: ['allin', 'fold'], // acciones correctas call, raise, allin, fold
        explanation: 'En heads-up, T5o es una mano border-line ir all-in o foldear esta bien, hacer limp es un error.'
    },
    {
        id: 5,
        gameType: '3way',
        heroPosition: 'SB',    // en HU, BTN actúa como SB
        stacks: [520, 335, 645],  // BTN=940, SB=335, BB=645
        bigBlind: 40, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'K', suit: 'hearts' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: 'T', suit: 'hearts' }
        ],
        actions: [
            { position: 'BTN', type: 'fold' },
            { position: 'SB', type: 'pending' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: 'Nuestro heroe esta en SB con KTs.',
        validActions: ['allin'], // acciones correctas call, raise, allin, fold
        explanation: 'En la SB con un stack de 8bb y KTs, la mejor jugada es ir all-in. Call o raise son errores.'
    },
    {
        id: 6,
        gameType: '3way',
        heroPosition: 'BB',    // en HU, BTN actúa como SB
        stacks: [669, 368, 463],  // BTN=940, SB=0 (eliminado), BB=560
        bigBlind: 60, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'A', suit: 'diamonds' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: '2', suit: 'spades' }
        ],
        actions: [
            { position: 'BTN', type: 'limp' },
            { position: 'SB', type: 'limp' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: 'Heroe en BB con A2o.',
        validActions: ['call'], // acciones correctas call, raise, allin, fold
        explanation: 'En 3-way, A2o es una mano muy debil para subir, es muy fuerte para intentar robar, pero es perfecta para jugar call.'
    },
    {
        id: 7,
        gameType: '3way',
        heroPosition: 'BTN',    // en HU, BTN actúa como SB
        stacks: [632, 699, 169],  // BTN=940, SB=0 (eliminado), BB=560
        bigBlind: 60, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'A', suit: 'spades' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: 'Q', suit: 'spades' }
        ],
        actions: [
            { position: 'BTN', type: 'pending' },
            { position: 'SB', type: 'pending' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: '3-WAY, Heroe en BTN con AQs.',
        validActions: ['allin'], // acciones correctas call, raise, allin, fold
        explanation: 'Con 11bb y AQs en BTN, la mejor jugada es ir all-in. Call o raise son errores.'
    },
    {
        id: 8,
        gameType: '3way',
        heroPosition: 'BB',    // en HU, BTN actúa como SB
        stacks: [719, 475, 306],  // BTN=940, SB=0 (eliminado), BB=560
        bigBlind: 40, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'Q', suit: 'clubs' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: 'A', suit: 'clubs' }
        ],
        actions: [
            { position: 'BTN', type: 'limp' },
            { position: 'SB', type: 'raise' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: '3-WAY, Heroe en BB con AQs.',
        validActions: ['allin'], // acciones correctas call, raise, allin, fold
        explanation: 'Con 11bb y AQs en BB, la mejor jugada es ir all-in. a pesar que BTN hizo LIMP y SB ROL o Isolation raise.'
    },
    {
        id: 9,
        gameType: '3way',
        heroPosition: 'BB',    // en HU, BTN actúa como SB
        stacks: [759, 475, 266],  // BTN=940, SB=0 (eliminado), BB=560
        bigBlind: 40, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'Q', suit: 'hearts' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: 'T', suit: 'spades' }
        ],
        actions: [
            { position: 'BTN', type: 'limp' },
            { position: 'SB', type: 'fold' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: '3-WAY, Heroe en BB con QTo, BTN limp, SB fold.',
        validActions: ['call'], // acciones correctas call, raise, allin, fold
        explanation: 'A pesar de que QTo es una mano decente, con stacks cortos y un limp previo, la mejor jugada es hacer call y ver el flop. Raise o all-in son errores.'
    },
    {
        id: 10,
        gameType: 'HU',
        heroPosition: 'BTN',    // en HU, BTN actúa como SB
        stacks: [240, 0, 1260],  // BTN=940, SB=0 (eliminado), BB=560
        bigBlind: 120, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'T', suit: 'hearts' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: '8', suit: 'hearts' }
        ],
        actions: [
            { position: 'BTN', type: 'pending' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: 'Heads-up. BTN (héroe) con T8s.',
        validActions: ['allin'], // acciones correctas call, raise, allin, fold
        explanation: 'En heads-up, con stack de 2bb debemos ir all-in con el 90% de nuestras manos. T8s es Open Shove. Call o raise son errores.'
    },
    {
        id: 11,
        gameType: 'HU',
        heroPosition: 'BTN',    // en HU, BTN actúa como SB
        stacks: [420, 0, 1080],  // BTN=940, SB=0 (eliminado), BB=560
        bigBlind: 100, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'Q', suit: 'spades' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: 'T', suit: 'diamonds' }
        ],
        actions: [
            { position: 'BTN', type: 'pending' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: 'Heads-up. BTN (héroe) con QTo.',
        validActions: ['allin'], // acciones correctas call, raise, allin, fold
        explanation: 'En heads-up, stack efectivo de 4bb, debos open shovear el 70% del mazo, asi que QTo es mas que asuficiete para ir all-in directo.'
    },
    {
        id: 12,
        gameType: 'HU',
        heroPosition: 'BB',    // en HU, BTN actúa como SB
        stacks: [710, 0, 790],  // BTN=940, SB=0 (eliminado), BB=560
        bigBlind: 80, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'Q', suit: 'hearts' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: 'K', suit: 'spades' }
        ],
        actions: [
            { position: 'BTN', type: 'limp' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: 'Heads-up. BB (héroe) con KQo versus limp de BTN.',
        validActions: ['allin'], // acciones correctas call, raise, allin, fold
        explanation: 'En heads-up, KQo es una mano muy suficientemente fuerte para hacer ROL all-in con stacks cortos. Call o raise no son óptimos.'
    },
    {
        id: 13,
        gameType: 'HU',
        heroPosition: 'BTN',    // en HU, BTN actúa como SB
        stacks: [710, 0, 790],  // BTN=940, SB=0 (eliminado), BB=560
        bigBlind: 80, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'J', suit: 'diamonds' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: 'Q', suit: 'spades' }
        ],
        actions: [
            { position: 'BTN', type: 'pending' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: 'Heads-up. BTN (héroe) con JQo.',
        validActions: ['allin'], // acciones correctas call, raise, allin, fold
        explanation: 'En heads-up y en el boton con JQo el open shove es mas EV que hacer call o raise.'
    },
    {
        id: 14,
        gameType: '3way',
        heroPosition: 'SB',    // en HU, BTN actúa como SB
        stacks: [440, 430, 630],  // BTN=940, SB=0 (eliminado), BB=560
        bigBlind: 30, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'Q', suit: 'diamonds' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: 'A', suit: 'spades' }
        ],
        actions: [
            { position: 'BTN', type: 'limp' },
            { position: 'SB', type: 'pending' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: 'Heroe se enfrenta a un limp de BTN con AQo en SB.',
        validActions: ['allin'], // acciones correctas call, raise, allin, fold
        explanation: 'Con AQo en SB, con un stack efectivo de 14bb, es mas EV hacer ROL all-in.'
    },
    {
        id: 15,
        gameType: '3way',
        heroPosition: 'BTN',    // en HU, BTN actúa como SB
        stacks: [415, 645, 440],  // BTN=940, SB=0 (eliminado), BB=560
        bigBlind: 30, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'A', suit: 'clubs' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: 'T', suit: 'clubs' }
        ],
        actions: [
            { position: 'BTN', type: 'pending' },
            { position: 'SB', type: 'pending' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: 'Estamos en BTN con ATs y 15bb de stack efectivo.',
        validActions: ['raise'], // acciones correctas call, raise, allin, fold
        explanation: 'Con ATs en BTN y 15bb de stack efectivo, la mejor jugada es hacer un raise estándar. All-in es demasiado agresivo y  3-handed no queremos hacer demasido limp.'
    },
    {
        id: 16,  // número único, incrementa
        gameType: '3way',
        heroPosition: 'BB',  // 'BTN', 'SB' o 'BB'
        stacks: [500, 500, 500],  // siempre sumar 1500
        bigBlind: 20, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'A', suit: 'spades' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: 'Q', suit: 'diamonds' }
        ],
        actions: [
            { position: 'BTN', type: 'raise' },  // tipos: 'fold', 'limp', 'raise', 'allin', 'pending'
            { position: 'SB', type: 'fold' },
            { position: 'BB', type: 'pending' }  // el héroe siempre 'pending'
        ],
        actionSequenceText: 'BTN raises a 2bb, SB folds. Héroe en BB con AQo.',
        validActions: ['allin'],  // acciones correctas call, raise, allin, fold
        explanation: 'AQo es suficientemente fuerte en BB para hacer 3bet all-in, pero no es optima para jugar call o 3bet pequeño, incluso con stacks de 25bb.'
    },
    {
        id: 17,  // número único, incrementa
        gameType: '3way',
        heroPosition: 'BTN',  // 'BTN', 'SB' o 'BB'
        stacks: [415, 425, 660],  // siempre sumar 1500 (BTN, SB, BB)
        bigBlind: 60, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'A', suit: 'clubs' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: '7', suit: 'diamonds' }
        ],
        actions: [
            { position: 'BTN', type: 'pending' },  // tipos: 'fold', 'limp', 'raise', 'allin', 'pending'
            { position: 'SB', type: 'pending' },
            { position: 'BB', type: 'pending' }  // el héroe siempre 'pending'
        ],
        actionSequenceText: 'Héroe en BTN con A7o.',
        validActions: ['allin'],  // acciones correctas call, raise, allin, fold
        explanation: 'A7o es All-in desde BTN con stacks cortos. Call o raise no son óptimos.'
    },
    {
        id: 18,  // número único, incrementa
        gameType: '3way',
        heroPosition: 'BB',  // 'BTN', 'SB' o 'BB'
        stacks: [440, 530, 530],  // siempre sumar 1500 (BTN, SB, BB)
        bigBlind: 30, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'A', suit: 'spades' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: '7', suit: 'hearts' }
        ],
        actions: [
            { position: 'BTN', type: 'limp' },  // tipos: 'fold', 'limp', 'raise', 'allin', 'pending'
            { position: 'SB', type: 'limp' },
            { position: 'BB', type: 'pending' }  // el héroe siempre 'pending'
        ],
        actionSequenceText: 'Héroe en BB con A7o. BTN y SB hacen limp.',
        validActions: ['allin'],  // acciones correctas call, raise, allin, fold
        explanation: 'A7o es All-in desde BB con stacks cortos vs dos limpers, ir All-in es la mejor jugada.'

    },
    {
        id: 19,  // número único, incrementa
        gameType: '3way',
        heroPosition: 'BB',  // 'BTN', 'SB' o 'BB'
        stacks: [520, 475, 505],  // siempre sumar 1500 (BTN, SB, BB)
        bigBlind: 30, // define el tamaño de la ciega grande
        heroCards: [
            { rank: '5', suit: 'spades' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: '5', suit: 'diamonds' }
        ],
        actions: [
            { position: 'BTN', type: 'fold' },  // tipos: 'fold', 'limp', 'raise', 'allin', 'pending'
            { position: 'SB', type: 'raise' },
            { position: 'BB', type: 'pending' }  // el héroe siempre 'pending'
        ],
        actionSequenceText: 'Héroe en BB con 55. BTN foldea, SB hace raise.',
        validActions: ['allin'],  // acciones correctas call, raise, allin, fold
        explanation: '55 es All-in desde BB con stacks de menos de 20BB. Call o 3bet no son óptimos.'
    },
    {
        id: 20,  // número único, incrementa
        gameType: '3way',
        heroPosition: 'BTN',  // 'BTN', 'SB' o 'BB'
        stacks: [518, 486, 496],  // siempre sumar 1500 (BTN, SB, BB)
        bigBlind: 80, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'A', suit: 'spades' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: 'J', suit: 'clubs' }
        ],
        actions: [
            { position: 'BTN', type: 'pending' },  // tipos: 'fold', 'limp', 'raise', 'allin', 'pending'
            { position: 'SB', type: 'pending' },
            { position: 'BB', type: 'pending' }  // el héroe siempre 'pending'
        ],
        actionSequenceText: 'Héroe en BTN con AJo. stacks super cortos',
        validActions: ['allin'],  // acciones correctas call, raise, allin, fold
        explanation: 'AJo es All-in desde BTN con stacks cortos. Call o raise no son óptimos.'
    },
    {
        id: 21,
        gameType: 'HU',
        heroPosition: 'BTN',    // en HU, BTN actúa como SB
        stacks: [750, 0, 750],  // BTN=750, SB=0 (eliminado), BB=750
        bigBlind: 80, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'A', suit: 'spades' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: 'J', suit: 'clubs' }
        ],
        actions: [
            { position: 'BTN', type: 'pending' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: 'Heads-up. BTN (héroe) con AJo.',
        validActions: ['raise', 'allin'],
        explanation: 'En heads-up, AJo es una mano fuerte. Puedes subir o incluso ir all-in dependiendo de la dinámica del juego.'
    },
    {
        id: 22,
        gameType: 'HU',
        heroPosition: 'BTN',    // en HU, BTN actúa como SB
        stacks: [810, 0, 690],  // BTN=810, SB=0 (eliminado), BB=690
        bigBlind: 100, // define el tamaño de la ciega grande
        heroCards: [
            { rank: '7', suit: 'hearts' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: '8', suit: 'spades' }
        ],
        actions: [
            { position: 'BTN', type: 'pending' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: 'Heads-up. BTN (héroe) con 78o.',
        validActions: ['allin'], // acciones correctas call, raise, allin, fold
        explanation: 'En heads-up, con stack tan cortos es mejor open shovear 87o.'
    },
    {
        id: 23,
        gameType: 'HU',
        heroPosition: 'BB',    // en HU, BTN actúa como SB
        stacks: [790, 0, 710],  // BTN=790, SB=0 (eliminado), BB=710
        bigBlind: 100, // define el tamaño de la ciega grande
        heroCards: [
            { rank: '3', suit: 'diamonds' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: 'A', suit: 'spades' }
        ],
        actions: [
            { position: 'BTN', type: 'limp' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: 'Heads-up. BB (héroe) con A3o.',
        validActions: ['allin'], // acciones correctas call, raise, allin, fold
        explanation: 'En heads-up, A3o es una mano muy suficientemente fuerte para ir all-in contra un limp del BTN.'
    },
    {
        id: 24,
        gameType: 'HU',
        heroPosition: 'BTN',    // en HU, BTN actúa como SB
        stacks: [940, 0, 560],  // BTN=940, SB=0 (eliminado), BB=560
        bigBlind: 80, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'Q', suit: 'diamonds' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: '6', suit: 'diamonds' }
        ],
        actions: [
            { position: 'BTN', type: 'pending' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: 'Heads-up. BTN (héroe) con Q6s.',
        validActions: ['allin'], // acciones correctas call, raise, allin, fold
        explanation: 'En heads-up, Q6s es una mano muy suficientemente fuerte para hacer Open Shove con stacks cortos. Call o raise no son óptimos.'
    },
    {
        id: 25,
        gameType: 'HU',
        heroPosition: 'BTN',    // en HU, BTN actúa como SB
        stacks: [780, 0, 720],  // BTN=780, SB=0 (eliminado), BB=720
        bigBlind: 120, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'Q', suit: 'hearts' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: 'K', suit: 'diamonds' }
        ],
        actions: [
            { position: 'BTN', type: 'pending' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: 'Heads-up. BTN (héroe) con KQo.',
        validActions: ['allin'], // acciones correctas call, raise, allin, fold
        explanation: 'En heads-up, KQo es una mano muy suficientemente fuerte para hacer Open Shove con 6bb effective stacks.'
    },
    {
        id: 26,
        gameType: 'HU',
        heroPosition: 'BTN',    // en HU, BTN actúa como SB
        stacks: [620, 0, 880],  // BTN=620, SB=0 (eliminado), BB=880
        bigBlind: 100, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'Q', suit: 'hearts' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: '9', suit: 'clubs' }
        ],
        actions: [
            { position: 'BTN', type: 'pending' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: 'Heads-up. BTN (héroe) con Q9o.',
        validActions: ['allin'], // acciones correctas call, raise, allin, fold
        explanation: 'En heads-up, Q9o es una mano muy suficientemente fuerte para hacer Open Shove con stacks cortos. Call o raise no son óptimos.'
    },
    {
        id: 27,
        gameType: 'HU',
        heroPosition: 'BB',    // en HU, BTN actúa como SB
        stacks: [1134, 0, 366],  // BTN=1134, SB=0 (eliminado), BB=366
        bigBlind: 30, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'A', suit: 'hearts' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: '5', suit: 'spades' }
        ],
        actions: [
            { position: 'BTN', type: 'limp' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: 'Heads-up. BB (héroe) con A5o. BTN juega limp.',
        validActions: ['allin'], // acciones correctas call, raise, allin, fold
        explanation: 'En heads-up, A5o es una mano muy suficientemente fuerte para hacer ROL all-in con stacks cortos.'
    },
    {
        id: 28,
        gameType: 'HU',
        heroPosition: 'BTN',    // en HU, BTN actúa como SB
        stacks: [336, 0, 1164],  // BTN=336, SB=0 (eliminado), BB=1164
        bigBlind: 30, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'K', suit: 'diamonds' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: '7', suit: 'clubs' }
        ],
        actions: [
            { position: 'BTN', type: 'pending' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: 'Heads-up. BTN (héroe) con K7o.',
        validActions: ['allin'], // acciones correctas call, raise, allin, fold
        explanation: 'En heads-up, K7o es una mano muy suficientemente fuerte para hacer Open Shove con estos stacks.'
    },
    {
        id: 29,
        gameType: 'HU',
        heroPosition: 'BB',    // en HU, BTN actúa como SB
        stacks: [1179, 0, 321],  // BTN=1179, SB=0 (eliminado), BB=321
        bigBlind: 30, // define el tamaño de la ciega grande
        heroCards: [
            { rank: 'J', suit: 'spades' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: '7', suit: 'diamonds' }
        ],
        actions: [
            { position: 'BTN', type: 'limp' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        actionSequenceText: 'Heads-up. BB (héroe) con J7o.',
        validActions: ['call'], // acciones correctas call, raise, allin, fold
        explanation: 'En heads-up, J7o es una mano muy debil para hacer ROL, por tanto el check es la opción más adecuada.'
    },
    {
        id: 30,
        gameType: '3way',
        heroPosition: 'SB',  // 'BTN', 'SB' o 'BB'
        stacks: [773, 346, 391],  // siempre sumar 1500 (BTN, SB, BB)
        bigBlind: 30, // define el tamaño de la ciega grande
        heroCards: [
            { rank: '8', suit: 'spades' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: '9', suit: 'diamonds' }
        ],
        actions: [
            { position: 'BTN', type: 'limp' },  // tipos: 'fold', 'limp', 'raise', 'allin', 'pending'
            { position: 'SB', type: 'pending' },
            { position: 'BB', type: 'pending' }  // el héroe siempre 'pending'
        ],
        actionSequenceText: 'Héroe en SB con 89o. vs limp de BTN y BB.',
        validActions: ['fold'],  // acciones correctas call, raise, allin, fold
        explanation: '89o es Fold desde SB versus un limp de BTN y BB por actuar.'
    },
    {
        id: 31,  // número único, incrementa
        gameType: '3way',
        heroPosition: 'BB',  // 'BTN', 'SB' o 'BB'
        stacks: [391, 803, 306],  // siempre sumar 1500 (BTN, SB, BB)
        bigBlind: 30, // define el tamaño de la ciega grande
        heroCards: [
            { rank: '6', suit: 'spades' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: 'A', suit: 'diamonds' }
        ],
        actions: [
            { position: 'BTN', type: 'fold' },  // tipos: 'fold', 'limp', 'raise', 'allin', 'pending'
            { position: 'SB', type: 'limp' },
            { position: 'BB', type: 'pending' }  // el héroe siempre 'pending'
        ],
        actionSequenceText: 'Héroe en BB con 6Ao. vs fold de BTN y limp de SB.',
        validActions: ['allin'],  // acciones correctas call, raise, allin, fold
        explanation: '6Ao es All-in en BB versus un fold de BTN y un limp de SB.'
    },
    {
        id: 32,  // número único, incrementa
        gameType: '3way',
        heroPosition: 'BTN',  // 'BTN', 'SB' o 'BB'
        stacks: [430, 401, 669],  // siempre sumar 1500 (BTN, SB, BB)
        bigBlind: 20, // define el tamaño de la ciega grande
        heroCards: [
            { rank: '5', suit: 'hearts' }, // 'hearts', 'diamonds', 'clubs', 'spades'
            { rank: 'A', suit: 'clubs' }
        ],
        actions: [
            { position: 'BTN', type: 'pending' },  // tipos: 'fold', 'limp', 'raise', 'allin', 'pending'
            { position: 'SB', type: 'pending' },
            { position: 'BB', type: 'pending' }  // el héroe siempre 'pending'
        ],
        actionSequenceText: 'Héroe en BTN con 5A con stack de 20bbs.',
        validActions: ['raise'],  // acciones correctas call, raise, allin, fold
        explanation: '5Ao es open raise en BTN con stack de 21bbs.'
    },
    // ============================================================
    // MANO 1 – PokerStars #262673770832 | Nivel V (40/80) | HU
    // Héroe: comadrejags21 (BB) con K♠Q♣ | 6.15bb efectivos
    // Villano: sourito71 (BTN/SB) con 12.6bb va ALL-IN
    // Resultado real: héroe pagó all-in y perdió (villano tenía 88)
    // ⚠️ Esta es una decisión MARGINAL: se necesita ~45.6% equity para
    //    pagar (por el refund del exceso del villano). KQo vs rango de
    //    shove SB a 6bb está justo en el límite. Revisar con tus tablas.
    // ============================================================
    {
        id: 33,
        gameType: 'HU',
        heroPosition: 'BB',
        stacks: [1008, 0, 492],
        bigBlind: 80,
        heroCards: [
            { rank: 'K', suit: 'spades' },
            { rank: 'Q', suit: 'clubs' }
        ],
        actions: [
            { position: 'BTN', type: 'allin' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        situation: 'vs-shove',
        actionSequenceText: 'HU. BTN/SB (12.6bb) va ALL-IN. Héroe en BB con KQo (6.15bb).',
        validActions: ['call'], // TODO: revisar con tus tablas (marginal)
        explanation: 'KQo vs shove de SB a 6bb stack efectivo es call retable.'
    },

    // ============================================================
    // MANO 2 – PokerStars #262673770192 | Nivel V (40/80) | HU
    // Héroe: comadrejags21 (BTN/SB) con 6♣J♠ | 5.15bb efectivos
    // Villano: sourito71 (BB) con 13.6bb
    // Acción real: héroe open-shove 412, villano fold
    // ============================================================
    {
        id: 34,
        gameType: 'HU',
        heroPosition: 'BTN',
        stacks: [412, 0, 1088],
        bigBlind: 80,
        heroCards: [
            { rank: '6', suit: 'clubs' },
            { rank: 'J', suit: 'spades' }
        ],
        actions: [
            { position: 'BTN', type: 'pending' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        situation: 'RFI',
        actionSequenceText: 'HU. Héroe en BTN/SB con 5.15bb, sin acción previa. J6o.',
        validActions: ['allin'], // TODO: revisar. J6o ~en el 60-70% de shove a 5bb.
        explanation: '// Con stack efectivo de 5bb, J6o es un open shove.'
    },

    // ============================================================
    // MANO 3 – PokerStars #262673768170 | Nivel V (40/80) | HU
    // Héroe: comadrejags21 (BB) con 5♠4♥ | 6.15bb efectivos
    // Villano: sourito71 (BTN/SB) con 12.6bb hace LIMP
    // Acción real: héroe checkea su opción
    // ⚠️ Punto interesante: tras el limp, héroe puede check o shove.
    //    Con 54o y 6bb, check es lo estándar (jugabilidad postflop).
    // ============================================================
    {
        id: 35,
        gameType: 'HU',
        heroPosition: 'BB',
        stacks: [1008, 0, 492],
        bigBlind: 80,
        heroCards: [
            { rank: '5', suit: 'spades' },
            { rank: '4', suit: 'hearts' }
        ],
        actions: [
            { position: 'BTN', type: 'limp' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        situation: 'vs-limp',
        actionSequenceText: 'HU. BTN/SB hace LIMP. Héroe en BB con 54o (6.15bb) tiene opción.',
        validActions: ['check'], // TODO: valorar si shove como bluff entra en tu rango
        explanation: '54o podria ser bluff all in, pero en micros entra mas en el rago de check.'
    },

    // ============================================================
    // MANO 4 – PokerStars #262673767062 | Nivel V (40/80) | HU
    // Héroe: comadrejags21 (BTN/SB) con 6♠6♥ | 6.3bb efectivos
    // Villano: sourito71 (BB) con 6.3bb (stack corto)
    // Acción real: héroe open-shove 996, villano paga all-in con ATo
    // ============================================================
    {
        id: 36,
        gameType: 'HU',
        heroPosition: 'BTN',
        stacks: [996, 0, 504],
        bigBlind: 80,
        heroCards: [
            { rank: '6', suit: 'spades' },
            { rank: '6', suit: 'hearts' }
        ],
        actions: [
            { position: 'BTN', type: 'pending' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        situation: 'RFI',
        actionSequenceText: 'HU. Héroe en BTN/SB con 66 (12.45bb nominales, 6.3bb efectivos vs BB).',
        validActions: ['allin', 'raise'], // TODO: revisar. 66 es shove claro a 6bb.
        explanation: 'All in muy claro con 66 a 6bb efectivos. Raise no es optimo, pero es jugable.'
    },

    // ============================================================
    // MANO 5 – PokerStars #262673766307 | Nivel V (40/80) | HU
    // Héroe: comadrejags21 (BTN/SB) con 3♣6♣ | 6.3bb efectivos
    // Villano: sourito71 (BB) con 6.3bb
    // Acción real: héroe FOLD
    // ⚠️ A 6bb SB, el rango de shove estándar incluye ~80% de manos,
    //    63s es borderline. El fold puede ser un leak. Tú decides.
    // ============================================================
    {
        id: 37,
        gameType: 'HU',
        heroPosition: 'BTN',
        stacks: [996, 0, 504],
        bigBlind: 80,
        heroCards: [
            { rank: '3', suit: 'clubs' },
            { rank: '6', suit: 'clubs' }
        ],
        actions: [
            { position: 'BTN', type: 'pending' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        situation: 'RFI',
        actionSequenceText: 'HU. Héroe en BTN/SB con 63s (6.3bb efectivos). Acción sin abrir.',
        validActions: ['fold'], // TODO: revisar. Muchos charts shovean 63s a 6bb.
        explanation: 'A pesar de estar tan cortos de stacks es mejor foldear 63s.'
    },

    // ============================================================
    // MANO 6 – Winamax #...-46 | Nivel 6 (50/100) | HU
    // Héroe: Comadrejapkr (BB) con K♥4♥ | 2.64bb efectivos
    // Villano: bola123 (BTN/SB) con 12.36bb hace min-raise a 2bb
    // Acción real: héroe pagó 100 (queda 64 detrás)
    // ⚠️ Con 2.64bb, casi cualquier K suited es committed. Shove > call.
    // ============================================================
    {
        id: 38,
        gameType: 'HU',
        heroPosition: 'BB',
        stacks: [1236, 0, 264],
        bigBlind: 100,
        heroCards: [
            { rank: 'K', suit: 'hearts' },
            { rank: '4', suit: 'hearts' }
        ],
        actions: [
            { position: 'BTN', type: 'raise', size: 2 },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        situation: 'vs-open',
        actionSequenceText: 'HU. BTN/SB hace min-raise a 2bb. Héroe en BB con K4s (2.64bb).',
        validActions: ['allin', 'call'], // TODO: revisar. Shove preflop más limpio con SPR~0.
        explanation: 'Con 2.64bb, casi cualquier K suited es committed. jugar call o shove es casi igual en EV.'
    },

    // ============================================================
    // MANO 7 – Winamax #...-45 | Nivel 6 (50/100) | HU
    // Héroe: Comadrejapkr (BTN/SB) con 8♣2♥ | 3.14bb efectivos
    // Villano: bola123 (BB) con 11.86bb
    // Acción real: héroe FOLD con 82o
    // ⚠️ A 3bb SB, el rango de shove es ~95%+ (casi ATC). El fold con
    //    82o es probablemente un leak en chipEV (aunque ICM lo suaviza).
    // ============================================================
    {
        id: 39,
        gameType: 'HU',
        heroPosition: 'BTN',
        stacks: [314, 0, 1186],
        bigBlind: 100,
        heroCards: [
            { rank: '8', suit: 'clubs' },
            { rank: '2', suit: 'hearts' }
        ],
        actions: [
            { position: 'BTN', type: 'pending' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        situation: 'RFI',
        actionSequenceText: 'HU. Héroe en BTN/SB con 82o (3.14bb), sin acción previa.',
        validActions: ['fold'], // TODO: revisar con tus tablas. Fold real = posible leak.
        explanation: 'Aunque tenemos solo 3bb, 82o es una mano muy débil para hacer open shove.'
    },

    // ============================================================
    // MANO 8 – Winamax #...-44 | Nivel 6 (50/100) | HU
    // Héroe: Comadrejapkr (BB) con 9♠4♣ | 4.14bb efectivos
    // Villano: bola123 (BTN/SB) con 10.86bb va ALL-IN
    // Acción real: héroe FOLD
    // ⚠️ Por pot odds puros (~21% equity requerida, 94o ~30% vs rango)
    //    el call sería correcto en chipEV. Pero en ICM de Spin con héroe
    //    short, el fold puede defenderse. Escenario ideal para tus tablas.
    // ============================================================
    {
        id: 40,
        gameType: 'HU',
        heroPosition: 'BB',
        stacks: [1086, 0, 414],
        bigBlind: 100,
        heroCards: [
            { rank: '9', suit: 'spades' },
            { rank: '4', suit: 'clubs' }
        ],
        actions: [
            { position: 'BTN', type: 'allin' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        situation: 'vs-shove',
        actionSequenceText: 'HU. BTN/SB (10.86bb) va ALL-IN. Héroe en BB con 94o (4.14bb).',
        validActions: ['fold'], // TODO: revisar. Call +EV en chipEV, fold defendible en ICM.
        explanation: 'Para pagar Open Shove necesitaremos manos un poco mas fuertes que 94o.'
    },

    // ============================================================
    // MANO 9 – Winamax #...-43 | Nivel 6 (50/100) | HU
    // Héroe: Comadrejapkr (BTN/SB) con 9♥Q♠ | 3.14bb efectivos
    // Villano: bola123 (BB) con 11.86bb
    // Acción real: héroe open-shove 314, villano fold
    // ============================================================
    {
        id: 41,
        gameType: 'HU',
        heroPosition: 'BTN',
        stacks: [314, 0, 1186],
        bigBlind: 100,
        heroCards: [
            { rank: '9', suit: 'hearts' },
            { rank: 'Q', suit: 'spades' }
        ],
        actions: [
            { position: 'BTN', type: 'pending' },
            { position: 'SB', type: 'eliminated' },
            { position: 'BB', type: 'pending' }
        ],
        situation: 'RFI',
        actionSequenceText: 'HU. Héroe en BTN/SB con Q9o (3.14bb), sin acción previa.',
        validActions: ['allin'], // TODO: revisar. Q9o es top ~40% a 3bb.
        explanation: 'Facil All-in con Q9o a 3bb efectivos.'
    },
];
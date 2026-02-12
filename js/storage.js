const Storage = (() => {
    const KEYS = {
        USER: 'bitflip_user',
        DECKS: 'bitflip_decks',
        CARDS: 'bitflip_cards',
        STATS: 'bitflip_stats',
        LAST_DECK: 'bitflip_last_deck'
    };

    const DEFAULTS = {
        user: {
            name: 'James',
            streak: 0,
            dailyGoal: 30,
            lastStudyDate: null
        },
        stats: {
            totalAnswered: 0,
            totalCorrect: 0,
            decksMastered: 0
        }
    };

    const SAMPLE_DECKS = [
        {
            name: 'Data Structures',
            icon: '📊',
            cards: [
                { front: 'What is Big O notation?', back: 'Describes the worst-case time or space complexity of an algorithm', difficulty: 'easy' },
                { front: 'What is a hash table?', back: 'Data structure that maps keys to values using a hash function. Average O(1) lookup time', difficulty: 'medium' },
                { front: 'Explain binary search', back: 'Search algorithm that halves the search space in a sorted array. O(log n) time complexity', difficulty: 'medium' },
                { front: 'What is a linked list?', back: 'Linear data structure where elements are stored in nodes with pointers to next/previous nodes', difficulty: 'easy' },
                { front: 'What is a binary tree?', back: 'Hierarchical data structure where each node has at most two children', difficulty: 'easy' }
            ]
        },
        {
            name: 'Algorithms',
            icon: '🔧',
            cards: [
                { front: 'What is recursion?', back: 'Function that calls itself to solve smaller subproblems until reaching a base case', difficulty: 'easy' },
                { front: 'Explain merge sort', back: 'Divide-and-conquer sorting algorithm. Divides array in half, sorts each half, then merges. O(n log n)', difficulty: 'medium' },
                { front: 'What is dynamic programming?', back: 'Optimization technique that breaks problems into overlapping subproblems and caches results', difficulty: 'hard' },
                { front: 'Explain BFS vs DFS', back: 'BFS explores level by level (queue), DFS explores depth first (stack). BFS finds shortest path', difficulty: 'medium' },
                { front: 'What is greedy algorithm?', back: 'Makes locally optimal choice at each step hoping to find global optimum', difficulty: 'medium' }
            ]
        },
        {
            name: 'System Design',
            icon: '🏗️',
            cards: [
                { front: 'What is load balancing?', back: 'Distributes incoming network traffic across multiple servers to ensure reliability and performance', difficulty: 'medium' },
                { front: 'Explain CAP theorem', back: 'Distributed system can only guarantee 2 of 3: Consistency, Availability, Partition tolerance', difficulty: 'hard' },
                { front: 'What is caching?', back: 'Storing frequently accessed data in fast storage layer to reduce latency', difficulty: 'easy' },
                { front: 'What is database sharding?', back: 'Horizontal partitioning that splits data across multiple databases to improve scalability', difficulty: 'hard' },
                { front: 'Explain microservices', back: 'Architecture that structures application as collection of loosely coupled, independently deployable services', difficulty: 'medium' }
            ]
        }
    ];

    function get(key, fallback = null) {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : fallback;
    }

    function set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    function generateId() {
        return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    function init() {
        if (!get(KEYS.DECKS)) {
            set(KEYS.USER, DEFAULTS.user);
            set(KEYS.STATS, DEFAULTS.stats);

            const decks = [];
            const cards = [];

            SAMPLE_DECKS.forEach(sampleDeck => {
                const deckId = generateId();

                decks.push({
                    id: deckId,
                    name: sampleDeck.name,
                    icon: sampleDeck.icon,
                    totalCards: sampleDeck.cards.length,
                    masteredCards: 0
                });

                sampleDeck.cards.forEach(cardData => {
                    cards.push({
                        id: generateId(),
                        deckId: deckId,
                        front: cardData.front,
                        back: cardData.back,
                        difficulty: cardData.difficulty,
                        mastered: false,
                        correctStreak: 0
                    });
                });
            });

            set(KEYS.DECKS, decks);
            set(KEYS.CARDS, cards);
        }
    }

    // User
    function getUser() {
        return get(KEYS.USER, DEFAULTS.user);
    }

    function updateUser(updates) {
        set(KEYS.USER, { ...getUser(), ...updates });
    }

    function updateStreak(date = new Date().toISOString().split('T')[0]) {
        const user = getUser();
        const lastDate = user.lastStudyDate;

        if (!lastDate) {
            return updateUser({ streak: 1, lastStudyDate: date });
        }

        const daysDiff = Math.floor((new Date(date) - new Date(lastDate)) / 86400000);
        const newStreak = daysDiff === 1 ? user.streak + 1 : daysDiff > 1 ? 1 : user.streak;

        updateUser({ streak: newStreak, lastStudyDate: date });
    }

    function validateStreak() {
        const user = getUser();
        if (!user.lastStudyDate) return 0;

        const today = new Date().toISOString().split('T')[0];
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

        if (user.lastStudyDate !== today && user.lastStudyDate !== yesterday) {
            updateUser({ streak: 0 });
            return 0;
        }

        return user.streak;
    }

    // Decks
    function getDecks() {
        return get(KEYS.DECKS, []);
    }

    function getDeck(id) {
        return getDecks().find(d => d.id === id);
    }

    function createDeck(data) {
        const decks = getDecks();
        const deck = {
            id: generateId(),
            name: data.name || 'New Deck',
            icon: data.icon || '📚',
            totalCards: 0,
            masteredCards: 0
        };
        decks.push(deck);
        set(KEYS.DECKS, decks);
        return deck;
    }

    function updateDeck(id, updates) {
        const decks = getDecks();
        const index = decks.findIndex(d => d.id === id);
        decks[index] = { ...decks[index], ...updates };
        set(KEYS.DECKS, decks);
    }

    function deleteDeck(id) {
        set(KEYS.DECKS, getDecks().filter(d => d.id !== id));
        set(KEYS.CARDS, get(KEYS.CARDS, []).filter(c => c.deckId !== id));
    }

    // Cards
    function getCardsByDeck(deckId) {
        return get(KEYS.CARDS, []).filter(c => c.deckId === deckId);
    }

    function markCardReviewed(id, correct) {
        const cards = get(KEYS.CARDS, []);
        const index = cards.findIndex(c => c.id === id);
        const card = cards[index];

        // Update streak and mastery
        card.correctStreak = correct ? card.correctStreak + 1 : 0;
        card.mastered = card.correctStreak >= 3;

        set(KEYS.CARDS, cards);

        // Update stats
        const stats = getStats();
        updateStats({
            totalAnswered: stats.totalAnswered + 1,
            totalCorrect: stats.totalCorrect + (correct ? 1 : 0)
        });

        // Update deck stats
        updateDeckStats(card.deckId);
        updateMasteredCount();
    }

    function updateDeckStats(deckId) {
        const cards = getCardsByDeck(deckId);
        updateDeck(deckId, {
            totalCards: cards.length,
            masteredCards: cards.filter(c => c.mastered).length
        });
    }

    function updateMasteredCount() {
        const decks = getDecks();
        const masteredDecks = decks.filter(d =>
            d.totalCards > 0 && d.masteredCards === d.totalCards
        ).length;
        updateStats({ decksMastered: masteredDecks });
    }

    // Stats
    function getStats() {
        return get(KEYS.STATS, DEFAULTS.stats);
    }

    function updateStats(updates) {
        set(KEYS.STATS, { ...getStats(), ...updates });
    }

    // Last Session (simplified)
    function getLastDeck() {
        return get(KEYS.LAST_DECK);
    }

    function setLastDeck(deckId) {
        set(KEYS.LAST_DECK, deckId);
    }

    init();

    return {
        getUser, updateUser, updateStreak, validateStreak,
        getDecks, getDeck, createDeck, updateDeck, deleteDeck,
        getCardsByDeck, markCardReviewed,
        getStats,
        getLastDeck, setLastDeck
    };
})();

window.Storage = Storage;

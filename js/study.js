const Study = (() => {
    const $ = s => document.querySelector(s);

    const el = {
        btnBack:      $('#btnBackHome'),
        btnShuffle:   $('#btnShuffle'),
        btnRestart:   $('#btnRestart'),
        deckName:     $('#studyDeckName'),
        deckProgress: $('#studyDeckProgress'),
        progressFill: $('#studyProgressFill'),
        flashcard:    $('#flashcard'),
        cardFront:    $('#cardFront'),
        cardBack:     $('#cardBack'),
        cardDiff:     $('#cardDifficulty'),
        cardDiffBack: $('#cardDifficultyBack'),
        cardNum:      $('#cardNumber'),
        cardNumBack:  $('#cardNumberBack'),
        btnCorrect:   $('#btnCorrect'),
        btnIncorrect: $('#btnIncorrect'),
        btnSkip:      $('#btnSkip'),
        statStudied:  $('#statStudied'),
        statCorrect:  $('#statCorrect'),
        statIncorrect:$('#statIncorrect'),
        statAccuracy: $('#statAccuracy'),
        completion:   $('#completionScreen'),
        compCorrect:  $('#completionCorrect'),
        compIncorrect:$('#completionIncorrect'),
        compAccuracy: $('#completionAccuracy'),
        btnAgain:     $('#btnStudyAgain'),
        btnHome:      $('#btnBackToHome')
    };

    let state = {
        deck: null,
        cards: [],
        currentIndex: 0,
        isFlipped: false,
        correct: 0,
        incorrect: 0
    };

    function loadDeck() {
        const deckId = new URLSearchParams(window.location.search).get('deck');
        state.deck = Storage.getDeck(deckId);
        state.cards = Storage.getCardsByDeck(deckId);
    }

    function getAccuracy() {
        const total = state.correct + state.incorrect;
        return total > 0 ? Math.round((state.correct / total) * 100) : 0;
    }

    function displayCard() {
        if (state.currentIndex >= state.cards.length) {
            showCompletion();
            return;
        }

        const card = state.cards[state.currentIndex];
        const cardNum = state.currentIndex + 1;
        const total = state.cards.length;
        const difficulty = card.difficulty || 'medium';

        el.deckName.textContent = state.deck.name;
        el.deckProgress.textContent = `Card ${cardNum} of ${total}`;
        el.progressFill.style.width = `${(cardNum / total) * 100}%`;

        el.cardFront.textContent = card.front;
        el.cardBack.textContent = card.back;

        // Set difficulty
        el.cardDiff.textContent = difficulty;
        el.cardDiff.className = `flashcard-difficulty ${difficulty}`;
        el.cardDiffBack.textContent = difficulty;
        el.cardDiffBack.className = `flashcard-difficulty ${difficulty}`;

        // Set card number
        const cardNumText = `${cardNum}/${total}`;
        el.cardNum.textContent = cardNumText;
        el.cardNumBack.textContent = cardNumText;

        state.isFlipped = false;
        el.flashcard.classList.remove('flipped');
        setAnswerState(false);
    }

    function setAnswerState(flipped) {
        const opacity = flipped ? '1' : '0.4';
        const pointerEvents = flipped ? 'auto' : 'none';

        el.btnCorrect.style.opacity = opacity;
        el.btnCorrect.style.pointerEvents = pointerEvents;
        el.btnIncorrect.style.opacity = opacity;
        el.btnIncorrect.style.pointerEvents = pointerEvents;

        el.btnSkip.style.opacity = flipped ? '0.4' : '1';
        el.btnSkip.style.pointerEvents = flipped ? 'none' : 'auto';
    }

    function flipCard() {
        state.isFlipped = !state.isFlipped;
        el.flashcard.classList.toggle('flipped');
        setAnswerState(state.isFlipped);
    }

    function handleAnswer(isCorrect) {
        if (!state.isFlipped) return;

        const card = state.cards[state.currentIndex];

        if (isCorrect) state.correct++;
        else state.incorrect++;

        Storage.markCardReviewed(card.id, isCorrect);

        // Update stats display
        const total = state.correct + state.incorrect;
        el.statStudied.textContent = total;
        el.statCorrect.textContent = state.correct;
        el.statIncorrect.textContent = state.incorrect;
        el.statAccuracy.textContent = `${getAccuracy()}%`;

        state.currentIndex++;
        setTimeout(displayCard, 300);
    }

    function shuffle() {
        for (let i = state.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [state.cards[i], state.cards[j]] = [state.cards[j], state.cards[i]];
        }
        state.currentIndex = 0;
        displayCard();
    }

    function restart() {
        state.currentIndex = 0;
        state.correct = 0;
        state.incorrect = 0;

        el.statStudied.textContent = '0';
        el.statCorrect.textContent = '0';
        el.statIncorrect.textContent = '0';
        el.statAccuracy.textContent = '0%';

        displayCard();
    }

    function showCompletion() {
        const accuracy = getAccuracy();

        el.compCorrect.textContent = state.correct;
        el.compIncorrect.textContent = state.incorrect;
        el.compAccuracy.textContent = `${accuracy}%`;
        el.completion.classList.remove('hidden');

        Storage.setLastDeck(state.deck.id);
        Storage.updateStreak();
    }

    function bindEvents() {
        el.btnBack.addEventListener('click', () => window.location.href = 'index.html');
        el.btnShuffle.addEventListener('click', shuffle);
        el.btnRestart.addEventListener('click', restart);
        el.flashcard.addEventListener('click', flipCard);
        el.btnCorrect.addEventListener('click', () => handleAnswer(true));
        el.btnIncorrect.addEventListener('click', () => handleAnswer(false));
        el.btnSkip.addEventListener('click', () => handleAnswer(false));

        el.btnAgain.addEventListener('click', () => {
            el.completion.classList.add('hidden');
            restart();
        });
        el.btnHome.addEventListener('click', () => window.location.href = 'index.html');

        document.addEventListener('keydown', e => {
            if (e.target.tagName === 'INPUT') return;

            const actions = {
                ' ': flipCard,
                'Enter': flipCard,
                'ArrowRight': () => handleAnswer(true),
                'ArrowLeft': () => handleAnswer(false),
                'ArrowDown': () => handleAnswer(false),
                's': shuffle,
                'r': restart
            };

            const action = actions[e.key];
            if (action) {
                e.preventDefault();
                action();
            }
        });
    }

    function init() {
        loadDeck();
        displayCard();
        bindEvents();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();

const Home = (() => {
    const $ = s => document.querySelector(s);

    const el = {
        greeting:     $('#heroGreeting'),
        startStudy:   $('#btnStartStudy'),
        startText:    $('#startStudyText'),
        streakCount:  $('#streakCount'),
        statGoal:     $('#statGoal'),
        statMastered: $('#statMastered'),
        statSuccess:  $('#statSuccess'),
        goalProgress: $('#goalProgress'),
        newDeck:      $('#btnNewDeck'),
        grid:         $('#deckGrid'),
        cardNew:      $('#deckCardNew'),
        editModal:    $('#editDeckModal'),
        editName:     $('#editDeckName'),
        editIcon:     $('#editDeckIcon'),
        editTitle:    $('#editModalTitle'),
        delModal:     $('#deleteModal'),
        delName:      $('#deleteDeckName')
    };

    let state = {
        decks: [],
        editDeckId: null,
        deleteDeckId: null
    };

    function load() {
        state.decks = Storage.getDecks();
    }

    function updateStreak() {
        el.streakCount.textContent = Storage.validateStreak();
    }

    function updateStats() {
        const { totalAnswered = 0, totalCorrect = 0, decksMastered = 0 } = Storage.getStats();
        const goal = Storage.getUser().dailyGoal || 30;

        el.statGoal.textContent = `${totalAnswered}/${goal}`;
        el.goalProgress.style.width = Math.min(100, (totalAnswered / goal) * 100) + '%';
        el.statMastered.textContent = decksMastered;

        const rate = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
        el.statSuccess.textContent = rate + '%';
    }

    const Modal = {
        open(modal, setupFn) {
            if (setupFn) setupFn();
            modal.classList.remove('hidden');
        },
        close(modal) {
            modal.classList.add('hidden');
        },
        closeAll() {
            el.editModal.classList.add('hidden');
            el.delModal.classList.add('hidden');
        }
    };

    function getLastDeckWithCards() {
        const lastDeckId = Storage.getLastDeck();
        if (!lastDeckId) return null;

        const deck = Storage.getDeck(lastDeckId);
        return (deck && Storage.getCardsByDeck(deck.id).length > 0) ? deck : null;
    }

    function handleStartStudy() {
        const lastDeck = getLastDeckWithCards();

        if (lastDeck) {
            navigateToStudy(lastDeck.id);
            return;
        }

        const decksWithCards = state.decks.filter(d => d.totalCards > 0);
        if (decksWithCards.length > 0) {
            const randomDeck = decksWithCards[Math.floor(Math.random() * decksWithCards.length)];
            navigateToStudy(randomDeck.id);
            return;
        }

        toast('No cards available!', 'info');
    }

    function navigateToStudy(deckId) {
        Storage.updateStreak();
        window.location.href = `study.html?deck=${deckId}`;
    }

    function updateStartButton() {
        const lastDeck = getLastDeckWithCards();

        if (lastDeck) {
            el.startText.textContent = `Continue: ${lastDeck.name}`;
        } else {
            const hasCards = state.decks.some(d => d.totalCards > 0);
            el.startText.textContent = hasCards ? 'Start Studying' : 'No Cards Yet';
        }
    }

    function renderDecks() {
        el.grid.querySelectorAll('.deck-card:not(.deck-card-new)').forEach(c => c.remove());
        state.decks.forEach(d => el.grid.insertBefore(createDeckCard(d), el.cardNew));
    }

    function createDeckCard(d) {
        const total = d.totalCards || 0;
        const mastered = d.masteredCards || 0;
        const remaining = total - mastered;
        const progress = total > 0 ? Math.round((mastered / total) * 100) : 0;

        const card = document.createElement('div');
        card.className = 'deck-card';
        card.dataset.deckId = d.id;

        card.innerHTML = `
            <div class="deck-actions-top">
                <button class="btn-icon-sm" data-action="edit" title="Edit">✏️</button>
                <button class="btn-icon-sm" data-action="delete" title="Delete">🗑️</button>
            </div>
            <div class="deck-header">
                <span class="deck-icon">${d.icon}</span>
                <h3 class="deck-name">${d.name}</h3>
            </div>
            <div class="deck-progress-section">
                <div class="deck-progress-bar">
                    <div class="deck-progress-fill" style="width: ${progress}%"></div>
                </div>
                <p class="deck-progress-label">${mastered} of ${total} mastered (${progress}%)</p>
            </div>
            <div class="deck-remaining">
                <span class="remaining-number">${remaining}</span>
                <span class="remaining-label">cards remaining</span>
            </div>
            <button class="btn-deck-study" data-action="study">Study Now</button>
        `;

        return card;
    }

    function newDeck() {
        const name = prompt('Enter deck name:');
        if (!name?.trim()) return;

        const trimmedName = name.trim();
        Storage.createDeck({ name: trimmedName, icon: '📚' });
        refresh();
        toast(`Deck "${trimmedName}" created!`, 'success');
    }

    function openEditModal(id) {
        const deck = state.decks.find(d => d.id === id);
        state.editDeckId = id;

        Modal.open(el.editModal, () => {
            el.editName.value = deck.name;
            el.editIcon.value = deck.icon;
            el.editTitle.textContent = `Edit: ${deck.name}`;
        });
    }

    function saveEdit() {
        const name = el.editName.value.trim();

        if (!name) {
            toast('Name is required', 'error');
            return;
        }

        Storage.updateDeck(state.editDeckId, {
            name,
            icon: el.editIcon.value.trim() || '📚'
        });

        refresh();
        Modal.close(el.editModal);
        toast('Deck updated!', 'success');
    }

    function openDeleteModal(id) {
        const deck = state.decks.find(d => d.id === id);
        state.deleteDeckId = id;

        Modal.open(el.delModal, () => {
            el.delName.textContent = deck.name;
        });
    }

    function confirmDelete() {
        Storage.deleteDeck(state.deleteDeckId);
        refresh();
        Modal.close(el.delModal);
        toast('Deck deleted', 'success');
    }

    function toast(msg, type = 'info') {
        document.querySelectorAll('.toast-notification').forEach(t => t.remove());

        const t = document.createElement('div');
        t.className = `toast-notification toast-${type}`;
        t.textContent = msg;
        document.body.appendChild(t);

        setTimeout(() => {
            t.classList.add('toast-exit');
            setTimeout(() => t.remove(), 300);
        }, 3000);
    }

    function bindEvents() {
        el.startStudy.addEventListener('click', handleStartStudy);
        el.newDeck.addEventListener('click', newDeck);
        el.cardNew.addEventListener('click', newDeck);

        el.grid.addEventListener('click', e => {
            const card = e.target.closest('.deck-card');
            if (!card || card.classList.contains('deck-card-new')) return;

            const deckId = card.dataset.deckId;
            const action = e.target.dataset.action;

            if (action === 'study') {
                if (Storage.getCardsByDeck(deckId).length) {
                    navigateToStudy(deckId);
                } else {
                    toast('This deck has no cards!', 'error');
                }
            } else if (action === 'edit') {
                openEditModal(deckId);
            } else if (action === 'delete') {
                openDeleteModal(deckId);
            }
        });

        $('#editModalSave').addEventListener('click', saveEdit);
        $('#editModalCancel').addEventListener('click', () => Modal.close(el.editModal));
        $('#editModalClose').addEventListener('click', () => Modal.close(el.editModal));

        $('#deleteConfirm').addEventListener('click', confirmDelete);
        $('#deleteCancel').addEventListener('click', () => Modal.close(el.delModal));
        $('#deleteModalClose').addEventListener('click', () => Modal.close(el.delModal));

        [el.editModal, el.delModal].forEach(modal =>
            modal.addEventListener('click', e => {
                if (e.target === modal) Modal.closeAll();
            })
        );

        document.addEventListener('keydown', e => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
            if (e.key === 'Escape') Modal.closeAll();
        });
    }

    function refresh() {
        load();
        renderDecks();
        updateStats();
        updateStreak();
        updateStartButton();
    }

    function init() {
        load();
        el.greeting.textContent = 'Welcome, James';
        updateStreak();
        updateStats();
        updateStartButton();
        renderDecks();
        bindEvents();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();


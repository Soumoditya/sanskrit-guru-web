document.addEventListener('DOMContentLoaded', () => {
  // Game Data
  const gamePairs = [
    { sanskrit: 'योगः (yogaḥ)', translation: 'Union' },
    { sanskrit: 'ज्ञानम् (jñānam)', translation: 'Knowledge' },
    { sanskrit: 'गुरुः (guruḥ)', translation: 'Teacher' }
  ];

  let selectedSanskritCard = null;
  let selectedTranslationCard = null;
  let score = 0;
  let matchedCount = 0;

  // DOM Elements
  const sanskritCol = document.getElementById('sanskrit-words');
  const translationCol = document.getElementById('translation-words');
  const scoreDisplay = document.getElementById('score-value');

  // Shuffle Helper
  function shuffle(array) {
    let currentIndex = array.length, randomIndex;
    while (currentIndex !== 0) {
      randomIndex = Math.floor(Math.random() * currentIndex);
      currentIndex--;
      [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
    }
    return array;
  }

  // Initialize Game Board
  function initGame() {
    sanskritCol.innerHTML = '';
    translationCol.innerHTML = '';
    score = 0;
    matchedCount = 0;
    scoreDisplay.innerText = `0/${gamePairs.length}`;

    // Shuffle both columns separately
    const shuffledSanskrit = shuffle([...gamePairs]);
    const shuffledTranslations = shuffle([...gamePairs]);

    // Render Sanskrit Cards
    shuffledSanskrit.forEach(pair => {
      const card = document.createElement('div');
      card.className = 'game-card';
      card.innerText = pair.sanskrit;
      card.dataset.match = pair.translation; // Store target translation as match key
      card.addEventListener('click', () => handleSanskritClick(card));
      sanskritCol.appendChild(card);
    });

    // Render Translation Cards
    shuffledTranslations.forEach(pair => {
      const card = document.createElement('div');
      card.className = 'game-card';
      card.innerText = pair.translation;
      card.addEventListener('click', () => handleTranslationClick(card));
      translationCol.appendChild(card);
    });
  }

  function handleSanskritClick(card) {
    if (card.classList.contains('correct')) return;

    // Remove selected state from previous Sanskrit cards
    const sanskritCards = sanskritCol.querySelectorAll('.game-card');
    sanskritCards.forEach(c => c.classList.remove('selected'));

    selectedSanskritCard = card;
    card.classList.add('selected');

    checkMatch();
  }

  function handleTranslationClick(card) {
    if (card.classList.contains('correct')) return;

    // Remove selected state from previous translation cards
    const translationCards = translationCol.querySelectorAll('.game-card');
    translationCards.forEach(c => c.classList.remove('selected'));

    selectedTranslationCard = card;
    card.classList.add('selected');

    checkMatch();
  }

  function checkMatch() {
    if (!selectedSanskritCard || !selectedTranslationCard) return;

    const sanskritMatchKey = selectedSanskritCard.dataset.match;
    const translationText = selectedTranslationCard.innerText;

    const currentSanskrit = selectedSanskritCard;
    const currentTranslation = selectedTranslationCard;

    if (sanskritMatchKey === translationText) {
      // CORRECT MATCH
      currentSanskrit.classList.remove('selected');
      currentTranslation.classList.remove('selected');
      
      currentSanskrit.classList.add('correct');
      currentTranslation.classList.add('correct');
      
      score++;
      matchedCount++;
      scoreDisplay.innerText = `${score}/${gamePairs.length}`;

      selectedSanskritCard = null;
      selectedTranslationCard = null;

      // Check for win
      if (matchedCount === gamePairs.length) {
        setTimeout(() => {
          alert('Excellent! You matched all pairs! 🚩');
          initGame();
        }, 600);
      }
    } else {
      // INCORRECT MATCH
      currentSanskrit.classList.add('incorrect');
      currentTranslation.classList.add('incorrect');

      currentSanskrit.classList.remove('selected');
      currentTranslation.classList.remove('selected');

      selectedSanskritCard = null;
      selectedTranslationCard = null;

      // Remove incorrect animations/styles after a delay
      setTimeout(() => {
        currentSanskrit.classList.remove('incorrect');
        currentTranslation.classList.remove('incorrect');
      }, 800);
    }
  }

  // Initialize on load
  initGame();
});

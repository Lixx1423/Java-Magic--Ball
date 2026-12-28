/* Magic Eight Ball: Charles Kohn's 2021 classroom exercise, updated December 2026. */
(function (root, factory) {
  'use strict';
  const game = factory();
  if (typeof module === 'object' && module.exports) module.exports = game;
  else game.mount(root.document);
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Keep all eleven answers from the original JavaScript game.
  const replies = Object.freeze([
    { text: 'It is certain', tone: 'positive', symbol: 'YES' },
    { text: 'It is decidedly so', tone: 'positive', symbol: 'YES' },
    { text: 'Reply hazy try again', tone: 'uncertain', symbol: '?' },
    { text: 'Cannot predict now', tone: 'uncertain', symbol: '?' },
    { text: 'Do not count on it', tone: 'negative', symbol: 'NO' },
    { text: 'My sources say no', tone: 'negative', symbol: 'NO' },
    { text: 'Outlook not so good', tone: 'negative', symbol: 'NO' },
    { text: 'Signs point to yes', tone: 'positive', symbol: 'YES' },
    { text: 'Absolutely Not', tone: 'negative', symbol: 'NO' },
    { text: 'Yes with confidence', tone: 'positive', symbol: 'YES' },
    { text: 'Maybe', tone: 'uncertain', symbol: '?' }
  ].map(Object.freeze));

  function normalizeQuestion(raw) {
    if (typeof raw !== 'string') throw new TypeError('A question must be text.');
    const value = raw.trim();
    if (!value) return '';
    // Avoid duplicating punctuation on an already-written question.
    return /[?!.]$/.test(value) ? value : value + '?';
  }

  function chooseReply(random) {
    if (random === undefined) random = Math.random;
    const value = random();
    if (!Number.isFinite(value) || value < 0 || value >= 1) {
      throw new RangeError('Random source must return a number in [0, 1).');
    }
    return replies[Math.floor(value * replies.length)];
  }

  function mount(document, random) {
    const byId = id => document.getElementById(id);
    const form = byId('question-form');
    const input = byId('userQuestion');
    const error = byId('question-error');
    const card = byId('answer-card');
    const question = byId('questionPrint');
    const answer = byId('answerPrint');
    const hint = byId('answer-hint');
    const category = byId('answer-category');
    const ball = byId('ball');
    const symbol = byId('ball-symbol');
    const stage = byId('stage-status');
    const labels = { positive: 'POSITIVE', negative: 'NEGATIVE', uncertain: 'UNCERTAIN' };

    function clearError() {
      error.hidden = true;
      error.textContent = '';
      input.removeAttribute('aria-invalid');
    }

    function showError(message) {
      input.setAttribute('aria-invalid', 'true');
      error.textContent = message;
      error.hidden = false;
      input.focus();
    }

    // Every value is written as plain text. A typed HTML tag is never parsed.
    function displayReply(questionText, reply) {
      question.textContent = questionText;
      question.hidden = false;
      answer.textContent = reply.text;
      hint.textContent = 'Shake again whenever you’re curious.';
      category.textContent = labels[reply.tone];
      card.dataset.tone = reply.tone;
      ball.classList.add('has-answer');
      symbol.textContent = reply.symbol;
      stage.textContent = 'ANSWER REVEALED';
      ball.classList.remove('shake');
      // Restart the short CSS-only animation for repeated submissions.
      void ball.offsetWidth;
      ball.classList.add('shake');
    }

    form.addEventListener('submit', event => {
      event.preventDefault();
      const normalized = normalizeQuestion(input.value);
      if (!normalized) {
        showError('Enter a question first.');
        return;
      }
      if (input.value.length > 180) {
        showError('Keep your question to 180 characters or fewer.');
        return;
      }
      clearError();
      displayReply(normalized, chooseReply(random));
    });

    input.addEventListener('input', clearError);

    byId('resetInput').addEventListener('click', () => {
      input.value = '';
      clearError();
      question.textContent = '';
      question.hidden = true;
      answer.textContent = 'Ready when you are.';
      hint.textContent = 'Your answer will appear here.';
      category.textContent = 'STANDBY';
      card.dataset.tone = 'idle';
      ball.classList.remove('has-answer', 'shake');
      symbol.textContent = '8';
      stage.textContent = 'WAITING FOR YOUR QUESTION';
      input.focus();
    });
  }

  return Object.freeze({ replies, normalizeQuestion, chooseReply, mount });
});

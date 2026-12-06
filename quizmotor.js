// ---------------------------------------------------------------------------

// Imports

// Imports are always hoisted, so they belong at the very top of the module.

// ---------------------------------------------------------------------------

import store from './store.js'; // not used in this file yet

import { addEvent, removeEvent } from './eventHandler.js'; // removeEvent not used yet

import { formReader } from './formReader.js';

// ---------------------------------------------------------------------------

// Settings

// ---------------------------------------------------------------------------

// The file the questions are loaded from.

// Swap to 'tom.json' (empty) or a broken file to test the error handling.

const QUESTIONS_URL = 'questions.json';

// ---------------------------------------------------------------------------

// State

// Everything the functions below depend on is declared here, BEFORE any code

// that runs. `let`/`const` cannot be used before their declaration line, so

// starting the quiz higher up in the file would throw a ReferenceError.

// ---------------------------------------------------------------------------

let questions = [];

let counterIndex = store.counterIndex || 1; // 1-based number of the question being shown

// if saved scores exists, use them.
let score = store.score || 0;

// ids of questions that already have a saved answer, if saved data exists use those
let answeredQuestions = store.answeredQuestions || []; 

let feedbackTimer; //saves references to an active timer

let userAnswers = store.userAnswers || {}; //saves the users answers

let questionResults = store.questionResults || {};

// ---------------------------------------------------------------------------

// DOM elements

// ---------------------------------------------------------------------------

const questionSection = document.querySelector('#questions');

const counterElement = document.querySelector('.counter');

const previousButton = document.querySelector('.previous');

const nextButton = document.querySelector('.next');

// ---------------------------------------------------------------------------

// Checking answers

// ---------------------------------------------------------------------------

// Takes a question and the user's answer.

// Returns true if the answer is correct, otherwise false.

function checkAnswer(question, answer) {

  // single: `question.answer` is the index of the correct option,

  // and the radio button's value is the option text.

  if (question.type === 'single') {

    return answer === question.options[question.answer];

  }

  // multiple: `answer` and `question.answer` are both arrays of indexes.

  if (question.type === 'multiple') {

    // Wrong if the user ticked more or fewer boxes than there are answers.

    if (answer.length !== question.answer.length) {

      return false;

    }

    // Right if every ticked index is one of the correct ones.

    return answer.every(index => question.answer.includes(index));

  }

  // text: ignore surrounding spaces and upper/lower case.

  if (question.type === 'text') {

    return answer.trim().toLowerCase() === question.answer.toLowerCase();

  }

  // boolean: both values are real booleans (converted in the submit handler).

  if (question.type === 'boolean') {

    return answer === question.answer;

  }

  // scale: any value inside the allowed range counts as correct.

  if (question.type === 'scale') {

    return answer >= question.min && answer <= question.max;

  }

  // Unknown question type.

  return false;

}

// Saves the answer and updates the score.

// Each question can only be answered once, so the score cannot be

// increased by submitting the same question again.

function submitAnswer(question, isCorrect) {

  if (answeredQuestions.includes(question.id)) {

    return;

  }

  if (isCorrect) {

    score++;

  }

  answeredQuestions.push(question.id);

}

// ---------------------------------------------------------------------------

// Building the HTML for a question

// ---------------------------------------------------------------------------

// Receives a question object and its number,

// builds the form for it and returns the finished element.

function createQuestion(question, questionNumber) {

  const form = document.createElement('form');

  form.classList.add('question');

  // The number of the question

  const id = document.createElement('p');

  id.textContent = `Fråga nr ${questionNumber}`;

  // The question text

  const text = document.createElement('p');

  text.textContent = question.text;

  form.append(id, text);

  // All inputs in one question share the same name,

  // so formReader returns them as one value.

  const inputName = `question-${question.id}`;

  // List used for the question types that have options (single, multiple)

  const options = document.createElement('ul');

  // For single questions

  if (question.type === 'single') {

    // One radio button per option. 
    // The value is the option text.

    question.options.forEach(option => {

      const li = document.createElement('li');

      const input = document.createElement('input');

      input.type = 'radio';
      input.name = inputName;
      input.value = option;

      const label = document.createElement('label');

      label.append(input);
      label.append(' ');
      label.append(option);

      li.append(label);

      if (  
        userAnswers[question.id] === option
      ) {
        input.checked = true;
      }

      li.append(label);

      options.append(li);

    });
  }

    // For multiple questions

  else if (question.type === 'multiple') {

    // One checkbox per option. The value is the option's index.

    question.options.forEach((option, index) => {

      const li = document.createElement('li');

      const input = document.createElement('input');

      input.type = 'checkbox';

      input.name = inputName;

      input.value = index;

      const label = document.createElement('label');

      label.append(input);
      label.append(' ');
      label.append(option);

      if (                                          
        userAnswers[question.id]?.includes(index)
      ) {
        input.checked = true;
      }

      li.append(label);

      options.append(li);

    });

  }

    // For text questions
    
  else if (question.type === 'text') {

    const input = document.createElement('input');

    input.value = userAnswers[question.id] ?? ''; 

    input.type = 'text';

    input.name = inputName;

    input.classList.add('text-answer');

    // Without the fallback a missing placeholder would show "undefined".

    input.placeholder = question.placeholder ?? '';

    form.append(input);

  }

    // For boolean questions

    
  else if (question.type === 'boolean') {

    // Form values are always strings, so these become "true" and "false".

    // The submit handler converts them back to real booleans.

    const trueInput = document.createElement('input');
    trueInput.type = 'radio';
    trueInput.name = inputName;
    trueInput.value = 'true';

    const falseInput = document.createElement('input');
    falseInput.type = 'radio';
    falseInput.name = inputName;
    falseInput.value = 'false';

    const trueLabel = document.createElement('label');
    trueLabel.append(trueInput);
    trueLabel.append(' Sant');

    const falseLabel = document.createElement('label');
    falseLabel.append(falseInput);
    falseLabel.append(' Falskt');

    if (userAnswers[question.id] === true) {   
      trueInput.checked = true;
    }
    else if (userAnswers[question.id] === false) {
      falseInput.checked = true;
    }

    trueLabel.classList.add('boolean-option');
    falseLabel.classList.add('boolean-option');

    form.append(
      trueLabel,
      falseLabel,
    );

  }

    // For scale questions
    
  else if (question.type === 'scale') {

    const input = document.createElement('input');

    input.type = 'range';

    input.name = inputName;

    input.min = question.min;

    input.max = question.max;

    input.value = userAnswers[question.id] ?? question.min;

    // Text explaining what the two ends of the scale mean

    const labels = document.createElement('div');

    labels.classList.add('scale-labels');

    const minText = document.createElement('span');

    minText.textContent = `${question.min} = ${question.minLabel}`;

    const maxText = document.createElement('span');

    maxText.textContent = `${question.max} = ${question.maxLabel}`;

    labels.append(minText, maxText);

    form.append(labels, input);

  }

  // Only single and multiple fill the list, so it is only added for them.

  // That keeps the order of the inputs for text, boolean and scale.

  if (options.children.length > 0) {

    form.append(options);

  }


  // Submit button for saving the answer

  const submitButton = document.createElement('button');

  submitButton.type = 'submit';

  submitButton.textContent = 'Spara svar';

  // Hides the submit button for questions already answered
  if (answeredQuestions.includes(question.id)) {
    
    const savedText = document.createElement('p');
    savedText.classList.add('saved-text');

    savedText.textContent =
      '✓ Den här frågan är redan besvarad.';
    
    form.append(savedText);

    submitButton.hidden = true;
  }

  form.append(submitButton);

  // changes the text in the submit button for the last unanswered question
  // and the submit button then leads to the quiz results
  if (
    answeredQuestions.length === questions.length - 1 &&
    !answeredQuestions.includes(question.id)
  ) {
    submitButton.textContent = 'Visa resultat';
  }

  return form;

}

// Shows one question at a time.

// replaceChildren() removes the previous question before the new one is added.

function renderQuestion() {

  hideFeedback();

  questionSection.replaceChildren();

  counterElement.textContent = `${counterIndex}/${questions.length}`;

  const questionElement = createQuestion(questions[counterIndex - 1], counterIndex);

// Checks to see if current question been answered before, 
// shows feedback again upon return

  const question = questions[counterIndex - 1];
  
  const isCorrect = questionResults[question.id];

  if (isCorrect !== undefined) {
    feedback(0, isCorrect ? 'Rätt!' : 'Fel!');
  }

  questionSection.append(questionElement);

}

// ---------------------------------------------------------------------------

// Shuffling

// ---------------------------------------------------------------------------

// Shuffles the questions but keeps the last question last.

function shuffleQuestions() {

  // Take the last question off before shuffling

  const lastOne = questions.pop();

  // Give every question a random number, sort by it, then drop the number

  questions = questions

    .map(question => ({ question, random: Math.random() }))

    .sort((a, b) => a.random - b.random)

    .map(x => x.question);

  // Put the last question back at the end

  questions.push(lastOne);

}

// ---------------------------------------------------------------------------

// Feedback to user

// ---------------------------------------------------------------------------

function feedback(sleepTime, feedbackText) {
  const feedbackElement = document.getElementById("feedback");

  // cancels out already started timers
  clearTimeout(feedbackTimer);

  feedbackElement.hidden = false;
  feedbackElement.textContent = feedbackText;

  if (sleepTime) {
    feedbackTimer = setTimeout(() => {
      feedbackElement.hidden = true;
    }, sleepTime);
  }
}

function hideFeedback() {
  document.getElementById("feedback").hidden = true;
}

// ---------------------------------------------------------------------------

// Navigation

// ---------------------------------------------------------------------------

// Previous button: go back one question, but never before the first one.

previousButton.addEventListener('click', () => {

  if (counterIndex <= 1) {

    feedback(2000, "Du har nått första frågan.");

    return;

  }

  counterIndex -= 1;

  renderQuestion();

});

// Next button: go forward one question, but never past the last one.

// This check also stops the button from doing anything when no questions

// were loaded (1 >= 0).

nextButton.addEventListener('click', () => {

  if (counterIndex >= questions.length) {

    feedback(2000, "Du har nått sista frågan.");

    return;

  }

  counterIndex += 1;

  renderQuestion();

});

// ---------------------------------------------------------------------------

// Saving an answer

// ---------------------------------------------------------------------------

// Runs when a question form is submitted.

// formReader collects the form's values and passes them in as an object.

addEvent('submit', '.question', formReader(values => {

  const currentQuestion = questions[counterIndex - 1];

  // Each form has one field name, so the answer is the first value.

  let userAnswer = Object.values(values)[0];

  // Nothing chosen: stop here instead of saving a wrong answer.

  // (Without this, an unanswered boolean question would count as "Falskt".)

  if (userAnswer === undefined) {

    feedback(2000, "Välj ett svar innan du sparar.");

    return;

  }

  // Form values are strings, so convert them to the type checkAnswer expects.

  if (currentQuestion.type === 'multiple') {

    // [].concat() makes sure we have an array even if only one box was ticked.

    userAnswer = [].concat(userAnswer).map(value => Number(value));

  }

  else if (currentQuestion.type === 'boolean') {

    userAnswer = userAnswer === 'true';

  }

  else if (currentQuestion.type === 'scale') {

    userAnswer = Number(userAnswer);

  }

  // Check the answer once and use the result for both score and feedback.

  userAnswers[currentQuestion.id] = userAnswer;

  const isCorrect = checkAnswer(currentQuestion, userAnswer);

  // save if the answer was correct or not
  questionResults[currentQuestion.id] = isCorrect;

  submitAnswer(currentQuestion, isCorrect);

  questionResults[currentQuestion.id] = isCorrect;

  saveQuizState();

  feedback(0, isCorrect ? 'Rätt!' : 'Fel!');

 if (answeredQuestions.length === questions.length) {
    showResults();
  }
}));

// ---------------------------------------------------------------------------

// Store the state of the quiz

// ---------------------------------------------------------------------------

function saveQuizState() {
  store.score = score;
  store.answeredQuestions = answeredQuestions;
  store.counterIndex = counterIndex;
  store.userAnswers = userAnswers;
  store.questionResults = questionResults;
  
  store.save();
}

function showResults() {
  hideFeedback();
  counterElement.hidden = true;
  previousButton.hidden = true;
  nextButton.hidden = true;

  questionSection.replaceChildren();
 
  const resultContainer = document.createElement('div');

  const heading = document.createElement('h2');
  heading.textContent = 'Resultat';

  const scoreText = document.createElement('p');
  scoreText.classList.add('score-text');

  scoreText.textContent = `Du fick ${score} av ${questions.length} poäng!`;

  resultContainer.append(heading, scoreText);

  questionSection.append(resultContainer);

  for (const question of questions) {
    
    const userAnswer = userAnswers[question.id];

    const isCorrect = checkAnswer(question, userAnswer);

    const resultRow = document.createElement('p');

    const answerText = document.createElement('p');

    const scaleAnswer = document.createElement('p');

    const divider = document.createElement('hr');

    const correctAnswerText = document.createElement('p');

    resultContainer.append(resultRow, answerText, correctAnswerText, divider);

    // if multiple question: converts the multiple answers to option texts 
    // instead of index numbers.
    if (question.type === "multiple") {
      const answerNames = userAnswer.map(index =>
        question.options[index]);
      answerText.textContent = `Ditt svar: ${answerNames.join(", ")}`;
    }
     // shows the boolean answers as 'sant' or 'falskt' instead of true or false.
    else if (question.type === "boolean") {
      answerText.textContent =
        `Ditt svar: ${userAnswer ? 'Sant' : 'Falskt'}`;
    }
    else {
      answerText.textContent =
        `Ditt svar: ${userAnswer}`;
    }
    
    resultRow.textContent =
      `${question.text} - ${isCorrect ? '✅ Rätt' : '❌ Fel'}`;

    // gives the user feedback in the form of right answers
    // if the question was answered incorrectly
    
    if (!isCorrect && question.type === "single") {
      correctAnswerText.textContent =
        `Rätt svar: ${question.options[question.answer]}`;
    }
    else if (!isCorrect && question.type === "text") {
      correctAnswerText.textContent = `Rätt svar: ${question.answer}`;
    }
    else if (!isCorrect && question.type === "multiple") {
      const correctAnswers = question.answer.map(index =>
        question.options[index]);
      correctAnswerText.textContent =
        `Rätt svar: ${correctAnswers.join(", ")}`;
    }
    else if (!isCorrect && question.type === "boolean") {
      correctAnswerText.textContent =
        `Rätt svar: ${question.answer ? 'Sant' : 'Falskt'}`;
    }    
    
    if (question.type === "scale") {
      resultRow.textContent =
        `${question.text}:`;
      
      answerText.textContent = ` `

      const stars = "⭐".repeat(userAnswer);
      const maxStars = question.max;
      const emptyStars = "☆".repeat(maxStars - userAnswer);


      scaleAnswer.textContent =
        `${stars}${emptyStars} (${userAnswer}/${question.max})`;
      
      resultContainer.append(resultRow, scaleAnswer, divider);
    }

  }
  
  const clearButton = document.createElement('button');

  clearButton.textContent = 'Testa quizet igen';

  clearButton.addEventListener('click', () => {
    store.clear();
    location.reload();
  });

  resultContainer.append(clearButton);


};

// ---------------------------------------------------------------------------

// Resets the quiz 

// ---------------------------------------------------------------------------

// uncoment this to manually reset store
// store.clear();

// ---------------------------------------------------------------------------

// Start: load the questions and show the first one

// This runs last, when everything above has been declared, and it is the

// ONLY place where the quiz is started. If anything goes wrong we end up in

// catch and the quiz is never rendered with missing questions.

// ---------------------------------------------------------------------------

try {

  const response = await fetch(QUESTIONS_URL);

  // fetch only throws on network errors. A 404 or 500 still gives a

  // response, so that has to be checked by hand.

  if (!response.ok) {

    throw new Error(`Kunde inte hämta frågorna (status ${response.status}).`);

  }

  // Throws a SyntaxError if the file is not valid JSON.

  const data = await response.json();

  // Valid JSON can still be the wrong thing, e.g. an empty list.

  if (!Array.isArray(data) || data.length === 0) {

    throw new Error('Kan inte starta quizet. Inga frågor hittades.');

  }

  questions = data;

  // Shuffle before the first question is shown, then start the quiz.

  shuffleQuestions();

  renderQuestion();

} catch (error) {

  // All three problems above end up here: network/status, broken JSON

  // and missing questions.

  counterElement.textContent = '';

  questionSection.textContent = 'Quizet kunde inte laddas. Försök igen senare.';

}
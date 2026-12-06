
# Quizmotor

Quizmotor for JavaScript 1.

## Information
This quizmotor uses data from a json file to render quiz-questions on a website. It works with 5 different types of questions: single, multiple, boolean, text and scale.

- Single: Uses radiobuttons, enables the user to choose one option as an answer.
- Multiple: Uses checkboxes, enables the user to choose several options as their answer. All options must be correctly ticked to count as correct.
- Boolean: Uses radiobuttons with true or false options.
- Text: Has an input field where the user types an answer. 
- Scale: The scale questions always counts as a correct answer and is used for feedback. The scale has a "minLabel" and "maxLabel" that indicates what the scale represents.  

When the program runs it shuffles the order of the questions, exept for the last question. If you have a scale question that you want to use as feedback, place that question last in the json file. 

It shows the questions one at a time, and every question can only be answered once. The user gets feedback for every saved answer. When all questions have been answered the user is shown the results page where they get their score. They also get the option to do the quiz again.

## The Json-file
The quizmotor uses data from a json-file. Import the file with the "const QUESTIONS_URL = '...';" variable on row 25 in the quizmotor.js. 

The answers for single and multiple questions are written in index numbers, so if the question has 4 options to choose between these are named 0, 1, 2 and 3. Make sure you write the answer as the correct options index for the score count to be correct. 

The json uses this structure:
[
  {
    "id": 1,
    "type": "single",
    "text": "Question text here",
    "options": [
      "option 1",
      "option 2",
      "option 3",
      "option 4"
    ],
    "answer": 3
  },
  {
    "id": 3,
    "type": "multiple",
    "text": "Question text here",
    "options": [
      "option 1",
      "option 2",
      "option 3",
      "option 4"
    ],
    "answer": [
      1,
      3
    ]
  },
    {
    "id": 5,
    "type": "text",
    "text": "Question text here",
    "answer": "Correct answer",
    "placeholder": "Placeholder text here..."
  },
    {
    "id": 6,
    "type": "boolean",
    "text": "Question text here",
    "answer": false
  },
    {
    "id": 10,
    "type": "scale",
    "text": "Question text here",
    "min": 0,
    "max": 10,
    "minLabel": "Hate",
    "maxLabel": "Love" 
  }
]

Remember to place evaluation questions for feedbacks as the last question to prevent it from being shuffled. If you do not wish for the quiz to shuffle at all, comment out row 815.

## Instructions
Start the program with Live server for it to work correctly. 

The program uses these files:
|File|What it does|
|-----------|-----------|
|index.html|Creates the html structure, the DOM tree|
|quizmotor.js|The main js file. Contains the code that creates and renders the questions, gives feedback, checks if the json file is working and much more.|
|store.js|Used by quizmotor.js and Saves the necessary data in LocalStorage.|
|formReader.js |Used by quizmotor, handles the forms in the quiz.|
|eventHandler.js|Used by quizmotor, handles events.|
|style.css|Adds styling for a great layout.|
|json|json-file of choice, with data for the questions. Use the questions.json included here for a quiz about dogs in swedish.|

1. Make sure all needed files are included in your folder.
2. Import the json file on row 25 in the quizmotor.js file.
3. Open with Live Server. 

## Faults
The quiz motor is build mobile-first, and works best on small or medium sized devices. Right now if used on large screens the feedback placement is off. 

As the program is written right now it is not possible to answer scale questions incorrectly, keep that in mind when writing your questions. 

It's not yet possible to save the user score in a highscore list, but it is something I've considered doing next.

It would be nice with a start page where the quiz name and category is shown, as well as how many questions there will be and a Start-button. There is no such page today, but I might add one in the future. 

## Sources of information used
I've used many sources for information for this project. 

- KYH and my teachers advices
- MDN for facts
- W3School for examples
- AI for further explanations, discussions and help breaking the project down in smaller steps.
- Javascript.info for facts



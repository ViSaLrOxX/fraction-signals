# Fraction Signals | Devpost draft for review

**Track:** AI + Education  
**One-liner:** An offline fraction practice lab that identifies a likely next step from a wrong answer, and knows when not to guess.

## The problem

A red X says an answer was wrong but gives a learner no useful next move. Showing a complete solution right away makes it harder to try again. Fraction Signals gives a targeted clue when there is enough evidence and a general hint when multiple strategies could explain the same answer.

## How it works

Try adding 1/3 + 1/4. The answer 3/7 isn't an exact match for a standard shortcut, but the model can suggest checking the denominator before the learner retries. On a different exercise, 2/4 matches more than one shortcut, so the model holds back. Correct answers bypass the model and are checked with exact arithmetic, including equivalent fractions. Learners can choose when to open a worked solution.

The app trains a small multiclass logistic regression model on simulated fraction mistakes, including one-count slips. With no API or account, it can run on an ordinary browser and keeps all answers on the page. It is a practice prototype, not an assessment of a student. The synthetic test compares two transparent baselines; the model is more conservative than the one-step baseline but covers fewer answers. Real-school performance and learning impact have not been tested.

## What's new

The practice interface, misconception model, synthetic training generator, exact checker, worked solutions, and tests are new to this event. AI coding assistance was used and no past entry was reused.

## Before any submission

- Review the project, description, participant eligibility, team roster and the organizer's submission terms.
- Add a link to a **public demo video of 3 minutes or less**. The attached draft MP4 is local only.
- Add a GitHub source link and README. The organizer allows a public repository or one privately shared with its team. The current build has not been uploaded anywhere.
- Official deadline: December 27, 2026, 12 noon Eastern / 17:00 GMT. Rules: https://forgehacks-december-2026.devpost.com/rules. Submission requirements: https://forgehacks-december-2026.devpost.com/.

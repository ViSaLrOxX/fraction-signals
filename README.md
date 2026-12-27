# Fraction Signals

An offline fraction-addition practice lab for the ForgeHacks AI + Education track. It checks an answer exactly, then offers a possible next step instead of labeling the learner or immediately revealing the solution.

## Version 2

The optional common-denominator check accepts both the smallest and larger valid common multiples, without revealing the sum or changing model scoring. Editing clears stale final-answer feedback and switching exercises clears both fields.

## Version 3

Two changes, both from an independent review of the hint model.

- **Repeating a starting fraction is not a scaling mistake.** Typing one of the two addends as the answer used to earn a confident hint, because the value can coincide with a shortcut answer: for 1/2 + 1/3 the answer 1/2 is exactly the "rescaled only the right numerator" candidate. The app now abstains and says the answer is one of the fractions you started with. Where the same value also fits more than one shortcut, the ambiguity message still wins, so the behaviour on 1/4 + 1/2 with 2/4 is unchanged.
- **The learner's own denominator is used.** If the learner picks a valid common multiple in the optional step, the shortcut candidates are rebuilt at that denominator instead of the least one. Picking 12 for 1/3 + 1/4 and answering 5/12 now names "resizing only the first numerator"; before, the answer matched none of the candidates built on 12's least multiple and the app abstained.

Note that 4/12 on 1/3 + 1/4 now abstains: it is the left-numerator-only shortcut and also exactly the first addend, so the evidence is genuinely ambiguous.

### Second review round

- **An exact match now decides on its own.** If the answer equals exactly one shortcut candidate, that shortcut is named directly instead of being put through the model's threshold and margin. The model is only consulted for answers that match no candidate exactly, which is the case it was trained for. Before, a clear exact match could be lost to a confidence rule or overridden by a one-away neighbour.
- **A fraction that already has the chosen denominator needs no rescaling.** When the learner's denominator equals one fraction's own denominator, "rescaled only that numerator" is the correct procedure rather than a mistake, so that candidate is removed at that denominator and can no longer be named. With 1/2 + 1/4 at denominator 4, the left-hand candidate no longer exists.
- **A hint does not survive a denominator change.** Changing the common denominator after checking an answer resets the feedback to its ready state, because the previous hint was computed against a different denominator.

The repeated-addend abstention still runs before any hint is named, so a value that is both a shortcut answer and one of the starting fractions stays unclaimed.

## Run in 15 seconds

Unzip the folder and open **`index.html`** in a browser. No server, API key, account, dependencies or internet connection are needed to use it. Try `3/7` on Problem 1 to see the hint for a likely add-the-denominators mistake plus a counting slip; then try `7/12` or `14/24`. Try `2/4` on Problem 2 to see why the model refuses to guess. Open the worked solution separately if you want it.

## What it does

- Four fraction-addition exercises, with visual fraction strips reflecting the original piece sizes.
- Exact rational arithmetic accepts an equivalent reduced or unreduced answer. This check never depends on the model.
- A multiclass logistic regression model predicts plausible patterns in incorrect answers from 13 features, including equivalence to a known shortcut, numerical distance and denominator evidence. It was trained with seeded stochastic gradient descent on simulated mistakes, including scaled representations and small slips.
- The app offers one of four hints: adding denominators, changing denominators without scaling the numerators, or scaling only one of the numerators. If the evidence is weak, collides with another exact shortcut, or fails an answer-support rule, it gives a general hint rather than guessing.
- All input stays in the current page. It is not saved or sent. No account, third-party analytics, APIs or hosted models are used.

## Evaluation

Exercise groups are disjoint: 1,150 training, 300 validation, 400 held-out test. Mirrored forms of a given exercise stay in the same split. Validation selects a confidence threshold before checking the test split. The release weights are embedded in `index.html`.

| Method | Correct targeted hints | Incorrect targeted hints | No targeted hint | Total |
|---|---:|---:|---:|---:|
| Exact shortcut match | 1,020 | 5 | 919 | 1,944 |
| Exact or unique one-step match | 1,479 | 10 | 455 | 1,944 |
| Fraction Signals | 1,415 | 6 | 523 | 1,944 |

The model offered 395 correct targeted hints on the 505 simulated counting-slip answers, compared with zero for the exact-only baseline and 459 for the one-step baseline. The one-step baseline gave more correct hints overall, while the model gave fewer incorrect ones; the prototype trades coverage for more cautious feedback. The numbers apply only to these scripted mistakes. The test's 364 out-of-pattern controls were deliberately selected to be far from known shortcuts and are not proof that the model will abstain on unfamiliar work from students. An answer can have many causes and this data does not show that the tool improves learning.

## Rebuild and test

Requires Node.js 18+ for development. There are no JavaScript dependencies.

```sh
node train.mjs       # regenerates weights.js and metrics.json
node build.mjs       # packages the CSS, model, and interface into index.html
node test.mjs        # checks 11,025 exact fraction cases, diagnosis and parser regressions
```

For the optional file:// browser smoke test, use Python with Playwright and a local Chromium executable:

```sh
python -m pip install playwright
CHROME_BIN=/path/to/chromium python browser-test.py
```

This checks the app offline at 1280, 390 and 320 px and screenshots the actual browser. The locally generated screenshots and demo clip are separate review assets.

## Scope and credit

New prototype created during the December 2026 event. No previous ForgeHacks submission was reused in this build. AI coding assistance was used to build, test and document the prototype; the classifier inside the product is separate. The training generator and weights are included. There are no student records, third-party assets or datasets in this bundle.

Official rules: https://forgehacks-december-2026.devpost.com/rules

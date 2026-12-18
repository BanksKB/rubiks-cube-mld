# Rubik's Cube | MLD state transitions

[**Open the interactive 3D demo**](https://bankskb.github.io/rubiks-cube-mld/)

The web demo animates the original move matrices and displays the unfolded Tkinter layout. The worker receives only the sticker colours. It finds optimal solutions up to ten quarter turns with bidirectional breadth-first search. Beyond that radius a two-phase search uses projection distances and iterative deepening. The second approach returns a verified sequence, without a global optimality guarantee. Both use the same move permutations as the Python model. Directions follow the original labels, reversed relative to standard notation. The browser does not run CPLEX.

## Original model

A standalone extract from my undergraduate project on modelling a 3x3 cube as a mixed logical dynamical system. This repository focuses on the state transition model. The optimisation experiments and desktop GUI are outside this extract.

## How a turn works

Six fixed centres are omitted, leaving 48 moving stickers. A four-bit input selects one of twelve quarter turns or a neutral step. The model evaluates the conditional terms and sums them to compute the next state. Each move's permutation is stored directly in Python, so the example needs no external spreadsheet or solver.

## Run

~~~sh
python -m pip install numpy
python -m unittest -v
~~~

~~~python
from cube import generateSolvedCube, nextState

state = generateSolvedCube()
for move in ["R", "U", "F"]:
    state = nextState(state, move)
print(state.reshape(6, 8))
~~~

Tests use uniquely labelled stickers to check permutation integrity, turn inverses and four-turn cycles, then undo a scramble on the colour representation.


## Background optimisation

After shuffling, the worker computes a first feasible path and explores alternative phase boundaries using quarter-turn weighted distances, three axis choices and the inverse position. It keeps only strictly shorter verified paths. The target is 25 quarter turns or fewer with a 5.5 second refinement budget and a 15 second overall guard. Playback is manual. No scramble history is passed to the worker.

# Rubik's Cube | MLD state transitions

[**Open the interactive 3D demo**](https://bankskb.github.io/rubiks-cube-mld/)

The web demo animates the original move matrices and displays the unfolded Tkinter layout. A browser worker uses bidirectional breadth-first search, not CPLEX, to find an optimal path within ten quarter turns. It receives the sticker colours only. It never uses the scramble history. The original matrix labels are retained, so the direction of each face turn is reversed relative to standard notation.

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


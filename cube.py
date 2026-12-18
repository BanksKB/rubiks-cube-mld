import numpy as np


def generateMoveDict():
    moveDict = {  "U" : 'Up',
                  "U'": 'counter-clockwise Up',
                  "L" : 'Left',
                  "L'": 'counter-clockwise Left',
                  "F" : 'Front', 
                  "F'": 'counter-clockwise Front',
                  "R" : 'Right', 
                  "R'": 'counter-clockwise Right',
                  "B" : 'Back', 
                  "B'": 'counter-clockwise Back',
                  "D" : 'Down',
                  "D'": 'counter-clockwise Down',
                  "N" : 'Neutral'}
    return moveDict

def generateInputDict():
    inputDict = { "U" : '0 0 0 0', "U'" : '0 0 0 1',
                  "L" : '0 0 1 0', "L'" : '0 0 1 1',
                  "F" : '0 1 0 0', "F'" : '0 1 0 1',
                  "R" : '0 1 1 0', "R'" : '0 1 1 1',
                  "B" : '1 0 0 0', "B'" : '1 0 0 1',
                  "D" : '1 0 1 0', "D'" : '1 0 1 1',
                  "N" : '1 1 0 0'} 
    return inputDict

def generateSolvedCube():
    # Fixed centres are omitted from the 48-dimensional state.
    return np.repeat(np.arange(1, 7), 8)


# Destination index for each non-centre sticker, in source order.
DESTINATIONS = {
    'U': [5, 3, 0, 6, 1, 7, 4, 2, 16, 17, 18, 11, 12, 13, 14, 15, 24, 25, 26, 19, 20, 21, 22, 23, 32, 33, 34, 27, 28, 29, 30, 31, 8, 9, 10, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47],
    "U'": [2, 4, 7, 1, 6, 0, 3, 5, 32, 33, 34, 11, 12, 13, 14, 15, 8, 9, 10, 19, 20, 21, 22, 23, 16, 17, 18, 27, 28, 29, 30, 31, 24, 25, 26, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47],
    'L': [39, 1, 2, 36, 4, 34, 6, 7, 13, 11, 8, 14, 9, 15, 12, 10, 0, 17, 18, 3, 20, 5, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 45, 35, 43, 37, 38, 40, 16, 41, 42, 19, 44, 21, 46, 47],
    "L'": [16, 1, 2, 19, 4, 21, 6, 7, 10, 12, 15, 9, 14, 8, 11, 13, 40, 17, 18, 43, 20, 45, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 5, 35, 3, 37, 38, 0, 39, 41, 42, 36, 44, 34, 46, 47],
    'F': [0, 1, 2, 3, 4, 15, 12, 10, 8, 9, 40, 11, 41, 13, 14, 42, 21, 19, 16, 22, 17, 23, 20, 18, 5, 25, 26, 6, 28, 7, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 29, 27, 24, 43, 44, 45, 46, 47],
    "F'": [0, 1, 2, 3, 4, 24, 27, 29, 8, 9, 7, 11, 6, 13, 14, 5, 18, 20, 23, 17, 22, 16, 19, 21, 42, 25, 26, 41, 28, 40, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 10, 12, 15, 43, 44, 45, 46, 47],
    'R': [0, 1, 18, 3, 20, 5, 6, 23, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 42, 19, 44, 21, 22, 47, 29, 27, 24, 30, 25, 31, 28, 26, 7, 33, 34, 4, 36, 2, 38, 39, 40, 41, 37, 43, 35, 45, 46, 32],
    "R'": [0, 1, 37, 3, 35, 5, 6, 32, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 2, 19, 4, 21, 22, 7, 26, 28, 31, 25, 30, 24, 27, 29, 47, 33, 34, 44, 36, 42, 38, 39, 40, 41, 18, 43, 20, 45, 46, 23],
    'B': [26, 28, 31, 3, 4, 5, 6, 7, 2, 9, 10, 1, 12, 0, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 47, 27, 46, 29, 30, 45, 37, 35, 32, 38, 33, 39, 36, 34, 40, 41, 42, 43, 44, 8, 11, 13],
    "B'": [13, 11, 8, 3, 4, 5, 6, 7, 45, 9, 10, 46, 12, 47, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 0, 27, 1, 29, 30, 2, 34, 36, 39, 33, 38, 32, 35, 37, 40, 41, 42, 43, 44, 31, 28, 26],
    'D': [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 37, 38, 39, 16, 17, 18, 19, 20, 13, 14, 15, 24, 25, 26, 27, 28, 21, 22, 23, 32, 33, 34, 35, 36, 29, 30, 31, 45, 43, 40, 46, 41, 47, 44, 42],
    "D'": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 21, 22, 23, 16, 17, 18, 19, 20, 29, 30, 31, 24, 25, 26, 27, 28, 37, 38, 39, 32, 33, 34, 35, 36, 13, 14, 15, 42, 44, 47, 41, 46, 40, 43, 45],
    'N': [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47],
}


def getTransformationMatrix(move):
    return np.eye(48, dtype=int)[:, DESTINATIONS[move]]




def defineInput(t, inputDict):
    transInput = inputDict[t].split()
    input = []
    input.append(int(transInput[0]))
    input.append(int(transInput[1]))
    input.append(int(transInput[2]))
    input.append(int(transInput[3]))
    return input

def defineAllInputs(inputDict):
    inputs = []
    for i in inputDict.values():
        transInput = i.split()
        input = []
        input.append(int(transInput[0]))
        input.append(int(transInput[1]))
        input.append(int(transInput[2]))
        input.append(int(transInput[3]))
        inputs.append(input)
    return inputs

def zInequalities(input, t):
    inputDict = generateInputDict()
    inp = defineInput(t, inputDict)
    inequalities = []
    factor = 4
    m = 0
    M = 7

    for i in range(len(input)):
        if(input[i] == 1):
            inequalities.append([1, 0, inp[i]*M])
            inequalities.append([-1, 0, inp[i]*m])
            factor -= inp[i]
        else:
            inequalities.append([1, 0, (1-inp[i])*M])
            inequalities.append([-1, 0, (1-inp[i])*m])
            factor -= 1-inp[i]

    inequalities.append([1, getTransformationMatrix(t), -factor*M ])
    inequalities.append([-1, getTransformationMatrix(t), -factor*m ])
    
    return inequalities

def allZInequalities(inputs, t):
    allZInequalities = []
    for i in range(len(inputs)):
        inequalities = zInequalities(inputs[i], t)
        allZInequalities.append(inequalities)
    return allZInequalities

def solveInequalities(inequalities, cube):
    sumE = 0

    for i in range (10):
        sumE += inequalities[i][2]
    if(sumE<28):
        return np.array([0 for i in range(48)])
    return np.matmul(inequalities[8][1], cube)

def createZ(num, cube, t):
    inputDict = generateInputDict()
    inputs  = defineAllInputs(inputDict)
    allInequalities = allZInequalities(inputs, t)
    
    inequalities = allInequalities[num]
    z = solveInequalities(inequalities, cube)
    return z

def zMatrix(cube, t):
    zMatrix = []
    for i in range (13):
        Zi = createZ(i, cube, t)
        zMatrix.append(Zi)
    return zMatrix

def nextState(cube, t):
    nextCube = np.zeros(48, dtype = int)
    z = zMatrix(cube, t)
    for i in z:
        nextCube = np.add(nextCube, i)
    return nextCube

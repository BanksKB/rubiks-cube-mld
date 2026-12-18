import unittest
import numpy as np
from cube import generateInputDict, generateSolvedCube, nextState, getTransformationMatrix


class CubeTests(unittest.TestCase):
    def test_all_inputs(self):
        labels = np.arange(48)
        self.assertEqual(len(set(generateInputDict().values())), 13)
        for move in generateInputDict():
            with self.subTest(move=move):
                after = nextState(labels, move)
                np.testing.assert_array_equal(after, getTransformationMatrix(move) @ labels)
                np.testing.assert_array_equal(np.sort(after), labels)
                self.assertEqual(np.count_nonzero(after != labels), 0 if move == "N" else 20)

    def test_inverse_and_four_turns(self):
        for face in "ULFRBD":
            labels = np.arange(48)
            after = nextState(labels, face)
            np.testing.assert_array_equal(nextState(after, face + "'"), labels)
            for _ in range(3):
                after = nextState(after, face)
            np.testing.assert_array_equal(after, labels)

    def test_scramble(self):
        state = generateSolvedCube()
        for move in "R U F F' U' R'".split():
            state = nextState(state, move)
        np.testing.assert_array_equal(state, generateSolvedCube())


if __name__ == "__main__":
    unittest.main()

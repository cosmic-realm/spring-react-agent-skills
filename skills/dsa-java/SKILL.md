---
name: dsa-java
description: Writes and reviews algorithm code in Java 21 and proves it with random tests against a simple brute-force version. Use when implementing an algorithm or data structure in Java, choosing between Java collections, fixing a wrong answer or time limit error, or checking complexity.
license: MIT
---

# DSA in Java

## Steps

1. Write down the input limits, the empty case, duplicates, negatives and possible overflow.
2. Choose the simplest approach that fits the limits. In application code, use the standard library before writing your own structure.
3. Write the code. [templates/Algorithms.java](templates/Algorithms.java) has tested versions of common algorithms. Copy only the method you need.
4. Test it against a brute-force version, as described below.
5. State the time and extra space cost, counting the recursion stack.

Do not say that code works until you have run it. If you cannot run it, say so.

## Choose a collection

| Need | Use | Avoid |
|---|---|---|
| Stack or queue | `ArrayDeque` (no nulls) | `Stack`, `LinkedList` |
| Lookup by key | `HashMap` | |
| Nearest key, sorted order | `TreeMap` | Sorting again and again |
| Smallest or largest first | `PriorityQueue` | Its iterator, which is not sorted |
| Keep insertion order | `LinkedHashMap` | |
| Small fixed range of keys | `int[]` | `HashMap<Integer, Integer>` |
| Many dense integers | `int[]` | `List<Integer>` |

## Java mistakes to check for

| Mistake | Use instead |
|---|---|
| `(lo + hi) / 2` overflows | `lo + (hi - lo) / 2` |
| `(a, b) -> a - b` overflows | `Integer.compare(a, b)` |
| `int` sum or product overflows | `long`, and cast before multiplying: `(long) a * b` |
| `Integer == Integer` fails outside -128 to 127 | `.equals` or unbox first |
| `-7 % 3` is `-1` | `Math.floorMod(-7, 3)` |
| `Math.abs(Integer.MIN_VALUE)` is negative | Convert to `long` first |
| `list.remove(i)` removes by index | `list.remove(Integer.valueOf(x))` for a value |
| `s += x` in a loop is O(n^2) | `StringBuilder` |
| `Arrays.fill(grid, new int[n])` puts the same row everywhere | `new int[m][n]`, or fill each row separately |
| An array as a `HashMap` key compares identity | A `record`, `List.of(...)` or a `String` |
| Changing a key already in a map or heap | Remove it, change it, add it back |
| Deep recursion overflows the stack | A loop with an `ArrayDeque` |
| `Scanner` is slow on large input | `BufferedReader` or `DataInputStream` |

## Test against brute force

Copy [templates/StressTest.java](templates/StressTest.java) and replace `fast`, `slow` and `randomInput`. It compares both on many small random inputs, then prints the first one where they differ.

- Keep inputs small, with lengths from 0 to 8 and values from -5 to 5. Small inputs hit edge cases often and are easy to trace.
- The brute force must be obviously correct, even if it is very slow.
- Use a fixed seed so a failure can be repeated.
- Then run the largest allowed input once, to check the speed.

In a project, turn the failing input into a JUnit test before you fix the bug.

## Reviewing a solution

Report in this order: wrong results, then speed, then readability. For each wrong result, give the smallest failing input, the expected output and the actual output. If you find nothing wrong, say what you tested.

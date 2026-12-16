# Problem clues and patterns

A clue suggests a pattern. It does not prove it. Check the "works only if" column before you commit.

| Clue | Try | Works only if | Usual cost |
|---|---|---|---|
| Sorted array, find a value or boundary | Binary search | The condition changes once from false to true | O(log n) |
| "Smallest X that works", "largest X that works" | Binary search on the answer | If X works, every larger (or smaller) X works too | O(n log range) |
| Pair in a sorted array, palindrome | Two pointers | Moving one pointer safely rules out options | O(n) |
| Longest or shortest subarray with a limit | Sliding window | Growing the window only pushes the condition one way. For sums, no negative numbers | O(n) |
| Subarray sum equals k, negatives allowed | Prefix sum with a hash map | The total can be split as prefix minus prefix | O(n) |
| Many range sums, no updates | Prefix sum | The array does not change | O(1) per query |
| Next greater or smaller element | Monotonic stack | Elements that are beaten are never needed again | O(n) |
| Max or min of every window of size k | Monotonic deque | The window only moves forward | O(n) |
| Top k, k-th largest, merge k lists | Heap | You need only the best few, not a full sort | O(n log k) |
| Overlapping intervals | Sort, then sweep | Sort by start to merge, by end to pick the most | O(n log n) |
| Fewest steps, every step costs the same | BFS | All edges have equal weight | O(V + E) |
| Cheapest path with weights | Dijkstra | No negative weights | O(E log V) |
| Cheapest path with negative weights | Bellman-Ford | No negative cycle on the path | O(V * E) |
| Order with prerequisites | Topological sort | The graph has no cycle | O(V + E) |
| Groups that merge over time | Union-find | Groups only merge, never split | Almost O(1) per step |
| Islands, connected parts | DFS or BFS | You mark cells visited when you add them | O(V + E) |
| Count ways, best total, overlapping choices | Dynamic programming | The best answer is built from best smaller answers | States * work per state |
| All subsets, permutations, placements | Backtracking | The input is small | Exponential |
| Locally best choice looks enough | Greedy | You can argue that swapping in the greedy choice never hurts | Often O(n log n) |
| Prefix search over many words | Trie | Words share prefixes | O(word length) |
| Cycle or middle in a linked list | Fast and slow pointers | Each node has one next | O(n), O(1) space |
| Every item appears twice except one | XOR | Pairs cancel exactly | O(n), O(1) space |

## Building a DP

1. State: what do I need to know to finish from here? Say it as a sentence.
2. Choice: what options exist at this state?
3. Base case: which states need no choice?
4. Order: which states must be ready first?
5. Space: does each row need only the previous row?

Write the recursion first and check it on a small case. Then add memory or turn it into a loop.

## Testing greedy

Try to break it on small inputs before you trust it. Coins 1, 3, 4 with target 6 is the classic case: greedy gives 4+1+1, but 3+3 is better.

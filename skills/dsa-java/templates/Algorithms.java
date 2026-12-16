import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.PriorityQueue;

/** Tested building blocks for Java 21. Copy only the method you need. */
final class Algorithms {
    private Algorithms() {}

    /** First index whose value is at least target, or a.length. The array must be sorted. O(log n). */
    static int lowerBound(int[] a, int target) {
        int lo = 0;
        int hi = a.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] < target) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    /** Length of the longest substring with no repeated char. O(n). */
    static int longestUnique(String s) {
        Map<Character, Integer> last = new HashMap<>();
        int best = 0;
        int start = 0;
        for (int i = 0; i < s.length(); i++) {
            Integer seen = last.put(s.charAt(i), i);
            if (seen != null && seen >= start) start = seen + 1;
            best = Math.max(best, i - start + 1);
        }
        return best;
    }

    /** Number of subarrays with sum k. Negative numbers are allowed. O(n). */
    static long countSubarraysWithSum(int[] a, long k) {
        Map<Long, Integer> seen = new HashMap<>();
        seen.put(0L, 1);
        long sum = 0;
        long count = 0;
        for (int x : a) {
            sum += x;
            count += seen.getOrDefault(sum - k, 0);
            seen.merge(sum, 1, Integer::sum);
        }
        return count;
    }

    /** For each index, the index of the next strictly greater value, or -1. O(n). */
    static int[] nextGreater(int[] a) {
        int[] next = new int[a.length];
        Arrays.fill(next, -1);
        ArrayDeque<Integer> open = new ArrayDeque<>();
        for (int i = 0; i < a.length; i++) {
            while (!open.isEmpty() && a[open.peek()] < a[i]) next[open.pop()] = i;
            open.push(i);
        }
        return next;
    }

    /** The k largest values in descending order. O(n log k). */
    static int[] topK(int[] a, int k) {
        PriorityQueue<Integer> heap = new PriorityQueue<>();
        for (int x : a) {
            heap.add(x);
            if (heap.size() > k) heap.poll();
        }
        int[] out = new int[heap.size()];
        for (int i = out.length - 1; i >= 0; i--) out[i] = heap.poll();
        return out;
    }

    /** Merges intervals that overlap or touch. O(n log n). Does not change the input. */
    static int[][] mergeIntervals(int[][] intervals) {
        int[][] sorted = Arrays.stream(intervals).map(int[]::clone).toArray(int[][]::new);
        Arrays.sort(sorted, (x, y) -> Integer.compare(x[0], y[0]));
        List<int[]> out = new ArrayList<>();
        for (int[] cur : sorted) {
            if (out.isEmpty() || out.getLast()[1] < cur[0]) out.add(cur);
            else out.getLast()[1] = Math.max(out.getLast()[1], cur[1]);
        }
        return out.toArray(int[][]::new);
    }

    record Edge(int to, long weight) {}

    /** Shortest distance from src to every node; Long.MAX_VALUE if unreachable. No negative weights. O(E log V). */
    static long[] dijkstra(List<List<Edge>> graph, int src) {
        record Entry(int node, long dist) {}
        long[] dist = new long[graph.size()];
        Arrays.fill(dist, Long.MAX_VALUE);
        dist[src] = 0;
        PriorityQueue<Entry> heap = new PriorityQueue<>((x, y) -> Long.compare(x.dist(), y.dist()));
        heap.add(new Entry(src, 0));
        while (!heap.isEmpty()) {
            Entry cur = heap.poll();
            if (cur.dist() > dist[cur.node()]) continue;
            for (Edge e : graph.get(cur.node())) {
                long next = cur.dist() + e.weight();
                if (next < dist[e.to()]) {
                    dist[e.to()] = next;
                    heap.add(new Entry(e.to(), next));
                }
            }
        }
        return dist;
    }

    /** An order where every edge u -> v has u first, or an empty list if there is a cycle. O(V + E). */
    static List<Integer> topologicalOrder(int n, int[][] edges) {
        List<List<Integer>> graph = new ArrayList<>();
        for (int i = 0; i < n; i++) graph.add(new ArrayList<>());
        int[] incoming = new int[n];
        for (int[] e : edges) {
            graph.get(e[0]).add(e[1]);
            incoming[e[1]]++;
        }
        ArrayDeque<Integer> ready = new ArrayDeque<>();
        for (int i = 0; i < n; i++) if (incoming[i] == 0) ready.add(i);
        List<Integer> order = new ArrayList<>();
        while (!ready.isEmpty()) {
            int u = ready.poll();
            order.add(u);
            for (int v : graph.get(u)) if (--incoming[v] == 0) ready.add(v);
        }
        return order.size() == n ? order : List.of();
    }

    /** Groups that merge over time. Almost O(1) per operation. */
    static final class UnionFind {
        private final int[] parent;
        private final int[] size;
        private int groups;

        UnionFind(int n) {
            parent = new int[n];
            size = new int[n];
            groups = n;
            for (int i = 0; i < n; i++) {
                parent[i] = i;
                size[i] = 1;
            }
        }

        int find(int x) {
            while (parent[x] != x) {
                parent[x] = parent[parent[x]];
                x = parent[x];
            }
            return x;
        }

        /** Returns false if a and b were already in the same group. */
        boolean union(int a, int b) {
            int x = find(a);
            int y = find(b);
            if (x == y) return false;
            if (size[x] < size[y]) {
                int t = x;
                x = y;
                y = t;
            }
            parent[y] = x;
            size[x] += size[y];
            groups--;
            return true;
        }

        int groups() {
            return groups;
        }
    }

    /** Fewest coins that make the amount, or -1. Coins must be positive. O(amount * coins). */
    static int minCoins(int[] coins, int amount) {
        int none = Integer.MAX_VALUE;
        int[] best = new int[amount + 1];
        Arrays.fill(best, none);
        best[0] = 0;
        for (int sum = 1; sum <= amount; sum++) {
            for (int c : coins) {
                if (c <= sum && best[sum - c] != none) best[sum] = Math.min(best[sum], best[sum - c] + 1);
            }
        }
        return best[amount] == none ? -1 : best[amount];
    }
}

import java.util.*;

/** Checks every template in dsa-java against a brute-force version. */
final class AlgorithmsTest {
    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError(what);
    }

    public static void main(String[] args) {
        Random r = new Random(7);
        for (int t = 0; t < 20_000; t++) {
            int[] a = r.ints(r.nextInt(0, 9), -5, 6).toArray();
            int[] before = a.clone();

            int[] s = a.clone();
            Arrays.sort(s);
            int target = r.nextInt(-7, 8);
            int lb = 0;
            while (lb < s.length && s[lb] < target) lb++;
            check(Algorithms.lowerBound(s, target) == lb, "lowerBound");

            long k = r.nextInt(-6, 7);
            long count = 0;
            for (int i = 0; i < a.length; i++) {
                long sum = 0;
                for (int j = i; j < a.length; j++) if ((sum += a[j]) == k) count++;
            }
            check(Algorithms.countSubarraysWithSum(a, k) == count, "countSubarraysWithSum");

            int[] ng = Algorithms.nextGreater(a);
            for (int i = 0; i < a.length; i++) {
                int j = i + 1;
                while (j < a.length && a[j] <= a[i]) j++;
                check(ng[i] == (j == a.length ? -1 : j), "nextGreater");
            }

            int kk = r.nextInt(0, 10);
            int[] want = new int[Math.min(kk, s.length)];
            for (int i = 0; i < want.length; i++) want[i] = s[s.length - 1 - i];
            check(Arrays.equals(Algorithms.topK(a, kk), want), "topK");
            check(Arrays.equals(a, before), "input changed");

            StringBuilder sb = new StringBuilder();
            for (int i = r.nextInt(0, 9); i > 0; i--) sb.append((char) ('a' + r.nextInt(4)));
            int best = 0;
            for (int i = 0; i < sb.length(); i++)
                for (int j = i + 1; j <= sb.length(); j++)
                    if (sb.substring(i, j).chars().distinct().count() == j - i) best = Math.max(best, j - i);
            check(Algorithms.longestUnique(sb.toString()) == best, "longestUnique");

            int[][] iv = new int[r.nextInt(0, 5)][];
            boolean[] covered = new boolean[40];
            for (int i = 0; i < iv.length; i++) {
                int from = r.nextInt(0, 15);
                iv[i] = new int[] {from, from + r.nextInt(0, 5)};
                for (int x = 2 * iv[i][0]; x <= 2 * iv[i][1]; x++) covered[x] = true;
            }
            boolean[] got = new boolean[40];
            int prevEnd = -1;
            for (int[] m : Algorithms.mergeIntervals(iv)) {
                check(m[0] > prevEnd, "mergeIntervals order");
                prevEnd = m[1];
                for (int x = 2 * m[0]; x <= 2 * m[1]; x++) got[x] = true;
            }
            check(Arrays.equals(covered, got), "mergeIntervals");

            int n = r.nextInt(1, 6);
            long inf = Long.MAX_VALUE / 4;
            long[][] d = new long[n][n];
            List<List<Algorithms.Edge>> g = new ArrayList<>();
            for (int i = 0; i < n; i++) {
                Arrays.fill(d[i], inf);
                d[i][i] = 0;
                g.add(new ArrayList<>());
            }
            int[][] edges = new int[r.nextInt(0, 9)][];
            Algorithms.UnionFind uf = new Algorithms.UnionFind(n);
            boolean[][] same = new boolean[n][n];
            for (int i = 0; i < n; i++) same[i][i] = true;
            for (int i = 0; i < edges.length; i++) {
                int u = r.nextInt(n), v = r.nextInt(n), w = r.nextInt(0, 6);
                edges[i] = new int[] {u, v};
                g.get(u).add(new Algorithms.Edge(v, w));
                d[u][v] = Math.min(d[u][v], w);
                check(uf.union(u, v) == !same[u][v], "union");
                for (int x = 0; x < n; x++)
                    for (int y = 0; y < n; y++)
                        if ((same[x][u] && same[v][y]) || (same[x][v] && same[u][y])) same[x][y] = true;
            }
            int groups = 0;
            for (int i = 0; i < n; i++) {
                boolean first = true;
                for (int j = 0; j < n; j++) {
                    check((uf.find(i) == uf.find(j)) == same[i][j], "find");
                    if (j < i && same[i][j]) first = false;
                }
                if (first) groups++;
            }
            check(uf.groups() == groups, "groups");
            boolean cycle = false;
            for (int[] e : edges) if (e[0] == e[1]) cycle = true;
            for (int m = 0; m < n; m++)
                for (int i = 0; i < n; i++)
                    for (int j = 0; j < n; j++) d[i][j] = Math.min(d[i][j], d[i][m] + d[m][j]);
            long[] dist = Algorithms.dijkstra(g, 0);
            for (int i = 0; i < n; i++) {
                check(dist[i] == (d[0][i] >= inf ? Long.MAX_VALUE : d[0][i]), "dijkstra");
                for (int j = 0; j < n; j++) if (i != j && d[i][j] < inf && d[j][i] < inf) cycle = true;
            }
            List<Integer> order = Algorithms.topologicalOrder(n, edges);
            check(order.isEmpty() == cycle, "topologicalOrder cycle");
            if (!cycle) {
                check(new HashSet<>(order).size() == n, "topologicalOrder nodes");
                for (int[] e : edges) check(order.indexOf(e[0]) < order.indexOf(e[1]), "topologicalOrder order");
            }

            int[] coins = r.ints(r.nextInt(0, 4), 1, 8).toArray();
            int amount = r.nextInt(0, 16);
            check(Algorithms.minCoins(coins, amount) == brute(coins, amount), "minCoins");
        }
        System.out.println("OK all templates match brute force in 20000 rounds");
    }

    static int brute(int[] coins, int amount) {
        if (amount == 0) return 0;
        int best = -1;
        for (int c : coins) {
            if (c > amount) continue;
            int rest = brute(coins, amount - c);
            if (rest >= 0 && (best < 0 || rest + 1 < best)) best = rest + 1;
        }
        return best;
    }
}

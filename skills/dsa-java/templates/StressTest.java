import java.util.Arrays;
import java.util.Random;

/**
 * Compares a fast solution with an obviously correct slow one.
 * Replace fast, slow and randomInput, then run: java StressTest.java
 * The example finds the largest subarray sum of a non-empty array.
 */
final class StressTest {
    static long fast(int[] a) {
        long best = a[0];
        long endingHere = a[0];
        for (int i = 1; i < a.length; i++) {
            endingHere = Math.max(a[i], endingHere + a[i]);
            best = Math.max(best, endingHere);
        }
        return best;
    }

    static long slow(int[] a) {
        long best = Long.MIN_VALUE;
        for (int i = 0; i < a.length; i++) {
            long sum = 0;
            for (int j = i; j < a.length; j++) {
                sum += a[j];
                best = Math.max(best, sum);
            }
        }
        return best;
    }

    static int[] randomInput(Random r) {
        return r.ints(r.nextInt(1, 9), -5, 6).toArray();
    }

    public static void main(String[] args) {
        Random r = new Random(42);
        for (int i = 1; i <= 100_000; i++) {
            int[] input = randomInput(r);
            // Give each version its own copy, in case one changes its input.
            long expected = slow(input.clone());
            long actual = fast(input.clone());
            if (expected != actual) {
                System.out.printf("Test %d failed%ninput:    %s%nexpected: %d%nactual:   %d%n",
                        i, Arrays.toString(input), expected, actual);
                System.exit(1);
            }
        }
        System.out.println("100000 random tests passed");
    }
}

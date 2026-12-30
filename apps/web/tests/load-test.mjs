// Zero-dependency concurrent HTTP load test runner for Homies API routes
// Usage: node tests/load-test.mjs [baseUrl] [concurrency] [requests]
const baseUrl = (process.argv[2] || process.env.LOAD_TEST_URL || "http://127.0.0.1:3099").replace(/\/$/, "");
const concurrency = Math.max(1, Number(process.argv[3] || 25));
const totalRequests = Math.max(concurrency, Number(process.argv[4] || 150));

const TARGETS = ["/api/health", "/api/categories", "/api/offers", "/api/services"];

async function worker(queue, results) {
  while (queue.length > 0) {
    const path = queue.pop();
    const start = performance.now();
    try {
      const res = await fetch(`${baseUrl}${path}`, { cache: "no-store" });
      await res.arrayBuffer();
      const durationMs = performance.now() - start;
      results.push({ status: res.status, durationMs, ok: res.ok });
    } catch (err) {
      const durationMs = performance.now() - start;
      results.push({ status: 0, durationMs, ok: false, error: err?.message || "network_error" });
    }
  }
}

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return Number(sorted[idx].toFixed(2));
}

async function main() {
  const queue = Array.from({ length: totalRequests }, (_, i) => TARGETS[i % TARGETS.length]);
  const results = [];
  const t0 = performance.now();

  await Promise.all(Array.from({ length: concurrency }, () => worker(queue, results)));
  const elapsedSec = (performance.now() - t0) / 1000;

  const durations = results.map((r) => r.durationMs).sort((a, b) => a - b);
  const statusCounts = {};
  let passed = 0;
  for (const r of results) {
    statusCounts[r.status] = (statusCounts[r.status] || 0) + 1;
    if (r.ok) passed++;
  }

  const summary = {
    baseUrl,
    totalRequests: results.length,
    concurrency,
    passed,
    failed: results.length - passed,
    rps: Number((results.length / elapsedSec).toFixed(1)),
    durationSec: Number(elapsedSec.toFixed(2)),
    latencyMs: {
      min: durations.length ? Number(durations[0].toFixed(2)) : 0,
      p50: percentile(durations, 50),
      p95: percentile(durations, 95),
      p99: percentile(durations, 99),
      max: durations.length ? Number(durations[durations.length - 1].toFixed(2)) : 0,
    },
    statusCounts,
  };

  console.log(JSON.stringify(summary, null, 2));
  if (summary.failed > 0) process.exit(1);
}

main();

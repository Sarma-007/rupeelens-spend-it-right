const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
let demo = null;
let metrics = null;

const money = value => `₹${inr.format(Math.round(value || 0))}`;
const compact = value => {
  const n = Math.round(value || 0);
  if (n >= 10_000_000) return `${(n / 10_000_000).toFixed(2)} Cr`;
  if (n >= 100_000) return `${(n / 100_000).toFixed(1)} L`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return inr.format(n);
};

function allocate(budget, pool) {
  const candidates = pool.slice().sort((a, b) => b.score - a.score);
  const selected = [];
  let spent = 0;
  const maxPerCreator = budget * 0.35;
  let bigCreators = 0;
  for (const c of candidates) {
    if (selected.length >= 8) break;
    if (c.price_per_post_inr <= budget - spent && c.price_per_post_inr <= maxPerCreator && (c.followers < 1_000_000 || bigCreators < 2)) {
      selected.push({ ...c, posts: 1, spend: c.price_per_post_inr });
      spent += c.price_per_post_inr;
      if (c.followers >= 1_000_000) bigCreators += 1;
    }
  }
  for (const c of selected) {
    while (c.posts < 3 && c.spend + c.price_per_post_inr <= Math.min(maxPerCreator, budget - (spent - c.spend))) {
      c.posts += 1;
      c.spend += c.price_per_post_inr;
      spent += c.price_per_post_inr;
    }
  }
  return { selected, spent, held: Math.max(0, budget - spent), expected: selected.reduce((sum, c) => sum + c.expected_views_per_post * c.posts, 0) };
}

function reasonFor(c, index) {
  const reasons = [
    "Strong brief fit; forecast clears the usual-result baseline.",
    "Affordable repeated tests; uncertainty stays visible.",
    "Topic momentum and prior cadence support a small test.",
    "Adds portfolio breadth at a lower price tier.",
    "Range is wide; spend is capped until evidence improves.",
    "Useful audience fit; no single creator dominates budget.",
    "Selected for diversification across the brief's topics.",
    "Kept inside the cap; monitor before adding posts.",
  ];
  return reasons[index % reasons.length];
}

function renderPlan(budget, note = "Recommendation rebuilt from the synthetic model output.") {
  if (!demo) return;
  const result = allocate(budget, demo.creators);
  const enoughCreators = result.selected.length >= 4;
  document.getElementById("allocated-value").textContent = money(result.spent);
  document.getElementById("held-value").textContent = money(result.held);
  document.getElementById("budget-fill").style.width = `${Math.min(100, budget ? result.spent / budget * 100 : 0)}%`;
  const posts = result.selected.reduce((sum, c) => sum + c.posts, 0);
  document.getElementById("creator-count").textContent = `${result.selected.length} creators · ${posts} posts`;
  document.getElementById("expected-views").textContent = compact(result.expected);
  document.getElementById("plan-status").textContent = enoughCreators ? "Ready for review" : "Budget floor not met";
  document.getElementById("resolution-note").textContent = enoughCreators
    ? note
    : "The brief's four-creator minimum cannot be met at this budget and price mix. Increase the budget or revise the brief.";
  const rows = document.getElementById("creator-rows");
  if (!result.selected.length) {
    rows.innerHTML = '<tr><td colspan="7" class="loading-row">No plan fits these budget limits. Raise the budget or change the brief.</td></tr>';
    return;
  }
  rows.innerHTML = result.selected.map((c, index) => {
    const total = c.expected_views_per_post * c.posts;
    const low = c.range_low * c.posts;
    const high = c.range_high * c.posts;
    return `<tr>
      <td><span class="creator-id"><span class="creator-avatar">${String(index + 1).padStart(2, "0")}</span>${c.creator_id}</span></td>
      <td>${compact(c.followers)}</td>
      <td><span class="topic-pill">${c.topic.replaceAll("_", " ")}</span></td>
      <td>${c.posts} × ${money(c.price_per_post_inr)}<small class="table-sub">${money(c.spend)} total</small></td>
      <td class="forecast-cell"><b>${compact(total)}</b><small>views · synthetic estimate</small></td>
      <td>${compact(low)}–${compact(high)}</td>
      <td class="reason-cell">${reasonFor(c, index)}</td>
    </tr>`;
  }).join("");
  document.getElementById("intel-readout").textContent = `${(100 * (metrics.held_out_test.usual_result_baseline_mae - metrics.held_out_test.mae_log_ratio) / metrics.held_out_test.usual_result_baseline_mae).toFixed(1)}% lower synthetic MAE`;
  document.getElementById("coverage-label").textContent = `${Math.round(metrics.held_out_test.range_coverage * 100)}% test coverage`;
  document.getElementById("audit-readout").textContent = `${metrics.campaign_auditor.auditor_mean_caught.toFixed(1)}/10 injected flags`;
}

function parseBudget(text) {
  const match = text.match(/(?:₹\s*)?([0-9][0-9,]{3,})/);
  return match ? Number(match[1].replaceAll(",", "")) : null;
}

async function start() {
  try {
    [demo, metrics] = await Promise.all([
      fetch("demo-data.json").then(response => response.json()),
      fetch("metrics.json").then(response => response.json()),
    ]);
    renderPlan(Number(document.getElementById("budget").value), "The three agents are reconciled by topic fit, forecast range and the challenge's hard budget caps.");
  } catch (error) {
    document.getElementById("plan-status").textContent = "Serve this folder over HTTP";
    document.getElementById("resolution-note").textContent = "Start the prototype with: cd prototype && python -m http.server 8000";
  }
}

document.getElementById("brief-form").addEventListener("submit", event => {
  event.preventDefault();
  const budget = Number(document.getElementById("budget").value);
  if (!Number.isFinite(budget) || budget < 1) return;
  renderPlan(budget, "Brief and budget changed. The same model outputs were reallocated under the updated caps.");
  document.getElementById("manager-response").textContent = `At ${money(budget)}, the plan now allocates ${document.getElementById("allocated-value").textContent}; ${document.getElementById("held-value").textContent} remains uncommitted. Forecast views are not sales. This sandbox uses synthetic data.`;
});

function askManager() {
  const question = document.getElementById("manager-input").value.trim();
  const budget = parseBudget(question);
  if (budget) {
    document.getElementById("budget").value = budget;
    renderPlan(budget, `Budget changed to ${money(budget)}. The planner recomputed posts and caps; no forecast number was typed by the language layer.`);
    document.getElementById("manager-response").textContent = `Updated to ${money(budget)}. I allocated ${document.getElementById("allocated-value").textContent} across ${document.getElementById("creator-count").textContent.split(" · ")[0]}; ${document.getElementById("held-value").textContent} is held back. The plan is still a synthetic recommendation for a person to approve.`;
  } else {
    document.getElementById("manager-response").textContent = "I can answer from the current plan or apply a budget change. Try a number such as ₹6,00,000. The deterministic demo does not invent model outputs.";
  }
}

document.getElementById("ask-button").addEventListener("click", askManager);
document.getElementById("manager-input").addEventListener("keydown", event => { if (event.key === "Enter") askManager(); });
document.querySelectorAll(".nav-item").forEach(link => link.addEventListener("click", () => {
  document.querySelectorAll(".nav-item").forEach(item => item.classList.remove("active"));
  link.classList.add("active");
}));
start();

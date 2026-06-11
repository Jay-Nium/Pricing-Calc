const assert = require("assert");
const core = require("../prototype/estimator-core");

function item(serviceKey, tierKey, quantity) {
  return core.createCartItem({ serviceKey, tierKey, quantity });
}

const activeServices = core.getActiveServices();
assert.strictEqual(activeServices.some((service) => service.serviceKey === "future-service"), false);

const tableauSite = item("tableau-site", "tableau-site-standard", 10);
assert.strictEqual(tableauSite.quantity, 1);

const creatorLicenses = item("tableau-license", "tableau-license-creator", 5);
assert.strictEqual(creatorLicenses.quantity, 5);

const totals = core.calculateCartTotals([
  creatorLicenses,
  item("architecture-workshop", "architecture-workshop-standard", 1),
  item("custom-review", "custom-review-tbd", 1)
]);

assert.strictEqual(totals.monthly, 375);
assert.strictEqual(totals.oneTime, 2500);
assert.strictEqual(totals.reviewCount, 1);

const sqlLine = core.calculateLine(item("sql-db", "sql-db-medium", 2));
assert.strictEqual(sqlLine.amount, 1800);
assert.strictEqual(sqlLine.reviewRequired, false);

const customLine = core.calculateLine(item("custom-review", "custom-review-tbd", 1));
assert.strictEqual(customLine.amount, 0);
assert.strictEqual(customLine.includedInTotals, false);
assert.strictEqual(customLine.reviewRequired, true);

const exportText = core.buildExportSummary(
  [creatorLicenses, item("custom-review", "custom-review-tbd", 1)],
  "Need this for Q3 planning.",
  "2026-06-11 09:00"
);

assert(exportText.includes("Tableau License - Creator (5 User): $375 Monthly"));
assert(exportText.includes("Custom Review - Team Review: TBD [Review required]"));
assert(exportText.includes("Monthly total: $375"));
assert(exportText.includes("Review items: 1"));
assert(exportText.includes("Need this for Q3 planning."));

console.log("Estimator core tests passed");

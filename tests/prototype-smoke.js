const assert = require("assert");
const path = require("path");
const { pathToFileURL } = require("url");
const { chromium } = require("playwright");

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1050 } });
  const consoleMessages = [];
  const pageErrors = [];

  page.on("console", (message) => {
    if (message.type() === "error") {
      consoleMessages.push(message.text());
    }
  });
  page.on("pageerror", (error) => pageErrors.push(error.message));

  const prototypeUrl = pathToFileURL(path.join(__dirname, "..", "prototype", "index.html")).href;
  await page.goto(prototypeUrl);
  await page.waitForLoadState("domcontentloaded");

  assert.strictEqual(await page.locator(".service-card").count(), 7);
  assert.strictEqual(await page.locator(".service-card", { hasText: "Future Team Service" }).count(), 0);

  const licenseCard = page.locator(".service-card", { hasText: "Tableau License" });
  await licenseCard.locator("select").selectOption("tableau-license-creator");
  await licenseCard.locator("input[type='number']").fill("5");
  await licenseCard.getByRole("button", { name: "Add" }).click();

  await page.locator(".service-card", { hasText: "Architecture Workshop" }).getByRole("button", { name: "Add" }).click();
  await page.locator(".service-card", { hasText: "Custom Review" }).getByRole("button", { name: "Add" }).click();
  await page.locator("#notesInput").fill("Need this for Q3 planning.");

  const desktopState = await page.evaluate(() => ({
    cartLines: document.querySelectorAll(".cart-line").length,
    monthly: document.querySelector("#monthlyTotal").textContent,
    oneTime: document.querySelector("#oneTimeTotal").textContent,
    review: document.querySelector("#reviewCount").textContent,
    exportText: document.querySelector("#exportText").value,
    hasHorizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
  }));

  assert.strictEqual(desktopState.cartLines, 3);
  assert.strictEqual(desktopState.monthly, "$375");
  assert.strictEqual(desktopState.oneTime, "$2,500");
  assert.strictEqual(desktopState.review, "1");
  assert(desktopState.exportText.includes("Tableau License - Creator (5 User): $375 Monthly"));
  assert(desktopState.exportText.includes("Custom Review - Team Review: TBD [Review required]"));
  assert(desktopState.exportText.includes("Need this for Q3 planning."));
  assert.strictEqual(desktopState.hasHorizontalOverflow, false);

  await page.setViewportSize({ width: 390, height: 900 });
  await page.reload();
  await page.waitForLoadState("domcontentloaded");

  const mobileOverflow = await page.evaluate(() => (
    document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
  ));
  assert.strictEqual(mobileOverflow, false);

  assert.deepStrictEqual(pageErrors, []);
  assert.deepStrictEqual(consoleMessages, []);

  await browser.close();
  console.log("Prototype smoke test passed");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

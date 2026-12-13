import { expect, test } from "@playwright/test";

test("registers the complete Calcite catalog", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/dist/index.html");
  await page.waitForFunction(() => globalThis.__spadayCalcite?.tags.length);
  const result = await page.evaluate(() => ({
    count: globalThis.__spadayCalcite.tags.length,
    missing: globalThis.__spadayCalcite.tags.filter(
      (tag) => !customElements.get(tag),
    ),
  }));
  expect(result).toEqual({ count: 105, missing: [] });
  expect(errors).toEqual([]);
});

test("renders an upgraded Calcite component", async ({ page }) => {
  await page.goto("/dist/index.html");
  await page.evaluate(() => {
    const button = document.createElement("calcite-button");
    button.textContent = "Run";
    document.body.append(button);
  });
  await expect(page.locator("calcite-button")).toHaveText("Run");
  await expect
    .poll(() =>
      page.locator("calcite-button").evaluate((element) => ({
        hydrated: element.hasAttribute("calcite-hydrated"),
        shadow: !!element.shadowRoot,
      })),
    )
    .toEqual({ hydrated: true, shadow: true });
});

test("publishes the served Calcite version and shell palette", async ({
  page,
}) => {
  await page.goto("/dist/index.html");
  await page.waitForFunction(() => !!globalThis.__spadayCalcite);
  expect(await page.evaluate(() => globalThis.__spadayCalcite.version)).toBe(
    "5.2.2",
  );
  const colors = await page.evaluate(() => {
    const sample = document.createElement("span");
    sample.style.color = "var(--spa-accent)";
    document.body.append(sample);
    return ["light", "dark"].map((scheme) => {
      sample.style.colorScheme = scheme;
      return getComputedStyle(sample).color;
    });
  });
  expect(colors).toEqual(["rgb(0, 122, 194)", "rgb(0, 154, 242)"]);
});

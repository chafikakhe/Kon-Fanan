import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const level = "00000000-0000-4000-8000-000000000032";

test("le parcours réel ne crée pas d’inscription fictive sans Supabase", async ({
  page,
}) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/inscription");
    await expect(
      page.getByRole("heading", { name: "Demande d’inscription", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText(/Ce parcours nécessite la connexion à Supabase/),
    ).toBeVisible();
    await expect(page.getByLabel(/Classe/)).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Confirmer ma demande" }),
    ).toHaveCount(0);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(result.violations).toEqual([]);
  }
});

test("le CTA reste sous les matières pour un visiteur, un admin ou un professeur", async ({
  page,
}) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const role of ["admin", "teacher"] as const) {
      await page.goto("/");
      await page.evaluate(
        (role) => sessionStorage.setItem("kf-demo-role", role),
        role,
      );
      await page.goto(
        `/packs?level=${level}&pack=pack-1&subjects=00000000-0000-4000-8000-000000000040`,
      );
      const action = page
        .locator(".pack-selection-action")
        .getByRole("button", {
          name: "Continuer vers l’inscription",
          exact: true,
        });
      await expect(action).toBeEnabled();
      await expect(
        page.locator(".payment-options").getByRole("button"),
      ).toHaveCount(0);
      await expect(action).toHaveCount(1);
      await action.scrollIntoViewIfNeeded();
      expect(
        await action.evaluate(
          (element) => element.getBoundingClientRect().height,
        ),
      ).toBeGreaterThanOrEqual(52);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await page.screenshot({
        path: `/tmp/motafawiq-pack-cta-${role}-${width}.png`,
        fullPage: true,
      });
      await action.click();
      const dialog = page.getByRole("dialog", {
        name: "Continuer avec un compte étudiant",
      });
      await expect(dialog).toBeVisible();
      expect(
        await page.evaluate(() => sessionStorage.getItem("kf-demo-role")),
      ).toBe(role);
      await dialog
        .getByRole("button", { name: "Rester sur ce compte", exact: true })
        .click();
      await expect(dialog).toHaveCount(0);
      expect(
        await page.evaluate(() => sessionStorage.getItem("kf-demo-role")),
      ).toBe(role);
      await action.click();
      await page
        .getByRole("dialog")
        .getByRole("button", { name: "Créer un compte étudiant", exact: true })
        .click();
      await expect(page).toHaveURL(/\/inscription\?/);
      await expect(
        page.getByText(/Ce parcours nécessite la connexion à Supabase/),
      ).toBeVisible();
      expect(
        await page.evaluate(() => sessionStorage.getItem("kf-demo-role")),
      ).toBeNull();
      const signup = new URL(page.url()).searchParams;
      expect(signup.get("pack")).toBe("pack-1");
      expect(signup.get("subjects")).toBe(
        "00000000-0000-4000-8000-000000000040",
      );
    }
  }
});

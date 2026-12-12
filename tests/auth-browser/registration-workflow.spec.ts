import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { seedDemo, demoID } from "../../src/lib/demo";

const adminId = demoID(4),
  studentId = demoID(5),
  trackId = demoID(9800),
  otherTrack = demoID(9801);
function session(id: string) {
  return {
    access_token: `e30.${Buffer.from(JSON.stringify({ sub: id, exp: Math.floor(Date.now() / 1000) + 3600 })).toString("base64url")}.fixture`,
    refresh_token: `refresh-${id}`,
    token_type: "bearer",
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: {
      id,
      email: id === adminId ? "admin@example.test" : "adam@example.test",
      app_metadata: {},
      user_metadata: {},
      aud: "authenticated",
      created_at: new Date().toISOString(),
    },
  };
}
async function setup(
  page: Page,
  mode: "signup" | "admin" | "student",
  initialStatus = "pending",
  withSession = true,
) {
  const data = seedDemo();
  const level = data.levels[2];
  const subjects = data.subjects.slice(0, 2);
  let row: any = {
    id: demoID(9810),
    student_id: studentId,
    level_id: level.id,
    track_id: trackId,
    requested_class_id: null,
    subject_ids: subjects.map((s) => s.id),
    status: initialStatus,
    created_at: "2026-12-10T10:00:00Z",
    decided_at: null,
    public_message: "",
    personal_info: {
      name: "Adam Bennani",
      email: "adam@example.test",
      phone: "+212612345678",
      guardian_name: "Parent Bennani",
      guardian_phone: "+212612345679",
    },
    status_history: [
      { status: "pending", at: "2026-12-10T10:00:00Z", message: "" },
    ],
    level_label: level.label,
    track_label: "Sciences physiques",
    selected_subjects: subjects.map(({ id, label }) => ({ id, label })),
    classes: [],
  };
  const school = {
    id: demoID(50),
    name: "Groupe Sciences physiques A",
    capacity: 20,
    enrolled_count: 7,
    teaching: subjects.map((s) => ({
      subject: s.label,
      teacher: "Professeur responsable",
    })),
    schedule: [
      {
        id: demoID(9820),
        starts_at: "2026-12-12T10:00:00Z",
        ends_at: "2026-12-12T11:00:00Z",
      },
    ],
  };
  let assignments = 0,
    signup: any;
  data.admission_requests = mode === "signup" ? [] : [row];
  if (mode === "admin")
    data.notifications.push({
      id: demoID(9899),
      recipient_id: adminId,
      type: "registration_pending",
      target_type: "admission",
      target_id: row.id,
      created_at: row.created_at,
      read_at: null,
    });
  data.account_access.find((a) => a.user_id === studentId)!.status =
    initialStatus === "assigned" ? "active" : "pending";
  if (mode !== "signup" && withSession)
    await page.addInitScript(
      (value) => {
        localStorage.setItem("sb-auth-auth-token", JSON.stringify(value));
      },
      session(mode === "admin" ? adminId : studentId),
    );
  await page.route("https://auth.kon-fanan.test/**", async (route) => {
    const request = route.request(),
      url = new URL(request.url());
    const respond = (v: unknown) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(v),
      });
    if (request.method() === "OPTIONS") return respond({});
    if (url.pathname === "/auth/v1/signup") {
      signup = request.postDataJSON();
      const info = signup.data.registration;
      row = {
        ...row,
        level_id: info.level_id,
        track_id: info.track_id,
        subject_ids: info.subject_ids,
        personal_info: info.personal_info,
      };
      data.admission_requests = [row];
      return respond(
        withSession ? session(studentId) : { user: session(studentId).user },
      );
    }
    if (
      url.pathname === "/auth/v1/token" &&
      url.searchParams.get("grant_type") === "password"
    )
      return respond(session(studentId));
    if (url.pathname === "/auth/v1/user")
      return respond(session(mode === "admin" ? adminId : studentId).user);
    if (url.pathname === "/auth/v1/logout") return respond({});
    if (url.pathname === "/rest/v1/rpc/registration_catalog")
      return respond({
        levels: data.levels,
        subjects: data.subjects,
        tracks: [
          { id: trackId, level_id: level.id, label: "Sciences physiques" },
          { id: otherTrack, level_id: level.id, label: "Autre filière" },
        ],
        links: subjects
          .map((s) => ({
            level_id: level.id,
            track_id: trackId,
            subject_id: s.id,
          }))
          .concat([
            {
              level_id: level.id,
              track_id: otherTrack,
              subject_id: subjects[0].id,
            },
          ]),
      });
    if (url.pathname === "/rest/v1/rpc/registration_inbox") {
      const args = request.postDataJSON();
      const matches =
        (!args.p_status ||
          args.p_status === row.status ||
          (args.p_status === "awaiting_assignment" &&
            row.status === "admitted")) &&
        (!args.p_query ||
          row.personal_info.name
            .toLowerCase()
            .includes(args.p_query.toLowerCase()));
      return respond({
        rows: matches ? [row] : [],
        total: matches ? 1 : 0,
        counts: { [row.status]: 1 },
      });
    }
    if (url.pathname === "/rest/v1/rpc/registration_detail")
      return respond({
        ...row,
        classes:
          mode === "student" && row.status !== "assigned" ? [] : [school],
      });
    if (url.pathname === "/rest/v1/rpc/review_registration") {
      const args = request.postDataJSON();
      row.status = args.p_decision;
      row.public_message = args.p_message;
      row.status_history.push({
        status: row.status,
        at: new Date().toISOString(),
        message: args.p_message,
      });
      return respond(row);
    }
    if (url.pathname === "/rest/v1/rpc/assign_registration") {
      assignments++;
      row.status = "assigned";
      data.account_access.find((a) => a.user_id === studentId)!.status =
        "active";
      return respond(row);
    }
    if (url.pathname === "/rest/v1/rpc/dashboard_counts") return respond({});
    if (url.pathname === "/rest/v1/rpc/admin_directory")
      return respond(
        data.profiles.map((p) => ({ id: p.id, email: "person@example.test" })),
      );
    if (url.pathname === "/rest/v1/rpc/discovery_catalog")
      return respond({
        levels: data.levels,
        subjects: [],
        packs: data.pack_offers,
        courses: [],
        exercises: [],
        has_more: false,
      });
    if (url.pathname.startsWith("/rest/v1/")) {
      const table = url.pathname.split("/").pop()!;
      const rows = (data as any)[table] || [];
      if (request.headers().accept?.includes("vnd.pgrst.object"))
        return respond(
          rows.find(
            (r: any) =>
              (r.id || r.user_id) === (mode === "admin" ? adminId : studentId),
          ),
        );
      return respond(rows);
    }
    throw Error(`Unexpected ${request.method()} ${url.pathname}`);
  });
  return { level, subjects, values: () => ({ row, assignments, signup }) };
}

test("Bda daba ouvre directement les trois étapes du formulaire étudiant", async ({
  page,
}) => {
  const state = await setup(page, "signup");
  await page.setViewportSize({ width: 390, height: 900 });
  await page.addInitScript((oldCheckout) => {
    localStorage.setItem("kf-landing-language", "ary-Latn");
    localStorage.setItem("kf-checkout-return", oldCheckout);
  }, `/packs?pack=pack-1&level=${state.level.id}&track=${trackId}&subjects=${state.subjects[0].id}`);
  await page.goto("/");
  await page.getByRole("link", { name: "Bda daba", exact: true }).click();
  await expect(page).toHaveURL(/\/inscription$/);
  const next = page.getByRole("button", { name: "Continuer", exact: true });
  const back = page.getByRole("button", { name: "Retour", exact: true });
  const activeStep = page.locator('[aria-current="step"]');
  const filiere = page.getByLabel("Filière", { exact: true });
  const niveau = page.getByLabel("Niveau scolaire", { exact: true });
  const secondSubject = page.getByLabel(state.subjects[1].label, {
    exact: true,
  });
  await expect(niveau).toHaveValue("");
  await expect(activeStep).toContainText("Niveau et filière");
  await expect(next).toBeDisabled();
  await niveau.selectOption(state.level.id);
  await expect(next).toBeDisabled();
  await filiere.selectOption(trackId);
  await expect(secondSubject).toHaveCount(0);
  await next.click();
  await expect(activeStep).toContainText("Matières");
  await expect(page.getByLabel("Adresse email")).toHaveCount(0);
  await expect(next).toBeDisabled();
  await secondSubject.check();
  await back.click();
  await expect(filiere).toHaveValue(trackId);
  await filiere.selectOption(otherTrack);
  await next.click();
  await expect(secondSubject).toHaveCount(0);
  await expect(next).toBeDisabled();
  await back.click();
  await filiere.selectOption(trackId);
  await next.click();
  await expect(secondSubject).not.toBeChecked();
  for (const s of state.subjects)
    await page.getByLabel(s.label, { exact: true }).check();
  await expect(page.getByLabel(/Classe/)).toHaveCount(0);
  await page.getByRole("button", { name: "Continuer", exact: true }).click();
  await expect(activeStep).toContainText("Informations personnelles");
  await page.getByLabel("Nom complet", { exact: true }).fill("Adam Bennani");
  await page
    .getByLabel("Adresse email", { exact: true })
    .fill("adam@example.test");
  await page.getByLabel("Numéro WhatsApp", { exact: true }).fill("0612345678");
  await page
    .getByLabel("Nom du parent ou tuteur (facultatif)", { exact: true })
    .fill("Parent Bennani");
  await page
    .getByLabel("Téléphone du parent ou tuteur (facultatif)", { exact: true })
    .fill("0612345679");
  await page
    .getByLabel("Mot de passe", { exact: true })
    .fill("Registration-password-42!");
  await page
    .getByLabel("Confirmer le mot de passe", { exact: true })
    .fill("Registration-password-42!");
  await back.click();
  await expect(secondSubject).toBeChecked();
  await next.click();
  await expect(page.getByLabel("Nom complet")).toHaveValue("Adam Bennani");
  await page.getByRole("checkbox").check();
  const confirm = page.getByRole("button", {
    name: "Confirmer ma demande",
    exact: true,
  });
  const confirmation = page.getByLabel("Confirmer le mot de passe", {
    exact: true,
  });
  await confirmation.fill("Different-password-42!");
  await confirm.click();
  await expect(
    page.getByText("Les mots de passe ne correspondent pas."),
  ).toBeVisible();
  expect(state.values().signup).toBeUndefined();
  await confirmation.fill("Registration-password-42!");
  await page
    .getByRole("button", { name: "Confirmer ma demande", exact: true })
    .click();
  await expect(page).toHaveURL(/\/admission$/);
  await expect(
    page.getByRole("heading", { name: "Mon inscription", exact: true }),
  ).toBeVisible();
  expect(state.values().signup.data.registration.subject_ids).toEqual(
    state.subjects.map((s) => s.id),
  );
  expect(
    state.values().signup.data.registration.personal_info.guardian_phone,
  ).toBe("+212612345679");
  expect(state.values().signup.data.requested_class_id).toBeUndefined();
  expect(
    state.values().signup.data.registration.personal_info.password,
  ).toBeUndefined();
  expect(state.values().assignments).toBe(0);
  await expect(
    page.getByText(
      "Ta demande a été transmise à l’administration pour examen.",
    ),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});

test("admin : admission indépendante puis affectation manuelle, responsive et accessible", async ({
  page,
}) => {
  const state = await setup(page, "admin");
  await page.goto("/admin/admissions");
  await page.getByPlaceholder("Nom, email ou téléphone…").fill("Adam");
  await page
    .getByRole("link", { name: "Voir le dossier", exact: true })
    .click();
  await expect(page.getByText("Parent Bennani", { exact: true })).toBeVisible();
  await expect(
    page.getByLabel("Classe compatible", { exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "Valider l’admission", exact: true })
    .click();
  await expect(
    page.getByLabel("Classe compatible", { exact: true }),
  ).toBeVisible();
  expect(state.values().row.status).toBe("admitted");
  expect(state.values().assignments).toBe(0);
  await page
    .getByLabel("Classe compatible", { exact: true })
    .selectOption(demoID(50));
  await expect(
    page.getByText("7 inscrit(s) · 13 place(s) disponible(s)"),
  ).toBeVisible();
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    if (width < 760 && (await page.locator(".sidebar.is-open").count()))
      await page
        .locator(".sidebar")
        .getByRole("button", { name: "Fermer le menu", exact: true })
        .click();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.screenshot({
      path: `/tmp/motafawiq-registration-assignment-${width}.png`,
      fullPage: true,
    });
  }
  const a11y = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  expect(a11y.violations).toEqual([]);
  await page
    .getByRole("button", { name: "Confirmer l’affectation", exact: true })
    .click();
  await expect(
    page.getByText("Classe : Groupe Sciences physiques A"),
  ).toBeVisible();
  expect(state.values().assignments).toBe(1);
});

test("refus : motif obligatoire et décision visible", async ({ page }) => {
  const state = await setup(page, "admin");
  await page.goto(`/admin/inscriptions/${demoID(9810)}`);
  await page.getByLabel("Décision", { exact: true }).selectOption("rejected");
  await page
    .getByRole("button", { name: "Confirmer le refus", exact: true })
    .click();
  expect(state.values().row.status).toBe("pending");
  await page
    .getByLabel("Motif du refus", { exact: true })
    .fill("Informations à compléter");
  await page
    .getByRole("button", { name: "Confirmer le refus", exact: true })
    .click();
  await expect(
    page.getByText("Informations à compléter", { exact: true }),
  ).toHaveCount(1);
  expect(state.values().assignments).toBe(0);
});

test("étudiant affecté : matières, classe, professeur et emploi du temps", async ({
  page,
}) => {
  const state = await setup(page, "student", "assigned", false);
  const oldCheckout = `/packs?pack=pack-1&level=${state.level.id}&subjects=${state.subjects[0].id}`;
  await page.addInitScript(
    (url) => localStorage.setItem("kf-checkout-return", url),
    oldCheckout,
  );
  await page.goto("/connexion");
  await page
    .getByLabel("Adresse email", { exact: true })
    .fill("adam@example.test");
  await page
    .getByLabel("Mot de passe", { exact: true })
    .fill("Student-password-42!");
  await page.getByRole("button", { name: "Se connecter", exact: true }).click();
  await expect(page).toHaveURL(/\/etudiant$/);
  await expect(
    page.getByRole("heading", { name: /Bonjour Adam/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Groupe Sciences physiques A",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Mes matières et ressources", exact: true }),
  ).toHaveAttribute("href", "/etudiant/matieres");
  await expect(page.getByText(/Professeur responsable/)).toHaveCount(2);
  await expect(
    page.getByRole("heading", { name: "Emploi du temps", exact: true }),
  ).toBeVisible();
  for (const path of [
    "/connexion",
    "/admission",
    "/inscription",
    `/auth/callback?retour=${encodeURIComponent(oldCheckout)}`,
  ]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/etudiant$/);
    await expect(
      page.getByRole("heading", { name: /Bonjour Adam/ }),
    ).toBeVisible();
  }
});

test("création sans session Auth : confirmation de la demande et aucun doublon", async ({
  page,
}) => {
  const state = await setup(page, "signup", "pending", false);
  await page.goto("/inscription");
  await page
    .getByLabel("Niveau scolaire", { exact: true })
    .selectOption(state.level.id);
  await page.getByLabel("Filière", { exact: true }).selectOption(trackId);
  await page.getByRole("button", { name: "Continuer", exact: true }).click();
  await page.getByLabel(state.subjects[0].label, { exact: true }).check();
  await page.getByRole("button", { name: "Continuer", exact: true }).click();
  await page.getByLabel("Nom complet", { exact: true }).fill("Adam Bennani");
  await page
    .getByLabel("Adresse email", { exact: true })
    .fill("adam@example.test");
  await page.getByLabel("Numéro WhatsApp", { exact: true }).fill("0612345678");
  await page
    .getByLabel("Mot de passe", { exact: true })
    .fill("Registration-password-42!");
  await page
    .getByLabel("Confirmer le mot de passe", { exact: true })
    .fill("Registration-password-42!");
  await page.getByRole("checkbox").check();
  await page
    .getByRole("button", { name: "Confirmer ma demande", exact: true })
    .click();
  await expect(page.getByText(/Ta demande est enregistrée/)).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Confirmer ma demande", exact: true }),
  ).toHaveCount(0);
  expect(state.values().signup.data.registration.subject_ids).toHaveLength(1);
  expect(state.values().assignments).toBe(0);
  expect(
    await page.evaluate(() => localStorage.getItem("sb-auth-auth-token")),
  ).toBeNull();
});

test("la notification administrative ouvre directement le dossier d’inscription", async ({
  page,
}) => {
  await setup(page, "admin");
  await page.goto("/notifications");
  const notification = page.getByRole("link", {
    name: /Une nouvelle demande d’inscription/,
  });
  await expect(notification).toHaveAttribute(
    "href",
    `/admin/inscriptions/${demoID(9810)}`,
  );
  await notification.click();
  await expect(
    page.getByRole("heading", { name: "Dossier d’inscription", exact: true }),
  ).toBeVisible();
});

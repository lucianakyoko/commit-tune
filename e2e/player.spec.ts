import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test.describe("player de contribuições", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("inicia a reprodução e apresenta a semana atual", async ({ page }) => {
    await page.getByRole("button", { name: "Tocar" }).click();

    await expect(page.getByRole("button", { name: "Parar" })).toBeVisible();
    await expect(page.locator('p[role="status"][aria-live="polite"]')).toContainText(
      /Semana \d+ de 53/,
    );
  });

  test("inicia a reprodução nos três modos", async ({ page }) => {
    for (const mode of ["Piano roll", "Dia a dia", "Bateria"]) {
      await page.getByRole("button", { name: mode }).click();
      await page.getByRole("button", { name: "Tocar" }).click();
      await expect(page.getByRole("button", { name: "Parar" })).toBeVisible();
      await expect(page.locator('p[role="status"][aria-live="polite"]')).toContainText(
        /Semana \d+ de 53/,
      );
      await page.getByRole("button", { name: "Parar" }).click();
    }
  });

  test("não inicia áudio automaticamente e permite tocar e pintar com o teclado", async ({
    page,
  }) => {
    await expect(page.getByRole("button", { name: "Tocar" })).toBeVisible();
    await expect(page.locator('p[role="status"][aria-live="polite"]')).toContainText(
      "Pronto para tocar",
    );

    await page.keyboard.press("Space");
    await expect(page.getByRole("button", { name: "Parar" })).toBeVisible();
    await page.keyboard.press("Space");
    await expect(page.getByRole("button", { name: "Tocar" })).toBeVisible();

    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");

    const firstCell = page.locator('[role="grid"] button[tabindex="0"]');
    await expect(firstCell).toBeFocused();
    await expect(page.getByRole("grid")).toBeVisible();
    const initialCellLabel = await firstCell.getAttribute("aria-label");
    await page.keyboard.press("Space");
    await expect(firstCell).not.toHaveAttribute("aria-label", initialCellLabel ?? "");
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("grid").locator("button:focus")).toHaveCount(1);
  });

  test("atualiza os rótulos da grade ao trocar o modo", async ({ page }) => {
    const canvas = page.getByRole("img", { name: /Grade de contribuições/ });

    await page.getByRole("button", { name: "Dia a dia" }).click();
    await expect(canvas).toHaveAttribute(
      "aria-label",
      /Rótulos das linhas: dom, seg, ter, qua, qui, sex, sáb/,
    );

    await page.getByRole("button", { name: "Bateria" }).click();
    await expect(canvas).toHaveAttribute(
      "aria-label",
      /Rótulos das linhas: sino, palma, prato, tom, chimbal, caixa, bumbo/,
    );

    await page.getByRole("button", { name: "Piano roll" }).click();
    await expect(canvas).toHaveAttribute("aria-label", /Rótulos das linhas:.*Dó\d/);
  });

  test("sincroniza o modo com a URL e restaura a escolha após recarregar", async ({ page }) => {
    const canvas = page.getByRole("img", { name: /Grade de contribuições/ });

    await page.getByRole("button", { name: "Dia a dia" }).click();
    await expect(page).toHaveURL(/(?:\?|&)m=day(?:&|$)/);
    await page.reload();

    await expect(canvas).toHaveAttribute(
      "aria-label",
      /Rótulos das linhas: dom, seg, ter, qua, qui, sex, sáb/,
    );
  });

  test("restaura todos os parâmetros musicais de um link compartilhado", async ({ page }) => {
    await page.goto("/?m=roll&s=blues&k=5&o=4&t=bell&b=150&r=60&v=85");

    await expect(page.getByRole("button", { name: "Piano roll" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.getByRole("combobox", { name: "Escala" })).toContainText("Blues");
    await expect(page.getByRole("combobox", { name: "Tom" })).toContainText("Fá");
    await expect(page.getByRole("combobox", { name: "Registro" })).toContainText("Agudo");
    await expect(page.getByRole("combobox", { name: "Timbre" })).toContainText("Sino");
    await expect(page.getByRole("slider", { name: "Andamento" })).toHaveAttribute(
      "aria-valuenow",
      "150",
    );
    await expect(page.getByRole("slider", { name: "Reverb" })).toHaveAttribute(
      "aria-valuenow",
      "60",
    );
    await expect(page.getByRole("slider", { name: "Volume" })).toHaveAttribute(
      "aria-valuenow",
      "85",
    );
  });

  test("atualiza o link compartilhado ao mudar o volume durante a reprodução", async ({ page }) => {
    await page.getByRole("button", { name: "Tocar" }).click();
    await expect(page.getByRole("button", { name: "Parar" })).toBeVisible();

    const volume = page.getByRole("slider", { name: "Volume" });
    await volume.focus();
    await page.keyboard.press("End");

    await expect(page).toHaveURL(/(?:\?|&)v=100(?:&|$)/);
    await expect(volume).toHaveAttribute("aria-valuenow", "100");
    await expect(page.getByRole("button", { name: "Parar" })).toBeVisible();
  });

  test("mostra uma mensagem clara para um nome de usuário inválido", async ({ page }) => {
    await page.goto("/u/invalid_username!!");
    await expect(page.getByRole("heading", { name: "Perfil não encontrado" })).toBeVisible();
  });

  test("baixa um arquivo MIDI válido", async ({ page }) => {
    await page.getByText("Compartilhar", { exact: true }).click();
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Baixar MIDI" }).click();

    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("commiTune-sinfonia.mid");
    const filePath = await download.path();
    expect(filePath).not.toBeNull();
    const midi = await readFile(filePath!);
    expect(midi.subarray(0, 4).toString("ascii")).toBe("MThd");
    expect(midi.subarray(14, 18).toString("ascii")).toBe("MTrk");
  });

  test("usa os padrões sem erro quando os parâmetros da URL são inválidos", async ({ page }) => {
    await page.goto("/?m=invalido&b=9999");

    await expect(page.getByRole("button", { name: "Piano roll" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.getByText("200 bpm")).toHaveCount(0);
    await expect(page.getByRole("slider", { name: "Andamento" })).toHaveAttribute(
      "aria-valuenow",
      "120",
    );
  });

  test("pintar uma célula reduz a contagem de dias ativos", async ({ page }) => {
    const activeDays = page.getByText(/\d+ dias ativos/);
    const initialCount = Number((await activeDays.textContent())?.match(/(\d+) dias ativos/)?.[1]);
    expect(initialCount).toBeGreaterThan(0);
    const canvas = page.getByRole("img", { name: /Grade de contribuições/ });

    await page.getByRole("radio", { name: "Intensidade 0, vazio" }).click();
    const target = await canvas.evaluate((element) => {
      const canvas = element as HTMLCanvasElement;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas 2D indisponível.");

      const bounds = canvas.getBoundingClientRect();
      const columns = Number(canvas.getAttribute("aria-label")?.match(/(\d+) semanas/)?.[1]);
      const step = (bounds.width - 52) / columns;
      const scale = canvas.width / bounds.width;
      const emptySwatch = document.querySelector<HTMLElement>(
        '[aria-label="Intensidade 0, vazio"]',
      );
      if (!emptySwatch) throw new Error("Cor do pincel vazio indisponível.");

      const colorProbe = document.createElement("canvas");
      colorProbe.width = 1;
      colorProbe.height = 1;
      const probeContext = colorProbe.getContext("2d");
      if (!probeContext) throw new Error("Canvas de leitura de cor indisponível.");
      probeContext.fillStyle = getComputedStyle(emptySwatch).backgroundColor;
      probeContext.fillRect(0, 0, 1, 1);
      const emptyColor = probeContext.getImageData(0, 0, 1, 1).data;

      for (let index = 0; index < columns * 7; index += 1) {
        const column = Math.floor(index / 7);
        const row = index % 7;
        const x = 50 + column * step + (step - 3) / 2;
        const y = 20 + row * step + (step - 3) / 2;
        const pixel = context.getImageData(Math.floor(x * scale), Math.floor(y * scale), 1, 1).data;
        if (
          (pixel[3] ?? 0) > 0 &&
          ((pixel[0] ?? 0) !== (emptyColor[0] ?? 0) ||
            (pixel[1] ?? 0) !== (emptyColor[1] ?? 0) ||
            (pixel[2] ?? 0) !== (emptyColor[2] ?? 0))
        ) {
          return { x: bounds.left + x, y: bounds.top + y };
        }
      }

      throw new Error("A grade não contém uma célula ativa para limpar.");
    });

    await page.mouse.click(target.x, target.y);
    await expect(activeDays).toContainText(`${initialCount - 1} dias ativos`);
  });
});

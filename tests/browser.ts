// Local test harness; not an entry in the production build.
localStorage.setItem("sincope.save.v1", "corrupt-test-save");
await import("../src/main.tsx");
const $ = (s: string) => document.querySelector(s) as HTMLElement;
const checks: string[] = [];
const delay = (n: number) => new Promise((r) => setTimeout(r, n));
function assert(ok: boolean, name: string) {
  if (!ok) throw new Error(name);
  checks.push(name);
}
async function waitFor(check: () => boolean, limit = 5000) {
  const start = performance.now();
  while (!check()) {
    if (performance.now() - start > limit)
      throw new Error("Browser wait timed out");
    await delay(20);
  }
}
const press = (key: string) =>
  $(".keyboard").dispatchEvent(
    new KeyboardEvent("keydown", { key, bubbles: true }),
  );
try {
  assert(
    $(".local-record strong").textContent === "—",
    "corrupt save recovers",
  );
  $(".transport .primary").click();
  await waitFor(
    () => $("#announcement").textContent?.startsWith("Ouça 1") === true,
  );
  assert(
    $('[aria-label="2 Brisa"]').getAttribute("aria-pressed") === "true",
    "native timers light the correct first note",
  );
  await waitFor(
    () => $("#announcement").textContent?.startsWith("Sua vez.") === true,
  );
  press("2");
  assert(
    $(".response-dots").getAttribute("aria-label") ===
      "1 de 3 notas respondidas",
    "keyboard advances actual response",
  );
  window.dispatchEvent(new Event("blur"));
  assert(($("dialog") as HTMLDialogElement).open, "blur opens pause");
  press("1");
  await delay(3000);
  assert(
    $(".response-dots").getAttribute("aria-label") ===
      "1 de 3 notas respondidas",
    "paused inputs and elapsed time preserve partial response",
  );
  $("dialog .primary").click();
  press("1");
  press("3");
  assert(
    $(".response-line").textContent?.includes("400") === true,
    "resume completes response without losing notes",
  );
  $(".transport .primary").click();
  $(".secondary button:last-child").click();
  await delay(4000);
  assert(
    $(".transport .primary").textContent?.includes("Começar sessão") === true,
    "restart cancels old native playback callbacks",
  );
  assert(
    [...document.querySelectorAll(".pad")].every(
      (p) => p.getAttribute("aria-pressed") === "false",
    ),
    "restart clears lit keys",
  );
  $("#checks").textContent = `PASS ${checks.length}: ${checks.join(" / ")}`;
} catch (error) {
  $("#checks").textContent = `FAIL: ${(error as Error).message}`;
}

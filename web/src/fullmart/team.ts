import "./shared-demo.css";

const form = document.querySelector("form")!;
const button = form.querySelector("button")!;
const status = form.querySelector<HTMLElement>("[data-status]")!;

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (button.disabled) return;
  const fields = new FormData(form);
  const number = String(fields.get("number") || "").trim().toUpperCase();
  if (!/^FM-[0-9A-F]{12}$/.test(number)) {
    status.textContent = "Enter an estimate number beginning with FM-.";
    return;
  }
  button.disabled = true;
  status.textContent = "Preparing the locked PDF…";
  try {
    const response = await fetch("/api/fullmart/quotes?handoff=1", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-FullMart-Handoff": String(fields.get("password") || "") },
      body: JSON.stringify({ number }),
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) {
      const problem = await response.json();
      throw new Error(problem.error || "The PDF couldn’t be downloaded.");
    }
    const url = URL.createObjectURL(await response.blob());
    const download = document.createElement("a");
    download.href = url;
    download.download = `${number}-Shotlin-Handoff.pdf`;
    download.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 20000);
    form.reset();
    status.textContent = "Use the team password to open the downloaded PDF.";
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : "Try downloading the PDF again.";
  } finally {
    button.disabled = false;
  }
});

window.addEventListener("message", async (event) => {
  if (event.origin !== location.origin || event.source !== window || typeof event.data !== "string") return;
  let message;
  try { message = JSON.parse(event.data); } catch { return; }
  if (message?.type !== "fullmart:ready") return;
  try {
    const response = await fetch("configuration.json");
    if (!response.ok) throw new Error("Missing setup");
    window.postMessage(JSON.stringify(await response.json()), location.origin);
  } catch {
    document.getElementById("setup-status").textContent = "This demo setup could not be loaded. Download it again from your estimate.";
    return;
  }
  document.getElementById("setup-status").remove();
});

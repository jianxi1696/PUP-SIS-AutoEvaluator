const evaluateButton = document.getElementById("evaluate");
const statusMessage = document.getElementById("status");

evaluateButton.addEventListener("click", async () => {
  if (evaluateButton.disabled) return;

  const selected = document.querySelector('input[name="automatedChoices"]:checked');
  if (!selected || !/^[0-5]$/.test(selected.value)) {
    statusMessage.textContent = "Choose a rating first.";
    return;
  }

  evaluateButton.disabled = true;
  statusMessage.textContent = "Checking the active page…";
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id == null) {
      statusMessage.textContent = "No active browser tab was found.";
      return;
    }

    const [injection] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: fillEvaluation,
      args: [Number(selected.value)],
    });
    statusMessage.textContent = injection?.result?.message ??
      "The page did not respond. Reopen the evaluation and try again.";
  } catch (error) {
    statusMessage.textContent = `Chrome could not inject into this tab. Open the survey directly and check extension site access. ${error.message}`;
  } finally {
    evaluateButton.disabled = false;
  }
});

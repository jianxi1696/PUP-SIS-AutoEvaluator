// Chrome serializes this function before running it in the active tab.
function fillEvaluation(rating) {
  if (location.protocol !== "https:" || location.hostname !== "sisstudents.pup.edu.ph") {
    return { message: "Open a faculty evaluation in the PUP SIS student portal." };
  }

  const aliases = [
    ["o", "outstanding"],
    ["vs", "very satisfactory"],
    ["s", "satisfactory"],
    ["f", "fair"],
    ["p", "poor"],
  ];
  const normalize = (text) => text.trim().toLowerCase().replace(/[.\s]+/g, " ").trim();
  const groups = new Set();
  const targets = [];
  let skipped = 0;

  for (const group of document.querySelectorAll(".form-group")) {
    const radios = [...group.querySelectorAll('input[type="radio"]')];
    if (radios.length !== 5 || groups.has(radios[0])) continue;
    groups.add(radios[0]);

    const choices = aliases.map((labels) => radios.filter((radio) =>
      [...(radio.labels ?? [])].some((label) => labels.includes(normalize(label.textContent)))
    ));
    if (!choices.some((matches) => matches.length)) continue;
    const [first] = radios;
    if (choices.some((matches) => matches.length !== 1) ||
        new Set(choices.flat()).size !== 5 || !first.name || !first.form ||
        radios.some((radio) => radio.name !== first.name || radio.form !== first.form)) {
      skipped += 1;
      continue;
    }

    const index = rating === 5 ? Math.floor(Math.random() * choices.length) : rating;
    targets.push(choices[index][0]);
  }

  if (!targets.length) {
    return { message: "No supported rating questions found. Wait for the form to load, then try again. If this persists, the portal layout may have changed." };
  }

  let filled = 0;
  for (const radio of targets) {
    if (radio.matches(":disabled") || !radio.getClientRects().length) {
      skipped += 1;
      continue;
    }
    if (!radio.checked) radio.click();
    if (radio.checked) filled += 1;
    else skipped += 1;
  }

  const skippedMessage = skipped ? ` Skipped ${skipped} unavailable or unfamiliar question(s).` : "";
  return { message: `Applied ratings to ${filled} question(s).${skippedMessage} Review the form before submitting.` };
}

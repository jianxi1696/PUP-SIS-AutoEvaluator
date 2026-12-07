// Chrome serializes this function before running it in the active tab.
function fillEvaluation(rating) {
  const isSurvey = (url) => url.protocol === "https:" &&
    url.hostname === "survey.pup.edu.ph" &&
    url.pathname.startsWith("/apps/evaluation/survey/");
  const isStudentPortal = location.protocol === "https:" &&
    location.hostname === "sisstudents.pup.edu.ph";
  if (!isStudentPortal && !isSurvey(location)) {
    return { message: location.hostname === "survey.pup.edu.ph"
      ? "Open a professor's evaluation form from the PUP Survey page."
      : "This tab is outside PUP SIS and the PUP faculty survey. Switch to the evaluation tab." };
  }

  const aliases = [
    ["o", "outstanding"],
    ["vs", "very satisfactory"],
    ["s", "satisfactory"],
    ["f", "fair"],
    ["p", "poor"],
  ];
  const normalize = (text) => text.toLowerCase().replace(/[^a-z]/g, "");
  const documents = [document];
  const targets = [];
  let hasEmbeddedSurvey = false;
  let unrecognized = 0;

  for (const page of documents) {
    for (const frame of page.querySelectorAll("iframe, frame")) {
      if (frame.contentDocument) {
        documents.push(frame.contentDocument);
      } else if (frame.src && isSurvey(new URL(frame.src))) {
        hasEmbeddedSurvey = true;
      }
    }

    const groupsByForm = new Map();
    for (const radio of page.querySelectorAll('input[type="radio"][name]')) {
      if (!radio.name) continue;
      if (!groupsByForm.has(radio.form)) groupsByForm.set(radio.form, new Map());
      const groups = groupsByForm.get(radio.form);
      if (!groups.has(radio.name)) groups.set(radio.name, []);
      groups.get(radio.name).push(radio);
    }

    for (const groups of groupsByForm.values()) {
      for (const [name, radios] of groups) {
        const labels = aliases.map((tier) => radios.filter((radio) =>
          [...(radio.labels ?? [])].some((label) =>
            tier.some((alias) => normalize(alias) === normalize(label.textContent))
          )
        ));
        const numbered = isSurvey(page.location) && /^q\d+$/i.test(name);
        const recognized = labels.some((matches) => matches.length);
        if (!recognized && !numbered) continue;

        let ordered = labels.every((matches) => matches.length === 1) &&
          new Set(labels.flat()).size === 5 ? labels.flat() : null;
        if (!ordered && numbered && !recognized) {
          ordered = ["5", "4", "3", "2", "1"].map((value) =>
            radios.find((radio) => radio.value === value)
          );
        }
        if (radios.length !== 5 || !ordered?.every(Boolean)) {
          unrecognized += 1;
          continue;
        }

        const index = rating === 5 ? Math.floor(Math.random() * ordered.length) : rating;
        targets.push(ordered[index]);
      }
    }
  }

  if (!targets.length) {
    if (hasEmbeddedSurvey) {
      return { message: "The survey is embedded from another site. Open the survey frame in its own tab, then apply ratings there." };
    }
    if (unrecognized) {
      return { message: "Found rating inputs, but their scale could not be verified. Review the form layout." };
    }
    return { message: "No supported rating questions found. Open a professor's evaluation and wait for the questions to appear." };
  }

  let filled = 0;
  let skipped = unrecognized;
  for (const radio of targets) {
    if (!radio.isConnected || radio.matches(":disabled")) {
      skipped += 1;
      continue;
    }
    // Native activation updates the radio group and fires click, input and change.
    if (!radio.checked) radio.click();
    if (radio.checked) filled += 1;
    else skipped += 1;
  }

  const skippedMessage = skipped ? ` Skipped ${skipped} unavailable or unfamiliar question(s).` : "";
  return { message: `Applied ratings to ${filled} question(s).${skippedMessage} Review the form before submitting.` };
}

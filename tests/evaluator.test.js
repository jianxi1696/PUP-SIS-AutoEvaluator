const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");

const directory = path.join(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(directory, "manifest.json"), "utf8"));
const popup = fs.readFileSync(path.join(directory, "popup.js"), "utf8");
const setup = (executeScript, value = "2") => {
  const button = { addEventListener(_, listener) { this.click = listener; } };
  const status = {};
  const context = vm.createContext({
    document: {
      getElementById: (id) => id === "evaluate" ? button : status,
      querySelector: () => value === null ? null : { value },
    },
    chrome: { tabs: { query: async () => [{ id: 1 }] }, scripting: { executeScript } },
  });
  const html = fs.readFileSync(path.join(directory, manifest.action.default_popup), "utf8");
  for (const [, filename] of html.matchAll(/<script src="([^"]+)"/g)) {
    if (filename === "popup.js") break;
    vm.runInContext(fs.readFileSync(path.join(directory, filename), "utf8"), context);
  }
  vm.runInContext(popup, context);
  return { button, status };
};

test("popup applies a rating by label through the MV3 injection API", async () => {
  const ratings = ["P", "O", "Fair", "VS", "S"];
  const radios = ratings.map((textContent) => ({
    name: "question", form: {}, labels: [{ textContent }], checked: false, isConnected: true,
    matches: () => false, getClientRects: () => [1],
    click() { this.checked = true; },
  }));
  for (const radio of radios) radio.form = radios[0].form;
  const { button, status } = setup(async ({ func, args }) => {
    assert.equal(typeof func, "function");
    const location = { protocol: "https:", hostname: "survey.pup.edu.ph", pathname: "/apps/evaluation/survey/test" };
    const result = vm.runInNewContext(`(${func})(...${JSON.stringify(args)})`, {
      location,
      document: { location, querySelectorAll: (selector) => selector.startsWith("input") ? radios : [] },
    });
    return [{ result }];
  });
  await button.click();
  assert.equal(radios[4].checked, true);
  assert.equal(radios[2].checked, false);
  assert.match(status.textContent, /1 question/);
});

test("popup reports denied injection and can be retried", async () => {
  const { button, status } = setup(async () => { throw Error("Cannot access page"); });
  await button.click();
  assert.match(status.textContent, /Cannot access page/);
  assert.equal(button.disabled, false);
});

test("popup handles an empty rating selection without injecting", async () => {
  const { button, status } = setup(async () => assert.fail("Unexpected injection"), null);
  await button.click();
  assert.match(status.textContent, /Choose a rating/);
});

test("reports a form that has not rendered, then permits a retry", async () => {
  const { button, status } = setup(async ({ func, args }) => [{
    result: vm.runInNewContext(`(${func})(...${JSON.stringify(args)})`, {
      location: { protocol: "https:", hostname: "sisstudents.pup.edu.ph" },
      document: { querySelectorAll: () => [] },
    }),
  }]);
  await button.click();
  assert.match(status.textContent, /No supported rating questions/);
  assert.equal(button.disabled, false);
});

test("skips DOM access on unrelated sites", async () => {
  const { button, status } = setup(async ({ func, args }) => [{
    result: vm.runInNewContext(`(${func})(...${JSON.stringify(args)})`, {
      location: { protocol: "https:", hostname: "example.com" },
    }),
  }]);
  await button.click();
  assert.match(status.textContent, /outside PUP SIS/);
});

test("fills numbered survey questions inside an accessible frame", async () => {
  const location = { protocol: "https:", hostname: "survey.pup.edu.ph", pathname: "/apps/evaluation/survey/test" };
  const form = {};
  const radios = ["1", "4", "3", "5", "2"].map((value) => ({
    value, name: "q12", form, labels: [], isConnected: true, checked: false,
    matches: () => false,
    click() { this.checked = true; },
  }));
  const frame = { location, querySelectorAll: (selector) => selector.startsWith("input") ? radios : [] };
  const document = {
    location,
    querySelectorAll: (selector) => selector.startsWith("iframe") ? [{ contentDocument: frame }] : [],
  };
  for (const [choice, expected] of [["0", "5"], ["4", "1"], ["5", "4"]]) {
    for (const radio of radios) radio.checked = false;
    const { button, status } = setup(async ({ func, args }) => [{
      result: vm.runInNewContext(`(${func})(...${JSON.stringify(args)})`, {
        location, document, Math: { floor: Math.floor, random: () => 0.2 },
      }),
    }], choice);
    await button.click();
    assert.deepEqual(radios.filter((radio) => radio.checked).map((radio) => radio.value), [expected]);
    assert.match(status.textContent, /1 question/);
  }
});

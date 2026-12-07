const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");

const directory = path.join(__dirname, "../Auto Evaluator Extension");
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
    name: "question", form: {}, labels: [{ textContent }], checked: false,
    matches: () => false, getClientRects: () => [1],
    click() { this.checked = true; },
  }));
  for (const radio of radios) radio.form = radios[0].form;
  const group = { querySelectorAll: () => radios };
  const { button, status } = setup(async ({ func, args }) => {
    assert.equal(typeof func, "function");
    const result = vm.runInNewContext(`(${func})(...${JSON.stringify(args)})`, {
      location: { protocol: "https:", hostname: "sisstudents.pup.edu.ph" },
      document: { querySelectorAll: () => [group] },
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
  assert.match(status.textContent, /PUP SIS student portal/);
});

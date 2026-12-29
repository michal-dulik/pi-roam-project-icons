// Another plugin that draws projects too, as several published ones do.
import assert from "node:assert/strict";
import { after, before, it } from "node:test";
import { fileURLToPath } from "node:url";
import { choose, close, drawn, drawnAs, fold, open, page, shot } from "./app.ts";

before(() => open(fileURLToPath(new URL("./neighbor", import.meta.url))));
after(close);

const count = (selector: string) => page.browser.evaluate<number>(`document.querySelectorAll('${selector}').length`);

it("draws a chosen icon without taking anything from the other plugin", async () => {
	assert.equal(await count("[data-neighbor-line]"), 3);
	await choose("Garage", "motorcycle", "orange");
	await drawnAs("Garage", "icon");
	assert.equal(await count("[data-neighbor-line]"), 3, "its count stays on every project");
	assert.equal(await drawn("Notes"), "own");
	assert.equal(await count(`${fold("Notes")} [data-neighbor-icon]`), 1, "its icon stays where none was chosen");
	await shot("neighbor");

	await choose("Garage", "", "");
	await drawnAs("Garage", "own");
	assert.deepEqual(page.browser.errors, []);
});

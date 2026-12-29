import assert from "node:assert/strict";
import { after, before, it } from "node:test";
import { DESKTOP, PHONE } from "@earendil-works/pi-roam/v1/testing";
import {
	addProjects,
	choose,
	close,
	colorOf,
	drawn,
	drawnAs,
	fold,
	open,
	openPicker,
	PICKER,
	page,
	shot,
	upload,
} from "./app.ts";

before(() => open());
after(close);

it("leaves projects nobody changed as they were", async () => {
	await page.browser.click(fold("Web shop"));
	await page.browser.wait(`document.querySelector('${fold("Checkout")}') !== null`);
	for (const project of ["Web shop", "Checkout", "Notes"]) assert.equal(await drawn(project), "own");
});

it("changes a project's icon and color, and keeps them over a reload", async () => {
	await choose("Garage", "motorcycle", "orange");
	await choose("Web shop", "store", "green");
	await choose("Checkout", "cart", "violet");
	await choose("Shipping", "truck", "blue");
	await page.browser.reload();
	for (const project of ["Garage", "Web shop", "Checkout", "Shipping"]) await drawnAs(project, "icon");
	assert.equal(await drawn("Notes"), "own", "only the chosen projects changed");
	await shot("sidebar");
	await page.browser.colorScheme("dark");
	await shot("sidebar-dark");
	await page.browser.colorScheme("light");
});

it("colors the icon already there when only a color is chosen", async () => {
	const plain = await colorOf("Notes");
	await choose("Notes", undefined, "red");
	await page.browser.wait(
		`getComputedStyle(document.querySelector('${fold("Notes")} > span:not([aria-hidden]) > *')).color !== "${plain}"`,
	);
	assert.equal(await drawn("Notes"), "own");
	await choose("Notes", undefined, "");
	await page.browser.wait(
		`getComputedStyle(document.querySelector('${fold("Notes")} > span:not([aria-hidden]) > *')).color === "${plain}"`,
	);
});

const LOGO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60">
	<rect width="120" height="60" rx="12" fill="#f15a22"/><circle cx="60" cy="30" r="18" fill="#fff"/></svg>`;

it("takes an uploaded image as an icon, for any project", async () => {
	await openPicker("Notes");
	await upload("notes.txt", "text/plain", "not an image");
	await page.browser.wait(`document.querySelector('${PICKER}').textContent.includes("can't be read as an image")`);
	await upload("logo.svg", "image/svg+xml", LOGO);
	await drawnAs("Notes", "image");
	await upload("again.svg", "image/svg+xml", LOGO);
	await page.browser.wait(
		`document.querySelector('${PICKER} button:disabled, ${PICKER} [aria-busy="true"]') === null`,
	);
	const uploaded = `${PICKER} input[value^="image:"]`;
	assert.equal(await page.browser.evaluate(`document.querySelectorAll('${uploaded}').length`), 1, "kept once");
	await shot("upload");
	await page.browser.back();
	await page.browser.wait(`document.querySelector('${PICKER}') === null`);

	await openPicker("Garage");
	await page.browser.click(uploaded);
	await drawnAs("Garage", "image");
	await page.browser.back();
	await page.browser.reload();
	await drawnAs("Garage", "image");
	await drawnAs("Notes", "image");
});

it("shows the folder again once an image is removed", async () => {
	await openPicker("Notes");
	await page.browser.evaluate(
		`[...document.querySelectorAll('${PICKER} button')].find((each) => each.textContent === "Remove image").click()`,
	);
	await drawnAs("Notes", "own");
	await drawnAs("Garage", "own");
	await page.browser.back();
	await page.browser.wait(`document.querySelector('${PICKER}') === null`);
});

it("keeps more images than fit in one message", async () => {
	await openPicker("Notes");
	const count = `document.querySelectorAll('${PICKER} input[value^="image:"]').length`;
	const start = await page.browser.evaluate<number>(count);
	for (let seed = 1; seed <= 80; seed++) {
		// Noise barely compresses: together these are well over the 1 MiB one message may hold.
		await upload(
			`${seed}.svg`,
			"image/svg+xml",
			`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><filter id="noise">
				<feTurbulence baseFrequency="0.9" seed="${seed}"/></filter><rect width="60" height="60" filter="url(#noise)"/></svg>`,
		);
		await page.browser.wait(`${count} === ${start + seed}`);
		await page.browser.wait(`document.querySelector('${PICKER} [aria-busy="true"]') === null`);
	}
	await page.browser.back();
	await page.browser.reload();
	await page.browser.wait(`document.querySelector('${fold("Notes")}') !== null`);
	await openPicker("Notes");
	const drawn = `[...document.querySelectorAll('${PICKER} img')]`;
	await page.browser.wait(`${drawn}.length === ${start + 80}`);
	const size = await page.browser.evaluate<number>(`${drawn}.reduce((sum, { src }) => sum + src.length, 0)`);
	assert.ok(size > 1024 * 1024, `only ${size} bytes`);
	await page.browser.back();
	await page.browser.wait(`document.querySelector('${PICKER}') === null`);
});

it("shows the icon beside the fold arrow on a touch screen, and still folds", async () => {
	await page.browser.size(PHONE);
	await page.browser.reload();
	await page.browser.click("[data-coding-rail-open]");
	await page.browser.wait(`document.querySelector('${fold("Web shop")}') !== null`);
	await drawnAs("Web shop", "icon");
	const widths = `[...document.querySelector('${fold("Web shop")}').children].map((each) => each.getBoundingClientRect().width > 0)`;
	assert.deepEqual(await page.browser.evaluate(widths), [true, true]);
	const open = `document.querySelector('${fold("Web shop")}').getAttribute("aria-expanded")`;
	const before = await page.browser.evaluate<string>(open);
	await page.browser.click(fold("Web shop"));
	await page.browser.wait(`${open} !== "${before}"`);
	await page.browser.click(fold("Web shop"));
	await page.browser.wait(`${open} === "${before}"`);
	await page.browser.size(DESKTOP);
	await page.browser.reload();
	await page.browser.wait(`document.querySelector('${fold("Web shop")}') !== null`);
});

it("goes back to Pi's folder", async () => {
	await choose("Web shop", "", "");
	await drawnAs("Web shop", "own");
	assert.equal(await colorOf("Web shop"), await colorOf("Notes"));
	assert.deepEqual(page.browser.errors, []);
});

it("finds the chosen icon among hundreds of projects", async () => {
	await choose("Garage", "rocket", undefined);
	await addProjects(250);
	await page.browser.reload();
	await drawnAs("Garage", "icon");
	assert.deepEqual(page.browser.errors, []);
});

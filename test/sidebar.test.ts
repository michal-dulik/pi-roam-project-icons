// The plugin in the real app. PI_ROAM_SHOTS=<folder> keeps the screenshots.
import assert from "node:assert/strict";
import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { after, before, it } from "node:test";
import { fileURLToPath } from "node:url";
import { BACKGROUND_CONTEXT as context, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { Project } from "@earendil-works/pi-roam/v1/coding";
import { makeWorkspace, Things } from "@earendil-works/pi-roam/v1/server";
import { DESKTOP, ids, type OpenedPage, openPage, owner, SHOTS } from "@earendil-works/pi-roam/v1/testing";

const ROOT = fileURLToPath(new URL("../", import.meta.url));

let folder: string;
let page: OpenedPage;
const made: Record<string, WorkspaceId> = {};

before(async () => {
	folder = await mkdtemp(join(tmpdir(), "project-icons-"));
	const plugin = join(folder, "plugin");
	// The build would take the Pi Roam in our node_modules for the plugin's own files, so it gets a copy with only the
	// one dependency it bundles.
	await cp(ROOT, plugin, { recursive: true, filter: (from) => !["node_modules", ".git"].includes(basename(from)) });
	const icons = "node_modules/@earendil-works/elanor-icons-react";
	await cp(join(ROOT, icons), join(plugin, icons), { recursive: true });

	page = await openPage({ plugins: [plugin], as: owner, viewport: DESKTOP }, context);
	const by = { kind: "person", person: page.as.person } as const;
	await page.server.host.root(async (ctx) => {
		const things = await ctx.get(Things, {});
		const project = async (name: string, workspace: WorkspaceId) => {
			const input = { folder: ids.folder(folder) };
			made[name] = (await makeWorkspace(things, Project, { workspace, name, input, by }, ctx)).workspace;
			return made[name];
		};
		const root = await things.pi({}, ctx);
		const shop = await project("Web shop", root);
		await project("Checkout", shop);
		await project("Shipping", shop);
		await project("Garage", root);
		await project("Notes", root);
	}, context);
	await page.open("/?app=pi.coding.app");
	await page.browser.wait(`document.querySelector('${fold("Notes")}') !== null`);
});

after(async () => {
	await page?.close(context);
	await rm(folder, { recursive: true, force: true });
});

const fold = (project: string) => `[data-coding-fold="${made[project]}"]`;
const PICKER = "[data-project-icons-picker]";

/** The icons drawn on a project's row, as names: hidden ones left out. */
const shown = (project: string) =>
	page.browser.evaluate<string[]>(
		`[...document.querySelectorAll('${fold(project)} [data-project-icon]')]
			.filter((icon) => getComputedStyle(icon).display !== "none")
			.map((icon) => icon.dataset.projectIcon)`,
	);
const colorOf = (project: string) =>
	page.browser.evaluate<string>(`getComputedStyle(document.querySelector('${fold(project)} svg')).color`);
const shot = (name: string) => page.browser.screenshot(join(SHOTS, `${name}.png`));

async function openPicker(project: string) {
	const { x, y } = await page.browser.box(fold(project));
	await page.browser.evaluate(
		`document.querySelector('${fold(project)}').dispatchEvent(new MouseEvent("contextmenu",
			{ bubbles: true, cancelable: true, clientX: ${x + 60}, clientY: ${y + 20} }))`,
	);
	const item = `[...document.querySelectorAll('[role="menuitem"]')].find((each) => each.textContent.includes("Icon and color"))`;
	await page.browser.wait(`${item} !== undefined`);
	if (project === "Shipping") await shot("menu");
	await page.browser.evaluate(`${item}.click()`);
	await page.browser.wait(`document.querySelector('${PICKER} fieldset:enabled') !== null`);
}

async function choose(project: string, icon: string | undefined, color: string | undefined) {
	await openPicker(project);
	for (const [group, value] of Object.entries({ color, icon })) {
		if (value === undefined) continue;
		await page.browser.click(`${PICKER} input[name="${group}"][value="${value}"]`);
	}
	if (project === "Shipping") await shot("picker");
	await page.browser.back();
	await page.browser.wait(`document.querySelector('${PICKER}') === null`);
}

it("leaves projects nobody changed as they were", async () => {
	assert.deepEqual(await shown("Notes"), ["closed"]);
	await page.browser.click(fold("Web shop"));
	await page.browser.wait(`document.querySelector('${fold("Checkout")}') !== null`);
	assert.deepEqual(await shown("Web shop"), ["open"]);
});

it("changes a project's icon and color, and keeps them over a reload", async () => {
	const before = await colorOf("Garage");
	await choose("Garage", "motorcycle", "orange");
	await choose("Web shop", "store", "green");
	await choose("Checkout", "cart", "violet");
	await choose("Shipping", "truck", "blue");
	await page.browser.reload();
	await page.browser.wait(`document.querySelector('${fold("Garage")} [data-project-icon="motorcycle"]') !== null`);
	assert.deepEqual(await shown("Garage"), ["motorcycle"]);
	assert.notEqual(await colorOf("Garage"), before);
	assert.deepEqual(await shown("Notes"), ["closed"], "only the chosen project changed");
	await shot("sidebar");
	await page.browser.colorScheme("dark");
	await shot("sidebar-dark");
	await page.browser.colorScheme("light");
});

/** Picks a file in the open picker, as the browser's file dialog would. */
const upload = (name: string, type: string, content: string) =>
	page.browser.evaluate(
		`(() => {
			const files = new DataTransfer();
			files.items.add(new File([${JSON.stringify(content)}], ${JSON.stringify(name)}, { type: ${JSON.stringify(type)} }));
			const input = document.querySelector('${PICKER} input[type="file"]');
			input.files = files.files;
			input.dispatchEvent(new Event("change", { bubbles: true }));
		})()`,
	);
const LOGO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60">
	<rect width="120" height="60" rx="12" fill="#f15a22"/><circle cx="60" cy="30" r="18" fill="#fff"/></svg>`;
const imageOn = (project: string) => `document.querySelector('${fold(project)} img[data-project-icon="image"]')`;

it("takes an uploaded image as an icon, for any project", async () => {
	await openPicker("Notes");
	await upload("notes.txt", "text/plain", "not an image");
	await page.browser.wait(`document.querySelector('${PICKER}').textContent.includes("can't be read as an image")`);
	await upload("logo.svg", "image/svg+xml", LOGO);
	await page.browser.wait(`${imageOn("Notes")} !== null`);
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
	await page.browser.wait(`${imageOn("Garage")} !== null`);
	await page.browser.back();
	await page.browser.reload();
	await page.browser.wait(`${imageOn("Garage")} !== null && ${imageOn("Notes")} !== null`);
	assert.match(await page.browser.evaluate(`${imageOn("Garage")}.src`), /^data:image\/png/);
});

it("shows the folder again once an image is removed", async () => {
	await openPicker("Notes");
	await page.browser.evaluate(
		`[...document.querySelectorAll('${PICKER} button')].find((each) => each.textContent === "Remove image").click()`,
	);
	await page.browser.wait(`${imageOn("Notes")} === null && ${imageOn("Garage")} === null`);
	assert.deepEqual(await shown("Garage"), ["closed"]);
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

it("goes back to Pi's folder", async () => {
	const plain = await colorOf("Notes");
	await choose("Garage", "", "");
	await page.browser.wait(`document.querySelector('${fold("Garage")} [data-project-icon="closed"]') !== null`);
	assert.deepEqual(await shown("Garage"), ["closed"]);
	assert.equal(await colorOf("Garage"), plain);
	assert.deepEqual(page.browser.errors, []);
});

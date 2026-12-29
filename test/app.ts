// The plugin in the real app, with a few projects in the sidebar. PI_ROAM_SHOTS=<folder> keeps the screenshots.
import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BACKGROUND_CONTEXT as context, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { Project } from "@earendil-works/pi-roam/v1/coding";
import { makeWorkspace, Things } from "@earendil-works/pi-roam/v1/server";
import { DESKTOP, ids, type OpenedPage, openPage, owner, SHOTS } from "@earendil-works/pi-roam/v1/testing";

const ROOT = fileURLToPath(new URL("../", import.meta.url));

let folder: string;
export let page: OpenedPage;
const made: Record<string, WorkspaceId> = {};

/** Opens Pi with this plugin and the plugins in the folders `others`. */
export async function open(...others: readonly string[]) {
	folder = await mkdtemp(join(tmpdir(), "project-icons-"));
	const plugin = join(folder, "plugin");
	// The build would take the Pi Roam in our node_modules for the plugin's own files, so it gets a copy with only the
	// one dependency it bundles.
	await cp(ROOT, plugin, { recursive: true, filter: (from) => !["node_modules", ".git"].includes(basename(from)) });
	const icons = "node_modules/@earendil-works/elanor-icons-react";
	await cp(join(ROOT, icons), join(plugin, icons), { recursive: true });

	page = await openPage({ plugins: [plugin, ...others], as: owner, viewport: DESKTOP }, context);
	await makeProjects([["Web shop"], ["Checkout", "Web shop"], ["Shipping", "Web shop"], ["Garage"], ["Notes"]]);
	await page.open("/?app=pi.coding.app");
	await page.browser.wait(`document.querySelector('${fold("Notes")}') !== null`);
}

/** Makes projects, each named, and inside the one named second if there is one. */
async function makeProjects(projects: readonly (readonly [name: string, inside?: string])[]) {
	const by = { kind: "person", person: page.as.person } as const;
	const input = { folder: ids.folder(folder) };
	await page.server.host.root(async (ctx) => {
		const things = await ctx.get(Things, {});
		const root = await things.pi({}, ctx);
		for (const [name, inside] of projects) {
			const workspace = (inside && made[inside]) || root;
			made[name] = (await makeWorkspace(things, Project, { workspace, name, input, by }, ctx)).workspace;
		}
	}, context);
}

export const addProjects = (count: number) => makeProjects(Array.from({ length: count }, (_, i) => [`Project ${i}`]));

export async function close() {
	await page?.close(context);
	await rm(folder, { recursive: true, force: true });
}

export const fold = (project: string) => `[data-coding-fold="${made[project]}"]`;
export const PICKER = "[data-project-icons-picker]";

/** What a project's row draws as its icon: an uploaded image, one of our icons, or whatever Pi put there. */
const kindOf = (project: string) => `(() => {
	const box = document.querySelector('${fold(project)} > span:not([aria-hidden])');
	const { content, maskImage, backgroundImage } = getComputedStyle(box, "::before");
	if (content === "none") return "own";
	return backgroundImage !== "none" ? "image" : maskImage !== "none" ? "icon" : "nothing";
})()`;
export const drawn = (project: string) => page.browser.evaluate<string>(kindOf(project));
export const drawnAs = (project: string, kind: string) => page.browser.wait(`${kindOf(project)} === "${kind}"`);
/** The color of Pi's own icon on a project's row. */
export const colorOf = (project: string) =>
	page.browser.evaluate<string>(
		`getComputedStyle(document.querySelector('${fold(project)} > span:not([aria-hidden]) > *')).color`,
	);
export const shot = (name: string) => page.browser.screenshot(join(SHOTS, `${name}.png`));

export async function openPicker(project: string) {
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

export async function choose(project: string, icon: string | undefined, color: string | undefined) {
	await openPicker(project);
	for (const [group, value] of Object.entries({ color, icon })) {
		if (value === undefined) continue;
		await page.browser.click(`${PICKER} input[name="${group}"][value="${value}"]`);
	}
	if (project === "Shipping") await shot("picker");
	await page.browser.back();
	await page.browser.wait(`document.querySelector('${PICKER}') === null`);
}

/** Picks a file in the open picker, as the browser's file dialog would. */
export const upload = (name: string, type: string, content: string) =>
	page.browser.evaluate(
		`(() => {
			const files = new DataTransfer();
			files.items.add(new File([${JSON.stringify(content)}], ${JSON.stringify(name)}, { type: ${JSON.stringify(type)} }));
			const input = document.querySelector('${PICKER} input[type="file"]');
			input.files = files.files;
			input.dispatchEvent(new Event("change", { bubbles: true }));
		})()`,
	);

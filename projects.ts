import { Project } from "@earendil-works/pi-roam/v1/coding";
import { projectIconsPlugin } from "./plugin.ts";

/** Every project a person can open. Each row carries that person's marks. */
export const Projects = projectIconsPlugin.selection("projects", {
	kinds: [Project],
	depth: "below",
	sort: [{ by: "touchedAt", dir: "desc" }],
});

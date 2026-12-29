import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { Project } from "@earendil-works/pi-roam/v1/coding";
import { pageHold, ShapesIcon } from "@earendil-works/pi-roam/v1/web";
import { CodingRailRows } from "@earendil-works/pi-roam/v1/web/coding";
import { lookOf } from "./look.ts";
import { messages } from "./messages.ts";
import { PickerHold, pickFor } from "./picker.tsx";
import { projectIconsPlugin } from "./plugin.ts";
import { ProjectRowIcon } from "./project-icon.tsx";

export default defineFacet((_host, self) => {
	self.contribute(CodingRailRows, [
		{
			kind: Project.name,
			icon: ProjectRowIcon,
			actions: [
				{
					id: projectIconsPlugin.id("pick"),
					title: messages.message("pick"),
					icon: ShapesIcon,
					// Right after Rename (30).
					order: 31,
					appliesTo: (row) => row.kind === "workspace" && row.presence.kind === "present",
					run: async (row) => {
						if (row.kind !== "workspace" || row.presence.kind !== "present") return;
						const { workspace, name, presence } = row;
						pickFor({ workspace, name, look: lookOf(presence.marks) });
					},
				},
			],
		},
	]);
	pageHold(self, PickerHold);
	self.contribute(Translations, messages.translations);
});

import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { Project } from "@earendil-works/pi-roam/v1/coding";
import { pageHold, ShapesIcon } from "@earendil-works/pi-roam/v1/web";
import { CodingRailActions } from "@earendil-works/pi-roam/v1/web/coding";
import { lookOf } from "./look.ts";
import { messages } from "./messages.ts";
import { PickerHold, pickFor } from "./picker.tsx";
import { projectIconsPlugin } from "./plugin.ts";
import { SidebarIcons } from "./sidebar-icons.tsx";

export default defineFacet((_host, self) => {
	self.contribute(CodingRailActions, [
		{
			id: projectIconsPlugin.id("pick"),
			title: messages.message("pick"),
			icon: ShapesIcon,
			// Right after Rename (30).
			order: 31,
			appliesTo: (row) =>
				row.kind === "workspace" && row.workspaceKind === Project.name && row.presence.kind === "present",
			run: async (row) => {
				if (row.kind !== "workspace" || row.presence.kind !== "present") return;
				pickFor({ workspace: row.workspace, name: row.name, look: lookOf(row.presence.marks) });
			},
		},
	]);
	pageHold(self, PickerHold);
	pageHold(self, SidebarIcons);
	self.contribute(Translations, messages.translations);
});

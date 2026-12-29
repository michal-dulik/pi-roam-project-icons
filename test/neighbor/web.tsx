// Stands in for the plugins that already add something to projects in the sidebar.
import { defineFacet } from "@earendil-works/pi-roam/v1";
import { Project } from "@earendil-works/pi-roam/v1/coding";
import { CodingRailRows } from "@earendil-works/pi-roam/v1/web/coding";

export default defineFacet((_host, self) => {
	self.contribute(CodingRailRows, [
		{
			kind: Project.name,
			icon: () => <b data-neighbor-icon="">N</b>,
			line: () => <i data-neighbor-line="">3 open</i>,
		},
	]);
});

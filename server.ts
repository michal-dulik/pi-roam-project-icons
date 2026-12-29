import { defineFacet } from "@earendil-works/pi-roam/v1";
import { serveMarks, serveSelections } from "@earendil-works/pi-roam/v1/server";
import { serveImages } from "./images-server.ts";
import { ColorMark, IconMark } from "./marks.ts";
import { Projects } from "./projects.ts";

export default defineFacet((host) => {
	serveMarks(host, [IconMark, ColorMark]);
	serveSelections(host, [Projects]);
	serveImages(host);
});

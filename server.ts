import { defineFacet } from "@earendil-works/pi-roam/v1";
import { serveMarks } from "@earendil-works/pi-roam/v1/server";
import { ColorMark, IconMark } from "./marks.ts";

export default defineFacet((host) => serveMarks(host, [IconMark, ColorMark]));

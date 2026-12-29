import { str } from "@earendil-works/pi-roam/v1";
import { projectIconsPlugin } from "./plugin.ts";

// Marks belong to one person and arrive with every sidebar row, so there is nothing else to store or load.
// Any short text is accepted: a name this version doesn't know is drawn as the default (see look.ts).
export const IconMark = projectIconsPlugin.mark("icon", str({ max: 64 }), "");
export const ColorMark = projectIconsPlugin.mark("color", str({ max: 64 }), "");

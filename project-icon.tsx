import { FolderIcon, FolderOpenIcon } from "@earendil-works/pi-roam/v1/web";
import type { RailRow } from "@earendil-works/pi-roam/v1/web/coding";
import type { CSSProperties } from "react";
import { ICONS } from "./icons.ts";
import { COLORS, type ColorName, type Look, lookOf } from "./look.ts";
import styles from "./project-icons.module.css";

const DEFAULT: Look = { icon: undefined, color: undefined };

/** A project's icon in the sidebar. */
export function ProjectRowIcon({ row }: { readonly row: RailRow }) {
	const present = row.kind === "workspace" && row.presence.kind === "present";
	return <ProjectIcon {...(present ? lookOf(row.presence.marks) : DEFAULT)} />;
}

export function ProjectIcon({ icon, color }: Look) {
	const tint = tintOf(color);
	if (icon !== undefined) {
		const Icon = ICONS[icon];
		return <Icon {...tint} data-project-icon={icon} />;
	}
	// Pi opens the folder of an open project only while a project has no icon component of its own. An icon isn't told
	// whether its row is open, so both are drawn and the stylesheet shows the right one.
	return (
		<>
			<FolderIcon {...tint} data-project-icon="closed" />
			<FolderOpenIcon {...tint} data-project-icon="open" />
		</>
	);
}

export function tintOf(color: ColorName | undefined) {
	if (color === undefined) return {};
	return { className: styles.tint, style: { "--hue": COLORS[color] } as CSSProperties };
}

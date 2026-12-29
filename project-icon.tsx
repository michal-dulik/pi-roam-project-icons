import { FolderIcon, FolderOpenIcon, useHeld } from "@earendil-works/pi-roam/v1/web";
import type { RailRow } from "@earendil-works/pi-roam/v1/web/coding";
import type { CSSProperties } from "react";
import { ICONS } from "./icons.ts";
import { MyImages } from "./images.ts";
import { COLORS, type ColorName, type ImageName, imageName, isImage, type Look, lookOf } from "./look.ts";
import styles from "./project-icons.module.css";

const DEFAULT: Look = { icon: undefined, color: undefined };

/** A project's icon in the sidebar. */
export function ProjectRowIcon({ row }: { readonly row: RailRow }) {
	const present = row.kind === "workspace" && row.presence.kind === "present";
	return <ProjectIcon {...(present ? lookOf(row.presence.marks) : DEFAULT)} />;
}

export function ProjectIcon({ icon, color }: Look) {
	if (isImage(icon)) return <UploadedIcon color={color} icon={icon} />;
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

function UploadedIcon({ icon, color }: { readonly icon: ImageName; readonly color: ColorName | undefined }) {
	// Every icon on the page shares this one hold.
	const hold = useHeld(MyImages, {}, ["images"]);
	if (hold.kind === "loading") return null;
	const image = hold.kind === "ready" ? hold.held.data.images.find(({ id }) => imageName(id) === icon) : undefined;
	// Its image was removed.
	if (image === undefined) return <ProjectIcon color={color} icon={undefined} />;
	return <img alt="" className={styles.image} data-project-icon="image" draggable={false} src={image.url} />;
}

export function tintOf(color: ColorName | undefined) {
	if (color === undefined) return {};
	return { className: styles.tint, style: { "--hue": COLORS[color] } as CSSProperties };
}

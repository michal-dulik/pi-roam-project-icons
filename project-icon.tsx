import { FolderIcon, useHeld } from "@earendil-works/pi-roam/v1/web";
import { ICONS } from "./icons.ts";
import { MyImage } from "./images.ts";
import { colorOf, imageId, isImage, type Look } from "./look.ts";
import styles from "./project-icons.module.css";

/** An icon as the picker offers it. */
export function ProjectIcon({ icon, color }: Look) {
	if (isImage(icon)) return <UploadedIcon id={imageId(icon)} />;
	const Icon = icon === undefined ? FolderIcon : ICONS[icon];
	return <Icon style={{ color: colorOf(color) }} />;
}

function UploadedIcon({ id }: { readonly id: string }) {
	const url = useImageUrl(id);
	return typeof url === "string" ? <img alt="" className={styles.image} src={url} /> : null;
}

/** An uploaded image; `undefined` while it loads, `null` once it was removed. */
export function useImageUrl(id: string): string | null | undefined {
	const hold = useHeld(MyImage, { id }, ["url"]);
	if (hold.kind === "loading") return undefined;
	return hold.kind === "ready" ? hold.held.data.url : null;
}

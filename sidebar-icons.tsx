// Draws the chosen icons in the sidebar.
//
// Pi has a registry for how a kind's rows look (`CodingRailRows`), but it keeps one plugin's entry per kind and drops
// the rest. Being first there would take away what other plugins add to projects (a count, a path, a status), and
// being second would lose our icons. So this restyles the icon of a row that is already drawn, whoever drew it.
import { PI_WORKSPACE, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { useAction, useSelection } from "@earendil-works/pi-roam/v1/web";
import { useEffect, useLayoutEffect, useRef } from "react";
import { ICONS } from "./icons.ts";
import { colorOf, imageId, isImage, type Look, lookOf } from "./look.ts";
import { projectIconsPlugin } from "./plugin.ts";
import { useImageUrl } from "./project-icon.tsx";
import { Projects } from "./projects.ts";

export function SidebarIcons() {
	const projects = useSelection(Projects, { workspace: PI_WORKSPACE, screen: projectIconsPlugin.id("sidebar") });
	const { overlap } = useAction();
	const more = projects.kind === "ready" && projects.moreAfter ? projects.more : undefined;
	const loaded = projects.kind === "ready" ? projects.rows.length : 0;
	// The list comes in pages. `more` stays the same function, so each page that arrives asks for the next.
	// biome-ignore lint/correctness/useExhaustiveDependencies: `loaded` is what says a page arrived.
	useEffect(() => {
		if (more !== undefined) overlap((ctx) => more(ctx));
	}, [more, loaded, overlap]);
	if (projects.kind !== "ready") return null;
	return projects.rows.map(({ row, marks }) => {
		const look = lookOf(marks);
		if (isImage(look.icon)) return <ImageStyle image={imageId(look.icon)} key={row} project={row} />;
		if (look.icon !== undefined)
			return <GlyphStyle color={look.color} icon={look.icon} key={`${row} ${look.icon}`} project={row} />;
		return look.color === undefined ? null : <ColorStyle color={look.color} key={row} project={row} />;
	});
}

const foldOf = (project: WorkspaceId) => `[data-coding-fold="${CSS.escape(project)}"]`;
/** The box a row's icon is drawn in; its sibling, the fold arrow, is `aria-hidden`. */
const boxOf = (project: WorkspaceId) => `${foldOf(project)} > span:not([aria-hidden])`;

/** Without a pointer to hover with, Pi draws the fold arrow in the icon's place. This puts it beside the icon instead. */
const showOnTouch = (project: WorkspaceId) => `
	@media (hover: none) {
		${boxOf(project)} { display: inline-flex; translate: 2px; }
		${foldOf(project)} > [aria-hidden] { position: absolute; inset-inline-end: calc(100% - 2px); scale: 0.7; }
	}`;

const replaceWith = (project: WorkspaceId, paint: string) => `
	${showOnTouch(project)}
	${boxOf(project)} > * { display: none; }
	${boxOf(project)}::before { content: ""; inline-size: 100%; block-size: 100%; ${paint} }`;

function ImageStyle({ project, image }: { readonly project: WorkspaceId; readonly image: string }) {
	const url = useImageUrl(image);
	useStyles(
		typeof url === "string" ? replaceWith(project, `background: url("${url}") center / contain no-repeat;`) : "",
	);
	return null;
}

function GlyphStyle(props: {
	readonly project: WorkspaceId;
	readonly icon: keyof typeof ICONS;
	readonly color: Look["color"];
}) {
	const drawn = useRef<SVGSVGElement>(null);
	const { project, icon, color } = props;
	useLayoutEffect(() => {
		if (drawn.current === null) return;
		const shape = encodeURIComponent(new XMLSerializer().serializeToString(drawn.current));
		const mask = `mask: url("data:image/svg+xml,${shape}") center / contain no-repeat;`;
		return addStyles(replaceWith(project, `background: ${colorOf(color)}; ${mask}`));
	}, [project, color]);
	const Icon = ICONS[icon];
	// Never seen: it is only here to read the icon's shape from.
	return (
		<span hidden>
			<Icon ref={drawn} />
		</span>
	);
}

function ColorStyle({ project, color }: { readonly project: WorkspaceId; readonly color: Look["color"] }) {
	useStyles(`${showOnTouch(project)} ${boxOf(project)} > * { color: ${colorOf(color)}; }`);
	return null;
}

function useStyles(css: string): void {
	useLayoutEffect(() => addStyles(css), [css]);
}

/** A style sheet of its own, since the page's content security policy allows no `<style>`. Answers its removal. */
function addStyles(css: string): () => void {
	const sheet = new CSSStyleSheet();
	sheet.replaceSync(css);
	document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
	return () => {
		document.adoptedStyleSheets = document.adoptedStyleSheets.filter((each) => each !== sheet);
	};
}

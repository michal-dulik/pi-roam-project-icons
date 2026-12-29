import { ICONS, type IconName } from "./icons.ts";
import { ColorMark, IconMark } from "./marks.ts";

/** Each color's hue in OKLCH. */
export const COLORS = {
	red: 25,
	orange: 55,
	yellow: 90,
	green: 145,
	teal: 190,
	blue: 250,
	violet: 295,
	pink: 350,
} as const;

export type ColorName = keyof typeof COLORS;

/** A color for CSS. Its lightness comes from the theme, so it stays readable in light and dark mode. */
export function colorOf(color: ColorName | undefined): string {
	if (color === undefined) return "currentColor";
	return `oklch(from var(--semantic-color-text-message-sender-1) calc(l + 0.07) 0.17 ${COLORS[color]})`;
}

const IMAGE = "image:";

/** An uploaded image as the icon mark names it: `image:<id>`. */
export type ImageName = `${typeof IMAGE}${string}`;

export const imageName = (id: string): ImageName => `${IMAGE}${id}`;
export const imageId = (icon: ImageName): string => icon.slice(IMAGE.length);
export const isImage = (icon: string | undefined): icon is ImageName => icon?.startsWith(IMAGE) ?? false;

/** What someone chose for a project; `undefined` is Pi's own folder, or its own color. */
export type Look = { readonly icon: IconName | ImageName | undefined; readonly color: ColorName | undefined };

export function lookOf(marks: Readonly<Record<string, unknown>>): Look {
	const icon = marks[IconMark.name];
	return {
		icon: typeof icon === "string" && isImage(icon) ? icon : knownKey(ICONS, icon),
		color: knownKey(COLORS, marks[ColorMark.name]),
	};
}

function knownKey<T extends object>(names: T, value: unknown): keyof T | undefined {
	return typeof value === "string" && Object.hasOwn(names, value) ? (value as keyof T) : undefined;
}

import { Button } from "@earendil-works/elanor-react";
import { type Context, MyMarks, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { ErrorLine, SheetFrame, useAction, useHeld, useMessages } from "@earendil-works/pi-roam/v1/web";
import { useDialog } from "@earendil-works/pi-roam/v1/web/kit";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { ICONS, type IconName } from "./icons.ts";
import { MyImages } from "./images.ts";
import { COLORS, type ColorName, type ImageName, imageName, type Look } from "./look.ts";
import { ColorMark, IconMark } from "./marks.ts";
import { messages } from "./messages.ts";
import { ProjectIcon, tintOf } from "./project-icon.tsx";
import styles from "./project-icons.module.css";
import { iconUrlOf } from "./upload.ts";

type Picking = { readonly workspace: WorkspaceId; readonly name: string; readonly look: Look };

let show: ((picking: Picking) => void) | undefined;

/** Opens the picker. For the menu item, which is a plain function and can't draw or use hooks itself. */
export function pickFor(picking: Picking): void {
	show?.(picking);
}

export function PickerHold() {
	const [picking, setPicking] = useState<Picking>();
	useEffect(() => {
		show = setPicking;
		return () => {
			show = undefined;
		};
	}, []);
	if (picking === undefined) return null;
	return <Picker key={picking.workspace} onClose={() => setPicking(undefined)} {...picking} />;
}

const ICON_NAMES = Object.keys(ICONS) as IconName[];
const COLOR_NAMES = Object.keys(COLORS) as ColorName[];

function Picker({ workspace, name, look, onClose }: Picking & { readonly onClose: () => void }) {
	const { t } = useMessages(messages);
	const { sheet, open } = useDialog(onClose);
	const [chosen, setChosen] = useState(look);
	const file = useRef<HTMLInputElement>(null);
	const marksHold = useHeld(MyMarks, {}, []);
	const imagesHold = useHeld(MyImages, {}, ["images"]);
	const marks = marksHold.kind === "ready" ? marksHold.held : undefined;
	const images = imagesHold.kind === "ready" ? imagesHold.held : undefined;
	const choosing = useAction(marks);
	const changing = useAction(images);
	if (!open) return null;

	const write = async (next: Look, ctx: Context) => {
		if (marks === undefined) return;
		const mark = next.icon === chosen.icon ? ColorMark : IconMark;
		const value = (mark === IconMark ? next.icon : next.color) ?? mark.fallback;
		setChosen(next);
		try {
			await marks.plain.set({ workspace, row: workspace, mark: mark.name, value }, ctx);
		} catch (error) {
			setChosen(chosen);
			throw error;
		}
	};
	// Arrow keys go through the choices faster than a write takes.
	const choose = (next: Look) => choosing.overlap((ctx) => write(next, ctx));

	const upload = (picked: File) =>
		changing.run(async (ctx) => {
			const url = await iconUrlOf(picked);
			if (url === undefined) throw new Error(t("notAnImage"));
			const added = await images?.plain.add({ url }, ctx);
			if (added !== undefined) await write({ ...chosen, icon: imageName(added.id) }, ctx);
		});
	const remove = (image: ImageName) =>
		changing.run(async (ctx) => {
			await write({ ...chosen, icon: undefined }, ctx);
			await images?.plain.remove({ id: image.slice(imageName("").length) }, ctx);
		});

	const uploaded = images?.data.images.map(({ id }) => imageName(id)) ?? [];
	const chosenImage = uploaded.find((image) => image === chosen.icon);
	const iconChoice = (icon: Look["icon"], label: string) => (
		<Choice
			checked={chosen.icon === icon}
			group="icon"
			key={icon ?? ""}
			label={label}
			onChoose={() => choose({ ...chosen, icon })}
			value={icon ?? ""}
		>
			<ProjectIcon color={chosen.color} icon={icon} />
		</Choice>
	);

	return (
		<SheetFrame onClose={sheet.close} title={t("titleOf", name)}>
			<div className={styles.picker} data-project-icons-picker="">
				{/* An image has colors of its own. */}
				<fieldset className={styles.group} disabled={marks === undefined || chosenImage !== undefined}>
					<legend>{t("color")}</legend>
					{[undefined, ...COLOR_NAMES].map((color) => (
						<Choice
							checked={chosen.color === color}
							group="color"
							key={color ?? ""}
							label={t(color ?? "default")}
							onChoose={() => choose({ ...chosen, color })}
							value={color ?? ""}
						>
							<span {...tintOf(color)}>
								<span className={styles.dot} />
							</span>
						</Choice>
					))}
				</fieldset>
				<fieldset className={styles.group} disabled={marks === undefined}>
					<legend>{t("icon")}</legend>
					{iconChoice(undefined, t("folder"))}
					{ICON_NAMES.map((icon) => iconChoice(icon, t(icon)))}
					{uploaded.map((image, index) => iconChoice(image, t("image", index + 1)))}
				</fieldset>
				<div className={styles.actions}>
					<Button
						disabled={marks === undefined || images === undefined}
						hierarchy="secondary"
						onClick={() => file.current?.click()}
						pending={changing.pending}
					>
						{t("upload")}
					</Button>
					{chosenImage === undefined ? null : (
						<Button disabled={changing.pending} hierarchy="tertiary" onClick={() => remove(chosenImage)}>
							{t("remove")}
						</Button>
					)}
				</div>
				<input
					accept="image/*"
					aria-label={t("upload")}
					hidden
					onChange={(event) => {
						const picked = event.target.files?.[0];
						// So that picking the same file again counts as a change.
						event.target.value = "";
						if (picked !== undefined) upload(picked);
					}}
					ref={file}
					type="file"
				/>
				<ErrorLine
					text={choosing.error ?? changing.error ?? (marksHold.kind === "failed" ? marksHold.error : undefined)}
				/>
			</div>
		</SheetFrame>
	);
}

function Choice(props: {
	readonly group: "icon" | "color";
	readonly value: string;
	readonly label: string;
	readonly checked: boolean;
	readonly onChoose: () => void;
	readonly children: ReactNode;
}) {
	return (
		<label className={styles.choice} title={props.label}>
			<input
				aria-label={props.label}
				checked={props.checked}
				name={props.group}
				onChange={props.onChoose}
				type="radio"
				value={props.value}
			/>
			{props.children}
		</label>
	);
}

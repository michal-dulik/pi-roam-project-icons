import { MyMarks, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { ErrorLine, SheetFrame, useAction, useHeld, useMessages } from "@earendil-works/pi-roam/v1/web";
import { useDialog } from "@earendil-works/pi-roam/v1/web/kit";
import { type ReactNode, useEffect, useState } from "react";
import { ICONS, type IconName } from "./icons.ts";
import { COLORS, type ColorName, type Look } from "./look.ts";
import { ColorMark, IconMark } from "./marks.ts";
import { messages } from "./messages.ts";
import { ProjectIcon, tintOf } from "./project-icon.tsx";
import styles from "./project-icons.module.css";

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
	const hold = useHeld(MyMarks, {}, []);
	const marks = hold.kind === "ready" ? hold.held : undefined;
	const action = useAction(marks);
	if (!open) return null;

	const choose = (next: Look) => {
		if (marks === undefined) return;
		const mark = next.icon === chosen.icon ? ColorMark : IconMark;
		const value = (mark === IconMark ? next.icon : next.color) ?? mark.fallback;
		setChosen(next);
		// Arrow keys go through the choices faster than a write takes.
		action.overlap(async (ctx) => {
			try {
				await marks.plain.set({ workspace, row: workspace, mark: mark.name, value }, ctx);
			} catch (error) {
				setChosen(chosen);
				throw error;
			}
		});
	};

	return (
		<SheetFrame onClose={sheet.close} title={t("titleOf", name)}>
			<div className={styles.picker} data-project-icons-picker="">
				<fieldset className={styles.group} disabled={marks === undefined}>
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
					{[undefined, ...ICON_NAMES].map((icon) => (
						<Choice
							checked={chosen.icon === icon}
							group="icon"
							key={icon ?? ""}
							label={t(icon ?? "folder")}
							onChoose={() => choose({ ...chosen, icon })}
							value={icon ?? ""}
						>
							<ProjectIcon color={chosen.color} icon={icon} />
						</Choice>
					))}
				</fieldset>
				<ErrorLine text={action.error ?? (hold.kind === "failed" ? hold.error : undefined)} />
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

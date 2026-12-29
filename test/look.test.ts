import assert from "node:assert/strict";
import { it } from "node:test";
import { lookOf } from "../look.ts";
import { ColorMark, IconMark } from "../marks.ts";

it("reads a project's icon and color from its marks", () => {
	const marks = { [IconMark.name]: "rocket", [ColorMark.name]: "green", "pi.coding.pinned": true };
	assert.deepEqual(lookOf(marks), { icon: "rocket", color: "green" });
	assert.deepEqual(lookOf({}), { icon: undefined, color: undefined });
});

it("falls back to the default for names it doesn't know", () => {
	const marks = { [IconMark.name]: "from-a-newer-version", [ColorMark.name]: "toString" };
	assert.deepEqual(lookOf(marks), { icon: undefined, color: undefined });
});

it("knows an uploaded image by its id", () => {
	assert.equal(lookOf({ [IconMark.name]: "image:abc" }).icon, "image:abc");
});

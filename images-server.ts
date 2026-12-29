import { createHash } from "node:crypto";
import {
	allow,
	constant,
	contribute,
	deny,
	EpochMs,
	epochNow,
	eq,
	type FacetHost,
	invalid,
	method,
	obj,
	PersonId,
	type PiRoamPrincipal,
	queries,
	query,
	str,
} from "@earendil-works/pi-roam/v1";
import { PersonsRemoved } from "@earendil-works/pi-roam/v1/server";
import { IMAGES_MAX, Image, ImageId, ImageUrl, MyImages } from "./images.ts";
import { messages } from "./messages.ts";
import { projectIconsPlugin } from "./plugin.ts";

// `MyImages` checks what comes in; a table's columns can't hold its patterns.
const Images = projectIconsPlugin.table("images", {
	version: 1,
	columns: { person: PersonId, id: str(), url: str(), addedAt: EpochMs },
	key: ["person", "id"],
	indexes: { by_age: ["person", "addedAt"] },
});

const imagesOf = (person: PersonId) =>
	query(Images)
		.where((row) => eq(row.person, person))
		.orderBy((row) => row.addedAt);

const ImageStore = projectIconsPlugin.local("image-store", {
	version: 1,
	params: {},
	members: {
		images: queries(Image, { of: obj({ person: PersonId }) }),
		add: method(obj({ person: PersonId, url: ImageUrl }), obj({ id: ImageId })),
		remove: method(obj({ person: PersonId, id: ImageId })),
		forget: method(obj({ person: PersonId })),
	},
});

export function serveImages(host: FacetHost<PiRoamPrincipal>): void {
	host.serve(ImageStore, (_params, self) => {
		const images = self.table(Images);
		return {
			images: self.queries(
				images,
				{ reads: ["id", "url"], map: ({ id, url }) => ({ id, url }) },
				{
					of: ({ person }: { person: PersonId }) => imagesOf(person),
				},
			),
			add: ({ person, url }, ctx) =>
				self.tx(async (tx) => {
					// The same image always gets the same id, so uploading it again reuses the one kept.
					const id = createHash("sha256").update(url).digest("hex").slice(0, 32);
					if ((await tx.get(images, { person, id })) !== undefined) return { id };
					const { items } = await tx.page(images, imagesOf(person), IMAGES_MAX);
					if (items.length === IMAGES_MAX)
						throw invalid("args", `project-icons: at most ${IMAGES_MAX} images`, {
							message: messages.message("tooMany", IMAGES_MAX),
						});
					tx.put(images, { person, id, url, addedAt: epochNow() });
					return { id };
				}, ctx),
			remove: ({ person, id }, ctx) =>
				self.tx(async (tx) => {
					tx.delete(images, { person, id });
					return null;
				}, ctx),
			forget: ({ person }, ctx) =>
				self.tx(async (tx) => {
					tx.deleteWhere(images, (row) => eq(row.person, person));
					return null;
				}, ctx),
		};
	});
	host.serve(
		MyImages,
		(_params, _principal, { person }, self) => {
			const store = self.get(ImageStore, {});
			const mine = self.liveQuery(store.images.of, { person }, { first: IMAGES_MAX });
			return {
				images: self.derive([mine], ([{ rows }]) => rows),
				add: ({ url }, ctx) => store.add({ person, url }, ctx),
				remove: ({ id }, ctx) => store.remove({ person, id }, ctx),
			};
		},
		{
			admit: (_params, principal) =>
				constant(
					principal.kind === "person"
						? allow({ person: principal.person })
						: deny("project-icons: only people have images"),
				),
		},
	);
	contribute(host, projectIconsPlugin.id("forget-images"), (self) => {
		const store = self.get(ImageStore, {});
		self.contribute(PersonsRemoved, async (persons, ctx) => {
			for (const person of persons) await store.forget({ person }, ctx);
		});
	});
}

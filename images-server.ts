import { createHash } from "node:crypto";
import {
	allow,
	and,
	constant,
	contribute,
	deny,
	EpochMs,
	epochNow,
	eq,
	type FacetHost,
	method,
	obj,
	PersonId,
	type PiRoamPrincipal,
	queries,
	query,
	str,
} from "@earendil-works/pi-roam/v1";
import { PersonsRemoved } from "@earendil-works/pi-roam/v1/server";
import { ImageId, ImageUrl, MyImage, MyImages } from "./images.ts";
import { projectIconsPlugin } from "./plugin.ts";

// `MyImages` checks what comes in; a table's columns can't hold its patterns.
const Images = projectIconsPlugin.table("images", {
	version: 1,
	columns: { person: PersonId, id: str(), url: str(), addedAt: EpochMs },
	key: ["person", "id"],
	indexes: { by_age: ["person", "addedAt"] },
});

const ImageStore = projectIconsPlugin.local("image-store", {
	version: 1,
	params: {},
	members: {
		images: queries(obj({ id: ImageId }), { of: obj({ person: PersonId }) }),
		urls: queries(obj({ url: ImageUrl }), { one: obj({ person: PersonId, id: ImageId }) }),
		add: method(obj({ person: PersonId, url: ImageUrl }), obj({ id: ImageId })),
		remove: method(obj({ person: PersonId, id: ImageId })),
		forget: method(obj({ person: PersonId })),
	},
});

/** A live query has to say how many rows it wants. Nobody has this many images. */
const ALL = 1_000_000;

const personOnly = (principal: PiRoamPrincipal) =>
	principal.kind === "person" ? allow({ person: principal.person }) : deny("project-icons: only people have images");

export function serveImages(host: FacetHost<PiRoamPrincipal>): void {
	host.serve(ImageStore, (_params, self) => {
		const images = self.table(Images);
		return {
			images: self.queries(
				images,
				{ reads: ["id"], map: ({ id }) => ({ id }) },
				{
					of: ({ person }: { person: PersonId }) =>
						query(Images)
							.where((row) => eq(row.person, person))
							.orderBy((row) => row.addedAt),
				},
			),
			urls: self.queries(
				images,
				{ reads: ["url"], map: ({ url }) => ({ url }) },
				{
					one: ({ person, id }: { person: PersonId; id: string }) =>
						query(Images).where((row) => and(eq(row.person, person), eq(row.id, id))),
				},
			),
			add: ({ person, url }, ctx) =>
				self.tx(async (tx) => {
					// The same image always gets the same id, so uploading it again reuses the one kept.
					const id = createHash("sha256").update(url).digest("hex").slice(0, 32);
					if ((await tx.get(images, { person, id })) !== undefined) return { id };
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
			const mine = self.liveQuery(store.images.of, { person }, { first: ALL });
			return {
				ids: self.derive([mine], ([{ rows }]) => rows.map(({ id }) => id)),
				add: ({ url }, ctx) => store.add({ person, url }, ctx),
				remove: ({ id }, ctx) => store.remove({ person, id }, ctx),
			};
		},
		{ admit: (_params, principal) => constant(personOnly(principal)) },
	);
	host.serve(
		MyImage,
		({ id }, _principal, { person }, self) => {
			const row = self.liveQuery(self.get(ImageStore, {}).urls.one, { person, id }, { first: 1 });
			return { url: self.derive([row], ([{ rows }]) => rows[0]?.url ?? null) };
		},
		{ admit: (_params, principal) => constant(personOnly(principal)) },
	);
	contribute(host, projectIconsPlugin.id("forget-images"), (self) => {
		const store = self.get(ImageStore, {});
		self.contribute(PersonsRemoved, async (persons, ctx) => {
			for (const person of persons) await store.forget({ person }, ctx);
		});
	});
}

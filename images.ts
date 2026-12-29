// Images people upload as icons. A mark only holds short text, so it names an image kept here.
import { arr, method, nullable, obj, PersonId, Server, str } from "@earendil-works/pi-roam/v1";
import { projectIconsPlugin } from "./plugin.ts";

/** Width and height of a stored image: three times the size it is drawn at, for dense screens. */
export const IMAGE_SIZE = 60;

export const ImageId = str({ pattern: "^[0-9a-f]{32}$" });
/** The page scales every upload down to a small PNG first (see upload.ts), so nothing larger ever needs to fit. */
export const ImageUrl = str({ pattern: "^data:image/png;base64,[A-Za-z0-9+/]+=*$", max: 32_000 });

/** The ids of the signed-in person's own images, oldest first. */
export const MyImages = projectIconsPlugin.remote("images", {
	version: 2,
	params: {},
	hostAddress: () => Server(),
	admission: obj({ person: PersonId }),
	state: { ids: arr(ImageId) },
	methods: {
		add: method(obj({ url: ImageUrl }), obj({ id: ImageId })),
		remove: method(obj({ id: ImageId })),
	},
});

/** One of them; `null` once it was removed. Held one by one, so a page only loads the images it draws. */
export const MyImage = projectIconsPlugin.remote("image", {
	version: 1,
	params: { id: ImageId },
	hostAddress: () => Server(),
	admission: obj({ person: PersonId }),
	state: { url: nullable(ImageUrl) },
});

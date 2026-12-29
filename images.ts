// Images people upload as icons. A mark only holds short text, so it names an image kept here.
import { arr, method, obj, PersonId, Server, str } from "@earendil-works/pi-roam/v1";
import { projectIconsPlugin } from "./plugin.ts";

/** Width and height of a stored image: three times the size it is drawn at, for dense screens. */
export const IMAGE_SIZE = 60;
/** How many images one person can keep. */
export const IMAGES_MAX = 50;

export const ImageId = str({ pattern: "^[0-9a-f]{32}$" });
/** The page scales every upload down to a small PNG first (see upload.ts), so nothing larger ever needs to fit. */
export const ImageUrl = str({ pattern: "^data:image/png;base64,[A-Za-z0-9+/]+=*$", max: 32_000 });
export const Image = obj({ id: ImageId, url: ImageUrl });

/** The signed-in person's own images, oldest first. */
export const MyImages = projectIconsPlugin.remote("images", {
	version: 1,
	params: {},
	hostAddress: () => Server(),
	admission: obj({ person: PersonId }),
	state: { images: arr(Image) },
	methods: {
		add: method(obj({ url: ImageUrl }), obj({ id: ImageId })),
		remove: method(obj({ id: ImageId })),
	},
});

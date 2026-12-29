import { IMAGE_SIZE } from "./images.ts";

/**
 * An image file as a small square PNG in a data URL; `undefined` when the browser can't read it. Drawing it anew also
 * leaves behind whatever else the file held: scripts in an SVG, a photo's location.
 */
export async function iconUrlOf(file: File): Promise<string | undefined> {
	const source = URL.createObjectURL(file);
	try {
		const image = new Image();
		image.src = source;
		await image.decode();
		// An SVG without a size of its own has none here in some browsers.
		const width = image.naturalWidth || IMAGE_SIZE;
		const height = image.naturalHeight || IMAGE_SIZE;
		const scale = IMAGE_SIZE / Math.max(width, height);
		const canvas = document.createElement("canvas");
		canvas.width = IMAGE_SIZE;
		canvas.height = IMAGE_SIZE;
		const context = canvas.getContext("2d");
		if (context === null) return undefined;
		context.imageSmoothingQuality = "high";
		const [w, h] = [width * scale, height * scale];
		context.drawImage(image, (IMAGE_SIZE - w) / 2, (IMAGE_SIZE - h) / 2, w, h);
		return canvas.toDataURL("image/png");
	} catch {
		return undefined;
	} finally {
		URL.revokeObjectURL(source);
	}
}

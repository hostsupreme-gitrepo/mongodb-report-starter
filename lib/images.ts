import type { ImageRef } from './types';

export function getImageDataUri(image: ImageRef): string | null {
	const encoded = image.Base64encoded?.trim();
	if (!encoded) return null;
	if (/^data:image\/(png|jpeg|jpg);base64,/i.test(encoded)) return encoded;
	const mime = image.contentType || image.mimeType || 'image/jpeg';
	if (mime !== 'image/jpeg' && mime !== 'image/png') return null;
	return `data:${mime};base64,${encoded.replace(/\s/g, '')}`;
}

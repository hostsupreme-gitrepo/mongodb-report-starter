import type { ObjectId } from 'mongodb';
export type ImageRef = { Base64encoded: string; contentType?: string; mimeType?: string; caption?: string };
export type RecordDoc = {
	_id: ObjectId;
	title: string;
	description: string;
	content: string;
	category: string;
	images: ImageRef[];
	createdAt: Date;
};
export type RecordItem = { id: string; title: string; description: string; category: string; imageData: string | null };
export type PdfImage = { src: string; caption: string };
export type PdfRecord = { title: string; description: string; content: string; category: string; images: PdfImage[] };

import { ObjectId } from 'mongodb';
import { getImageDataUri } from '@/lib/images';
import { getDb } from '@/lib/mongodb';
import type { RecordDoc } from '@/lib/types';

export const runtime = 'nodejs';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;
	if (!ObjectId.isValid(id)) return new Response('Invalid record ID', { status: 400 });

	try {
		const db = await getDb();
		const record = await db.collection<RecordDoc>('records').findOne({ _id: new ObjectId(id) });
		const imageData = record?.images?.[0] ? getImageDataUri(record.images[0]) : null;
		if (!imageData) return new Response('Image unavailable', { status: 404 });

		const match = /^data:(image\/(?:jpeg|png));base64,(.+)$/i.exec(imageData);
		if (!match) return new Response('Unsupported image format', { status: 415 });
		return new Response(Buffer.from(match[2], 'base64'), {
			headers: {
				'Content-Type': match[1],
				'Cache-Control': 'private, max-age=60',
				'X-Content-Type-Options': 'nosniff'
			}
		});
	} catch (error) {
		console.error(error);
		return new Response('Image unavailable', { status: 500 });
	}
}

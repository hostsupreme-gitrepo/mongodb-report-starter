import { getDb } from '@/lib/mongodb';
import { getImageDataUri } from '@/lib/images';
import type { RecordDoc, RecordItem } from '@/lib/types';
export const runtime = 'nodejs';
export async function GET() {
	try {
		const db = await getDb();
		const docs = await db.collection<RecordDoc>('records').find({}).sort({ createdAt: -1 }).limit(200).toArray();
		const records: RecordItem[] = docs.map((r) => ({
			id: r._id.toHexString(),
			title: r.title,
			description: r.description,
			category: r.category,
			imageData: r.images?.[0] ? getImageDataUri(r.images[0]) : null
		}));
		return Response.json({ records }, { headers: { 'Cache-Control': 'no-store' } });
	} catch (e) {
		console.error(e);
		return Response.json({ error: 'Could not load records' }, { status: 500 });
	}
}

import React from 'react';
import { renderToBuffer } from '@react-pdf/renderer';
import { ObjectId } from 'mongodb';
import { getDb } from '@/lib/mongodb';
import { getImageDataUri } from '@/lib/images';
import ReportDocument from '@/pdf/ReportDocument';
import type { RecordDoc, PdfRecord } from '@/lib/types';
export const runtime = 'nodejs';
export const maxDuration = 60;
export async function POST(request: Request) {
	try {
		const body: unknown = await request.json();
		if (
			!body ||
			typeof body !== 'object' ||
			!('ids' in body) ||
			!Array.isArray(body.ids) ||
			body.ids.length < 1 ||
			body.ids.length > 30 ||
			!body.ids.every((id: unknown) => typeof id === 'string' && ObjectId.isValid(id))
		)
			return Response.json({ error: 'Select 1 to 30 valid records' }, { status: 400 });
		const ids = [...new Set(body.ids as string[])];
		const title =
			('title' in body && typeof body.title === 'string' ? body.title.trim() : 'Selected Records Report').slice(
				0,
				100
			) || 'Selected Records Report';
		const db = await getDb();
		const docs = await db
			.collection<RecordDoc>('records')
			.find({ _id: { $in: ids.map((id) => new ObjectId(id)) } })
			.toArray();
		if (docs.length !== ids.length) return Response.json({ error: 'Some records were not found' }, { status: 404 });
		const byId = new Map(docs.map((d) => [d._id.toHexString(), d]));
		const records: PdfRecord[] = [];
		for (const id of ids) {
			const d = byId.get(id)!;
			const images = [];
			for (const image of (d.images || []).slice(0, 8)) {
				const src = getImageDataUri(image);
				if (src) images.push({ src, caption: image.caption || '' });
			}
			records.push({
				title: d.title,
				description: d.description,
				content: d.content,
				category: d.category,
				images
			});
		}
		const pdf = await renderToBuffer(
			<ReportDocument
				records={records}
				title={title}
				date={new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
			/>
		);
		return new Response(new Uint8Array(pdf), {
			headers: {
				'Content-Type': 'application/pdf',
				'Content-Disposition': 'inline; filename=report.pdf',
				'Cache-Control': 'no-store'
			}
		});
	} catch (e) {
		console.error(e);
		return Response.json({ error: 'PDF generation failed. Check image formats and server logs.' }, { status: 500 });
	}
}

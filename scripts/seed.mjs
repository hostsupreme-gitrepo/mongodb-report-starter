import { MongoClient } from 'mongodb';
import { readFile } from 'node:fs/promises';
import { basename, extname } from 'node:path';
const uri = process.env.MONGODB_URI;
if (!uri) throw Error('Set MONGODB_URI');
const client = new MongoClient(uri);
await client.connect();
try {
	const db = client.db(process.env.MONGODB_DB || 'report_generator2');
	const paths = process.argv.slice(2);
	const images = [];
	for (const path of paths) {
		const ext = extname(path).toLowerCase();
		const mime = ext === '.png' ? 'image/png' : ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : null;
		if (!mime) throw Error('Only PNG/JPEG: ' + path);
		const bytes = await readFile(path);
		if (bytes.length > 8 * 1024 * 1024) throw Error('Image over 8MB: ' + path);
		images.push({ Base64encoded: bytes.toString('base64'), contentType: mime, caption: basename(path) });
	}
	const now = new Date();
	const result = await db.collection('records').insertMany([
		{
			title: 'Project Overview',
			description: 'A short executive summary of the project.',
			content: 'This report section provides a concise overview, key goals, progress, and next steps.',
			category: 'Projects',
			images,
			createdAt: now
		},
		{
			title: 'Field Notes',
			description: 'Observations and findings.',
			content: 'Document the observations, findings, and recommendations for this report.',
			category: 'Research',
			images: [],
			createdAt: new Date(now.getTime() - 1000)
		}
	]);
	console.log('Inserted', result.insertedCount, 'records and', images.length, 'images');
} finally {
	await client.close();
}

import { MongoClient } from 'mongodb';
const uri = process.env.MONGODB_URI;
if (!uri) throw new Error('Set MONGODB_URI in .env.local');
const globalForMongo = globalThis as typeof globalThis & { mongoPromise?: Promise<MongoClient> };
const promise = globalForMongo.mongoPromise ?? new MongoClient(uri).connect();
if (process.env.NODE_ENV !== 'production') globalForMongo.mongoPromise = promise;
export async function getDb() {
	const client = await promise;
	return client.db(process.env.MONGODB_DB || 'report_generator2');
}

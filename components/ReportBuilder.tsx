'use client';
import { useEffect, useMemo, useState } from 'react';
import type { RecordItem } from '@/lib/types';
export default function ReportBuilder() {
	const [records, setRecords] = useState<RecordItem[]>([]);
	const [selected, setSelected] = useState<string[]>([]);
	const [search, setSearch] = useState('');
	const [title, setTitle] = useState('Selected Records Report');
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const [pdfUrl, setPdfUrl] = useState<string | null>(null);
	useEffect(() => {
		fetch('/api/records')
			.then(async (r) => {
				const d = await r.json();
				if (!r.ok) throw Error(d.error);
				setRecords(d.records);
			})
			.catch((e) => setError(e.message));
	}, []);
	useEffect(
		() => () => {
			if (pdfUrl) URL.revokeObjectURL(pdfUrl);
		},
		[pdfUrl]
	);
	const filtered = useMemo(
		() =>
			records.filter((r) =>
				`${r.title} ${r.description} ${r.category}`.toLowerCase().includes(search.toLowerCase())
			),
		[records, search]
	);
	function toggle(id: string) {
		setSelected((old) => (old.includes(id) ? old.filter((x) => x !== id) : [...old, id]));
	}
	async function generate() {
		setBusy(true);
		setError('');
		try {
			const res = await fetch('/api/generate-pdf', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ ids: selected, title })
			});
			if (!res.ok) {
				const d = await res.json();
				throw Error(d.error || 'PDF failed');
			}
			const blob = await res.blob();
			setPdfUrl(URL.createObjectURL(blob));
		} catch (e) {
			setError(e instanceof Error ? e.message : 'Unknown error');
		} finally {
			setBusy(false);
		}
	}
	return (
		<main className="max-w-6xl mx-auto p-5 md:p-10">
			<header className="mb-8">
				<p className="text-blue-700 font-semibold uppercase tracking-widest text-xs">MongoDB Report Builder</p>
				<h1 className="text-3xl font-bold mt-2">Report Builder</h1>
				<p className="text-slate-600 mt-2">
					Select records, then preview and download a consistent PDF report.
				</p>
			</header>
			<div className="grid md:grid-cols-[1fr_320px] gap-6">
				<section>
					<div className="bg-white rounded-xl shadow-sm p-4 mb-4">
						<label htmlFor="search" className="block text-sm font-semibold mb-2">
							Search records
						</label>
						<input
							id="search"
							className="w-full border rounded-lg p-3"
							value={search}
							onChange={(e) => setSearch(e.target.value)}
							placeholder="Title, description, category"
						/>
						<button
							className="text-blue-700 text-sm mt-3"
							onClick={() => setSelected((old) => [...new Set([...old, ...filtered.map((r) => r.id)])])}
						>
							Select all visible
						</button>
						<button className="text-slate-600 text-sm mt-3 ml-5" onClick={() => setSelected([])}>
							Clear selection
						</button>
					</div>
					<div className="space-y-3">
						{filtered.map((r) => (
							<label key={r.id} className="bg-white rounded-xl shadow-sm p-4 flex gap-4 cursor-pointer">
								<input
									type="checkbox"
									className="mt-2 accent-blue-700"
									checked={selected.includes(r.id)}
									onChange={() => toggle(r.id)}
								/>
								{r.imageData ? (
									<img
										src={r.imageData}
										alt=""
										className="w-24 h-24 object-cover rounded-lg bg-slate-100"
									/>
								) : (
									<div className="w-24 h-24 bg-slate-100 rounded-lg flex items-center justify-center text-xs text-slate-500">
										No image
									</div>
								)}
								<span className="flex-1">
									<span className="block font-semibold">{r.title}</span>
									<span className="block text-xs text-blue-700 my-1">{r.category}</span>
									<span className="block text-sm text-slate-600">{r.description}</span>
								</span>
							</label>
						))}
						{filtered.length === 0 ? (
							<p className="p-6 text-slate-500">No matching records. Add data using the seed script.</p>
						) : null}
					</div>
				</section>
				<aside className="bg-white rounded-xl shadow-sm p-5 h-fit md:sticky md:top-6">
					<h2 className="font-bold text-lg">Create report</h2>
					<label htmlFor="title" className="block text-sm mt-5 mb-2">
						Report title
					</label>
					<input
						id="title"
						maxLength={100}
						className="border rounded-lg p-3 w-full"
						value={title}
						onChange={(e) => setTitle(e.target.value)}
					/>
					<p className="text-sm text-slate-600 my-4">{selected.length} records selected (maximum 30)</p>
					<button
						disabled={busy || selected.length === 0 || selected.length > 30}
						onClick={generate}
						className="bg-blue-700 hover:bg-blue-800 text-white rounded-lg w-full p-3 font-semibold"
					>
						{busy ? 'Generating…' : 'Generate PDF'}
					</button>
					{error ? (
						<p role="alert" className="text-red-700 text-sm mt-4">
							{error}
						</p>
					) : null}
					{pdfUrl ? (
						<div className="mt-5">
							<a
								href={pdfUrl}
								download="report.pdf"
								className="block text-center bg-emerald-700 text-white rounded-lg p-3"
							>
								Download PDF
							</a>
							<a
								href={pdfUrl}
								target="_blank"
								rel="noreferrer"
								className="block text-center text-blue-700 mt-3"
							>
								Open preview in new tab
							</a>
							<iframe title="PDF preview" src={pdfUrl} className="w-full h-80 mt-4 border rounded" />
						</div>
					) : null}
				</aside>
			</div>
		</main>
	);
}

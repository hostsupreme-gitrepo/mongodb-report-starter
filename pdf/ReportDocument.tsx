import { Document, Page, Text, View, Image, StyleSheet } from '@react-pdf/renderer';
import type { PdfRecord } from '@/lib/types';
const s = StyleSheet.create({
	page: {
		paddingTop: 54,
		paddingBottom: 55,
		paddingHorizontal: 52,
		fontSize: 11,
		color: '#243247',
		fontFamily: 'Helvetica'
	},
	cover: { justifyContent: 'center', alignItems: 'center' },
	eyebrow: { fontSize: 11, color: '#2563eb', letterSpacing: 2, marginBottom: 20 },
	title: { fontSize: 32, fontFamily: 'Helvetica-Bold', marginBottom: 18, textAlign: 'center' },
	sub: { fontSize: 12, color: '#64748b', marginBottom: 9 },
	heading: { fontSize: 22, fontFamily: 'Helvetica-Bold', marginBottom: 22 },
	row: { paddingVertical: 9, borderBottom: '1 solid #e2e8f0', flexDirection: 'row' },
	number: { width: 35, color: '#2563eb' },
	section: { fontSize: 20, fontFamily: 'Helvetica-Bold', marginBottom: 12 },
	category: { fontSize: 10, color: '#2563eb', marginBottom: 12 },
	body: { fontSize: 11, lineHeight: 1.6, marginBottom: 12 },
	figure: { marginVertical: 14 },
	image: { width: 420, height: 240, objectFit: 'contain' },
	caption: { fontSize: 9, color: '#64748b', marginTop: 6 },
	footer: {
		position: 'absolute',
		bottom: 25,
		left: 52,
		right: 52,
		fontSize: 9,
		color: '#64748b',
		flexDirection: 'row',
		justifyContent: 'space-between'
	}
});
function Footer({ title }: { title: string }) {
	return (
		<View fixed style={s.footer}>
			<Text>{title}</Text>
			<Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
		</View>
	);
}
export default function ReportDocument({
	records,
	title,
	date
}: {
	records: PdfRecord[];
	title: string;
	date: string;
}) {
	return (
		<Document title={title} author="Report Builder">
			<Page size="LETTER" style={[s.page, s.cover]}>
				<Text style={s.eyebrow}>GENERATED REPORT</Text>
				<Text style={s.title}>{title}</Text>
				<Text style={s.sub}>{date}</Text>
				<Text style={s.sub}>{records.length} selected sections</Text>
				<Footer title={title} />
			</Page>
			<Page size="LETTER" style={s.page}>
				<Text style={s.heading}>Contents</Text>
				{records.map((r, i) => (
					<View key={i} style={s.row}>
						<Text style={s.number}>{String(i + 1).padStart(2, '0')}</Text>
						<Text>{r.title}</Text>
					</View>
				))}
				<Footer title={title} />
			</Page>
			{records.map((r, i) => (
				<Page key={i} size="LETTER" style={s.page}>
					<Text style={s.category}>
						{r.category.toUpperCase()} / SECTION {i + 1}
					</Text>
					<Text style={s.section}>{r.title}</Text>
					<Text style={s.body}>{r.description}</Text>
					<Text style={s.body}>{r.content}</Text>
					{r.images.map((img, j) => (
						<View key={j} style={s.figure} wrap={false}>
							<Image src={img.src} style={s.image} />
							{img.caption ? <Text style={s.caption}>{img.caption}</Text> : null}
						</View>
					))}
					<Footer title={title} />
				</Page>
			))}
		</Document>
	);
}

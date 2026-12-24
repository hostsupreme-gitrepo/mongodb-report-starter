# MongoDB Report Builder (Next.js)

Starter app: browse/search records, select up to 30, and generate a US Letter PDF with cover, contents list, sections, images/captions and page numbering. Image data is read from each record's `images[].Base64encoded` field.

## Requirements

- Node.js 20+ and MongoDB (local or Atlas)
- JPEG or PNG images (up to 8 MB per image)

## Start

```bash
npm install
cp .env.example .env.local
# Edit .env.local with your MongoDB URI and database name
npm run dev
```

Open http://localhost:3000.

## Seed sample records with images

Load `.env.local` into your shell (the script does not automatically read it). Example on macOS/Linux:

```bash
set -a; . ./.env.local; set +a
node scripts/seed.mjs ./your-photo.jpg ./your-chart.png
```

Or omit image paths to seed text-only records. On Windows PowerShell, set `$env:MONGODB_URI` and `$env:MONGODB_DB` before running `node scripts/seed.mjs`.

## Database shape

`{_id:ObjectId,title:string,description:string,content:string,category:string,createdAt:Date,images:[{Base64encoded:string,contentType?:string,caption?:string}]}`. `Base64encoded` may contain raw base64 data or a `data:image/...;base64,...` URI. If no content type is provided for raw base64, the app assumes JPEG.

## Routes

- `GET /api/records` lists the latest 200 records.
- `GET /api/images/:id` returns the first Base64encoded image for a record ID.
- `POST /api/generate-pdf` JSON `{ "ids": ["..."], "title": "..." }` returns a PDF.

## Important before production

This is a starter, **not a secured multi-user app**. Add authentication and record/image authorization to every route, rate limiting, pagination, upload validation, image resizing, and size/timeout limits appropriate to your deployment. The PDF endpoint currently loads images into memory. The contents page lists sections, not exact page numbers. PDFs are generated on demand and are not saved to MongoDB. The preview uses a browser PDF iframe.

## Customize

Edit `pdf/ReportDocument.tsx` for fixed report branding, section typography, cover, and footers. `components/ReportBuilder.tsx` controls selection and preview.

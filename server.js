import express from 'express';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { z } from 'zod';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = Number(process.env.PORT) || 4000;

async function readJson(fileName) {
  const filePath = path.join(rootDir, 'data', fileName);
  return JSON.parse(await readFile(filePath, 'utf8'));
}

app.use(express.static(path.join(rootDir, 'public')));
app.use(express.json());

app.get('/api/site', async (_req, res) => {
  try {
    const [brand, looks] = await Promise.all([readJson('brand.json'), readJson('looks.json')]);
    res.json({ brand, looks });
  } catch {
    res.status(500).json({ error: 'Мэдээлэл ачаалж чадсангүй. Дахин оролдоно уу.' });
  }
});

const LookId = z.string().regex(/^look-\d{2}$/);
const RELATED_COUNT = 4;

function findNeighbours(looks, index) {
  const previous = looks[(index - 1 + looks.length) % looks.length];
  const next = looks[(index + 1) % looks.length];
  const look = looks[index];
  const sameCategory = looks.filter((item) => item.id !== look.id && item.category === look.category);
  const others = looks.filter((item) => item.id !== look.id && item.category !== look.category);
  return { previous, next, related: [...sameCategory, ...others].slice(0, RELATED_COUNT) };
}

// Real assets only: tilt moves the original photo, gallery and spin frames are the brand's own photographs.
function publicPresentation(presentation, sources) {
  if (!presentation) return { tilt: false, gallery: [], spin: null };
  const gallery = (presentation.gallery ?? []).map((item) => ({ ...item, sourceUrl: sources[item.source]?.url ?? null }));
  return { tilt: presentation.tilt === true, gallery, spin: presentation.spin ?? null };
}

// Only verified material reaches the page: unconfirmed leads and research notes stay in the data file.
function publicStory(entry, sources, looks, researchSources = {}) {
  if (!entry) return null;
  const withSource = (detail) => ({ ...detail, sourceUrl: sources[detail.source]?.url ?? null });
  const caption = sources[entry.captionSource];
  return {
    originalCaption: entry.sameCaptionAs ? null : entry.originalCaption,
    sameCaptionAs: looks.find((look) => look.id === entry.sameCaptionAs) ?? null,
    captionUrl: caption?.url ?? null,
    captionDate: caption?.date ?? null,
    credits: entry.credits ?? {},
    details: entry.details.filter((detail) => detail.status === 'confirmed' || detail.status === 'observed').map(withSource),
    history: publicHistory(entry.history, researchSources),
    presentation: publicPresentation(entry.presentation, sources),
  };
}

// Researched background from open sources; every paragraph keeps the pages it came from.
function publicHistory(history, researchSources) {
  if (!history) return [];
  return history.map((item) => ({
    heading: item.heading,
    text: item.text,
    sources: item.sources.map((id) => researchSources[id]).filter(Boolean),
  }));
}

app.get('/api/looks/:id', async (req, res) => {
  const parsedId = LookId.safeParse(req.params.id);
  if (!parsedId.success) return res.status(404).json({ error: 'Ийм хувцас олдсонгүй.' });
  try {
    const [brand, looks, lookDetails] = await Promise.all([readJson('brand.json'), readJson('looks.json'), readJson('look-details.json')]);
    const index = looks.findIndex((look) => look.id === parsedId.data);
    if (index === -1) return res.status(404).json({ error: 'Ийм хувцас олдсонгүй.' });
    const story = publicStory(lookDetails.looks[parsedId.data], lookDetails.sources, looks, lookDetails.researchSources);
    res.json({ brand, look: looks[index], story, position: index + 1, total: looks.length, ...findNeighbours(looks, index) });
  } catch {
    res.status(500).json({ error: 'Мэдээлэл ачаалж чадсангүй. Дахин оролдоно уу.' });
  }
});

app.get('/looks/:id', (req, res) => {
  if (!LookId.safeParse(req.params.id).success) return res.redirect('/#collection');
  res.sendFile(path.join(rootDir, 'public', 'look.html'));
});

const OrderRequest = z.object({
  name: z.string().trim().min(1).max(80),
  phone: z.string().trim().regex(/^[0-9+\s-]{8,16}$/),
  lookIds: z.array(z.string().max(40)).min(1).max(20),
});

app.post('/api/order', (req, res) => {
  const parsed = OrderRequest.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Нэр, утасны дугаараа зөв оруулна уу.' });
  }
  res.json({ message: 'Захиалга хүлээн авлаа. Бид удахгүй холбогдоно.' });
});

const server = app.listen(port, () => {
  process.stdout.write(`Дөрвөн Арвайт: http://localhost:${port}\n`);
});

server.on('error', (error) => {
  if (error.code !== 'EADDRINUSE') throw error;
  process.stderr.write(`Port ${port} завгүй байна. Өөр port-оор ажиллуулна уу: PORT=4001 npm run dev\n`);
  process.exit(1);
});

import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import * as mupdf from 'mupdf';
import sharp from 'sharp';

const TARGET_WIDTH = 1240;
const MONTH_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

let cachedHash = null;
let cachedState = null;

/**
 * Parses PDF Info dates (`D:YYYYMMDDHHmmSS...`) or ISO-8601 XMP dates (`YYYY-MM-DD...`).
 */
function parsePdfDate(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();

  const pdfMatch = trimmed.match(/^(?:D:)?(\d{4})(\d{2})?(\d{2})?/);
  if (pdfMatch && !trimmed.includes('-')) {
    const year = Number(pdfMatch[1]);
    const month = Math.min(Math.max(Number(pdfMatch[2] || 1), 1), 12);
    const day = Math.min(Math.max(Number(pdfMatch[3] || 1), 1), 28);
    if (year >= 1990 && year <= 2100) {
      return new Date(Date.UTC(year, month - 1, day));
    }
  }

  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Math.min(Math.max(Number(isoMatch[2]), 1), 12);
    const day = Math.min(Math.max(Number(isoMatch[3] || 1), 1), 28);
    if (year >= 1990 && year <= 2100) {
      return new Date(Date.UTC(year, month - 1, day));
    }
  }

  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function extractXmpDate(pdfBuffer) {
  const latin = pdfBuffer.toString('latin1');
  const patterns = [
    /<xmp:ModifyDate>([^<]+)<\/xmp:ModifyDate>/i,
    /<xmp:CreateDate>([^<]+)<\/xmp:CreateDate>/i,
    /xmp:ModifyDate="([^"]+)"/i,
    /xmp:CreateDate="([^"]+)"/i,
  ];
  for (const pat of patterns) {
    const match = latin.match(pat);
    if (match?.[1]) {
      const date = parsePdfDate(match[1]);
      if (date) return date;
    }
  }
  return null;
}

function getGitFileDate(repoRoot, cvPath) {
  const relPath = path.relative(repoRoot, cvPath).split(path.sep).join('/');
  try {
    // If the user has an uncommitted local replacement, fall through to filesystem mtime
    const status = execFileSync('git', ['status', '--porcelain', '--', relPath], {
      cwd: repoRoot,
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (status) return null;

    const committed = execFileSync('git', ['log', '-1', '--format=%cI', '--', relPath], {
      cwd: repoRoot,
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return committed ? parsePdfDate(committed) : null;
  } catch {
    return null;
  }
}

function resolveCvDate(repoRoot, cvPath, pdfBuffer, doc) {
  // 1. Embedded PDF Info dictionary metadata (e.g., Typst `#set document(date: auto)`)
  const infoDate =
    parsePdfDate(doc.getMetaData('info:ModDate')) ||
    parsePdfDate(doc.getMetaData('info:CreationDate'));
  if (infoDate) return { date: infoDate, source: 'pdf-info' };

  // 2. Embedded XMP metadata stream
  const xmpDate = extractXmpDate(pdfBuffer);
  if (xmpDate) return { date: xmpDate, source: 'pdf-xmp' };

  // 3. Git commit date for public/docs/CV.pdf (CI-safe with fetch-depth: 0)
  const gitDate = getGitFileDate(repoRoot, cvPath);
  if (gitDate) return { date: gitDate, source: 'git' };

  // 4. Local filesystem mtime fallback for uncommitted previews
  const stat = fs.statSync(cvPath);
  return { date: stat.mtime, source: 'mtime' };
}

function formatMonthMeta(date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  return {
    isoMonth: `${year}-${month}`,
    label: MONTH_FORMATTER.format(date),
  };
}

/**
 * Generates crisp WebP preview image(s) and resolves the Last Updated date
 * directly from `public/docs/CV.pdf` (cached in memory by SHA-256 content hash).
 */
export async function getCvBuildState(repoRoot) {
  const cvPath = path.resolve(repoRoot, 'public/docs/CV.pdf');
  if (!fs.existsSync(cvPath)) {
    throw new Error(`CV PDF not found at ${cvPath}`);
  }

  const pdfBuffer = fs.readFileSync(cvPath);
  const hash = crypto.createHash('sha256').update(pdfBuffer).digest('hex');

  if (cachedHash === hash && cachedState) {
    return cachedState;
  }

  const doc = mupdf.Document.openDocument(pdfBuffer, 'application/pdf');
  const pageCount = doc.countPages();
  const pages = [];

  for (let i = 0; i < pageCount; i += 1) {
    const page = doc.loadPage(i);
    const [x0, , x1] = page.getBounds();
    const scale = TARGET_WIDTH / Math.max(x1 - x0, 1);
    const pixmap = page.toPixmap(
      mupdf.Matrix.scale(scale, scale),
      mupdf.ColorSpace.DeviceRGB,
      false,
      true
    );
    const pngBuffer = Buffer.from(pixmap.asPNG());
    const webpBuffer = await sharp(pngBuffer).webp({ quality: 84, effort: 5 }).toBuffer();
    const meta = await sharp(webpBuffer).metadata();

    const pageNumber = i + 1;
    const fileName = `images/generated/cv-page-${pageNumber}.webp`;
    pages.push({
      pageNumber,
      fileName,
      url: `/${fileName}`,
      width: meta.width || TARGET_WIDTH,
      height: meta.height || 1754,
      buffer: webpBuffer,
    });
  }

  const { date, source } = resolveCvDate(repoRoot, cvPath, pdfBuffer, doc);
  const updated = { ...formatMonthMeta(date), source };

  cachedHash = hash;
  cachedState = { hash, updated, pages };
  return cachedState;
}

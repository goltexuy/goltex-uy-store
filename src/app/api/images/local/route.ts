// ./src/app/api/images/local/route.ts
import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { requireAdminUser } from '../../../../lib/auth';

interface LocalImageEntry {
  url: string;
  folder: string;
  name: string;
}

function scanDirectory(basePublicDir: string, subDir: string, entries: LocalImageEntry[]) {
  const fullRoot = path.join(basePublicDir, subDir);
  if (!fs.existsSync(fullRoot)) return;

  const walk = (currentDir: string, relFolder: string) => {
    const dirents = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const d of dirents) {
      if (d.isDirectory()) {
        walk(path.join(currentDir, d.name), `${relFolder}/${d.name}`);
      } else if (/\.(webp|jpe?g|png|avif)$/i.test(d.name)) {
        entries.push({
          url: `/${relFolder}/${d.name}`,
          folder: relFolder,
          name: d.name,
        });
      }
    }
  };

  walk(fullRoot, subDir);
}

export async function GET() {
  try {
    const authError = await requireAdminUser();
    if (authError) return authError;

    const publicDir = path.join(process.cwd(), 'public');
    const entries: LocalImageEntry[] = [];
    scanDirectory(publicDir, 'nuevas', entries);
    scanDirectory(publicDir, 'images', entries);

    entries.sort((a, b) => a.url.localeCompare(b.url));
    return NextResponse.json({ ok: true, images: entries });
  } catch {
    return NextResponse.json(
      { ok: false, images: [], message: 'No se pudieron listar las imágenes locales.' },
      { status: 500 }
    );
  }
}

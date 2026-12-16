// ./src/app/api/upload/route.ts
import { NextResponse } from 'next/server';
import { requireAdminUser } from '../../../lib/auth';
import { hasValidImageMagicBytes, verifySameOrigin } from '../../../lib/rateLimit';
import { isS3Configured, uploadProductImage } from '../../../lib/s3';

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
]);

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(req: Request) {
  try {
    const originErr = verifySameOrigin(req);
    if (originErr) return originErr;

    const authError = await requireAdminUser();
    if (authError) return authError;

    if (!isS3Configured()) {
      return NextResponse.json(
        {
          ok: false,
          message:
            'Configurá S3_ENDPOINT, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY y S3_BUCKET en .env para subir imágenes.',
        },
        { status: 500 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, message: 'Seleccioná un archivo de imagen válido.' },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { ok: false, message: 'Formato no permitido. Usá JPG, PNG, WEBP o AVIF.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { ok: false, message: 'La imagen supera el límite de 5 MB.' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!hasValidImageMagicBytes(buffer, file.type)) {
      return NextResponse.json(
        { ok: false, message: 'El contenido del archivo no coincide con una imagen válida.' },
        { status: 400 }
      );
    }

    const { key, url } = await uploadProductImage({
      buffer,
      fileName: file.name,
      contentType: file.type,
    });

    return NextResponse.json({ ok: true, key, url });
  } catch (err) {
    console.error('[GOLTEX upload] Error al subir imagen:', err);
    return NextResponse.json(
      { ok: false, message: 'No pudimos subir la imagen al bucket S3.' },
      { status: 500 }
    );
  }
}

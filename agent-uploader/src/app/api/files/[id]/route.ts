import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { uploads } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { readFile } from 'fs/promises';
import { join } from 'path';

// GET /api/files/[id] - download a file
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const uploadRecord = await db.query.uploads.findFirst({
      where: eq(uploads.id, id),
    });

    if (!uploadRecord) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      );
    }

    // Check if file has expired
    if (new Date() > new Date(uploadRecord.expiresAt)) {
      return NextResponse.json(
        { error: 'File has expired' },
        { status: 410 }
      );
    }

    const uploadDir = join(/*turbopackIgnore: true*/ process.cwd(), 'uploads');
    const filePath = join(uploadDir, uploadRecord.filePath);

    try {
      const fileBuffer = await readFile(filePath);

      return new NextResponse(fileBuffer, {
        headers: {
          'Content-Type': uploadRecord.mimeType,
          'Content-Disposition': `attachment; filename="${uploadRecord.fileName}"`,
          'Content-Length': String(uploadRecord.fileSize),
        },
      });
    } catch {
      return NextResponse.json(
        { error: 'File not found on disk' },
        { status: 404 }
      );
    }
  } catch (error) {
    console.error('Error downloading file:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { keys, uploads } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { writeFile } from 'fs/promises';
import { mkdir } from 'fs/promises';
import { join } from 'path';
import { nanoid } from 'nanoid';
import { existsSync } from 'fs';

export async function POST(request: NextRequest) {
  try {
    const uploadKey = request.headers.get('x-upload-key');
    
    if (!uploadKey) {
      return NextResponse.json(
        { error: 'Missing upload key' },
        { status: 401 }
      );
    }

    // Find and validate key
    const keyRecord = await db.query.keys.findFirst({
      where: eq(keys.key, uploadKey),
    });

    if (!keyRecord) {
      return NextResponse.json(
        { error: 'Invalid upload key' },
        { status: 401 }
      );
    }

    if (!keyRecord.isActive) {
      return NextResponse.json(
        { error: 'Key is deactivated' },
        { status: 401 }
      );
    }

    if (keyRecord.usedAt) {
      return NextResponse.json(
        { error: 'Key has already been used' },
        { status: 401 }
      );
    }

    // Parse form data
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Calculate expiration
    const now = new Date();
    const expirationHours = keyRecord.expirationHours || 24;
    const expiresAt = new Date(now.getTime() + expirationHours * 60 * 60 * 1000);

    // Generate unique file name
    const fileId = nanoid();
    const fileName = file.name;
    const fileExt = fileName.split('.').pop() || '';
    const storedFileName = `${fileId}.${fileExt}`;

    // Ensure upload directory exists
    const uploadDir = join(/*turbopackIgnore: true*/ process.cwd(), 'uploads');
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Save file
    const filePath = join(uploadDir, storedFileName);
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(filePath, buffer);

    // Mark key as used
    await db
      .update(keys)
      .set({ usedAt: now, isActive: false })
      .where(eq(keys.id, keyRecord.id));

    // Create upload record
    const uploadId = nanoid();
    await db.insert(uploads).values({
      id: uploadId,
      fileName: file.name,
      filePath: storedFileName,
      fileSize: file.size,
      mimeType: file.type || 'application/octet-stream',
      userId: keyRecord.userId,
      uploadKey: nanoid(12),
      keyId: keyRecord.id,
      expiresAt,
      createdAt: now,
    });

    // Generate download URL
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const downloadUrl = `${appUrl}/api/files/${uploadId}`;

    return NextResponse.json({
      success: true,
      uploadId,
      downloadUrl,
      fileName: file.name,
      fileSize: file.size,
      expiresAt: expiresAt.toISOString(),
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

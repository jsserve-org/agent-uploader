import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { uploads } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { auth } from '@/lib/auth';

// GET /api/files - list user's uploads
export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userUploads = await db
      .select()
      .from(uploads)
      .where(eq(uploads.userId, session.user.id))
      .orderBy(desc(uploads.createdAt));

    // Filter expired uploads
    const now = new Date();
    const activeUploads = userUploads.filter(
      (upload) => new Date(upload.expiresAt) > now
    );

    return NextResponse.json(activeUploads);
  } catch (error) {
    console.error('Error fetching files:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

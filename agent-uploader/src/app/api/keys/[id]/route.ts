import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { keys } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { auth } from '@/lib/auth';

// DELETE /api/keys/[id] - delete a key
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const keyRecord = await db.query.keys.findFirst({
      where: eq(keys.id, id),
    });

    if (!keyRecord || keyRecord.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Key not found' },
        { status: 404 }
      );
    }

    await db.delete(keys).where(eq(keys.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting key:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PATCH /api/keys/[id] - toggle key active status
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { isActive } = body;

    const keyRecord = await db.query.keys.findFirst({
      where: eq(keys.id, id),
    });

    if (!keyRecord || keyRecord.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Key not found' },
        { status: 404 }
      );
    }

    const updated = await db
      .update(keys)
      .set({ isActive: isActive ?? keyRecord.isActive })
      .where(eq(keys.id, id))
      .returning();

    return NextResponse.json(updated[0]);
  } catch (error) {
    console.error('Error updating key:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

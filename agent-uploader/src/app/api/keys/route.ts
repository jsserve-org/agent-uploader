import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { keys } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import { auth } from '@/lib/auth';

// GET /api/keys - list all keys for the authenticated user
export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userKeys = await db
      .select()
      .from(keys)
      .where(eq(keys.userId, session.user.id))
      .orderBy(desc(keys.createdAt));

    return NextResponse.json(userKeys);
  } catch (error) {
    console.error('Error fetching keys:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/keys - create a new key
export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, expirationHours } = body;

    if (!name) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      );
    }

    const key = nanoid(32);
    const newKey = await db
      .insert(keys)
      .values({
        id: nanoid(),
        name,
        key,
        userId: session.user.id,
        expirationHours: expirationHours ? parseInt(expirationHours) : null,
        isActive: true,
        createdAt: new Date(),
      })
      .returning();

    return NextResponse.json(newKey[0]);
  } catch (error) {
    console.error('Error creating key:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

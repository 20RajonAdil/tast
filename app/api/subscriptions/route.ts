import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

async function requireUserId() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id as string | undefined;
  return userId ?? null;
}

export async function GET() {
  const userId = await requireUserId();
  if (!userId) return NextResponse.json({ error: true, code: 'UNAUTHENTICATED', message: 'Sign in to view subscriptions.' }, { status: 401 });

  const subscriptions = await prisma.subscription.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ items: subscriptions });
}

export async function POST(req: NextRequest) {
  const userId = await requireUserId();
  if (!userId) return NextResponse.json({ error: true, code: 'UNAUTHENTICATED', message: 'Sign in to subscribe.' }, { status: 401 });

  const body = await req.json();
  const { channelId, channelTitle, channelThumbnail } = body ?? {};
  if (!channelId || !channelTitle) {
    return NextResponse.json({ error: true, code: 'INVALID_REQUEST', message: 'channelId and channelTitle are required.' }, { status: 400 });
  }

  const subscription = await prisma.subscription.upsert({
    where: { userId_channelId: { userId, channelId } },
    update: {},
    create: { userId, channelId, channelTitle, channelThumbnail },
  });
  return NextResponse.json(subscription, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const userId = await requireUserId();
  if (!userId) return NextResponse.json({ error: true, code: 'UNAUTHENTICATED', message: 'Sign in to manage subscriptions.' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const channelId = searchParams.get('channelId');
  if (!channelId) {
    return NextResponse.json({ error: true, code: 'INVALID_REQUEST', message: 'channelId is required.' }, { status: 400 });
  }

  await prisma.subscription.deleteMany({ where: { userId, channelId } });
  return NextResponse.json({ ok: true });
}

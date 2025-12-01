import { NextResponse } from 'next/server';
import { listPhotos, updatePhotoMetadata } from '@/lib/googleDrive';

export async function GET() {
  try {
    const photos = await listPhotos();
    return NextResponse.json(photos);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch photos' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const { id, customDate, caption } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'Missing file ID' }, { status: 400 });
    }

    const success = await updatePhotoMetadata(id, { customDate, caption });
    if (success) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ error: 'Failed to update metadata' }, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}

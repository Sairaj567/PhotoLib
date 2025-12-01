import { NextRequest, NextResponse } from 'next/server';
import { getFileStream } from '@/lib/googleDrive';
import { Readable } from 'stream';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const fileId = searchParams.get('id');

  if (!fileId) {
    return new NextResponse('Missing file ID', { status: 400 });
  }

  try {
    const stream = await getFileStream(fileId);
    
    // Create a ReadableStream from the node stream
    const readable = new ReadableStream({
      start(controller) {
        (stream as unknown as Readable).on('data', (chunk) => controller.enqueue(chunk));
        (stream as unknown as Readable).on('end', () => controller.close());
        (stream as unknown as Readable).on('error', (err) => controller.error(err));
      },
    });

    return new NextResponse(readable, {
      headers: {
        'Content-Type': 'image/jpeg', // Assuming JPEGs for simplicity, or we could fetch metadata to get mimeType
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    console.error('Error serving image:', error);
    return new NextResponse('Error serving image', { status: 500 });
  }
}

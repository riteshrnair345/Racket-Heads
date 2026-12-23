import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';

const BLOB_TOKEN = process.env.BLOB_READ_WRITE_TOKEN;

// Tells the dashboard whether big uploads can go straight to file storage (Vercel Blob).
// Without it, uploads go through the server, which takes 4.5 MB at most.
export async function GET(): Promise<NextResponse> {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({ ready: Boolean(BLOB_TOKEN) });
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = (await request.json()) as HandleUploadBody;

    const jsonResponse = await handleUpload({
      token: BLOB_TOKEN,
      body,
      request,
      onBeforeGenerateToken: async () => {
        if (!(await isAdminAuthenticated())) {
          throw new Error('Unauthorized');
        }
        return {
          maximumSizeInBytes: 500 * 1024 * 1024, // Up to 500 MB
          addRandomSuffix: true,
        };
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error: any) {
    if (error?.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error("Vercel Blob token generation error:", error);
    return NextResponse.json(
      { error: error?.message || "Token generation failed" },
      { status: 400 },
    );
  }
}

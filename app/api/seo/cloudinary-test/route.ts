import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { cloudinary, configureCloudinary } from '@/lib/cloudinary';

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    await configureCloudinary();
    const result = await cloudinary.api.ping();
    if (result?.status !== 'ok') {
      console.error('Cloudinary connection test returned an unexpected response:', result);
      return NextResponse.json({ error: 'Cloudinary did not confirm the connection. Check the server logs.' }, { status: 502 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Cloudinary connection test failed:', error);
    const message = error instanceof Error ? error.message : 'Cloudinary connection failed';
    const status = message.startsWith('Cloudinary credentials are incomplete') ? 503 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}

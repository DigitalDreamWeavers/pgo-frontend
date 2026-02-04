import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const lat = searchParams.get('lat');
    const lon = searchParams.get('lon');
    const format = searchParams.get('format') || 'json';
    const zoom = searchParams.get('zoom') || '10';
    const addressdetails = searchParams.get('addressdetails') || '1';

    if (!lat || !lon) {
        return NextResponse.json({ error: 'Latitude and longitude are required' }, { status: 400 });
    }

    try {
        const url = `https://nominatim.openstreetmap.org/reverse?format=${format}&lat=${lat}&lon=${lon}&zoom=${zoom}&addressdetails=${addressdetails}`;

        const response = await fetch(url, {
            headers: {
                // Nominatim requires a valid User-Agent
                'User-Agent': 'PGO-Tarlac-App (contact@tarlac.ph)',
                'Accept-Language': 'en-US,en;q=0.9',
            },
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Nominatim API error:', response.status, errorText);
            return NextResponse.json({ error: 'Failed to fetch location data from Nominatim' }, { status: response.status });
        }

        const data = await response.json();
        return NextResponse.json(data);
    } catch (error) {
        console.error('Error proxying Nominatim request:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

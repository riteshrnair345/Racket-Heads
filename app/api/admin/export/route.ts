import { NextResponse } from 'next/server';
import { getPlayers } from '@/lib/db';
import JSZip from 'jszip';
import { requireAdmin } from '@/lib/admin-auth';

export async function GET(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { searchParams } = new URL(request.url);
  const eventId = searchParams.get('eventId');

  if (!eventId) {
    return NextResponse.json({ success: false, error: 'Missing eventId' }, { status: 400 });
  }

  try {
    const allPlayers = await getPlayers();
    
    // Filter players who are registered for this specific event
    const players = allPlayers.filter(p => p.registrations?.some(r => r.eventId === eventId));

    const zip = new JSZip();
    
    // 1. Define the CSV header
    const headers = ['Name', 'Phone Number', 'Age', 'Gender', 'Proficiency', 'Duration', 'Heard From', 'Registration Date', 'Image Filename', 'QR Code URL', 'Check-in Status'];
    
    // Map players to CSV rows and fetch their QR codes
    const qrcodeFolder = zip.folder("qrcodes");
    
    const rows = await Promise.all(players.map(async (player) => {
      // Create a clean filename for the user: RHK_[name of the player]
      const cleanName = player.name.replace(/\s+/g, '_');
      const filename = `RHK_${cleanName}.png`;
      
      const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(player.qrId)}`;
      
      try {
        // Fetch the image
        const imgRes = await fetch(qrCodeUrl);
        const arrayBuffer = await imgRes.arrayBuffer();
        
        // Add the image to the zip folder
        if (qrcodeFolder) {
          qrcodeFolder.file(filename, arrayBuffer);
        }
      } catch (err) {
        console.error(`Failed to fetch QR for ${player.name}:`, err);
      }
      
      let formattedPhone = (player.phone || '').trim().replace(/\s+/g, '');
      if (!formattedPhone.startsWith('+')) {
        if (formattedPhone.startsWith('91') && formattedPhone.length > 10) {
          formattedPhone = '+' + formattedPhone;
        } else {
          formattedPhone = '+91' + formattedPhone;
        }
      }

      const registration = player.registrations.find(r => r.eventId === eventId);
      const status = registration ? registration.checkInStatus : 'Unknown';

      return [
        `"${player.name.replace(/"/g, '""')}"`,
        `"${formattedPhone}"`,
        `"${player.age || ''}"`,
        `"${player.gender || ''}"`,
        `"${player.proficiency}"`,
        `"${player.duration}"`,
        `"${player.heardFrom}"`,
        `"${new Date(player.firstSeen).toLocaleString()}"`,
        `"${filename}"`,
        `"${qrCodeUrl}"`,
        `"${status}"`
      ].join(',');
    }));
    
    const csvContent = [headers.join(','), ...rows].join('\n');
    zip.file(`racketheads_event_${eventId}_export.csv`, csvContent);
    
    // Generate the zip file buffer
    const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });
    
    return new NextResponse(zipBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="racketheads_export_${eventId}.zip"`
      }
    });

  } catch (error) {
    console.error('Failed to generate Export ZIP:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}

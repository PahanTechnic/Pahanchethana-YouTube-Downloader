import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

export async function POST(request) {
  try {
    const { url } = await request.json();
    
    // Use yt-dlp to fetch video info
    const { stdout } = await execPromise(
      `yt-dlp --dump-json "${url}"`
    );
    
    const info = JSON.parse(stdout);
    
    return Response.json({
      title: info.title,
      channel: info.uploader,
      thumbnail: info.thumbnail,
      duration: formatDuration(info.duration),
      formats: extractFormats(info.formats),
      fileSize: estimateSize(info.filesize)
    });
  } catch (error) {
    return Response.json({ error: 'Failed to fetch video info' }, { status: 500 });
  }
}

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function extractFormats(formats) {
  const qualities = ['144p', '240p', '360p', '480p', '720p', '1080p', '1440p', '4k'];
  return qualities.filter(q => 
    formats.some(f => f.format_note === q)
  );
}
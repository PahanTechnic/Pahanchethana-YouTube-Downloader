import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import { createReadStream, unlinkSync, existsSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';

const execPromise = promisify(exec);

export async function POST(request) {
  let downloadedFile = null;
  
  try {
    const { videoId, type, quality } = await request.json();
    const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;
    
    console.log(`Downloading: ${videoUrl}, Type: ${type}, Quality: ${quality}`);
    
    // Create temp file path
    const timestamp = Date.now();
    const tempDir = tmpdir();
    const basePath = join(tempDir, `video_${timestamp}`);
    
    let command;
    let expectedExt;
    
    if (type === 'mp3') {
      // MP3 download with audio extraction
      command = `yt-dlp -x --audio-format mp3 --audio-quality 0 -o "${basePath}.%(ext)s" "${videoUrl}"`;
      expectedExt = 'mp3';
    } else {
      // MP4 download with specific quality
      const formatString = getFormatString(quality);
      command = `yt-dlp -f "${formatString}" -o "${basePath}.%(ext)s" "${videoUrl}"`;
      expectedExt = 'mp4';
    }
    
    console.log('Running command:', command);
    
    // Execute yt-dlp command
    const { stdout, stderr } = await execPromise(command, {
      maxBuffer: 1024 * 1024 * 100 // 100MB buffer
    });
    
    if (stderr) {
      console.log('yt-dlp stderr:', stderr);
    }
    
    console.log('yt-dlp stdout:', stdout);
    
    // Find the downloaded file (check multiple possible extensions)
    const possibleExtensions = type === 'mp3' ? ['mp3'] : ['mp4', 'webm', 'mkv'];
    
    for (const ext of possibleExtensions) {
      const filePath = `${basePath}.${ext}`;
      if (existsSync(filePath)) {
        downloadedFile = filePath;
        expectedExt = ext;
        break;
      }
    }
    
    if (!downloadedFile || !existsSync(downloadedFile)) {
      throw new Error('Downloaded file not found. Check yt-dlp output.');
    }
    
    console.log('Download completed:', downloadedFile);
    
    // Get video title for filename
    const infoCommand = `yt-dlp --get-title "${videoUrl}"`;
    let title = 'video';
    try {
      const { stdout: titleStdout } = await execPromise(infoCommand);
      title = titleStdout.trim();
    } catch (err) {
      console.log('Could not get title, using default');
    }
    
    const cleanTitle = title.replace(/[^a-z0-9]/gi, '_').substring(0, 50);
    const filename = type === 'mp3' 
      ? `${cleanTitle}.mp3` 
      : `${cleanTitle}_${quality}.${expectedExt}`;
    
    // Read file and create stream
    const fileStream = createReadStream(downloadedFile);
    
    // Convert to Web ReadableStream
    const webStream = new ReadableStream({
      start(controller) {
        fileStream.on('data', (chunk) => {
          controller.enqueue(new Uint8Array(chunk));
        });
        fileStream.on('end', () => {
          controller.close();
          // Cleanup temp file after streaming
          setTimeout(() => {
            try {
              if (existsSync(downloadedFile)) {
                unlinkSync(downloadedFile);
                console.log('Temp file deleted:', downloadedFile);
              }
            } catch (err) {
              console.error('Failed to delete temp file:', err);
            }
          }, 1000);
        });
        fileStream.on('error', (err) => {
          controller.error(err);
          console.error('Stream error:', err);
        });
      }
    });
    
    return new NextResponse(webStream, {
      headers: {
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Type': type === 'mp3' ? 'audio/mpeg' : `video/${expectedExt}`,
        'Cache-Control': 'no-cache',
      },
    });
    
  } catch (error) {
    console.error('Download error:', error);
    console.error('Error details:', error.message);
    
    // Cleanup on error
    if (downloadedFile && existsSync(downloadedFile)) {
      try {
        unlinkSync(downloadedFile);
      } catch {}
    }
    
    return NextResponse.json({ 
      error: `Download failed: ${error.message}. Make sure yt-dlp is installed and accessible from command line.` 
    }, { status: 500 });
  }
}

// Helper function to get the best format string for quality
function getFormatString(quality) {
  const qualityMap = {
    '144p': 'bestvideo[height<=144]+bestaudio/best[height<=144]',
    '240p': 'bestvideo[height<=240]+bestaudio/best[height<=240]',
    '360p': 'bestvideo[height<=360]+bestaudio/best[height<=360]',
    '480p': 'bestvideo[height<=480]+bestaudio/best[height<=480]',
    '720p': 'bestvideo[height<=720]+bestaudio/best[height<=720]',
    '1080p': 'bestvideo[height<=1080]+bestaudio/best[height<=1080]',
    '1440p': 'bestvideo[height<=1440]+bestaudio/best[height<=1440]',
    '4k': 'bestvideo[height<=2160]+bestaudio/best[height<=2160]'
  };
  
  return qualityMap[quality] || 'bestvideo+bestaudio/best';
}

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 300; // 5 minutes
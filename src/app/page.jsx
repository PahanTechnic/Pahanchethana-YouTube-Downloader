'use client';

import React, { useState, useEffect } from 'react';
import { Download, Video, Music, Loader2, Copy, RotateCcw, AlertCircle, CheckCircle2, Clock, User } from 'lucide-react';

// Loader Component
const LoaderSpinner = () => (
  <div className="flex items-center justify-center">
    <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
  </div>
);

// Toast Notification
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg animate-slide-in ${
      type === 'success' ? 'bg-emerald-500/90' : 'bg-red-500/90'
    }`}>
      {type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
      <span className="text-white font-medium">{message}</span>
    </div>
  );
};

// Video Card Component
const VideoCard = ({ videoInfo, onDownload, isDownloading, downloadType }) => {
  const [selectedQuality, setSelectedQuality] = useState('');

  useEffect(() => {
    if (videoInfo.formats && videoInfo.formats.length > 0) {
      // Default to 720p if available, otherwise first format
      const preferred = videoInfo.formats.find(f => f === '720p') || videoInfo.formats[0];
      setSelectedQuality(preferred);
    }
  }, [videoInfo.formats]);

  return (
    <div className="w-full max-w-2xl mx-auto animate-fade-in">
      <div className="bg-gray-800/50 backdrop-blur-lg rounded-2xl shadow-2xl border border-gray-700/50 overflow-hidden">
        <div className="relative">
          <img 
            src={videoInfo.thumbnail} 
            alt={videoInfo.title}
            className="w-full h-64 object-cover"
            onError={(e) => {
              e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23374151" width="400" height="300"/%3E%3Ctext fill="%239CA3AF" x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-size="20"%3ENo Thumbnail%3C/text%3E%3C/svg%3E';
            }}
          />
          <div className="absolute bottom-2 right-2 bg-black/80 px-2 py-1 rounded text-sm text-white flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {videoInfo.duration}
          </div>
        </div>
        
        <div className="p-6 space-y-4">
          <div>
            <h2 className="text-xl font-bold text-white mb-2 line-clamp-2">{videoInfo.title}</h2>
            <p className="text-gray-400 text-sm flex items-center gap-2">
              <User className="w-4 h-4" />
              {videoInfo.channel}
            </p>
          </div>

          <div className="space-y-3">
            <label className="block">
              <span className="text-gray-300 text-sm font-medium mb-2 block">Select Quality</span>
              <select 
                value={selectedQuality}
                onChange={(e) => setSelectedQuality(e.target.value)}
                disabled={isDownloading}
                className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {videoInfo.formats.map((quality) => (
                  <option key={quality} value={quality}>{quality}</option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => onDownload('mp4', selectedQuality)}
                disabled={isDownloading}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all transform hover:scale-105 active:scale-95 shadow-lg disabled:transform-none"
              >
                {isDownloading && downloadType === 'mp4' ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Video className="w-5 h-5" />
                )}
                {isDownloading && downloadType === 'mp4' ? 'Downloading...' : 'Download MP4'}
              </button>

              <button
                onClick={() => onDownload('mp3', selectedQuality)}
                disabled={isDownloading}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-purple-500 hover:bg-purple-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all transform hover:scale-105 active:scale-95 shadow-lg disabled:transform-none"
              >
                {isDownloading && downloadType === 'mp3' ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Music className="w-5 h-5" />
                )}
                {isDownloading && downloadType === 'mp3' ? 'Converting...' : 'Download MP3'}
              </button>
            </div>

            {videoInfo.fileSize && (
              <p className="text-center text-gray-400 text-sm">
                Estimated size: {videoInfo.fileSize}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Download History Component
const DownloadHistory = ({ history, onClear }) => {
  if (!history || history.length === 0) return null;

  return (
    <div className="w-full max-w-2xl mx-auto mt-8 animate-fade-in">
      <div className="bg-gray-800/50 backdrop-blur-lg rounded-2xl shadow-2xl border border-gray-700/50 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">Recent Downloads</h3>
          <button
            onClick={onClear}
            className="text-gray-400 hover:text-red-400 text-sm transition-colors"
          >
            Clear History
          </button>
        </div>
        <div className="space-y-2">
          {history.slice(0, 5).map((item, index) => (
            <div key={index} className="flex items-start gap-3 p-3 bg-gray-700/30 rounded-lg hover:bg-gray-700/50 transition-colors">
              <Download className="w-4 h-4 text-emerald-400 mt-1 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">{item.title}</p>
                <p className="text-gray-500 text-xs">{new Date(item.date).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Helper function to extract video ID
const extractVideoId = (url) => {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /^([a-zA-Z0-9_-]{11})$/
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
};

// Main App Component
export default function YouTubeDownloader() {
  const [url, setUrl] = useState('');
  const [videoInfo, setVideoInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadType, setDownloadType] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [downloadHistory, setDownloadHistory] = useState([]);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('downloadHistory');
      if (saved) {
        setDownloadHistory(JSON.parse(saved));
      }
    } catch (err) {
      console.error('Failed to load history:', err);
    }
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const closeToast = () => {
    setToast(null);
  };

  const validateYouTubeUrl = (url) => {
    return extractVideoId(url) !== null;
  };

  const fetchVideoInfo = async () => {
    if (!url.trim()) {
      setError('Please enter a YouTube URL');
      showToast('Please enter a URL', 'error');
      return;
    }

    if (!validateYouTubeUrl(url)) {
      setError('Please enter a valid YouTube URL (e.g., https://www.youtube.com/watch?v=...)');
      showToast('Invalid YouTube URL', 'error');
      return;
    }

    setIsLoading(true);
    setError('');
    setVideoInfo(null);

    try {
      const videoId = extractVideoId(url);
      
      // Use YouTube oEmbed API for basic info
      const response = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`);
      
      if (!response.ok) {
        throw new Error('Video not found or unavailable');
      }
      
      const data = await response.json();
      
      // Construct video info
      const mockData = {
        videoId: videoId,
        title: data.title,
        channel: data.author_name,
        thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
        duration: 'N/A', // Would need yt-dlp for accurate duration
        formats: ['144p', '360p', '480p', '720p', '1080p'],
        fileSize: '~50 MB'
      };

      setVideoInfo(mockData);
      showToast('Video information loaded!', 'success');
      
    } catch (err) {
      setError(err.message || 'Failed to fetch video information. Please check the URL and try again.');
      showToast('Failed to fetch video', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async (type, quality) => {
    setIsDownloading(true);
    setDownloadType(type);
    
    try {
      // Add to download history
      const newHistoryItem = {
        url: url,
        title: videoInfo.title,
        type: type,
        quality: quality,
        date: new Date().toISOString()
      };
      
      const updatedHistory = [newHistoryItem, ...downloadHistory].slice(0, 10);
      setDownloadHistory(updatedHistory);
      localStorage.setItem('downloadHistory', JSON.stringify(updatedHistory));
      
      showToast(`Preparing ${type.toUpperCase()} download (${quality})...`, 'success');
      
      const videoId = videoInfo.videoId;
      const filename = `${videoInfo.title.replace(/[^a-z0-9]/gi, '_').substring(0, 50)}_${quality}.${type}`;
      
      // Call your backend API
      const response = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          url: url, 
          videoId: videoId,
          type: type, 
          quality: quality 
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Download failed');
      }
      
      // Get the file blob
      const blob = await response.blob();
      
      // Create download URL
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      
      // Cleanup
      setTimeout(() => {
        window.URL.revokeObjectURL(downloadUrl);
        document.body.removeChild(a);
      }, 100);
      
      showToast('Download completed successfully!', 'success');
      
    } catch (err) {
      console.error('Download error:', err);
      showToast(err.message || 'Download failed. Make sure backend API is running.', 'error');
    } finally {
      setIsDownloading(false);
      setDownloadType('');
    }
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(url);
    showToast('URL copied to clipboard!', 'success');
  };

  const handleReset = () => {
    setUrl('');
    setVideoInfo(null);
    setError('');
  };

  const clearHistory = () => {
    setDownloadHistory([]);
    localStorage.removeItem('downloadHistory');
    showToast('History cleared!', 'success');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white font-sans">
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        
        * {
          font-family: 'Inter', sans-serif;
        }
        
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes slide-in {
          from {
            opacity: 0;
            transform: translateX(100px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
        
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }

        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>

      {toast && <Toast message={toast.message} type={toast.type} onClose={closeToast} />}

      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12 animate-fade-in">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Download className="w-12 h-12 text-emerald-400" />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent">
              YouTube Downloader
            </h1>
          </div>
          <p className="text-gray-400 text-lg">Download your favorite YouTube videos in MP4 or MP3 format</p>
        </div>

        <div className="max-w-3xl mx-auto space-y-8">
          <div className="bg-gray-800/50 backdrop-blur-lg rounded-2xl shadow-2xl border border-gray-700/50 p-8 animate-fade-in">
            <div className="space-y-4">
              <div className="relative">
                <input
                  type="text"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    setError('');
                  }}
                  onKeyPress={(e) => e.key === 'Enter' && fetchVideoInfo()}
                  placeholder="Paste YouTube video URL here... (e.g., https://www.youtube.com/watch?v=dQw4w9WgXcQ)"
                  className="w-full px-6 py-4 pr-12 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all text-lg"
                />
                {url && (
                  <button
                    onClick={handleCopyUrl}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-emerald-400 transition-colors"
                    title="Copy URL"
                  >
                    <Copy className="w-5 h-5" />
                  </button>
                )}
              </div>

              {error && (
                <div className="flex items-center gap-2 px-4 py-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 animate-fade-in">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={fetchVideoInfo}
                  disabled={isLoading || !url.trim()}
                  className="flex-1 flex items-center justify-center gap-2 px-8 py-4 bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all transform hover:scale-105 active:scale-95 shadow-lg text-lg disabled:transform-none"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      Fetching...
                    </>
                  ) : (
                    <>
                      <Download className="w-6 h-6" />
                      Fetch Video
                    </>
                  )}
                </button>

                {(url || videoInfo) && (
                  <button
                    onClick={handleReset}
                    disabled={isLoading}
                    className="px-6 py-4 bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 text-white font-semibold rounded-lg transition-all transform hover:scale-105 active:scale-95"
                    title="Reset"
                  >
                    <RotateCcw className="w-6 h-6" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {isLoading && (
            <div className="flex flex-col items-center gap-4 py-12 animate-fade-in">
              <LoaderSpinner />
              <p className="text-gray-400 text-lg">Fetching video information...</p>
            </div>
          )}

          {videoInfo && !isLoading && (
            <VideoCard 
              videoInfo={videoInfo} 
              onDownload={handleDownload}
              isDownloading={isDownloading}
              downloadType={downloadType}
            />
          )}

          <DownloadHistory 
            history={downloadHistory} 
            onClear={clearHistory}
          />
        </div>

        <footer className="text-center mt-16 py-8 border-t border-gray-800">
          <p className="text-gray-500">
            © 2025 YouTube Downloader by <span className="text-emerald-400 font-semibold">Your Name</span>
          </p>
          <p className="text-gray-600 text-sm mt-2">
            For personal use only. Respect copyright laws.
          </p>
          <p className="text-gray-700 text-xs mt-3">
            Note: This is a demo version. Connect to backend API for full download functionality.
          </p>
        </footer>
      </div>
    </div>
  );
}
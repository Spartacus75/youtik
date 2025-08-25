from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, HttpUrl
import yt_dlp
import asyncio
import uuid
import os
import json
from typing import Dict, List, Optional
from datetime import datetime
import httpx

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DOWNLOAD_DIR = "/app/downloads"
TEMP_DIR = "/app/temp"
os.makedirs(DOWNLOAD_DIR, exist_ok=True)
os.makedirs(TEMP_DIR, exist_ok=True)

downloads: Dict[str, dict] = {}
active_downloads = 0
MAX_CONCURRENT_DOWNLOADS = 10

class VideoRequest(BaseModel):
    url: str

class VideoInfo(BaseModel):
    id: str
    title: str
    thumbnail: str
    duration: int
    uploader: str
    view_count: Optional[int]
    description: Optional[str]

class DownloadStatus(BaseModel):
    id: str
    status: str
    progress: float
    speed: Optional[str]
    eta: Optional[int]
    filename: Optional[str]
    error: Optional[str]

def progress_hook(d, download_id):
    if d['status'] == 'downloading':
        downloads[download_id].update({
            'status': 'downloading',
            'progress': d.get('downloaded_bytes', 0) / d.get('total_bytes', 1) * 100 if d.get('total_bytes') else 0,
            'speed': d.get('speed_str', 'N/A'),
            'eta': d.get('eta', 0)
        })
    elif d['status'] == 'finished':
        downloads[download_id].update({
            'status': 'processing',
            'progress': 100
        })

@app.post("/api/video-info")
async def get_video_info(request: VideoRequest):
    ydl_opts = {
        'quiet': True,
        'no_warnings': True,
        'extract_flat': False,
    }
    
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(request.url, download=False)
            
            return VideoInfo(
                id=info.get('id', str(uuid.uuid4())),
                title=info.get('title', 'Unknown'),
                thumbnail=info.get('thumbnail', ''),
                duration=info.get('duration', 0),
                uploader=info.get('uploader', 'Unknown'),
                view_count=info.get('view_count'),
                description=info.get('description')
            )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/download")
async def download_video(request: VideoRequest, background_tasks: BackgroundTasks):
    global active_downloads
    
    if active_downloads >= MAX_CONCURRENT_DOWNLOADS:
        raise HTTPException(status_code=429, detail="Maximum concurrent downloads reached")
    
    download_id = str(uuid.uuid4())
    
    downloads[download_id] = {
        'id': download_id,
        'status': 'pending',
        'progress': 0,
        'speed': None,
        'eta': None,
        'filename': None,
        'error': None,
        'url': request.url
    }
    
    background_tasks.add_task(process_download, download_id, request.url)
    active_downloads += 1
    
    return {"download_id": download_id}

async def process_download(download_id: str, url: str):
    global active_downloads
    
    output_path = os.path.join(DOWNLOAD_DIR, f"{download_id}_%(title)s.%(ext)s")
    
    ydl_opts = {
        'format': 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best',
        'outtmpl': output_path,
        'progress_hooks': [lambda d: progress_hook(d, download_id)],
        'quiet': True,
        'no_warnings': True,
        'merge_output_format': 'mp4',
    }
    
    try:
        downloads[download_id]['status'] = 'downloading'
        
        # Run yt-dlp in a thread pool to avoid blocking the async event loop
        loop = asyncio.get_event_loop()
        await loop.run_in_executor(None, download_with_ytdlp, ydl_opts, url, download_id)
        
    except Exception as e:
        downloads[download_id].update({
            'status': 'error',
            'error': str(e)
        })
    finally:
        active_downloads -= 1

def download_with_ytdlp(ydl_opts, url, download_id):
    """Synchronous function to run yt-dlp download"""
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=True)
            filename = ydl.prepare_filename(info)
            
            if not filename.endswith('.mp4'):
                filename = filename.rsplit('.', 1)[0] + '.mp4'
            
            downloads[download_id].update({
                'status': 'completed',
                'progress': 100,
                'filename': os.path.basename(filename)
            })
    except Exception as e:
        downloads[download_id].update({
            'status': 'error',
            'error': str(e)
        })

@app.get("/api/download/{download_id}/status")
async def get_download_status(download_id: str):
    if download_id not in downloads:
        raise HTTPException(status_code=404, detail="Download not found")
    
    return DownloadStatus(**downloads[download_id])

@app.get("/api/download/{download_id}/file")
async def get_download_file(download_id: str):
    if download_id not in downloads:
        raise HTTPException(status_code=404, detail="Download not found")
    
    download = downloads[download_id]
    
    if download['status'] != 'completed':
        raise HTTPException(status_code=400, detail="Download not completed")
    
    if not download['filename']:
        raise HTTPException(status_code=404, detail="File not found")
    
    file_path = os.path.join(DOWNLOAD_DIR, download['filename'])
    
    if not os.path.exists(file_path):
        files = [f for f in os.listdir(DOWNLOAD_DIR) if f.startswith(download_id)]
        if files:
            file_path = os.path.join(DOWNLOAD_DIR, files[0])
        else:
            raise HTTPException(status_code=404, detail="File not found on disk")
    
    return FileResponse(
        file_path,
        media_type='video/mp4',
        filename=download['filename']
    )

@app.get("/api/downloads")
async def list_downloads():
    return list(downloads.values())

@app.delete("/api/download/{download_id}")
async def cancel_download(download_id: str):
    if download_id not in downloads:
        raise HTTPException(status_code=404, detail="Download not found")
    
    downloads[download_id]['status'] = 'cancelled'
    return {"message": "Download cancelled"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
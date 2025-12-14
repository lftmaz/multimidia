

'use client'; 

import React, { useRef, useState, useEffect, useCallback } from "react";
import { videos } from "../data/videoList"; 

const formatTime = (time) => {
  if (isNaN(time)) return "00:00";
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
    2,
    "0"
  )}`;
};


const ControlButton = ({ onClick, children, disabled = false, title = "" }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className={`
            bg-gray-800 hover:bg-gray-700 text-white font-semibold py-2 px-3 rounded-md transition-colors 
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            text-sm flex items-center
        `}
        title={title}
    >
        {children}
    </button>
);


export default function VideoPlayer() {
  const videoRef = useRef(null);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [controlsVisible, setControlsVisible] = useState(true);

  const currentVideo = videos[currentVideoIndex];

  
  const loadAndPlayVideo = useCallback((index) => {
    setCurrentVideoIndex(index);
    if(videoRef.current) {
        setCurrentTime(0);
        setDuration(0);
        videoRef.current.load(); 
    }
  }, []);
    
  const togglePlayPause = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(error => {
          console.error("Autoplay falhou:", error);
      });
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    setCurrentTime(videoRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    if(videoRef.current.duration) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (event) => {
    const newTime = parseFloat(event.target.value);
    videoRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const skipTime = (seconds) => {
    const newTime = Math.max(0, Math.min(duration, videoRef.current.currentTime + seconds));
    videoRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const playNextVideo = useCallback(() => {
    const nextIndex = (currentVideoIndex + 1);
    if (nextIndex < videos.length) {
        loadAndPlayVideo(nextIndex);
    }
  }, [currentVideoIndex, loadAndPlayVideo]);

  const playPrevVideo = () => {
    const prevIndex = (currentVideoIndex - 1);
    if (prevIndex >= 0) {
        loadAndPlayVideo(prevIndex);
    }
  };
  const handleVideoEnd = useCallback(() => {
    if (currentVideoIndex < videos.length - 1) {

      playNextVideo();
    } else {
      loadAndPlayVideo(0); 
    }
  }, [currentVideoIndex, playNextVideo, loadAndPlayVideo]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
            setIsPlaying(false);
        });
    }
  }, [currentVideoIndex]);
  
  let hideControlsTimeout = useRef(null);
  const handleMouseMove = () => {
    setControlsVisible(true);
    clearTimeout(hideControlsTimeout.current);
    hideControlsTimeout.current = setTimeout(() => {
      setControlsVisible(false);
    }, 3000); 
  };
  
  useEffect(() => {
      return () => clearTimeout(hideControlsTimeout.current);
  }, []);


  return (
    <div 
        className="max-w-4xl mx-auto bg-black p-0 shadow-2xl rounded-lg mb-8"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setControlsVisible(false)}
    >
        <h2 className="text-white text-center pt-2 text-lg font-bold">
            {currentVideo.title}
        </h2>

      <div className="relative w-full aspect-video bg-black">
        <video
          ref={videoRef}
          src={currentVideo.url}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={handleVideoEnd}
          controls={false}
          preload="auto"
          className="w-full h-full block"
        />
        
        {}
        <div className={`
            absolute inset-0 flex justify-center items-center transition-opacity duration-300
            ${!isPlaying || controlsVisible ? 'opacity-100' : 'opacity-0'}
            pointer-events-none 
        `}>
          <button
            onClick={togglePlayPause}
            className="bg-white/30 hover:bg-white/50 text-white p-6 rounded-full transition-all duration-150 pointer-events-auto"
            title={isPlaying ? "Pausar" : "Reproduzir"}
          >
            {isPlaying ? 
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg> 
                :
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg> 
            }
          </button>
        </div>
      </div>
        
      {}
      <div className={`
        absolute inset-x-0 bottom-0 p-4 pt-8 bg-gradient-to-t from-black/80 to-transparent transition-opacity duration-300
        ${controlsVisible ? 'opacity-100' : 'opacity-0'}
        flex flex-col space-y-2
      `}>
        {}
        <input
          type="range"
          min="0"
          max={duration}
          step="0.1"
          value={currentTime}
          onChange={handleSeek}
          className="w-full h-1 appearance-none cursor-pointer bg-red-600 rounded-lg slider-thumb-white"
          disabled={isNaN(duration) || duration === 0}
        />

        {}
        <div className="flex justify-between items-center text-white">
            <div className="flex items-center space-x-3">
                {}
                <button
                    onClick={togglePlayPause}
                    className="text-white hover:text-red-500 transition-colors"
                    title={isPlaying ? "Pausar" : "Reproduzir"}
                >
                    {isPlaying ? 
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg> 
                        :
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg> 
                    }
                </button>
                
                {}
                <ControlButton onClick={() => skipTime(-10)} title="Retroceder 10s">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12.5 10c-3.04 0-5.5 2.46-5.5 5.5s2.46 5.5 5.5 5.5 5.5-2.46 5.5-5.5h-2c0 1.93-1.57 3.5-3.5 3.5s-3.5-1.57-3.5-3.5h3l-4-4-4 4h3c0 3.86 3.14 7 7 7s7-3.14 7-7-3.14-7-7-7z"/></svg>
                    <span className="ml-1 text-xs">10</span>
                </ControlButton>
                
                {}
                <ControlButton onClick={() => skipTime(10)} title="Avançar 10s">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M11.5 13c3.04 0 5.5-2.46 5.5-5.5S14.54 2 11.5 2 6 4.46 6 7.5h2c0-1.93 1.57-3.5 3.5-3.5s3.5 1.57 3.5 3.5h-3l4 4 4-4h-3c0-3.86-3.14-7-7-7S4 3.69 4 7.5s3.14 7 7 7z"/></svg>
                    <span className="ml-1 text-xs">10</span>
                </ControlButton>

                {}
                <ControlButton onClick={playPrevVideo} disabled={currentVideoIndex === 0} title="Vídeo Anterior">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M11 18V6l-8.5 6 8.5 6zm.5-6l8.5 6V6l-8.5 6z"/></svg>
                </ControlButton>
                <ControlButton onClick={playNextVideo} disabled={currentVideoIndex === videos.length - 1} title="Próximo Vídeo">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 6l8.5 6-8.5 6V6zm-11 6l8.5 6V6L1 12z"/></svg>
                </ControlButton>

            </div>
            
            {}
            <span className="font-mono text-sm text-gray-200">
                {formatTime(currentTime)} / {formatTime(duration)}
            </span>
        </div>
      </div>
      
      {}
      <div className="bg-gray-800 p-4 mt-4 rounded-b-lg">
        <h3 className="text-white text-lg font-semibold mb-3 border-b border-gray-700 pb-2">Lista de Canais</h3>
        <div className="space-y-2">
            {videos.map((video, index) => (
            <div
                key={video.id}
                className={`
                    p-3 rounded-md cursor-pointer transition-colors flex justify-between items-center
                    ${index === currentVideoIndex 
                        ? 'bg-red-600 text-white font-bold shadow-md' 
                        : 'bg-gray-700 hover:bg-gray-600 text-gray-100'
                    }
                `}
                onClick={() => loadAndPlayVideo(index)}
            >
                <span>{index + 1}. {video.title}</span>
                {index === currentVideoIndex && (
                    <span className="text-xs">▶️ Tocando</span>
                )}
            </div>
            ))}
        </div>
      </div>

    </div>
  );
}
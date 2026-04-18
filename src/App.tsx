/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, 
  Settings, 
  Film, 
  Flame, 
  Zap, 
  Skull, 
  Rocket, 
  Video,
  Play,
  RotateCcw,
  Download,
  Share2,
  X,
  ChevronRight,
  Monitor
} from 'lucide-react';

// --- Types ---
type FXItem = {
  id: string;
  name: string;
  category: 'Sci-Fi' | 'Horror' | 'Action' | 'Natural';
  icon: React.ReactNode;
  overlayColor: string;
  element: React.ReactNode;
  draw?: (ctx: CanvasRenderingContext2D, width: number, height: number, time: number) => void;
};

// --- Constants & FX Definitions ---
const FX_LIST: FXItem[] = [
  { 
    id: 'ufo', 
    name: 'UFO Invasion', 
    category: 'Sci-Fi', 
    icon: <Rocket className="w-5 h-5" />, 
    overlayColor: 'rgba(0, 255, 255, 0.2)',
    element: (
      <div className="relative w-full h-full">
        <motion.div 
          animate={{ x: [0, 50, -50, 0], y: [0, -20, 20, 0], scale: [1, 1.2, 0.8, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2"
        >
          <div className="w-40 h-12 bg-gray-800 rounded-full border-2 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.8)] relative">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-8 bg-cyan-200/50 rounded-full border border-cyan-400" />
            <div className="flex justify-around items-center h-full px-4">
              {[...Array(5)].map((_, i) => (
                <motion.div 
                  key={i}
                  animate={{ opacity: [0, 1, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                  className="w-2 h-2 rounded-full bg-cyan-400"
                />
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    ),
    draw: (ctx, w, h, time) => {
      const x = w / 2 + Math.sin(time / 1000) * 50;
      const y = h / 4 + Math.cos(time / 2000) * 20;
      ctx.fillStyle = '#1f2937';
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y, 80, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x, y - 10, 32, 16, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  },
  { 
    id: 'explosion', 
    name: 'Mega Blast', 
    category: 'Action', 
    icon: <Flame className="w-5 h-5" />, 
    overlayColor: 'rgba(255, 100, 0, 0.3)',
    element: (
      <div className="relative w-full h-full flex items-center justify-center">
        <motion.div 
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [1, 4, 0], opacity: [1, 0.8, 0] }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
          className="w-20 h-20 rounded-full bg-gradient-to-t from-red-600 via-orange-500 to-yellow-300 blur-xl shadow-[0_0_100px_rgba(239,68,68,1)]"
        />
      </div>
    ),
    draw: (ctx, w, h, time) => {
      const cycle = (time % 5000) / 2000;
      if (cycle > 1) return;
      const scale = cycle * 4;
      const opacity = 1 - cycle;
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.shadowBlur = 50;
      ctx.shadowColor = 'red';
      ctx.fillStyle = 'orange';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 20 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  },
  { 
    id: 'ghost', 
    name: 'Phantom Rise', 
    category: 'Horror', 
    icon: <Skull className="w-5 h-5" />, 
    overlayColor: 'rgba(100, 100, 100, 0.4)',
    element: (
      <div className="relative w-full h-full">
        <motion.div 
          animate={{ y: [400, -100], opacity: [0, 0.6, 0], scale: [1, 1.5] }}
          transition={{ duration: 6, repeat: Infinity }}
          className="absolute bottom-0 left-1/3 w-64 h-96 bg-gradient-to-b from-white/20 to-transparent blur-3xl rounded-t-full"
        />
      </div>
    ),
    draw: (ctx, w, h, time) => {
      const progress = (time % 6000) / 6000;
      const y = h - (progress * (h + 100));
      const opacity = progress < 0.5 ? progress * 1.2 : (1 - progress) * 1.2;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(0.6, opacity));
      const grad = ctx.createLinearGradient(0, y, 0, y + 200);
      grad.addColorStop(0, 'white');
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(w / 3, y + 100, 100, 200, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  },
  { 
    id: 'lightning', 
    name: 'Thunder Strike', 
    category: 'Natural', 
    icon: <Zap className="w-5 h-5" />, 
    overlayColor: 'rgba(255, 255, 255, 0.1)',
    element: (
      <div className="relative w-full h-full">
        <motion.div 
          animate={{ opacity: [0, 1, 0, 1, 0] }}
          transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
          className="absolute inset-0 bg-white/30"
        />
      </div>
    ),
    draw: (ctx, w, h, time) => {
      const cycle = (time % 2500) / 500;
      if (cycle > 1) return;
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.3})`;
      ctx.fillRect(0, 0, w, h);
    }
  },
  { 
    id: 'portal', 
    name: 'Alien Portal', 
    category: 'Sci-Fi', 
    icon: <RotateCcw className="w-5 h-5" />, 
    overlayColor: 'rgba(168, 85, 247, 0.2)',
    element: (
      <div className="relative w-full h-full flex items-center justify-center">
        <motion.div 
          animate={{ rotate: 360, scale: [0.8, 1.2, 0.8] }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          className="w-64 h-64 rounded-full border-[20px] border-dashed border-purple-500/50 blur-sm flex items-center justify-center"
        >
          <div className="w-48 h-48 rounded-full bg-gradient-to-tr from-purple-900 via-indigo-900 to-black animate-pulse" />
        </motion.div>
      </div>
    ),
    draw: (ctx, w, h, time) => {
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(time / 1000);
      ctx.setLineDash([20, 10]);
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.5)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(0, 0, 120, 0, Math.PI * 2);
      ctx.stroke();
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 100);
      grad.addColorStop(0, '#1e1b4b');
      grad.addColorStop(1, 'black');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 100, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  },
  { 
    id: 'fireworks', 
    name: 'Dragon Breath', 
    category: 'Action', 
    icon: <Zap className="w-5 h-5" />, 
    overlayColor: 'rgba(234, 179, 8, 0.1)',
    element: (
      <div className="relative w-full h-full">
        {[...Array(20)].map((_, i) => (
          <motion.div 
            key={i}
            initial={{ x: '100%', y: '50%', opacity: 1 }}
            animate={{ 
              x: '-10%', 
              y: `${40 + Math.random() * 20}%`, 
              opacity: 0,
              scale: [1, 2, 0.5]
            }}
            transition={{ 
              duration: 1 + Math.random(), 
              repeat: Infinity, 
              delay: i * 0.1 
            }}
            className="absolute w-4 h-4 rounded-full bg-yellow-500 blur-md shadow-[0_0_10px_orange]"
          />
        ))}
      </div>
    ),
    draw: (ctx, w, h, time) => {
      for (let i = 0; i < 20; i++) {
        const t = (time + i * 100) % 1500;
        const p = t / 1500;
        const x = w * (1 - p);
        const y = h / 2 + (Math.sin(i + time / 200) * 50);
        ctx.fillStyle = 'orange';
        ctx.beginPath();
        ctx.arc(x, y, 5 * (1 - p), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
];

// --- Sub-components ---

const ViewfinderOverlay = () => {
  return (
    <div className="absolute inset-0 pointer-events-none z-10 border-[16px] border-black/40">
      {/* Corner Brackets */}
      <div className="absolute top-10 left-10 w-12 h-12 border-t-2 border-l-2 border-hud-cyan/30" />
      <div className="absolute top-10 right-10 w-12 h-12 border-t-2 border-r-2 border-hud-cyan/30" />
      <div className="absolute bottom-10 left-10 w-12 h-12 border-b-2 border-l-2 border-hud-cyan/30" />
      <div className="absolute bottom-10 right-10 w-12 h-12 border-b-2 border-r-2 border-hud-cyan/30" />
      
      {/* Recording Indicator */}
      <div className="absolute top-12 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/50 px-3 py-1 rounded-full border border-white/5">
        <motion.div 
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 1, repeat: Infinity, ease: "stepStart" }}
          className="w-2 h-2 rounded-full bg-accent"
        />
        <span className="text-[9px] font-mono text-white tracking-[2px] uppercase">Recording</span>
      </div>

      {/* HUD Stats */}
      <div className="absolute bottom-12 left-12 font-mono text-[10px] text-hud-cyan space-y-1 opacity-70">
        <div>ISO 800</div>
        <div>F 2.8</div>
        <div>1/60</div>
      </div>
      
      <div className="absolute bottom-12 right-12 font-mono text-[10px] text-hud-cyan opacity-70">
        4K 60FPS
      </div>
    </div>
  );
};

export default function App() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [selectedFX, setSelectedFX] = useState<FXItem | null>(null);
  const [showFXMenu, setShowFXMenu] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('All Effects');
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [exportSettings, setExportSettings] = useState({ format: 'webm', quality: 'high' });
  const [showExportModal, setShowExportModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [timecode, setTimecode] = useState('00:00:00:00');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chunksRef = useRef<Blob[]>([]);
  const composeRequestRef = useRef<number | null>(null);

  // Categories list based on FX_LIST
  const categories = [
    { name: 'All Effects', count: FX_LIST.length },
    { name: 'Sci-Fi', count: FX_LIST.filter(fx => fx.category === 'Sci-Fi').length },
    { name: 'Action', count: FX_LIST.filter(fx => fx.category === 'Action').length },
    { name: 'Horror', count: FX_LIST.filter(fx => fx.category === 'Horror').length },
    { name: 'Natural', count: FX_LIST.filter(fx => fx.category === 'Natural').length },
  ];

  // Initialize Camera
  useEffect(() => {
    async function initCamera() {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            facingMode: 'environment',
            width: { ideal: 1920 },
            height: { ideal: 1080 }
          }, 
          audio: true 
        });
        setStream(s);
        if (videoRef.current) {
          videoRef.current.srcObject = s;
        }
      } catch (err) {
        console.error("Camera access denied", err);
      }
    }
    initCamera();
    return () => stream?.getTracks().forEach(track => track.stop());
  }, []);

  // Compositing Loop during recording
  const startCompositor = useCallback(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const drawFrame = (time: number) => {
      if (!isRecording && !previewMode) return;

      // Sync sizes
      if (canvas.width !== video.videoWidth) canvas.width = video.videoWidth;
      if (canvas.height !== video.videoHeight) canvas.height = video.videoHeight;

      // Draw original video
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Draw overlay color
      if (selectedFX) {
        ctx.fillStyle = selectedFX.overlayColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw custom FX
        if (selectedFX.draw) {
          selectedFX.draw(ctx, canvas.width, canvas.height, time);
        }
      }

      composeRequestRef.current = requestAnimationFrame(drawFrame);
    };

    composeRequestRef.current = requestAnimationFrame(drawFrame);
  }, [isRecording, previewMode, selectedFX]);

  useEffect(() => {
    if (isRecording) {
      startCompositor();
    } else {
      if (composeRequestRef.current) cancelAnimationFrame(composeRequestRef.current);
    }
  }, [isRecording, startCompositor]);

  // Update Timecode
  useEffect(() => {
    let interval: number;
    if (isRecording) {
      const startTime = Date.now();
      interval = window.setInterval(() => {
        const elapsed = Date.now() - startTime;
        const mm = Math.floor(elapsed / 60000).toString().padStart(2, '0');
        const ss = Math.floor((elapsed % 60000) / 1000).toString().padStart(2, '0');
        const ms = Math.floor((elapsed % 1000) / 10).toString().padStart(2, '0');
        const fr = Math.floor((elapsed % 100) / 4).toString().padStart(2, '0');
        setTimecode(`00:${mm}:${ss}:${fr}`);
      }, 40);
    } else {
      setTimecode('00:00:00:00');
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const toggleRecording = () => {
    if (!isRecording) {
      // START RECORDING
      setIsRecording(true);
      chunksRef.current = [];

      const canvas = canvasRef.current;
      if (!canvas || !stream) return;

      // Capture canvas stream at 60fps
      const canvasStream = (canvas as any).captureStream(60);
      
      // Combine with audio from real stream
      const audioTracks = stream.getAudioTracks();
      const combinedStream = new MediaStream([
        ...canvasStream.getVideoTracks(),
        ...audioTracks
      ]);

      const recorder = new MediaRecorder(combinedStream, {
        mimeType: `video/webm;codecs=vp9`,
        videoBitsPerSecond: exportSettings.quality === 'high' ? 8000000 : 2500000
      });

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setRecordedVideoUrl(url);
        setPreviewMode(true);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();

      // Automatically stop after 10 seconds (standard for FX Guru preview)
      setTimeout(() => {
        if (mediaRecorderRef.current?.state === 'recording') {
          mediaRecorderRef.current.stop();
          setIsRecording(false);
        }
      }, 10000);

    } else {
      // STOP RECORDING
      if (mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
    }
  };

  const downloadVideo = () => {
    if (!recordedVideoUrl) return;
    const a = document.createElement('a');
    a.href = recordedVideoUrl;
    a.download = `fxguru_masterpiece_${Date.now()}.webm`;
    a.click();
  };

  const shareVideo = async () => {
    if (!recordedVideoUrl) return;

    // Try Web Share API first
    if (navigator.share) {
      try {
        const response = await fetch(recordedVideoUrl);
        const blob = await response.blob();
        const file = new File([blob], `masterpiece_${Date.now()}.webm`, { type: 'video/webm' });

        await navigator.share({
          title: 'FX Guru Masterpiece',
          text: 'Check out this awesome special effect I created!',
          files: [file],
        });
        return;
      } catch (err) {
        console.log('Native share failed or cancelled', err);
      }
    }
    
    // Fallback to custom modal
    setShowShareModal(true);
  };

  const handleFXSelect = (fx: FXItem) => {
    setSelectedFX(fx);
    setShowFXMenu(false);
  };

  const filteredFX = activeCategory === 'All Effects' 
    ? FX_LIST 
    : FX_LIST.filter(fx => fx.category === activeCategory);

  return (
    <div className="fixed inset-0 bg-bg text-white font-sans overflow-hidden select-none flex flex-col">
      {/* Top Bar - HUD Design */}
      <header className="h-[60px] px-6 flex items-center justify-between bg-black/80 backdrop-blur-md border-b border-white/5 z-50">
        <div className="text-2xl font-black tracking-tighter flex items-center gap-2">
          FX<span className="text-accent italic">GURU</span> <span className="text-xs font-mono font-normal tracking-wide opacity-50 ml-2">STUDIO</span>
        </div>
        
        <nav className="hidden md:flex gap-8 text-[11px] font-bold uppercase tracking-[2px]">
          <button 
            onClick={() => setShowFXMenu(true)}
            className={`${showFXMenu ? 'text-accent border-b-2 border-accent pb-1' : 'opacity-60 hover:opacity-100'} transition-all`}
          >
            Effects Library
          </button>
          <button className="opacity-60 hover:opacity-100 transition-all">My Projects</button>
          <button className="opacity-60 hover:opacity-100 transition-all">Store</button>
        </nav>

        <div className="flex flex-col gap-1 items-end">
          <div className="flex items-center gap-2 text-[10px] font-mono text-hud-cyan">
            <span className="border border-hud-cyan px-1 rounded-[2px] text-[8px] font-bold">LIVE</span>
            <span className="opacity-80">CAM_01: ACTIVE</span>
          </div>
          <div className="flex items-center gap-3 text-[10px] font-mono text-hud-cyan opacity-60">
            <span>RES: 4K UHD</span>
            <span>FPS: 60</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative flex-1 flex overflow-hidden">
        
        {/* Sidebar - Category List (Only when menu is open) */}
        <AnimatePresence>
          {showFXMenu && (
            <motion.aside 
              initial={{ x: -250 }}
              animate={{ x: 0 }}
              exit={{ x: -250 }}
              className="w-[240px] bg-surface border-r border-white/5 p-6 z-40"
            >
              <h3 className="text-[10px] uppercase font-bold tracking-[2px] text-text-dim mb-6">Categories</h3>
              <ul className="space-y-1">
                {categories.map((cat) => (
                  <li 
                    key={cat.name}
                    onClick={() => setActiveCategory(cat.name)}
                    className={`flex items-center justify-between px-4 py-3 rounded-lg cursor-pointer transition-all ${
                      activeCategory === cat.name ? 'bg-accent/10 text-accent font-bold' : 'hover:bg-white/5 text-sm'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="font-mono text-[10px] opacity-40">{cat.count.toString().padStart(2, '0')}</span>
                  </li>
                ))}
              </ul>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Viewport - Camera / Preview / Grid */}
        <div className="relative flex-1 bg-black overflow-hidden flex items-center justify-center">
          
          {/* Hidden Compositing Canvas */}
          <canvas ref={canvasRef} className="hidden" />

          {/* Camera View */}
          <div className={`absolute inset-0 transition-opacity duration-500 ${showFXMenu ? 'opacity-20 scale-105' : 'opacity-100'}`}>
            {!previewMode ? (
              <video 
                ref={videoRef}
                autoPlay 
                playsInline 
                muted 
                className="w-full h-full object-cover grayscale-[0.2]"
              />
            ) : (
              <div className="w-full h-full bg-zinc-900 flex items-center justify-center relative">
                {recordedVideoUrl ? (
                  <video 
                    src={recordedVideoUrl} 
                    controls 
                    autoPlay 
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="text-center z-10 px-10">
                    <motion.div 
                      animate={{ scale: [1, 1.1, 1] }} 
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="w-24 h-24 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center mb-6 mx-auto"
                    >
                      <Play className="w-10 h-10 text-accent fill-accent" />
                    </motion.div>
                    <h3 className="text-2xl font-black tracking-tight mb-2">MASTERPIECE READY</h3>
                    <p className="text-text-dim text-sm max-w-xs mx-auto">Cinematic motion effects have been rendered successfully.</p>
                  </div>
                )}
              </div>
            )}
            
            <AnimatePresence>
              {selectedFX && !previewMode && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-20 pointer-events-none"
                >
                  <div className="absolute inset-0 mix-blend-overlay" style={{ backgroundColor: selectedFX.overlayColor }} />
                  {selectedFX.element}
                </motion.div>
              )}
            </AnimatePresence>

            <ViewfinderOverlay />

            {/* Sidebar Controls */}
            <div className="absolute left-6 top-1/2 -translate-y-1/2 flex flex-col gap-8 z-30">
              <motion.button 
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowExportModal(true)}
                className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/10"
              >
                <Settings className="w-5 h-5 text-white/70" />
              </motion.button>
              
              <motion.button 
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={shareVideo}
                disabled={!recordedVideoUrl}
                className={`w-12 h-12 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/10 ${!recordedVideoUrl ? 'opacity-20 cursor-not-allowed' : ''}`}
              >
                <Share2 className="w-5 h-5 text-white/70" />
              </motion.button>
            </div>
          </div>

          {/* FX Selection Grid (Overlays the camera) */}
          <AnimatePresence>
            {showFXMenu && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="absolute inset-0 z-30 p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto bg-black/40 backdrop-blur-sm"
              >
                {filteredFX.map((fx) => (
                  <motion.div
                    key={fx.id}
                    whileHover={{ y: -5 }}
                    onClick={() => handleFXSelect(fx)}
                    className={`bg-surface rounded-2xl border transition-all overflow-hidden cursor-pointer group ${
                      selectedFX?.id === fx.id ? 'border-accent shadow-[0_0_30px_rgba(255,59,48,0.2)]' : 'border-white/5'
                    }`}
                  >
                    <div className="aspect-video bg-zinc-900 relative flex items-center justify-center">
                      <div className="absolute top-3 right-3 bg-accent text-[8px] font-black px-2 py-1 rounded text-white uppercase tracking-tighter">New</div>
                      <div className="opacity-20 group-hover:opacity-100 transition-opacity scale-150 transform">
                        {fx.icon}
                      </div>
                    </div>
                    <div className="p-4">
                      <h4 className="font-bold text-lg leading-tight mb-1">{fx.name}</h4>
                      <div className="flex gap-3 text-[10px] text-text-dim font-bold uppercase tracking-wider">
                        <span>{fx.category}</span>
                        <span className="opacity-30">•</span>
                        <span>4.2s</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Bottom Bar - Sleek Interface Design */}
      <footer className="h-[100px] bg-black border-t border-white/10 flex items-center justify-between px-12 z-50">
        
        {/* Left Utils */}
        <div className="flex gap-8">
          <div className="flex flex-col items-center gap-1 group cursor-pointer">
            <div className="w-10 h-10 rounded-full flex items-center justify-center group-hover:bg-white/5 transition-colors">
              <Download className="w-5 h-5 text-text-dim group-hover:text-white" />
            </div>
            <span className="text-[9px] uppercase font-bold tracking-widest text-text-dim group-hover:text-white">Import</span>
          </div>
          <div className="flex flex-col items-center gap-1 group cursor-pointer">
            <div className="w-10 h-10 rounded-full flex items-center justify-center group-hover:bg-white/5 transition-colors">
              <Film className="w-5 h-5 text-text-dim group-hover:text-white" />
            </div>
            <span className="text-[9px] uppercase font-bold tracking-widest text-text-dim group-hover:text-white">Trim</span>
          </div>
        </div>

        {/* Record Button Container */}
        <div className="relative flex flex-col items-center justify-center">
          <motion.div 
            onClick={toggleRecording}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-[72px] h-[72px] rounded-full bg-[#1a1a1c] border-[4px] border-[#333] flex items-center justify-center cursor-pointer relative"
          >
            <motion.div 
              animate={isRecording ? { scale: [1, 0.8, 1], borderRadius: ['50%', '20%', '50%'] } : {}}
              transition={{ repeat: Infinity, duration: 1 }}
              className={`w-10 h-10 rounded-full ${isRecording ? 'bg-accent shadow-[0_0_20px_var(--color-accent)]' : 'bg-[#444]'}`} 
            />
          </motion.div>
        </div>

        {/* Right Stats / HUD */}
        <div className="flex flex-col items-end gap-2">
          {previewMode && recordedVideoUrl ? (
            <div className="flex gap-3 mb-2">
              <motion.button 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={() => { setPreviewMode(false); setRecordedVideoUrl(null); }}
                className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center border border-white/10"
              >
                <RotateCcw className="w-5 h-5 text-white" />
              </motion.button>
              <motion.button 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={downloadVideo}
                className="w-12 h-12 rounded-full bg-accent flex items-center justify-center shadow-lg shadow-accent/40"
              >
                <Download className="w-5 h-5 text-white" />
              </motion.button>
            </div>
          ) : (
            <div className="font-mono text-3xl font-light text-white tracking-widest">
              {timecode}
            </div>
          )}
          <div className="text-[9px] font-bold text-text-dim uppercase tracking-[3px] mt-1 pr-1">
            {previewMode ? 'PREVIEW MODE' : 'TIMECODE MASTER'}
          </div>
        </div>
      </footer>

      {/* Export Settings Modal */}
      <AnimatePresence>
        {showExportModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowExportModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-md bg-surface border border-white/10 rounded-3xl p-8"
            >
              <h2 className="text-2xl font-black mb-6 italic">EXPORT SETTINGS</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="text-[10px] uppercase font-bold tracking-widest text-text-dim mb-2 block">Format</label>
                  <div className="grid grid-cols-2 gap-3">
                    {['webm', 'mp4'].map(f => (
                      <button 
                        key={f}
                        onClick={() => setExportSettings(prev => ({ ...prev, format: f }))}
                        className={`py-3 rounded-xl border font-bold uppercase text-xs tracking-widest transition-all ${exportSettings.format === f ? 'border-accent bg-accent/10 text-accent' : 'border-white/5 bg-white/5 text-text-dim'}`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold tracking-widest text-text-dim mb-2 block">Quality</label>
                  <div className="grid grid-cols-2 gap-3">
                    {['standard', 'high'].map(q => (
                      <button 
                        key={q}
                        onClick={() => setExportSettings(prev => ({ ...prev, quality: q }))}
                        className={`py-3 rounded-xl border font-bold uppercase text-xs tracking-widest transition-all ${exportSettings.quality === q ? 'border-hud-cyan bg-hud-cyan/10 text-hud-cyan' : 'border-white/5 bg-white/5 text-text-dim'}`}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>

                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowExportModal(false)}
                  className="w-full bg-white text-black py-4 rounded-xl font-black uppercase text-sm tracking-widest mt-4"
                >
                  Apply Changes
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Share Modal */}
      <AnimatePresence>
        {showShareModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowShareModal(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="relative w-full max-w-sm bg-surface border border-white/10 rounded-3xl p-8 overflow-hidden"
            >
              {/* Decorative Glow */}
              <div className="absolute -top-24 -left-24 w-48 h-48 bg-accent/20 blur-[100px] rounded-full" />
              
              <h2 className="text-2xl font-black mb-1 italic tracking-tighter">SHARE MASTERPIECE</h2>
              <p className="text-[10px] text-text-dim font-bold uppercase tracking-widest mb-8">Broadcast your creation</p>
              
              <div className="grid grid-cols-2 gap-4">
                <button className="flex flex-col items-center gap-3 p-6 bg-white/5 border border-white/5 rounded-2xl hover:bg-white/10 transition-colors">
                  <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center">
                    <Share2 className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-widest">Twitter</span>
                </button>
                <button className="flex flex-col items-center gap-3 p-6 bg-white/5 border border-white/5 rounded-2xl hover:bg-white/10 transition-colors">
                  <div className="w-10 h-10 rounded-full bg-pink-500 flex items-center justify-center">
                    <Share2 className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-widest">TikTok</span>
                </button>
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    alert('App link copied to clipboard!');
                  }}
                  className="col-span-2 flex items-center justify-center gap-3 p-5 bg-white text-black rounded-2xl font-black text-xs uppercase tracking-widest"
                >
                  <Download className="w-4 h-4 rotate-180" />
                  Copy Project Link
                </button>
              </div>

              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowShareModal(false)}
                className="w-full text-center text-text-dim text-[10px] font-bold uppercase tracking-widest mt-8 hover:text-white transition-colors"
              >
                Cancel
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FX Close Overlay (When grid is open) */}
      <AnimatePresence>
        {showFXMenu && (
          <motion.button 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowFXMenu(false)}
            className="absolute top-[18px] right-6 z-[60] w-6 h-6 rounded-full bg-accent flex items-center justify-center shadow-lg"
          >
            <X className="w-3 h-3 text-white" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}


import React, { useState, useEffect } from 'react';
import { WorldSettings } from '../types';
import { TEXTURE_MAP, ALL_TEXTURE_FILES } from '../utils/textures';
import { 
  Settings, 
  RefreshCw, 
  Monitor, 
  Globe, 
  Cpu, 
  ChevronLeft,
  X,
  Grid,
  Search
} from 'lucide-react';

interface UIProps {
  settings: WorldSettings;
  setSettings: (s: WorldSettings) => void;
  regenerate: () => void;
}

const UI: React.FC<UIProps> = ({ settings, setSettings, regenerate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentScreen, setCurrentScreen] = useState<'main' | 'settings'>('main');
  const [activeTab, setActiveTab] = useState<'game' | 'generation' | 'video' | 'textures'>('game');
  const [fps, setFps] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Initial state check
    if (!document.pointerLockElement) setIsOpen(true);

    const handleLockChange = () => {
      if (document.pointerLockElement) {
        setIsOpen(false);
      } else {
        setIsOpen(true);
        setCurrentScreen('main');
      }
    };
    document.addEventListener('pointerlockchange', handleLockChange);
    
    // FPS Loop
    let lastTime = performance.now();
    let frames = 0;
    const update = () => {
        frames++;
        const now = performance.now();
        if (now - lastTime >= 1000) {
            setFps(frames);
            frames = 0;
            lastTime = now;
        }
        requestAnimationFrame(update);
    };
    const id = requestAnimationFrame(update);

    return () => {
        document.removeEventListener('pointerlockchange', handleLockChange);
        cancelAnimationFrame(id);
    };
  }, []);

  const handleResume = () => {
    const canvas = document.querySelector('canvas');
    if (canvas) canvas.requestPointerLock();
  };

  const bedrockStyles = `
    .bedrock-slider {
      -webkit-appearance: none;
      width: 100%;
      height: 40px;
      background: #585858;
      border: 2px solid #1e1e1e;
      outline: none;
      cursor: pointer;
    }
    .bedrock-slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 24px;
      height: 36px;
      background: #d0d0d0;
      border: 2px solid #ffffff; 
      border-right: 2px solid #505050;
      border-bottom: 2px solid #505050;
      box-shadow: inset 1px 1px 0px #ffffff, inset -1px -1px 0px #505050;
    }
    .bedrock-slider:hover::-webkit-slider-thumb {
      background: #e0e0e0;
      filter: brightness(1.1);
    }
    .bedrock-scrollbar::-webkit-scrollbar {
      width: 10px;
      background: #2b2b2b;
    }
    .bedrock-scrollbar::-webkit-scrollbar-thumb {
      background: #585858; 
      border: 2px solid #2b2b2b;
      border-radius: 4px;
    }
    .bedrock-text-shadow {
      text-shadow: 2px 2px 0px #3f3f3f;
    }
    .text-outline {
      text-shadow: -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000;
    }
  `;

  // --- HUD (When Playing) ---
  if (!isOpen) {
    return (
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none p-4">
        <style>{bedrockStyles}</style>
        <div className="font-mono font-bold text-white text-lg text-outline">
            FPS: <span className={fps < 30 ? 'text-red-400' : 'text-green-400'}>{fps}</span>
        </div>
        <div className="absolute bottom-4 left-4 text-white/70 text-sm font-sans text-outline">
            Press <span className="font-bold text-yellow-400">ESC</span> to Pause
        </div>
        {/* Crosshair */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 mix-blend-difference">
             <div className="w-4 h-4 border-2 border-white/80 opacity-80" />
        </div>
      </div>
    );
  }

  // --- UI Components ---
  const BedrockBtn = ({ children, onClick, active = false, className = '', danger = false }: any) => (
    <button
      onClick={onClick}
      className={`
        relative w-full py-3 px-4 mb-3 font-bold text-[#e0e0e0] text-shadow-sm transition-all duration-75
        border-b-[4px] border-r-[2px] border-t-[2px] border-l-[2px]
        flex items-center justify-center gap-2
        ${active 
            ? 'bg-[#1e1e1e] border-[#101010] text-[#808080] border-b-[2px]' 
            : danger 
                ? 'bg-[#8b2020] border-t-[#b04040] border-l-[#b04040] border-b-[#401010] border-r-[#401010] hover:bg-[#a03030]'
                : 'bg-[#3b3b3b] border-t-[#5e5e5e] border-l-[#5e5e5e] border-b-[#1e1e1e] border-r-[#1e1e1e] hover:bg-[#484848] active:border-b-[2px] active:bg-[#2b2b2b]'
        }
        ${className}
      `}
    >
        {children}
    </button>
  );

  const BedrockRange = ({ label, value, min, max, step, onChange, suffix = '' }: any) => (
      <div className="mb-6">
          <div className="flex justify-between text-[#d0d0d0] font-bold mb-2 text-sm tracking-wide">
              <span>{label}</span>
              <span className="font-mono text-[#ffffff]">{value}{suffix}</span>
          </div>
          <input 
              type="range" 
              className="bedrock-slider" 
              value={value} min={min} max={max} step={step} 
              onChange={onChange} 
          />
      </div>
  );

  // --- PAUSE MENUS ---
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
        <style>{bedrockStyles}</style>
        
        {/* MAIN PAUSE SCREEN */}
        {currentScreen === 'main' && (
            <div className="flex flex-col items-center gap-2 w-72 md:w-80">
                <div className="mb-8 text-center">
                    <h1 className="text-4xl font-bold text-white bedrock-text-shadow tracking-tighter">GAME MENU</h1>
                </div>
                
                <BedrockBtn onClick={handleResume}>
                    RESUME GAME
                </BedrockBtn>
                
                <BedrockBtn onClick={() => setCurrentScreen('settings')}>
                    SETTINGS
                </BedrockBtn>
                
                <BedrockBtn onClick={() => window.location.reload()} danger>
                    SAVE & QUIT
                </BedrockBtn>
            </div>
        )}

        {/* SETTINGS SCREEN */}
        {currentScreen === 'settings' && (
            <div className="w-[95%] max-w-4xl h-[80vh] max-h-[600px] bg-[#343434] border-2 border-[#5e5e5e] shadow-[0_0_0_2px_#1e1e1e] flex flex-col text-[#e0e0e0]">
                {/* Header */}
                <div className="h-14 bg-[#292929] border-b-2 border-[#1e1e1e] flex items-center px-4 justify-between shrink-0">
                    <button onClick={() => setCurrentScreen('main')} className="text-white hover:text-[#d0d0d0] flex items-center gap-1 font-bold active:scale-95 transition-transform">
                        <ChevronLeft size={24} /> 
                    </button>
                    <span className="font-bold text-xl tracking-wide text-white bedrock-text-shadow">Settings</span>
                    <div className="w-6" /> {/* Spacer */}
                </div>

                <div className="flex flex-1 overflow-hidden">
                    {/* Sidebar */}
                    <div className="w-16 md:w-56 bg-[#2b2b2b] border-r-2 border-[#1e1e1e] flex flex-col p-2 gap-2 overflow-y-auto bedrock-scrollbar shrink-0">
                        <BedrockBtn active={activeTab === 'game'} onClick={() => setActiveTab('game')} className="text-left md:justify-start">
                            <Globe size={20} /> <span className="hidden md:inline">World</span>
                        </BedrockBtn>
                        <BedrockBtn active={activeTab === 'generation'} onClick={() => setActiveTab('generation')} className="text-left md:justify-start">
                            <Cpu size={20} /> <span className="hidden md:inline">Generation</span>
                        </BedrockBtn>
                         <BedrockBtn active={activeTab === 'video'} onClick={() => setActiveTab('video')} className="text-left md:justify-start">
                            <Monitor size={20} /> <span className="hidden md:inline">Video</span>
                        </BedrockBtn>
                        <BedrockBtn active={activeTab === 'textures'} onClick={() => setActiveTab('textures')} className="text-left md:justify-start">
                            <Grid size={20} /> <span className="hidden md:inline">Textures</span>
                        </BedrockBtn>
                    </div>

                    {/* Content Panel */}
                    <div className="flex-1 bg-[#343434] p-4 md:p-8 overflow-y-auto bedrock-scrollbar">
                        
                        {activeTab === 'game' && (
                            <div className="space-y-8 max-w-2xl mx-auto">
                                <h3 className="text-xl font-bold mb-4 text-[#ffffff] border-b-2 border-[#5e5e5e] pb-2">World Options</h3>
                                
                                <div className="space-y-3">
                                    <label className="text-sm font-bold text-[#a0a0a0] uppercase tracking-wider">World Seed</label>
                                    <div className="flex gap-2">
                                        <input 
                                            type="number"
                                            value={settings.seed}
                                            onChange={(e) => setSettings({...settings, seed: parseFloat(e.target.value) || 0})}
                                            className="flex-1 bg-[#1e1e1e] border-2 border-[#5e5e5e] text-white p-3 font-mono focus:border-[#d0d0d0] outline-none"
                                        />
                                        <button 
                                            onClick={() => setSettings({...settings, seed: Math.floor(Math.random() * 99999)})} 
                                            className="bg-[#3b3b3b] border-2 border-[#5e5e5e] p-3 hover:bg-[#484848] active:bg-[#2b2b2b]"
                                            title="Randomize"
                                        >
                                            <RefreshCw size={20} className="text-white" />
                                        </button>
                                    </div>
                                </div>

                                <BedrockRange 
                                    label="Fly Speed" 
                                    value={settings.flySpeed} min={10} max={150} step={5}
                                    onChange={(e: any) => setSettings({...settings, flySpeed: parseInt(e.target.value)})}
                                />

                                <div className="pt-8 border-t-2 border-[#5e5e5e]">
                                    <p className="text-[#a0a0a0] text-sm mb-4 font-bold">World Management</p>
                                    <BedrockBtn onClick={regenerate}>
                                        REGENERATE WORLD
                                    </BedrockBtn>
                                </div>
                            </div>
                        )}

                        {activeTab === 'generation' && (
                             <div className="space-y-8 max-w-2xl mx-auto">
                                <h3 className="text-xl font-bold mb-4 text-[#ffffff] border-b-2 border-[#5e5e5e] pb-2">Generation Customization</h3>
                                <div className="bg-yellow-900/30 border-l-4 border-yellow-500 p-4 mb-6">
                                    <p className="text-yellow-200 text-sm font-bold">
                                        Changes require world regeneration to take effect.
                                    </p>
                                </div>

                                <BedrockRange 
                                    label="Terrain Scale" 
                                    value={settings.terrainScale} min={0.1} max={3.0} step={0.1}
                                    onChange={(e: any) => setSettings({...settings, terrainScale: parseFloat(e.target.value)})}
                                />
                                <BedrockRange 
                                    label="Height Multiplier" 
                                    value={settings.heightMultiplier} min={20} max={140} step={5}
                                    onChange={(e: any) => setSettings({...settings, heightMultiplier: parseFloat(e.target.value)})}
                                />
                                <BedrockRange 
                                    label="Cave Threshold" 
                                    value={settings.caveThreshold} min={0.1} max={0.9} step={0.05}
                                    onChange={(e: any) => setSettings({...settings, caveThreshold: parseFloat(e.target.value)})}
                                />
                                <BedrockRange 
                                    label="Water Level" 
                                    value={settings.waterLevel} min={10} max={100} step={1}
                                    onChange={(e: any) => setSettings({...settings, waterLevel: parseFloat(e.target.value)})}
                                />
                            </div>
                        )}

                        {activeTab === 'video' && (
                            <div className="space-y-8 max-w-2xl mx-auto">
                                <h3 className="text-xl font-bold mb-4 text-[#ffffff] border-b-2 border-[#5e5e5e] pb-2">Video Settings</h3>
                                
                                <BedrockRange 
                                    label="Active Render Distance" 
                                    suffix=" chunks"
                                    value={settings.renderDistance} min={4} max={32} step={2}
                                    onChange={(e: any) => setSettings({...settings, renderDistance: parseInt(e.target.value)})}
                                />

                                <BedrockRange 
                                    label="Total Farplane Distance" 
                                    suffix=" chunks"
                                    value={settings.farRenderDistance} min={32} max={1000} step={16}
                                    onChange={(e: any) => setSettings({...settings, farRenderDistance: parseInt(e.target.value)})}
                                />
                                
                                <div className="bg-[#292929] p-4 border border-[#1e1e1e]">
                                    <p className="text-gray-400 text-xs leading-relaxed">
                                        <span className="text-white font-bold block mb-1">Performance Note:</span>
                                        Farplane rendering uses simplified geometry. Setting distance to 500 chunks covers an 8km radius.
                                    </p>
                                </div>
                            </div>
                        )}

                        {activeTab === 'textures' && (
                           <div className="space-y-6 h-full flex flex-col">
                               <div className="flex flex-col gap-2 border-b-2 border-[#5e5e5e] pb-4">
                                   <h3 className="text-xl font-bold text-[#ffffff]">Texture Browser</h3>
                                   <p className="text-sm text-gray-400">Viewing assets loaded from <span className="font-mono text-yellow-300">/block/*.png</span></p>
                                   <p className="text-xs text-gray-500">{ALL_TEXTURE_FILES.length} files found.</p>
                               </div>

                               <div className="relative">
                                   <Search className="absolute left-3 top-3 text-gray-500" size={18} />
                                   <input 
                                       type="text" 
                                       placeholder="Search blocks..." 
                                       value={searchTerm}
                                       onChange={(e) => setSearchTerm(e.target.value)}
                                       className="w-full bg-[#1e1e1e] border-2 border-[#5e5e5e] text-white p-2 pl-10 font-mono focus:border-[#d0d0d0] outline-none placeholder:text-gray-600"
                                   />
                               </div>

                               <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4 overflow-y-auto pr-2 pb-20">
                                   {ALL_TEXTURE_FILES
                                     .filter((file) => 
                                         file.toLowerCase().includes(searchTerm.toLowerCase())
                                     )
                                     .map((file) => {
                                        // Generate a pretty name from filename
                                        const name = file.replace('.png', '').split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
                                        
                                        // Use direct relative path from root
                                        const src = `block/${file}`;

                                        return (
                                           <div key={file} className="bg-[#2a2a2a] p-2 border border-[#444] flex flex-col items-center gap-2 hover:bg-[#333] group transition-colors">
                                               <div className="w-16 h-16 bg-[#111] border border-[#555] relative image-pixelated flex items-center justify-center overflow-hidden">
                                                   <img 
                                                       src={src} 
                                                       alt={name}
                                                       className="w-full h-full object-contain"
                                                       style={{ imageRendering: 'pixelated' }}
                                                       loading="lazy"
                                                       onError={(e) => {
                                                           const img = e.target as HTMLImageElement;
                                                           img.style.display = 'none';
                                                           const parent = img.parentElement;
                                                           if (parent) {
                                                               parent.innerHTML = '<span class="text-[8px] text-red-500 flex items-center justify-center h-full text-center p-1">Load Fail</span>';
                                                           }
                                                       }}
                                                   />
                                               </div>
                                               <div className="text-center w-full">
                                                   <div className="text-[10px] font-bold text-white truncate w-full" title={name}>{name}</div>
                                                   <div className="text-[8px] text-gray-500 truncate w-full font-mono" title={file}>{file}</div>
                                               </div>
                                           </div>
                                        );
                                     })}
                               </div>
                           </div>
                        )}

                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default UI;

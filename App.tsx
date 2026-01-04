
import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Sky, Stars } from '@react-three/drei';
import World from './components/World';
import Player from './components/Player';
import UI from './components/UI';
import { WorldSettings } from './types';

const App: React.FC = () => {
  const [settings, setSettings] = useState<WorldSettings>({
    seed: Math.floor(Math.random() * 100000),
    terrainScale: 1.0,
    heightMultiplier: 64,
    caveThreshold: 0.5,
    waterLevel: 45,
    renderDistance: 8, 
    flySpeed: 30,
    farRenderDistance: 128,
    lodStep: 16,
    tier1Distance: 16,
    tier2Distance: 32,
    tier3Distance: 64,
    tier4Distance: 128,
  });

  const [regenKey, setRegenKey] = useState(0);

  return (
    <div className="w-full h-full relative">
      <UI settings={settings} setSettings={setSettings} regenerate={() => setRegenKey(k => k + 1)} />
      
      <Canvas 
        camera={{ position: [0, 80, 0], fov: 75, near: 0.1, far: 2000 }}
        gl={{ antialias: false }}
      >
        <Sky sunPosition={[100, 20, 100]} turbidity={0.1} />
        <Stars radius={300} depth={60} count={20000} factor={7} saturation={0} fade speed={1} />
        
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 20, 10]} intensity={1.5} />

        <group key={regenKey}>
          <World settings={settings} />
        </group>

        <Player speed={settings.flySpeed} />
      </Canvas>
    </div>
  );
};

export default App;

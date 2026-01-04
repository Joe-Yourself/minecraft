
import { TEXTURE_SIZE, ATLAS_SIZE } from '../constants';
import { BlockType } from '../types';

export const TEXTURE_MAP: Record<string, { u: number, v: number, file: string, name: string }> = {
  'grass_top': { u: 1, v: 0, file: 'grass_block_top.png', name: 'Grass Top' },
  'grass_side': { u: 1, v: 1, file: 'grass_block_side.png', name: 'Grass Side' },
  'dirt': { u: 2, v: 0, file: 'dirt.png', name: 'Dirt' },
  'stone': { u: 3, v: 0, file: 'stone.png', name: 'Stone' },
  'bedrock': { u: 4, v: 0, file: 'bedrock.png', name: 'Bedrock' },
  'cobblestone': { u: 0, v: 1, file: 'cobblestone.png', name: 'Cobblestone' }, 
  'oak_log_top': { u: 5, v: 0, file: 'oak_log_top.png', name: 'Oak Log Top' },
  'oak_log_side': { u: 5, v: 1, file: 'oak_log.png', name: 'Oak Log' },
  'oak_leaves': { u: 6, v: 0, file: 'oak_leaves.png', name: 'Oak Leaves' },
  'water': { u: 7, v: 0, file: 'water_still.png', name: 'Water' },
  'sand': { u: 8, v: 0, file: 'sand.png', name: 'Sand' },
  'snow': { u: 10, v: 0, file: 'snow.png', name: 'Snow' },
  'ice': { u: 11, v: 0, file: 'ice.png', name: 'Ice' },
  'cactus_top': { u: 12, v: 0, file: 'cactus_top.png', name: 'Cactus Top' },
  'cactus_side': { u: 12, v: 1, file: 'cactus_side.png', name: 'Cactus Side' },
  'deepslate_side': { u: 0, v: 3, file: 'deepslate.png', name: 'Deepslate Side' },
  'deepslate_top': { u: 1, v: 3, file: 'deepslate_top.png', name: 'Deepslate Top' },
};

export const ALL_TEXTURE_FILES = [
  "grass_block_top.png", "grass_block_side.png", "dirt.png", "stone.png", 
  "bedrock.png", "cobblestone.png", "oak_log_top.png", "oak_log.png", 
  "oak_leaves.png", "water_still.png", "sand.png", "snow.png", "ice.png", 
  "cactus_top.png", "cactus_side.png", "deepslate.png", "deepslate_top.png"
];

export const generateTextureAtlas = async (): Promise<string> => {
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_SIZE;
  canvas.height = ATLAS_SIZE;
  const ctx = canvas.getContext('2d', { alpha: true });
  
  if (!ctx) return '';
  
  ctx.imageSmoothingEnabled = false;
  
  // 1. Initial High-Visibility Fallback (Black/Pink Checkerboard)
  for(let x=0; x<ATLAS_SIZE; x+=16) {
    for(let y=0; y<ATLAS_SIZE; y+=16) {
      ctx.fillStyle = ((x/16 + y/16) % 2 === 0) ? '#ff00ff' : '#000000';
      ctx.fillRect(x, y, 16, 16);
    }
  }

  // 2. Load images with better error handling and path resolution
  const imagePromises = Object.entries(TEXTURE_MAP).map(([key, data]) => {
    return new Promise<void>((resolve) => {
      const img = new Image();
      // Remove crossOrigin as it can block local file access in some browser configs
      // Try absolute path from origin to ensure it hits the right spot
      const path = `./block/${data.file}`;
      img.src = path;
      
      img.onload = () => {
        const x = data.u * TEXTURE_SIZE;
        const y = data.v * TEXTURE_SIZE;
        ctx.clearRect(x, y, TEXTURE_SIZE, TEXTURE_SIZE); // Clear fallback for successful load
        ctx.drawImage(img, 0, 0, 16, 16, x, y, 16, 16);
        resolve();
      };
      
      img.onerror = () => {
        console.error(`Atlas Error: Could not load ${path}. Using fallback colors.`);
        resolve(); // Still resolve to let the atlas finish
      };
    });
  });

  await Promise.all(imagePromises);
  return canvas.toDataURL('image/png');
};

export const getUVData = (block: BlockType, dir: string | number) => {
  // Shared logic for the worker/main thread
  let d = typeof dir === 'number' ? (dir === 2 ? 'top' : dir === 3 ? 'bottom' : 'side') : dir;
  switch(block) {
    case BlockType.GRASS: return d === 'top' ? [1, 0] : d === 'bottom' ? [2, 0] : [1, 1];
    case BlockType.DIRT: return [2, 0];
    case BlockType.STONE: return [3, 0];
    case BlockType.BEDROCK: return [4, 0];
    case BlockType.DEEPSLATE: return d === 'top' || d === 'bottom' ? [1, 3] : [0, 3];
    case BlockType.LOG_OAK: return d === 'top' || d === 'bottom' ? [5, 0] : [5, 1];
    case BlockType.LEAVES_OAK: return [6, 0];
    case BlockType.WATER: return [7, 0];
    case BlockType.SAND: return [8, 0];
    case BlockType.ICE: return [11, 0];
    case BlockType.CACTUS: return d === 'top' || d === 'bottom' ? [12, 0] : [12, 1];
    default: return [0, 0];
  }
};

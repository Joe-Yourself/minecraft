

export enum BlockType {
  AIR = 0,
  GRASS = 1,
  DIRT = 2,
  STONE = 3,
  BEDROCK = 4,
  LOG_OAK = 5,
  LEAVES_OAK = 6,
  WATER = 7,
  SAND = 8,
  COAL_ORE = 9,
  SNOW = 10,
  ICE = 11,
  CACTUS = 12,
  LOG_BIRCH = 13,
  LEAVES_BIRCH = 14,
  LOG_PINE = 15,
  LEAVES_PINE = 16,
  FLOWER_RED = 17,
  FLOWER_YELLOW = 18,
  TALL_GRASS = 19,
  DEAD_BUSH = 20,
  IRON_ORE = 21,
  GOLD_ORE = 22,
  DIAMOND_ORE = 23,
  DEEPSLATE = 24,
  DEEPSLATE_COAL_ORE = 25,
  DEEPSLATE_IRON_ORE = 26,
  DEEPSLATE_GOLD_ORE = 27,
  DEEPSLATE_DIAMOND_ORE = 28,
  STONY_PEAKS = 29,
}

export type WorldSettings = {
  seed: number;
  terrainScale: number;
  heightMultiplier: number;
  caveThreshold: number;
  waterLevel: number;
  renderDistance: number;
  flySpeed: number;
  // Farplane / LOD settings
  farRenderDistance: number;
  lodStep: number;
  // Tier thresholds (in chunks)
  tier1Distance: number; 
  tier2Distance: number; 
  tier3Distance: number;
  tier4Distance: number;
};

export type Position = [number, number, number];

export interface MeshData {
  positions: Float32Array;
  normals: Float32Array;
  uvs: Float32Array;
  indices: Uint32Array;
  colors?: Float32Array; // Added for LOD
}

export interface ChunkMeshData {
  opaque: MeshData;
  cutout: MeshData;
  cutoutDouble: MeshData;
  translucent: MeshData;
}

export interface WorkerTask {
  type: 'CHUNK' | 'LOD';
  id: string;
  cx: number;
  cz: number;
  settings: WorldSettings;
  lodParams?: { step: number; style: 'CUBIC' | 'SMOOTH' };
}

export interface WorkerResult {
  type: 'CHUNK' | 'LOD';
  id: string;
  meshData: ChunkMeshData | MeshData; // Full chunk or simple mesh
}
import fs from 'fs';
import path from 'path';

/**
 * CharacterLoader - Main process service
 * Owns all character asset loading and validation
 * Converts filesystem assets into renderer-ready format
 */
export class CharacterLoader {
  constructor(characterFolder) {
    this.characterFolder = characterFolder;
    this.manifestPath = path.join(characterFolder, 'vsprite.json');
    this.manifest = null;
    this.assetCache = {};  // { layerId: dataUrl }
  }

  /**
   * Load and validate entire character
   * Returns { manifest, assets, colours } ready for renderer
   */
  async load() {
    try {
      console.log('[CharacterLoader] Loading from:', this.characterFolder);

      // 1. Load and parse manifest
      if (!fs.existsSync(this.manifestPath)) {
        throw new Error(`Manifest not found: ${this.manifestPath}`);
      }

      const manifestContent = fs.readFileSync(this.manifestPath, 'utf-8');
      this.manifest = JSON.parse(manifestContent);
      console.log('[CharacterLoader] Manifest loaded:', this.manifest.name, 'with', this.manifest.layers.length, 'layers');

      // 2. Load all layer images as data URLs
      const layersWithAssets = [];
      for (const layer of this.manifest.layers) {
        const filePath = path.join(this.characterFolder, layer.file);

        if (!fs.existsSync(filePath)) {
          console.warn(`[CharacterLoader] ⊘ Missing asset: ${layer.id} at ${filePath}`);
          continue;  // Skip missing layers
        }

        // Read image file and convert to data URL
        const imageBuffer = fs.readFileSync(filePath);
        const dataUrl = `data:image/png;base64,${imageBuffer.toString('base64')}`;
        this.assetCache[layer.id] = dataUrl;

        // Add asset URL to layer definition
        layersWithAssets.push({
          ...layer,
          assetUrl: dataUrl  // Add inline data URL to layer
        });

        console.log(`[CharacterLoader]   ✓ ${layer.id} (${(imageBuffer.length / 1024).toFixed(1)}KB)`);
      }

      // 3. Update manifest with loaded assets
      this.manifest.layers = layersWithAssets;

      console.log(`[CharacterLoader] ✓ Character loaded: ${layersWithAssets.length}/${this.manifest.layers.length} layers ready`);

      return {
        manifest: this.manifest,
        characterFolder: this.characterFolder,
        assetCount: layersWithAssets.length
      };
    } catch (error) {
      console.error('[CharacterLoader] Failed to load character:', error.message);
      throw error;
    }
  }

  /**
   * Get the complete character package for sending to renderer
   */
  getCharacterPackage() {
    if (!this.manifest) {
      throw new Error('Character not loaded. Call load() first.');
    }

    return {
      manifest: this.manifest,
      characterFolder: this.characterFolder,
      colours: {
        skin: '#E8A882',
        hair: '#3B1F0E',
        outfit: '#6B3A2A'
      }
    };
  }

  /**
   * Reload a single layer (for hot reload during dev)
   */
  async reloadLayer(layerId) {
    const layer = this.manifest.layers.find(l => l.id === layerId);
    if (!layer) {
      console.warn(`[CharacterLoader] Layer not found: ${layerId}`);
      return null;
    }

    const filePath = path.join(this.characterFolder, layer.file);
    if (!fs.existsSync(filePath)) {
      console.warn(`[CharacterLoader] Asset file not found: ${filePath}`);
      return null;
    }

    const imageBuffer = fs.readFileSync(filePath);
    const dataUrl = `data:image/png;base64,${imageBuffer.toString('base64')}`;
    this.assetCache[layerId] = dataUrl;

    // Update manifest layer with new asset URL
    const manifestLayer = this.manifest.layers.find(l => l.id === layerId);
    if (manifestLayer) {
      manifestLayer.assetUrl = dataUrl;
    }

    console.log(`[CharacterLoader] ✓ Reloaded: ${layerId}`);
    return dataUrl;
  }
}

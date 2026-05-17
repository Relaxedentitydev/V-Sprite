// LayerManager - manages PixiJS sprites
// Receives manifest with embedded base64 asset URLs from main process
export class LayerManager {
  constructor(app, logger = console.log) {
    this.app = app;
    this.logger = logger;
    this.root = new PIXI.Container();
    this.layers = new Map();
    this.manifest = null;
    app.stage.addChild(this.root);
  }

  async loadCharacter(manifest) {
    try {
      this.logger('[LayerManager] loadCharacter() called');
      this.logger('[LayerManager] Manifest received: ' + (!!manifest) + ' Layers: ' + (manifest?.layers?.length || 0));
      
      if (!manifest || !manifest.layers) {
        throw new Error('Invalid manifest');
      }

      this.manifest = manifest;

      // Set canvas size
      this.app.renderer.resize(manifest.canvas.width || 800, manifest.canvas.height || 800);

      // Sort layers by zIndex
      const sorted = [...manifest.layers].sort((a, b) => a.zIndex - b.zIndex);

      this.logger('[LayerManager] Starting to load ' + sorted.length + ' layers...');

      let successCount = 0;

      // Load each layer
      for (let i = 0; i < sorted.length; i++) {
        const layer = sorted[i];
        const progress = '[' + (i + 1) + '/' + sorted.length + ']';

        try {
          if (!layer.assetUrl) {
            this.logger('[LayerManager] ' + progress + ' ⊘ ' + layer.id + ' - no asset URL');
            continue;
          }

          this.logger('[LayerManager] ' + progress + ' Loading: ' + layer.id);

          // Load texture from base64 data URL via Image first
          const img = new Image();
          img.src = layer.assetUrl;
          
          // Wait for image to load
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = () => reject(new Error('Failed to load image for ' + layer.id));
          });
          
          this.logger('[LayerManager] ' + progress + ' Image loaded, size: ' + img.width + 'x' + img.height);
          
          // Create texture from image
          const texture = PIXI.Texture.from(img);
          this.logger('[LayerManager] ' + progress + ' Texture created');
          
          // Create sprite
          const sprite = new PIXI.Sprite(texture);
          this.logger('[LayerManager] ' + progress + ' Sprite created');
          
          // Position at center of canvas (critical for visibility!)
          sprite.x = (manifest.canvas.width || 800) / 2;
          sprite.y = (manifest.canvas.height || 800) / 2;
          
          // Anchor to center so position is from center point
          sprite.anchor.set(0.5, 0.5);
          
          sprite.zIndex = layer.zIndex;
          sprite.visible = layer.visible !== false;
          sprite.name = layer.id;

          // Apply blend mode
          const blendModeName = layer.blendMode?.toUpperCase() || 'NORMAL';
          sprite.blendMode = PIXI.BLEND_MODES[blendModeName] ?? PIXI.BLEND_MODES.NORMAL;

          this.root.addChild(sprite);
          this.logger('[LayerManager] ' + progress + ' Sprite added, stage has ' + this.root.children.length + ' children');
          
          this.layers.set(layer.id, { sprite, config: layer });

          this.logger('[LayerManager] ' + progress + ' ✓ ' + layer.id + ' (' + img.width + 'x' + img.height + 'px)');
          successCount++;
        } catch (error) {
          this.logger('[LayerManager] ' + progress + ' ✗ ' + layer.id + ': ' + error.message);
        }
      }

      this.root.sortChildren();
      this.logger('[LayerManager] ✓ Character loaded: ' + successCount + '/' + sorted.length + ' layers ready');
      this.logger('[LayerManager] Stage has ' + this.root.children.length + ' children');
      this.logger('[LayerManager] Renderer size: ' + this.app.renderer.width + 'x' + this.app.renderer.height);
      
      // Debug render order and properties
      this.logger('[LayerManager] === FINAL RENDER ORDER ===');
      for (let i = 0; i < this.root.children.length; i++) {
        const sprite = this.root.children[i];
        const config = sorted[i];
        this.logger('[LayerManager] [' + i + '] ' + sprite.name + ': zIdx=' + sprite.zIndex + ' blendMode=' + sprite.blendMode + ' visible=' + sprite.visible + ' alpha=' + sprite.alpha);
      }
      this.logger('[LayerManager] === HAIR LAYERS SPECIFICALLY ===');
      const hairBase = this.layers.get('hair_front');
      const hairOutline = this.layers.get('hair_outline');
      if (hairBase) {
        this.logger('[LayerManager] hair_front: zIdx=' + hairBase.sprite.zIndex + ' visible=' + hairBase.sprite.visible + ' blendMode=' + hairBase.sprite.blendMode);
      }
      if (hairOutline) {
        this.logger('[LayerManager] hair_outline: zIdx=' + hairOutline.sprite.zIndex + ' visible=' + hairOutline.sprite.visible + ' blendMode=' + hairOutline.sprite.blendMode);
      }
      
      // Debug root container and first few sprites
      this.logger('[LayerManager] ROOT CONTAINER: pos=(' + this.root.x + ',' + this.root.y + ') scale=(' + this.root.scale.x + ',' + this.root.scale.y + ') opacity=' + this.root.alpha + ' visible=' + this.root.visible);
      
      if (this.root.children.length > 0) {
        const firstSprite = this.root.children[0];
        this.logger('[LayerManager] FIRST SPRITE: pos=(' + firstSprite.x + ',' + firstSprite.y + ') scale=(' + firstSprite.scale.x + ',' + firstSprite.scale.y + ') opacity=' + firstSprite.alpha + ' visible=' + firstSprite.visible + ' texture=' + (firstSprite.texture ? 'YES' : 'NO'));
        const lastSprite = this.root.children[this.root.children.length - 1];
        this.logger('[LayerManager] LAST SPRITE: pos=(' + lastSprite.x + ',' + lastSprite.y + ') scale=(' + lastSprite.scale.x + ',' + lastSprite.scale.y + ') opacity=' + lastSprite.alpha + ' visible=' + lastSprite.visible + ' texture=' + (lastSprite.texture ? 'YES' : 'NO'));
      }
      
      this.logger('[LayerManager] ✓ Sprites ready - render loop will display them');
      
      return manifest;
    } catch (error) {
      this.logger('[LayerManager] Failed to load character: ' + error.message);
      throw error;
    }
  }

  setLayerVisible(layerId, visible) {
    const layer = this.layers.get(layerId);
    if (layer) {
      layer.sprite.visible = visible;
    }
  }

  applyColourGroup(groupName, hexColour) {
    if (!this.manifest) return;

    this.logger('[LayerManager] applyColourGroup called: group=' + groupName + ' colour=' + hexColour);
    let appliedCount = 0;

    // Convert hex to integer for tinting
    const tintValue = parseInt(hexColour.replace('#', ''), 16);

    for (const layer of this.manifest.layers) {
      if (layer.colourGroup === groupName && layer.colourable) {
        const item = this.layers.get(layer.id);
        if (item) {
          // Apply tint with NORMAL blend mode
          // sprite.tint multiplies RGB values: result = texture * tint
          // For grey (128,128,128), this produces a darker version of the target color
          item.sprite.blendMode = PIXI.BLEND_MODES.NORMAL;
          item.sprite.tint = tintValue;
          
          this.logger('[LayerManager]   ✓ Applied tint to ' + layer.id + ': 0x' + tintValue.toString(16).toUpperCase());
          appliedCount++;
        }
      }
    }
    
    this.logger('[LayerManager] applyColourGroup: Applied to ' + appliedCount + ' layers');
  }

  reloadTexture(layerId, assetUrl) {
    try {
      const layer = this.layers.get(layerId);
      if (!layer) {
        this.logger('[LayerManager] Layer not found for reload: ' + layerId);
        return;
      }

      this.logger('[LayerManager] Reloading texture for: ' + layerId);
      
      // Load image from data URL
      const img = new Image();
      img.src = assetUrl;
      
      img.onload = () => {
        try {
          // Destroy old texture to force cache clear
          if (layer.sprite.texture && layer.sprite.texture !== PIXI.Texture.EMPTY) {
            layer.sprite.texture.destroy(true);
          }
          
          // Create new texture from loaded image
          const texture = PIXI.Texture.from(img);
          
          // Update sprite texture
          layer.sprite.texture = texture;
          
          this.logger('[LayerManager] ✓ Texture reloaded for: ' + layerId);
        } catch (error) {
          this.logger('[LayerManager] Error updating texture: ' + error.message);
        }
      };
      
      img.onerror = () => {
        this.logger('[LayerManager] Failed to load image for texture reload: ' + layerId);
      };
    } catch (error) {
      this.logger('[LayerManager] Error in reloadTexture: ' + error.message);
    }
  }

  setStateGroup(groupName, state) {
    // For state-based layer swapping (e.g., eyes open/closed)
    for (const [id, { config }] of this.layers) {
      if (config.stateGroup === groupName) {
        const visible = config.state === state;
        this.layers.get(id).sprite.visible = visible;
      }
    }
  }
}

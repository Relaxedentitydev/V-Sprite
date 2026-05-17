// Asset Watcher - monitors character folder for live asset reloading
import chokidar from 'chokidar';
import path from 'path';

export function createAssetWatcher(characterFolderPath, onAssetChange) {
  const watcher = chokidar.watch(characterFolderPath, {
    ignored: /(^|[\/\\])\.|node_modules/,
    persistent: true,
    ignoreInitial: true,
  });

  const layerMap = buildLayerMap(characterFolderPath);

  watcher
    .on('change', (filePath) => {
      console.log(`Asset changed: ${filePath}`);
      const layerId = getLayerIdFromPath(filePath, layerMap);
      if (layerId) {
        onAssetChange({
          type: 'change',
          path: `file://${filePath}`,
          layerId
        });
      }
    })
    .on('add', (filePath) => {
      console.log(`Asset added: ${filePath}`);
    });

  return watcher;
}

function buildLayerMap(characterFolderPath) {
  const map = {};
  // This maps file paths to layer IDs for asset lookup
  // Will be populated based on vsprite.json in the app
  return map;
}

function getLayerIdFromPath(filePath, layerMap) {
  // Extract layer ID from file path if it matches a known asset
  // Pattern: layers/{category}/{name}.png
  const match = filePath.match(/layers\/(\w+)\/(.+\.png)$/i);
  if (!match) return null;

  const [, category, filename] = match;
  // Search for matching layer in manifest
  // This is a simplified version - the app should provide the mapping
  return null;
}

export default createAssetWatcher;

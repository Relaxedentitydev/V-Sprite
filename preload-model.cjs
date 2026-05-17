const { ipcRenderer } = require('electron');

console.log('[PRELOAD-MODEL] Initializing...');

const apiObject = {
  // Debug logging - sends renderer logs to main process
  debugLog: (message) => ipcRenderer.invoke('debug:log', message),

  // Character/Manifest - fetches from main process via IPC
  getCharacterInit: async () => {
    try {
      const result = await ipcRenderer.invoke('character:init');
      console.log('[PRELOAD] Got character package with', result.manifest?.layers?.length || 0, 'layers');
      return result;
    } catch (error) {
      console.error('[PRELOAD] Failed to fetch character:', error.message);
      return {
        characterFolder: null,
        manifest: null,
        colours: null,
        error: error.message
      };
    }
  },

  loadManifest: async (path) => {
    console.log('[PRELOAD] loadManifest called');
    return ipcRenderer.invoke('manifest:load', path);
  },

  // Colour
  setColour: (group, hex) => ipcRenderer.invoke('colour:set', { group, hex }),
  onColourUpdated: (callback) => ipcRenderer.on('colour:updated', (e, data) => callback(data)),

  // Layer visibility
  setLayerVisible: (id, visible) => ipcRenderer.invoke('layer:visible', { id, visible }),
  onLayerVisibleChanged: (callback) => ipcRenderer.on('layer:visible', (e, data) => callback(data)),

  // Redeems
  fetchRewards: () => ipcRenderer.invoke('twitch:rewards'),
  bindRedeem: (rewardId, effectId) => ipcRenderer.invoke('redeem:bind', { rewardId, effectId }),
  testEffect: (effectId) => ipcRenderer.invoke('effect:test', effectId),
  onEffectTrigger: (callback) => ipcRenderer.on('effect:trigger', (e, data) => callback(data)),

  // Audio
  setThreshold: (value) => ipcRenderer.invoke('audio:threshold', value),
  onThresholdChanged: (callback) => ipcRenderer.on('audio:threshold', (e, value) => callback(value)),
  getMicrophones: () => ipcRenderer.invoke('audio:devices'),

  // Auth
  connectTwitch: () => ipcRenderer.invoke('twitch:auth'),
  disconnectTwitch: () => ipcRenderer.invoke('twitch:disconnect'),
  onAuthState: (callback) => ipcRenderer.on('auth:state', (e, state) => callback(state)),

  // Model window
  openModelWindow: () => ipcRenderer.invoke('window:model:open'),
  
  // Background transparency
  toggleBackground: (isTransparent) => {
    console.log('[PRELOAD-MODEL] toggleBackground called with:', isTransparent);
    return ipcRenderer.invoke('background:toggle', { isTransparent });
  },
  onBackgroundToggle: (callback) => {
    console.log('[PRELOAD-MODEL] onBackgroundToggle listener being registered');
    ipcRenderer.on('background:toggled', (e, isTransparent) => {
      console.log('[PRELOAD-MODEL] Received background:toggled event, isTransparent:', isTransparent);
      callback(isTransparent);
    });
  },

  // Asset watching
  onAssetChange: (callback) => ipcRenderer.on('assets:changed', (e, data) => callback(data)),

  // Default colours
  _colours: {
    skin: '#E8A882',
    hair: '#3B1F0E',
    outfit: '#6B3A2A'
  }
};

try {
  // With contextIsolation: false, directly attach to window
  window.vsprite = apiObject;
  console.log('[PRELOAD-MODEL] ✓ window.vsprite API exposed');
} catch (error) {
  console.error('[PRELOAD-MODEL] ✗ Failed to expose API:', error.message);
}

const { contextBridge, ipcRenderer } = require('electron');

console.log('[PRELOAD-EDITOR] Starting...');

// Create the API object
const apiObject = {
  // Character/Manifest
  getCharacterInit: () => {
    console.log('[PRELOAD] getCharacterInit called');
    return ipcRenderer.invoke('character:init');
  },

  loadManifest: (path) => {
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
  
  // Model window - this is the critical one
  openModelWindow: () => {
    console.log('[PRELOAD] openModelWindow called');
    return ipcRenderer.invoke('window:model:open');
  },
  
  // Background transparency toggle
  toggleBackground: (isTransparent) => ipcRenderer.invoke('background:toggle', { isTransparent }),
  
  // Asset watching
  onAssetChange: (callback) => ipcRenderer.on('assets:changed', (e, data) => callback(data)),
  
  // State
  _colours: {
    skin: '#E8A882',
    hair: '#3B1F0E',
    outfit: '#6B3A2A'
  }
};

try {
  contextBridge.exposeInMainWorld('vsprite', apiObject);
  console.log('[PRELOAD-EDITOR] SUCCESS: window.vsprite API exposed');
  console.log('[PRELOAD-EDITOR] Available methods:', Object.keys(apiObject).filter(k => typeof apiObject[k] === 'function'));
} catch (error) {
  console.error('[PRELOAD-EDITOR] ERROR exposing API:', error.message);
  console.error('[PRELOAD-EDITOR] Stack:', error.stack);
}

import { app, BrowserWindow, Menu, Tray, ipcMain, safeStorage, dialog, protocol, nativeImage } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import Store from 'electron-store';
import chokidar from 'chokidar';
import fs from 'fs';
import { CharacterLoader } from './services/characterLoader.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const store = new Store({
  schema: {
    twitchAccessToken: { type: 'string' },
    twitchTokenExpiry: { type: 'number' },
    twitchUserId: { type: 'string' },
    twitchDisplayName: { type: 'string' },
    characterFolder: { type: 'string' },
    colours: {
      type: 'object'
    },
    layerVisibility: {
      type: 'object'
    },
    redeemBindings: {
      type: 'object'
    },
    microphoneDeviceId: { type: 'string' },
    voiceThreshold: { type: 'number' },
    releaseDelay: { type: 'number' },
    modelWindowBounds: {
      type: 'object'
    },
    clickThrough: { type: 'boolean' },
    editorWindowBounds: {
      type: 'object'
    }
  },
  defaults: {
    colours: {
      skin: '#E8A882',
      hair: '#3B1F0E',
      outfit: '#6B3A2A'
    },
    layerVisibility: {},
    redeemBindings: {},
    voiceThreshold: 0.015,
    releaseDelay: 120,
    modelWindowBounds: { x: 100, y: 100, width: 800, height: 800 },
    clickThrough: false,
    editorWindowBounds: { x: 200, y: 200, width: 1000, height: 700 }
  }
});

let modelWindow;
let editorWindow;
let tray;
let assetWatcher;

// Character loader - main process service
let characterLoader = null;

// ============ Initialize Character ============
async function initializeCharacter() {
  try {
    console.log('[APP] Initializing character...');
    
    const characterFolder = store.get('characterFolder') || path.join(__dirname, 'characters/default');
    
    // Create loader and load all assets
    characterLoader = new CharacterLoader(characterFolder);
    await characterLoader.load();
    
    console.log('[APP] ✓ Character ready for renderer');
    return characterLoader.getCharacterPackage();
  } catch (error) {
    console.error('[APP] ✗ Failed to initialize character:', error.message);
    throw error;
  }
}

function createModelWindow() {
  try {
    const bounds = store.get('modelWindowBounds');
    
    console.log('[MODEL-WINDOW] Creating with bounds:', bounds);
    console.log('[MODEL-WINDOW] Character ready:', !!characterLoader);
    
    modelWindow = new BrowserWindow({
      x: bounds.x,
      y: bounds.y,
      width: bounds.width,
      height: bounds.height,
      transparent: true,
      frame: false,
      alwaysOnTop: true,
      skipTaskbar: true,
      resizable: true,
      hasShadow: false,
      acceptFirstMouse: true,
      focusable: true,
      backgroundColor: '#1a1a1a',
      webPreferences: {
        preload: path.join(__dirname, 'preload-model.cjs'),
        nodeIntegration: false,
        contextIsolation: false,
        sandbox: false,
        enableRemoteModule: false,
        v8CacheOptions: 'none'
      }
    });

    // Setup file protocol for asset loading
    if (!protocol.isProtocolRegistered('file')) {
      protocol.registerFileProtocol('file', (request, callback) => {
        const url = request.url.substr(7);
        callback({ path: decodeURI(url) });
      });
    }

    // Load HTML
    modelWindow.loadFile(path.join(__dirname, 'src/model/model.html'));
    
    modelWindow.webContents.on('did-finish-load', () => {
      console.log('[MODEL-WINDOW] HTML loaded');
    });
    
    console.log('[MODEL-WINDOW] Showing window...');
    modelWindow.show();
    modelWindow.focus();
    
    // Ensure clicks are registered
    modelWindow.webContents.on('before-input-event', (event, input) => {
      // Log mouse events for debugging
      if (input.type === 'mouseDown' || input.type === 'mouseUp') {
        console.log('[MODEL-WINDOW] Mouse event:', input.type, 'x=', input.x, 'y=', input.y);
      }
    });

    if (process.env.NODE_ENV === 'dev') {
      modelWindow.webContents.openDevTools();
      console.log('[MODEL-WINDOW] Dev tools opened');
    }

    modelWindow.on('closed', () => {
      console.log('[MODEL-WINDOW] Closed');
      modelWindow = null;
      if (assetWatcher) {
        assetWatcher.close();
        assetWatcher = null;
      }
    });

    modelWindow.webContents.on('crashed', () => {
      console.error('[MODEL-WINDOW] Renderer process crashed');
    });

    modelWindow.webContents.on('render-process-gone', (event, details) => {
      console.error('[MODEL-WINDOW] Render process gone:', details);
    });

    modelWindow.on('move', saveWindowBounds);
    modelWindow.on('resize', saveWindowBounds);

    // Apply click-through setting - only forward if TRUE
    const clickThrough = store.get('clickThrough', false);
    if (clickThrough) {
      modelWindow.setIgnoreMouseEvents(true, { forward: true });
    } else {
      modelWindow.setIgnoreMouseEvents(false);
    }

    // Start asset watcher with character loader
    if (characterLoader) {
      startAssetWatcher(characterLoader.characterFolder, characterLoader.manifest);
    }

    console.log('[MODEL-WINDOW] Setup complete');
    return modelWindow;
  } catch (error) {
    console.error('[MODEL-WINDOW] Error creating:', error);
    if (modelWindow && !modelWindow.isDestroyed()) {
      modelWindow.destroy();
    }
    modelWindow = null;
    throw error;
  }
}

function startAssetWatcher(characterFolder, manifest) {
  if (assetWatcher) {
    assetWatcher.close();
  }

  console.log('[ASSET-WATCHER] Starting for:', characterFolder);
  
  assetWatcher = chokidar.watch(characterFolder, {
    ignored: /(^|[\/\\])\.|node_modules/,
    persistent: true,
    ignoreInitial: true,
  });

  // Map layer files to layer IDs
  const layerMap = {};
  
  if (manifest && manifest.layers) {
    manifest.layers.forEach(layer => {
      if (layer.file) {
        layerMap[layer.file.toLowerCase()] = layer.id;
        console.log('[ASSET-WATCHER] Mapped:', layer.id, '→', layer.file);
      }
    });
  }

  assetWatcher.on('change', (filePath) => {
    const relPath = path.relative(characterFolder, filePath).replace(/\\/g, '/');
    const layerId = layerMap[filePath.toLowerCase()] || layerMap[relPath.toLowerCase()];
    
    if (layerId && modelWindow && !modelWindow.isDestroyed()) {
      console.log('[ASSET-WATCHER] Change detected:', layerId);
      
      // Read the updated file and send as data URL
      try {
        if (fs.existsSync(filePath)) {
          const imageBuffer = fs.readFileSync(filePath);
          // Add timestamp to bust browser/PIXI cache
          const dataUrl = `data:image/png;base64,${imageBuffer.toString('base64')}#t=${Date.now()}`;
          
          console.log('[ASSET-WATCHER] Sending updated asset:', layerId);
          modelWindow.webContents.send('assets:changed', {
            type: 'change',
            path: filePath,
            layerId,
            assetUrl: dataUrl
          });
        }
      } catch (error) {
        console.error('[ASSET-WATCHER] Failed to read updated asset:', error.message);
      }
    }
  });
  
  console.log('[ASSET-WATCHER] Ready with', Object.keys(layerMap).length, 'layers');
}

function createEditorWindow() {
  try {
    const bounds = store.get('editorWindowBounds');
    
    console.log('Creating editor window with preload:', path.join(__dirname, 'preload-editor.js'));

    editorWindow = new BrowserWindow({
      x: bounds.x,
      y: bounds.y,
      width: bounds.width,
      height: bounds.height,
      webPreferences: {
        preload: path.join(__dirname, 'preload-editor.js'),
        nodeIntegration: false,
        contextIsolation: true
      }
    });

    console.log('Editor window created, loading HTML...');
    editorWindow.loadFile(path.join(__dirname, 'src/editor/editor.html'));

    if (process.env.NODE_ENV === 'dev') {
      editorWindow.webContents.openDevTools();
      console.log('Dev tools opened for editor');
    }

    editorWindow.webContents.on('did-finish-load', () => {
      console.log('Editor window finished loading');
      // Verify preload is accessible
      editorWindow.webContents.executeJavaScript(`
        (function() {
          const available = typeof window.vsprite !== 'undefined';
          console.log('Editor: window.vsprite available?', available);
          if (available) {
            console.log('Editor: window.vsprite.openModelWindow available?', typeof window.vsprite.openModelWindow !== 'undefined');
            console.log('Editor: window.vsprite methods:', Object.keys(window.vsprite).filter(k => typeof window.vsprite[k] === 'function'));
          }
          // Send status back to main process
          return available;
        })();
      `).then(result => {
        console.log('[MAIN] Editor preload status:', result ? '✓ Available' : '✗ NOT AVAILABLE');
      }).catch(err => {
        console.error('[MAIN] Error checking preload:', err.message);
      });
    });

    editorWindow.on('closed', () => {
      editorWindow = null;
    });

    editorWindow.on('move', saveWindowBounds);
    editorWindow.on('resize', saveWindowBounds);

    return editorWindow;
  } catch (error) {
    console.error('Error creating editor window:', error);
    if (editorWindow && !editorWindow.isDestroyed()) {
      editorWindow.destroy();
    }
    editorWindow = null;
    throw error;
  }
}

function saveWindowBounds() {
  if (modelWindow && !modelWindow.isDestroyed()) {
    const bounds = modelWindow.getBounds();
    store.set('modelWindowBounds', bounds);
  }
  if (editorWindow && !editorWindow.isDestroyed()) {
    const bounds = editorWindow.getBounds();
    store.set('editorWindowBounds', bounds);
  }
}

function createTray() {
  const iconPath = path.join(__dirname, 'assets/app/tray-icon.png');
  
  // Create tray with icon if it exists, otherwise use a fallback
  let trayIcon;
  if (fs.existsSync(iconPath)) {
    trayIcon = iconPath;
  } else {
    // Use a blank/empty icon on macOS if PNG doesn't exist
    trayIcon = nativeImage.createEmpty();
  }
  
  tray = new Tray(trayIcon);

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Open Editor',
      click: () => {
        if (!editorWindow) {
          createEditorWindow();
        } else {
          editorWindow.show();
          editorWindow.focus();
        }
      }
    },
    {
      label: 'Model Click-Through',
      type: 'checkbox',
      checked: store.get('clickThrough', true),
      click: (item) => {
        store.set('clickThrough', item.checked);
        if (modelWindow) {
          modelWindow.setIgnoreMouseEvents(item.checked, { forward: true });
        }
      }
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        app.quit();
      }
    }
  ]);

  tray.setContextMenu(contextMenu);

  tray.on('click', () => {
    if (!modelWindow) {
      createModelWindow();
    } else {
      modelWindow.show();
      modelWindow.focus();
    }
  });
}

app.on('ready', async () => {
  console.log('[APP] Ready event fired');
  
  try {
    // Load character and all assets on startup
    await initializeCharacter();
  } catch (error) {
    console.error('[APP] Failed to initialize character, continuing with empty state...');
  }
  
  // Create windows
  console.log('[APP] Creating editor window...');
  createEditorWindow();
  
  // DO NOT create model window automatically - wait for user to click "Open Model Window"
  console.log('[APP] Model window will open on user request from editor');
  
  console.log('[APP] Creating tray...');
  createTray();
  
  console.log('[APP] Application ready');
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (!modelWindow) {
    createModelWindow();
  }
});

// ============ IPC Handlers ============

// Debug logging from renderer
ipcMain.handle('debug:log', async (event, message) => {
  console.log('[RENDERER]', message);
  return true;
});

// Get character package - includes manifest + data URLs for all assets
ipcMain.handle('character:init', async (event) => {
  try {
    console.log('[IPC] character:init requested');
    
    if (!characterLoader) {
      console.log('[IPC] Character not loaded, initializing...');
      await initializeCharacter();
    }
    
    const pkg = characterLoader.getCharacterPackage();
    console.log('[IPC] Returning character package with', pkg.manifest.layers.length, 'layers');
    return pkg;
  } catch (error) {
    console.error('[IPC] Failed to get character:', error.message);
    throw error;
  }
});

// Character/Manifest - now handled by character:init
ipcMain.handle('manifest:load', async (event, manifestPath) => {
  try {
    console.log('[IPC] manifest:load called (deprecated - use character:init)');
    
    if (!characterLoader) {
      throw new Error('Character not loaded');
    }
    
    return characterLoader.manifest;
  } catch (error) {
    console.error('[IPC] manifest:load failed:', error.message);
    throw error;
  }
});

// Colour
ipcMain.handle('colour:set', async (event, { group, hex }) => {
  const colours = store.get('colours', {});
  colours[group] = hex;
  store.set('colours', colours);
  
  // Broadcast to model window
  if (modelWindow && !modelWindow.isDestroyed()) {
    modelWindow.webContents.send('colour:updated', { group, hex });
  }
  
  return true;
});

// Layer visibility
ipcMain.handle('layer:visible', async (event, { id, visible }) => {
  const visibility = store.get('layerVisibility', {});
  visibility[id] = visible;
  store.set('layerVisibility', visibility);
  
  // Broadcast to model window
  if (modelWindow && !modelWindow.isDestroyed()) {
    modelWindow.webContents.send('layer:visible', { id, visible });
  }
  
  return true;
});

// Background transparency toggle
ipcMain.handle('background:toggle', async (event, { isTransparent }) => {
  console.log('[IPC] background:toggle called, isTransparent:', isTransparent);
  // Store preference
  store.set('backgroundTransparent', isTransparent);
  
  // Send toggle command to model window
  if (modelWindow && !modelWindow.isDestroyed()) {
    console.log('[IPC] Sending background:toggled to model window');
    modelWindow.webContents.send('background:toggled', isTransparent);
  } else {
    console.warn('[IPC] Model window not available');
  }
  
  return true;
});

// Twitch
ipcMain.handle('twitch:rewards', async (event) => {
  // TODO: Fetch from Twitch API
  return [];
});

ipcMain.handle('twitch:auth', async (event) => {
  // TODO: Implement OAuth flow
  return null;
});

ipcMain.handle('twitch:disconnect', async (event) => {
  store.delete('twitchAccessToken');
  store.delete('twitchTokenExpiry');
  store.delete('twitchUserId');
  store.delete('twitchDisplayName');
  return true;
});

// Redeems
ipcMain.handle('redeem:bind', async (event, { rewardId, effectId }) => {
  const bindings = store.get('redeemBindings', {});
  bindings[rewardId] = effectId;
  store.set('redeemBindings', bindings);
  return true;
});

ipcMain.handle('effect:test', async (event, effectId) => {
  // Trigger effect in model window
  if (modelWindow && !modelWindow.isDestroyed()) {
    modelWindow.webContents.send('effect:trigger', { effectId });
  }
  return true;
});

// Audio
ipcMain.handle('audio:threshold', async (event, value) => {
  store.set('voiceThreshold', value);
  
  if (modelWindow && !modelWindow.isDestroyed()) {
    modelWindow.webContents.send('audio:threshold', value);
  }
  
  return true;
});

ipcMain.handle('audio:devices', async (event) => {
  // TODO: Get audio device list
  return [];
});

// Windows
ipcMain.handle('window:model:open', async (event) => {
  try {
    console.log('[IPC] window:model:open called');
    
    // Ensure character is loaded
    if (!characterLoader) {
      console.log('[IPC] Character not loaded, initializing now...');
      await initializeCharacter();
    }
    
    if (!modelWindow) {
      console.log('[IPC] Model window does not exist, creating...');
      createModelWindow();
      console.log('[IPC] Model window created');
    } else if (modelWindow.isDestroyed()) {
      console.log('[IPC] Model window was destroyed, recreating...');
      modelWindow = null;
      createModelWindow();
    } else {
      console.log('[IPC] Model window exists, showing...');
      modelWindow.show();
      modelWindow.focus();
    }
    console.log('[IPC] Model window ready');
    return { success: true };
  } catch (error) {
    console.error('[IPC] Failed to open model window:', error);
    return { success: false, error: error.message };
  }
});

export { app, store, modelWindow, editorWindow };

// Editor UI - Full Implementation
console.log('Editor window initialized.');

// Colour presets
const SKIN_PRESETS = [
  { name: 'Porcelain',  hex: '#FFE8D6' },
  { name: 'Fair',       hex: '#F5C8A8' },
  { name: 'Light',      hex: '#E8A882' },
  { name: 'Medium',     hex: '#C68642' },
  { name: 'Tan',        hex: '#A0522D' },
  { name: 'Brown',      hex: '#7D4427' },
  { name: 'Deep',       hex: '#4A2912' },
  { name: 'Cool Fair',  hex: '#F0D5C8' },
];

const HAIR_PRESETS = [
  { name: 'Black',      hex: '#1A1A1A' },
  { name: 'Dark Brown', hex: '#3B1F0E' },
  { name: 'Brown',      hex: '#6B3A2A' },
  { name: 'Auburn',     hex: '#922B21' },
  { name: 'Blonde',     hex: '#D4A017' },
  { name: 'Platinum',   hex: '#E8E0D0' },
  { name: 'Silver',     hex: '#C0C0C0' },
  { name: 'Pink',       hex: '#E879A0' },
  { name: 'Blue',       hex: '#4A90D9' },
  { name: 'Purple',     hex: '#8B5CF6' },
  { name: 'Red',        hex: '#DC2626' },
  { name: 'Green',      hex: '#16A34A' },
];

const OUTFIT_PRESETS = [
  { name: 'Black',      hex: '#1A1A1A' },
  { name: 'Navy',       hex: '#0F172A' },
  { name: 'Grey',       hex: '#6B7280' },
  { name: 'White',      hex: '#F5F5F5' },
  { name: 'Red',        hex: '#DC2626' },
  { name: 'Blue',       hex: '#2563EB' },
  { name: 'Purple',     hex: '#A855F7' },
  { name: 'Pink',       hex: '#EC4899' },
];

const EFFECTS = [
  { id: 'shake', name: 'Shake' },
  { id: 'bounce', name: 'Bounce' },
  { id: 'spin', name: 'Spin' },
  { id: 'blush', name: 'Blush' },
  { id: 'sparkles', name: 'Sparkles' },
  { id: 'heart_eyes', name: 'Heart Eyes' },
  { id: 'scream', name: 'Scream' }
];

// Wait for preload to be available
function waitForPreload(maxAttempts = 20) {
  return new Promise((resolve, reject) => {
    let attempts = 0;
    
    const check = setInterval(() => {
      attempts++;
      console.log(`[EDITOR] Checking for window.vsprite... attempt ${attempts}/${maxAttempts}`, typeof window.vsprite);
      
      if (typeof window.vsprite !== 'undefined') {
        clearInterval(check);
        console.log('[EDITOR] ✓ window.vsprite available!');
        resolve(window.vsprite);
      } else if (attempts >= maxAttempts) {
        clearInterval(check);
        reject(new Error('Preload did not load within timeout'));
      }
    }, 200);
  });
}

// Initialize UI
async function init() {
  console.log('[EDITOR] Initializing...');
  
  try {
    await waitForPreload();
    console.log('[EDITOR] Preload loaded successfully');
  } catch (error) {
    console.error('[EDITOR] Preload failed to load:', error);
    document.body.innerHTML = `<div style="padding: 20px; color: red; font-family: monospace;">
      <h2>Initialization Error</h2>
      <p>${error.message}</p>
      <p>Check browser console for details</p>
    </div>`;
    return;
  }
  
  renderColourPresets('skinPresets', SKIN_PRESETS, 'skin');
  renderColourPresets('hairPresets', HAIR_PRESETS, 'hair');
  renderColourPresets('outfitPresets', OUTFIT_PRESETS, 'outfit');
  
  setupTabs();
  setupEventListeners();
  
  // Load stored colours
  loadStoredColours();
  
  console.log('[EDITOR] Initialization complete');
}

function renderColourPresets(containerId, presets, group) {
  const container = document.getElementById(containerId);
  container.innerHTML = '';
  
  presets.forEach(preset => {
    const btn = document.createElement('button');
    btn.className = 'colour-preset';
    btn.style.backgroundColor = preset.hex;
    btn.title = preset.name;
    btn.dataset.hex = preset.hex;
    btn.addEventListener('click', async () => {
      await window.vsprite.setColour(group, preset.hex);
      updateActivePreset(containerId, preset.hex);
    });
    container.appendChild(btn);
  });
}

function updateActivePreset(containerId, hex) {
  const container = document.getElementById(containerId);
  container.querySelectorAll('.colour-preset').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.hex === hex);
  });
}

function loadStoredColours() {
  // Try to get colours from model window's internal state
  setTimeout(() => {
    if (!window.vsprite) {
      console.warn('window.vsprite not available yet, retrying...');
      setTimeout(loadStoredColours, 500);
      return;
    }
    
    window.vsprite._colours = window.vsprite._colours || {};
    const colours = window.vsprite._colours;
    
    if (colours.skin) {
      document.getElementById('skinColourPicker').value = colours.skin;
      updateActivePreset('skinPresets', colours.skin);
    }
    if (colours.hair) {
      document.getElementById('hairColourPicker').value = colours.hair;
      updateActivePreset('hairPresets', colours.hair);
    }
    if (colours.outfit) {
      document.getElementById('outfitColourPicker').value = colours.outfit;
      updateActivePreset('outfitPresets', colours.outfit);
    }
  }, 500);
}

function setupTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabName = btn.dataset.tab;
      
      // Update active tab button
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      // Update active pane
      tabPanes.forEach(pane => pane.classList.remove('active'));
      document.getElementById(tabName).classList.add('active');
    });
  });
}

function setupEventListeners() {
  // Open Model Button
  const openBtn = document.getElementById('openModelBtn');
  if (!openBtn) {
    console.error('Editor: openModelBtn not found in DOM');
    return;
  }
  
  openBtn.addEventListener('click', async () => {
    try {
      console.log('Editor: Button clicked, window.vsprite:', typeof window.vsprite);
      if (!window.vsprite) {
        throw new Error('window.vsprite not available - preload not loaded');
      }
      if (!window.vsprite.openModelWindow) {
        throw new Error('window.vsprite.openModelWindow not available');
      }
      console.log('Editor: Calling openModelWindow...');
      const result = await window.vsprite.openModelWindow();
      console.log('Editor: Model window opened:', result);
    } catch (error) {
      console.error('Editor: Failed to open model window:', error);
      alert('Failed to open model window: ' + error.message);
    }
  });

  // Colour Pickers
  document.getElementById('skinColourPicker').addEventListener('change', async (e) => {
    await window.vsprite.setColour('skin', e.target.value);
    updateActivePreset('skinPresets', e.target.value);
  });

  document.getElementById('hairColourPicker').addEventListener('change', async (e) => {
    await window.vsprite.setColour('hair', e.target.value);
    updateActivePreset('hairPresets', e.target.value);
  });

  document.getElementById('outfitColourPicker').addEventListener('change', async (e) => {
    await window.vsprite.setColour('outfit', e.target.value);
    updateActivePreset('outfitPresets', e.target.value);
  });

  // Background Transparency Toggle
  const bgToggle = document.getElementById('backgroundTransparentToggle');
  if (bgToggle) {
    bgToggle.addEventListener('change', async (e) => {
      try {
        console.log('[EDITOR] Background toggle clicked, checked:', e.target.checked);
        const result = await window.vsprite.toggleBackground(e.target.checked);
        console.log('[EDITOR] Background toggled, result:', result);
      } catch (error) {
        console.error('[EDITOR] Failed to toggle background:', error);
      }
    });
    console.log('[EDITOR] Background toggle listener attached');
  } else {
    console.warn('[EDITOR] Background toggle element not found!');
  }

  // Audio Tab
  document.getElementById('testAudioBtn').addEventListener('click', () => {
    console.log('Testing audio — make noise to see mouth change');
  });

  document.getElementById('thresholdSlider').addEventListener('input', (e) => {
    const value = parseFloat(e.target.value);
    document.getElementById('thresholdValue').textContent = value.toFixed(3);
    window.vsprite.setThreshold(value);
  });

  document.getElementById('releaseDelaySlider').addEventListener('input', (e) => {
    document.getElementById('releaseDelayValue').textContent = e.target.value + 'ms';
  });

  // Redeems Tab - Populate Effect Dropdowns
  populateRedeemEffects();

  // Settings Tab
  document.getElementById('twitchConnectBtn').addEventListener('click', () => {
    console.log('Twitch connection — coming soon');
    alert('Twitch integration coming soon');
  });

  document.getElementById('resetBtn').addEventListener('click', () => {
    if (confirm('Reset all settings to defaults?')) {
      window.vsprite.setColour('skin', '#E8A882');
      window.vsprite.setColour('hair', '#3B1F0E');
      window.vsprite.setColour('outfit', '#6B3A2A');
      loadStoredColours();
    }
  });
}

function populateRedeemEffects() {
  const redeemsList = document.getElementById('redeemsList');
  redeemsList.innerHTML = '';

  // For now, show sample effects
  EFFECTS.forEach(effect => {
    const item = document.createElement('div');
    item.className = 'redeem-item';
    item.innerHTML = `
      <div class="redeem-item-title">
        <strong>${effect.name}</strong>
        <div class="redeem-item-cost">Test Effect</div>
      </div>
      <button class="btn" onclick="testEffect('${effect.id}')">Test</button>
    `;
    redeemsList.appendChild(item);
  });
}

// Global function for testing effects
window.testEffect = async (effectId) => {
  console.log(`Testing effect: ${effectId}`);
  await window.vsprite.testEffect(effectId);
};

document.addEventListener('DOMContentLoaded', init);

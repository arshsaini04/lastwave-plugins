/* Atelier — LastWave 3.0 theme script (apiVersion: 1)
 * Loads Inter typography and adds a player-bar Carbon (Dark) / Paper (Light) toggle
 * synced with Store variants. Runs as a function body with LastWave & pluginId in scope. */

const FONT_LINK_ID = 'at-fonts';
const FONT_CSS_URL =
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap';

const store = typeof LastWave?.storage === 'function' ? LastWave.storage(pluginId) : null;
let disposed = false;
let offControl = null;
let offVariant = null;
let fontLink = null;

function ensureFonts() {
  if (disposed || !document.head || fontLink?.isConnected) return;
  document.getElementById(FONT_LINK_ID)?.remove();
  const link = document.createElement('link');
  link.id = FONT_LINK_ID;
  link.rel = 'stylesheet';
  link.href = FONT_CSS_URL;
  document.head.append(link);
  fontLink = link;
}

function variantToMode(variant) {
  return variant === 'paper' ? 'light' : 'dark';
}

function resolveInitialMode() {
  const saved = store?.get?.('mode', null);
  if (saved === 'light' || saved === 'dark') return saved;
  const variant = typeof LastWave?.theme?.getVariant === 'function' ? LastWave.theme.getVariant() : '';
  return variantToMode(variant);
}

let currentMode = resolveInitialMode();

function mountToggleControl() {
  if (disposed || typeof LastWave?.ui?.registerPlayerBarControl !== 'function') return;
  offControl?.();
  offControl = null;
  const nextIsLight = currentMode !== 'light';
  offControl = LastWave.ui.registerPlayerBarControl(
    {
      id: 'atelier-mode-toggle',
      label: nextIsLight ? 'Switch to Paper (Light)' : 'Switch to Carbon (Dark)',
      icon: nextIsLight ? 'sun' : 'moon',
      onClick: () => {
        if (disposed) return;
        applyMode(currentMode === 'light' ? 'dark' : 'light', true);
      },
    },
    pluginId
  );
}

function applyMode(mode, persist) {
  if (disposed) return;
  currentMode = mode === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.atelierMode = currentMode;
  if (persist) {
    store?.set?.('mode', currentMode);
  }
  mountToggleControl();
}

ensureFonts();
applyMode(currentMode, false);

if (typeof LastWave?.theme?.onVariantChange === 'function') {
  offVariant = LastWave.theme.onVariantChange((variant) => {
    if (!disposed) applyMode(variantToMode(variant), true);
  });
}

return () => {
  disposed = true;
  offControl?.();
  offControl = null;
  offVariant?.();
  offVariant = null;
  fontLink?.remove();
  fontLink = null;
  delete document.documentElement.dataset.atelierMode;
};

import { MSG } from '../shared/messages.js';

const tmdbInput = document.getElementById('tmdb-key');
const autoPlayInput = document.getElementById('auto-play');
const autoPauseInput = document.getElementById('auto-pause');
const status = document.getElementById('status');
const saveButton = document.getElementById('save');
const clearButton = document.getElementById('clear-cache');

function showStatus(message, isError = false) {
  status.textContent = message;
  status.style.color = isError ? '#f87171' : '#34d399';
}

async function loadSettings() {
  const values = await chrome.storage.local.get(['tmdbApiKey', 'wosAutoPause', 'wosAutoPlay']);
  tmdbInput.value = values.tmdbApiKey || '';
  autoPlayInput.checked = values.wosAutoPlay !== false;
  autoPauseInput.checked = !!values.wosAutoPause;
}

async function saveSettings() {
  saveButton.disabled = true;
  try {
    await chrome.storage.local.set({
      tmdbApiKey: tmdbInput.value.trim(),
      wosAutoPlay: autoPlayInput.checked,
      wosAutoPause: autoPauseInput.checked,
    });
    showStatus('Settings saved.');
  } catch (error) {
    showStatus(`Could not save settings: ${error.message}`, true);
  } finally {
    saveButton.disabled = false;
  }
}

async function clearCache() {
  clearButton.disabled = true;
  try {
    const values = await chrome.storage.local.get(null);
    const cacheKeys = Object.keys(values).filter(
      (key) => key.startsWith('wos_cache_') || key.startsWith('wos_cast_') || key.startsWith('wos_mc_')
    );
    if (cacheKeys.length) await chrome.storage.local.remove(cacheKeys);
    const result = await chrome.runtime.sendMessage({ type: MSG.CLEAR_CAST_CACHE });
    if (!result?.ok) throw new Error(result?.error || 'Please try again.');
    showStatus('Cache cleared.');
  } catch (error) {
    showStatus(`Could not clear cached data: ${error.message}`, true);
  } finally {
    clearButton.disabled = false;
  }
}

const reveal = document.getElementById('reveal');
reveal.addEventListener('click', () => {
  const show = tmdbInput.type === 'password';
  tmdbInput.type = show ? 'text' : 'password';
  reveal.textContent = show ? 'Hide' : 'Show';
  reveal.setAttribute('aria-pressed', String(show));
});
if (/mac/i.test(navigator.userAgentData?.platform || navigator.platform)) {
  document.getElementById('modifier').textContent = '⌥';
}
document.querySelector('form').addEventListener('submit', (event) => {
  event.preventDefault();
  saveSettings();
});
document.querySelector('form').addEventListener('input', () => {
  status.style.color = '';
  status.textContent = 'Unsaved changes';
});
clearButton.addEventListener('click', clearCache);
loadSettings().catch((error) => showStatus(`Could not load settings: ${error.message}`, true));

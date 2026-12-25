/**
 * Konfigurasi Sinkronisasi Google Sheets — SATU TEMPAT SAJA
 * Tempel Web App URL dari Google Apps Script (yang berakhiran /exec) di bawah ini.
 */
window.OPS_SYNC_CONFIG = {
  URL: 'https://script.google.com/macros/s/AKfycbxQTlCD8d0zZs6SBTnGu3hhK7HBXwb1poaOIcm7EpNZOnC7Q88Z62DJwF5fhIymBfjU/exec', // Contoh: 'https://script.google.com/macros/s/AKfycbxxxx/exec'
  PIN: ''  // Opsional: samakan dengan SECRET_PIN di Code.gs
};

window.OPS_SYNC = {
  isEnabled() {
    const u = (window.OPS_SYNC_CONFIG && window.OPS_SYNC_CONFIG.URL || '').trim();
    return u.startsWith('https://script.google.com/');
  },

  async load(key) {
    if (!this.isEnabled()) return null;
    try {
      const cfg = window.OPS_SYNC_CONFIG;
      const qs = new URLSearchParams({ action: 'get', key });
      if (cfg.PIN) qs.set('pin', cfg.PIN);
      const res = await fetch(`${cfg.URL}?${qs.toString()}`, { method: 'GET', cache: 'no-store' });
      const json = await res.json();
      if (json && json.ok && json.found) {
        return { data: json.data, updatedAt: json.updatedAt };
      }
      return null;
    } catch (err) {
      console.warn('[OPS_SYNC] Gagal memuat dari Google Sheets:', key, err);
      return null;
    }
  },

  async save(key, data) {
    if (!this.isEnabled()) return { ok: false, skipped: true };
    try {
      const cfg = window.OPS_SYNC_CONFIG;
      const res = await fetch(cfg.URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ key, data, pin: cfg.PIN || '' })
      });
      return await res.json();
    } catch (err) {
      console.warn('[OPS_SYNC] Gagal menyimpan ke Google Sheets:', key, err);
      return { ok: false, error: String(err) };
    }
  }
};
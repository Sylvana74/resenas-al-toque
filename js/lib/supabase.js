'use strict';

window.SupabaseLib = (function () {
  let client = null;

  function createClient() {
    if (client) {
      return client;
    }
    const config = window.APP_CONFIG;
    if (!config) {
      throw new Error('Falta cargar js/config.js');
    }
    const url = String(config.SUPABASE_URL || '').trim().replace(/\/+$/, '');
    const key = String(config.SUPABASE_ANON_KEY || '').trim();
    const urlIsValid = /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url);
    const keyIsValid = key.length > 20 && key.indexOf('TU_ANON_KEY') === -1;
    if (!urlIsValid || !keyIsValid) {
      throw new Error('Completá SUPABASE_URL y SUPABASE_ANON_KEY en js/config.js');
    }
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      throw new Error('No se pudo cargar supabase-js desde el CDN');
    }
    client = window.supabase.createClient(url, key);
    return client;
  }

  return {
    createClient: createClient
  };
})();

import React, { useEffect, useState, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';

// Aviso obligatorio de actualización (solo iOS nativo).
// Consulta la versión publicada en la App Store y, si es mayor que la instalada, muestra
// un cartel estilo iOS que no se puede cerrar. Ante cualquier error NO bloquea la app.

const BUNDLE_ID = 'com.aitems.app';
const COUNTRIES = ['', 'uy', 'ar', 'us', 'es', 'mx', 'cl', 'co', 'br'];

const toParts = (v) => String(v || '').split('.').map((n) => parseInt(n, 10) || 0);

// true si a > b
const isNewer = (a, b) => {
  const pa = toParts(a);
  const pb = toParts(b);
  for (let i = 0; i < Math.max(pa.length, pb.length); i += 1) {
    const x = pa[i] || 0;
    const y = pb[i] || 0;
    if (x > y) return true;
    if (x < y) return false;
  }
  return false;
};

async function fetchStoreInfo() {
  for (const country of COUNTRIES) {
    try {
      const url = `https://itunes.apple.com/lookup?bundleId=${BUNDLE_ID}${country ? `&country=${country}` : ''}&t=${Date.now()}`;
      const res = await fetch(url);
      const data = await res.json();
      const app = data?.results?.[0];
      if (app?.version) return { version: app.version, url: app.trackViewUrl };
    } catch {
      // probar con el siguiente país
    }
  }
  return null;
}

export default function ForceUpdateGate() {
  const [storeUrl, setStoreUrl] = useState(null);

  const check = useCallback(async () => {
    try {
      const current = typeof __IOS_APP_VERSION__ !== 'undefined' ? __IOS_APP_VERSION__ : '';
      if (!current) return; // sin versión conocida: no bloquear
      const info = await fetchStoreInfo();
      if (info && isNewer(info.version, current)) {
        setStoreUrl(info.url || `https://apps.apple.com/app/${BUNDLE_ID}`);
      } else {
        setStoreUrl(null);
      }
    } catch {
      // nunca bloquear por un error de verificación
    }
  }, []);

  useEffect(() => {
    if (!(Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'ios')) return undefined;
    check();
    const onVisible = () => {
      if (document.visibilityState === 'visible') check();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [check]);

  if (!storeUrl) return null;

  return (
    <div style={styles.backdrop} role="alertdialog" aria-modal="true">
      <div style={styles.alert}>
        <div style={styles.body}>
          <div style={styles.title}>Actualización disponible</div>
          <div style={styles.message}>
            Hay una nueva versión de Aitems. Para seguir usando la app, actualizala desde la App Store.
          </div>
        </div>
        <button type="button" style={styles.button} onClick={() => window.open(storeUrl, '_blank')}>
          Actualizar
        </button>
      </div>
    </div>
  );
}

const styles = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    zIndex: 2147483647,
    background: 'rgba(0,0,0,0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  alert: {
    width: 270,
    background: 'rgba(250,250,250,0.97)',
    borderRadius: 14,
    overflow: 'hidden',
    textAlign: 'center',
    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
  },
  body: { padding: '18px 16px 16px' },
  title: { fontSize: 17, fontWeight: 600, color: '#000', marginBottom: 4 },
  message: { fontSize: 13, color: '#000', lineHeight: 1.35 },
  button: {
    width: '100%',
    border: 'none',
    borderTop: '0.5px solid rgba(60,60,67,0.29)',
    background: 'transparent',
    color: '#007AFF',
    fontSize: 17,
    fontWeight: 600,
    padding: '12px 0',
    cursor: 'pointer',
  },
};

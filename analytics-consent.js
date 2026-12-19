/*
 * Josefina Valls · Portfolio
 * Google Analytics 4 — Consent Mode v2 básico, únicamente analítica.
 * Integración: <script src="analytics-consent.js" defer></script>
 * Eliminar antes cualquier otro snippet de Google Analytics / Tag Manager.
 * Este archivo no carga recursos externos hasta obtener autorización.
 */
(() => {
  'use strict';

  const MEASUREMENT_ID = 'G-9RR4Y61EDF';
  const CONSENT_KEY = 'jvportfolio.analytics-consent.v1';
  const COOKIE_PREFIX = 'jvportfolio';
  const COOKIE_PATH = '/portfolio';
  const CONSENT_DAYS = 180;
  const CONSENT_MS = CONSENT_DAYS * 86400 * 1000;
  const DISABLE_KEY = 'ga-disable-' + MEASUREMENT_ID;
  const IS_PRODUCTION =
    window.location.protocol === 'https:' &&
    window.location.hostname === 'jvalls-uxui.github.io' &&
    (window.location.pathname === '/portfolio' ||
      window.location.pathname.startsWith('/portfolio/'));

  // Evita duplicar el módulo si se incluye dos veces.
  if (window.__jvPortfolioAnalyticsConsentInstalled) return;
  window.__jvPortfolioAnalyticsConsentInstalled = true;
  window[DISABLE_KEY] = true;

  let current = null;
  let memoryChoice = null;
  let tagStarted = false;
  let panel, preferenceButton, status, closeButton, spacer, observer;
  let openedFromPreferences = false;
  let expiryTimer;

  function readChoice() {
    try {
      const raw = window.localStorage.getItem(CONSENT_KEY);
      const record = raw ? JSON.parse(raw) : null;
      if (record &&
          (record.choice === 'accepted' || record.choice === 'rejected') &&
          Number.isFinite(record.expiresAt) &&
          record.expiresAt > Date.now() &&
          record.expiresAt <= Date.now() + CONSENT_MS + 60000) {
        return record;
      }
      if (raw !== null) window.localStorage.removeItem(CONSENT_KEY);
      return null;
    } catch (_) {
      return memoryChoice && memoryChoice.expiresAt > Date.now() ? memoryChoice : null;
    }
  }

  function saveChoice(choice) {
    const record = { choice, expiresAt: Date.now() + CONSENT_MS };
    memoryChoice = record;
    try {
      window.localStorage.setItem(CONSENT_KEY, JSON.stringify(record));
    } catch (_) {
      // Si no se puede guardar, la elección sólo se conserva en esta página.
    }
    return record;
  }

  function deletePortfolioCookies() {
    // Solo elimina cookies propias de este módulo, no las de otros proyectos
    // del mismo dominio de GitHub Pages.
    const expected = [
      COOKIE_PREFIX + '_ga',
      COOKIE_PREFIX + '_ga_' + MEASUREMENT_ID.slice(2)
    ];
    try {
      const names = document.cookie.split(';').map(part => part.trim().split('=')[0]);
      const own = names.filter(name => name === COOKIE_PREFIX + '_ga' ||
        name.startsWith(COOKIE_PREFIX + '_ga_'));
      const toDelete = new Set([...expected, ...own]);
      for (const name of toDelete) {
        // Coincide con los atributos configurados al crear las cookies.
        // Las variantes cubren rutas de versiones anteriores del módulo.
        for (const path of [COOKIE_PATH, COOKIE_PATH + '/', '/']) {
          document.cookie = name + '=; Max-Age=0; Path=' + path + '; SameSite=Lax' +
            (window.location.protocol === 'https:' ? '; Secure' : '');
        }
      }
    } catch (_) {}
  }

  function startAnalytics() {
    if (!IS_PRODUCTION || tagStarted || !current || current.choice !== 'accepted') return;

    // Si hay otra etiqueta, no añadimos una segunda. Debe retirarse del HTML.
    if (document.querySelector(
      'script[src*="googletagmanager.com/gtm.js"], script[src*="googletagmanager.com/gtag/js"], script[src*="google-analytics.com/analytics.js"]'
    )) {
      console.warn('GA4: ya existe una etiqueta de Google en el documento. Retírala antes de utilizar analytics-consent.js.');
      return;
    }

    tagStarted = true;
    window[DISABLE_KEY] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };

    // Consent Mode v2: la biblioteca de Google aún no se ha descargado.
    window.gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.gtag('js', new Date());
    window.gtag('set', {
      cookie_prefix: COOKIE_PREFIX,
      cookie_domain: 'none',
      cookie_path: COOKIE_PATH,
      cookie_expires: CONSENT_DAYS * 86400,
      cookie_update: false,
      cookie_flags: 'SameSite=Lax;Secure',
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      send_page_view: true
    });
    window.gtag('config', MEASUREMENT_ID);

    // Esta es la única descarga externa del módulo y se produce tras aceptar.
    const script = document.createElement('script');
    script.async = true;
    script.id = 'jv-portfolio-ga4-tag';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(MEASUREMENT_ID);
    script.addEventListener('error', () => {
      console.warn('GA4: no se pudo cargar la etiqueta. Puede estar bloqueada por el navegador.');
    }, { once: true });
    document.head.appendChild(script);
  }

  function disableAnalytics() {
    window[DISABLE_KEY] = true;
    deletePortfolioCookies();
    // Una biblioteca ya ejecutada no se puede desinstalar completamente del DOM.
    // Recargamos sin etiqueta a partir de la nueva elección.
    if (tagStarted) {
      window.location.reload();
      return true;
    }
    return false;
  }

  function scheduleExpiry() {
    if (expiryTimer) window.clearTimeout(expiryTimer);
    if (!current) return;
    const remaining = current.expiresAt - Date.now();
    // setTimeout admite como máximo aproximadamente 2^31 ms.
    expiryTimer = window.setTimeout(syncChoice, Math.max(1000, Math.min(remaining + 25, 2147480000)));
  }

  function updatePanelHeight() {
    if (!panel || panel.hidden) {
      document.documentElement.classList.remove('jv-consent-visible');
      document.documentElement.style.removeProperty('--jv-consent-height');
      if (spacer) spacer.hidden = true;
      return;
    }
    const height = Math.ceil(panel.getBoundingClientRect().height + 32);
    document.documentElement.classList.add('jv-consent-visible');
    document.documentElement.style.setProperty('--jv-consent-height', height + 'px');
    if (spacer) {
      spacer.hidden = false;
      spacer.style.height = height + 'px';
    }
  }

  function openPanel(manual = false) {
    if (!panel) return;
    openedFromPreferences = manual;
    status.textContent = current
      ? 'Preferencia actual: ' + (current.choice === 'accepted' ? 'analítica aceptada.' : 'analítica rechazada.')
      : '';
    status.hidden = !current;
    closeButton.hidden = !manual;
    panel.hidden = false;
    preferenceButton.setAttribute('aria-expanded', 'true');
    updatePanelHeight();
    if (manual) panel.querySelector('#jv-consent-title').focus();
  }

  function closePanel(restoreFocus = false) {
    panel.hidden = true;
    preferenceButton.setAttribute('aria-expanded', 'false');
    updatePanelHeight();
    if (restoreFocus) preferenceButton.focus({ preventScroll: true });
    openedFromPreferences = false;
  }

  function choose(choice) {
    current = saveChoice(choice);
    const restoreFocus = openedFromPreferences;
    closePanel(restoreFocus);
    scheduleExpiry();
    if (choice === 'accepted') {
      startAnalytics();
    } else {
      disableAnalytics();
    }
  }

  function syncChoice() {
    const next = readChoice();
    const previous = current;
    current = next;
    scheduleExpiry();
    if (!current || current.choice !== 'accepted') {
      if (disableAnalytics()) return;
    } else {
      startAnalytics();
    }
    if (!panel) return;
    if (!current) {
      openPanel(false);
    } else if (!openedFromPreferences && !panel.hidden &&
      (!previous || previous.choice !== current.choice)) {
      closePanel(false);
    } else if (openedFromPreferences) {
      status.textContent = 'Preferencia actual: ' + (current.choice === 'accepted' ? 'analítica aceptada.' : 'analítica rechazada.');
      status.hidden = false;
    }
  }

  function createUI() {
    const style = document.createElement('style');
    style.id = 'jv-analytics-consent-style';
    style.textContent = `
      html.jv-consent-visible { scroll-padding-bottom: var(--jv-consent-height, 0px); }
      #jv-consent-panel, .jv-consent-footer {
        --jv-bg:#f7efe2; --jv-text:#25221e; --jv-muted:#5c5148;
        --jv-accent:#8c2638; --jv-border:#8c2638;
        font-family:"DM Sans",Arial,sans-serif;
        color:var(--jv-text); font-size:16px; line-height:1.55;
      }
      html[data-theme="dark"] #jv-consent-panel,
      html[data-theme="dark"] .jv-consent-footer {
        --jv-bg:#211b19; --jv-text:#f7efe2; --jv-muted:#ddd0c2;
        --jv-accent:#edafbb; --jv-border:#edafbb;
      }
      #jv-consent-panel, #jv-consent-panel * { box-sizing:border-box; }
      #jv-consent-panel[hidden], #jv-consent-panel [hidden],
      #jv-consent-spacer[hidden] { display:none !important; }
      #jv-consent-panel {
        position:fixed; z-index:9999; inset:auto 24px 24px auto;
        width:min(440px, calc(100% - 48px)); max-height:min(80vh, 660px);
        overflow:auto; overscroll-behavior:contain;
        background:var(--jv-bg); border:1px solid var(--jv-border);
        box-shadow:0 12px 40px rgba(0,0,0,.18);
        padding:24px;
      }
      #jv-consent-title { margin:0 0 12px; font-size:1.2rem; line-height:1.25; font-weight:700; color:var(--jv-text); }
      #jv-consent-panel p { margin:0 0 12px; font-size:.94rem; line-height:1.55; color:var(--jv-text); }
      #jv-consent-panel p.jv-consent-status { color:var(--jv-muted); font-weight:700; }
      #jv-consent-panel details { margin:16px 0; font-size:.875rem; border-top:1px solid var(--jv-border); padding-top:12px; }
      #jv-consent-panel details p, #jv-consent-panel details li { font-size:.875rem; color:var(--jv-text); }
      #jv-consent-panel details p { margin:8px 0; }
      #jv-consent-panel details ul { padding-left:20px; margin:8px 0; }
      #jv-consent-panel details li+li { margin-top:8px; }
      #jv-consent-panel details code { font-size:.875em; overflow-wrap:anywhere; }
      #jv-consent-panel summary { cursor:pointer; font-weight:700; color:var(--jv-accent); min-height:32px; }
      #jv-consent-panel a { text-decoration:underline; text-underline-offset:.18em; color:var(--jv-accent); }
      #jv-consent-actions { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; }
      #jv-consent-panel button {
        min-height:48px; color:var(--jv-accent); background:transparent;
        border:1px solid var(--jv-border); border-radius:0; padding:10px 12px;
        font:700 .88rem/1.3 "DM Sans",Arial,sans-serif; cursor:pointer;
        text-align:center;
      }
      #jv-consent-panel button:hover { color:var(--jv-bg); background:var(--jv-accent); }
      #jv-consent-panel .jv-consent-close {
        display:block; min-height:44px; margin:8px auto 0;
        border:0; padding:8px; font-weight:400; text-decoration:underline; text-underline-offset:3px;
      }
      #jv-consent-panel .jv-consent-close:hover { background:transparent; color:var(--jv-accent); }
      #jv-consent-panel :focus-visible, .jv-consent-footer button:focus-visible {
        outline:2px solid currentColor; outline-offset:3px;
      }
      .jv-consent-footer { display:block; padding:0 24px 16px; margin:0 auto; max-width:1460px; }
      .jv-consent-footer button {
        min-height:44px; padding:8px 0; background:none; border:0;
        color:inherit; font:500 .875rem/1.5 "DM Sans",Arial,sans-serif;
        text-decoration:underline; text-underline-offset:.2em; cursor:pointer;
      }
      #jv-consent-spacer { width:100%; pointer-events:none; }
      @media(max-width:600px) {
        #jv-consent-panel { inset:auto 12px max(12px,env(safe-area-inset-bottom)) 12px; width:auto; padding:20px; max-height:72vh; }
      }
      @media(max-width:340px) {
        #jv-consent-actions { grid-template-columns:minmax(0,1fr); gap:8px; }
      }
      @media(prefers-reduced-motion:reduce) {
        #jv-consent-panel *, .jv-consent-footer * { transition:none !important; }
      }
    `;
    document.head.appendChild(style);

    const footer = document.createElement('div');
    footer.className = 'jv-consent-footer';
    footer.innerHTML = '<button type="button" id="jv-consent-settings" aria-controls="jv-consent-panel" aria-expanded="false">Preferencias de cookies</button>';
    (document.querySelector('footer') || document.body).appendChild(footer);
    preferenceButton = footer.querySelector('button');

    panel = document.createElement('section');
    panel.id = 'jv-consent-panel';
    panel.lang = 'es';
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-labelledby', 'jv-consent-title');
    panel.hidden = true;
    panel.innerHTML = `
      <h2 id="jv-consent-title" tabindex="-1">Cookies de analítica</h2>
      <p>Utilizo Google Analytics para conocer las visitas y mejorar este portfolio.
        La analítica sólo se activa si la autorizas. Puedes rechazar y seguir navegando.</p>
      <p class="jv-consent-status" id="jv-consent-status" hidden></p>
      <details>
        <summary>Información sobre las cookies</summary>
        <p><strong>Responsable:</strong> Josefina Valls.</p>
        <p><strong>Preferencia técnica:</strong> se almacena tu elección en este navegador,
          sin enviarla a Google antes de que aceptes. La elección tiene una validez
          de 180 días y se revisa al volver a visitar el sitio.</p>
        <p><strong>Analítica opcional — Google Analytics 4:</strong> permite medir páginas
          visitadas, procedencia de las visitas e interacciones. Google es el proveedor de esta
          herramienta. Sus cookies pueden incluir:</p>
        <ul>
          <li><code>jvportfolio_ga</code>: distingue navegadores.</li>
          <li><code>jvportfolio_ga_*</code>: conserva información de la sesión.</li>
        </ul>
        <p>Se configuran con una duración máxima de 180 días sin renovación automática.
          Este módulo mantiene denegada la autorización para finalidades publicitarias.</p>
        <p>Puedes cambiar tu elección en «Preferencias de cookies», al pie de cualquier página.
          Para solicitar la retirada, selecciona «Rechazar». También puedes borrar las cookies
          desde los ajustes de tu navegador.</p>
        <p><a href="https://policies.google.com/technologies/partner-sites?hl=es">Cómo utiliza Google los datos de sitios que usan sus servicios</a>.</p>
      </details>
      <div id="jv-consent-actions">
        <button type="button" id="jv-consent-reject">Rechazar</button>
        <button type="button" id="jv-consent-accept">Aceptar analítica</button>
      </div>
      <button class="jv-consent-close" type="button" id="jv-consent-close" hidden>Cerrar sin cambiar</button>
    `;
    document.body.appendChild(panel);
    status = panel.querySelector('#jv-consent-status');
    closeButton = panel.querySelector('#jv-consent-close');

    spacer = document.createElement('div');
    spacer.id = 'jv-consent-spacer';
    spacer.setAttribute('aria-hidden', 'true');
    spacer.hidden = true;
    document.body.appendChild(spacer);

    preferenceButton.addEventListener('click', () => openPanel(true));
    panel.querySelector('#jv-consent-reject').addEventListener('click', () => choose('rejected'));
    panel.querySelector('#jv-consent-accept').addEventListener('click', () => choose('accepted'));
    closeButton.addEventListener('click', () => closePanel(true));
    panel.addEventListener('keydown', event => {
      if (event.key === 'Escape' && openedFromPreferences) {
        event.preventDefault();
        closePanel(true);
      }
    });
    panel.querySelector('details').addEventListener('toggle', updatePanelHeight);
    window.addEventListener('resize', updatePanelHeight);
    if ('ResizeObserver' in window) {
      observer = new ResizeObserver(updatePanelHeight);
      observer.observe(panel);
    }
  }

  function init() {
    createUI();
    current = readChoice();
    scheduleExpiry();
    if (current && current.choice === 'accepted') {
      startAnalytics();
    } else {
      disableAnalytics();
      if (!current) openPanel(false);
    }
    window.addEventListener('storage', event => {
      if (event.key === CONSENT_KEY || event.key === null) syncChoice();
    });
    window.addEventListener('pageshow', event => {
      if (event.persisted) syncChoice();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') syncChoice();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();

/*
 * Humanos en tiempos de máquinas pensantes · Josefina Valls
 *
 * Copiar este archivo a la raíz del portfolio e incluir en <head> de los artículos:
 * <script src="navegacion-articulos.js" defer></script>
 *
 * Para incorporar un ensayo, añadir una entrada al final de ARTICULOS
 * cuando su HTML esté publicado. No hay que editar los anteriores.
 * La navegación original queda como alternativa si JavaScript no se ejecuta.
 */
(() => {
  'use strict';

  // Única lista de artículos, en el orden de lectura de la colección.
  const ARTICULOS = [
    { archivo: '01-del-cajero-automatico-a-chatgpt.html', titulo: 'Del cajero automático a ChatGPT' },
    { archivo: '02-minerva-y-la-naturaleza-humana.html', titulo: 'Minerva y la naturaleza humana' },
    { archivo: '03-la-cortesia-ante-una-maquina.html', titulo: 'La cortesía ante una máquina' },
    { archivo: '04-cuando-insultar-a-una-maquina-se-convierte-en-engagement.html', titulo: 'Cuando insultar a una máquina se convierte en engagement' },
    { archivo: '05-cuando-el-humano-debe-adaptarse-a-la-maquina.html', titulo: 'Cuando el humano debe adaptarse a la máquina' },
    { archivo: '06-podemos-imaginar-pero-no-fliparnos.html', titulo: 'Podemos imaginar, pero no fliparnos' },
    { archivo: '07-se-busca-a-susan-calvin.html', titulo: 'Se busca a Susan Calvin' },
    { archivo: '08-el-conflicto-evitable.html', titulo: 'El conflicto evitable' },
    { archivo: '09-los-benshi-del-siglo-xxi.html', titulo: 'Los benshi del siglo XXI' },
    { archivo: '10-cuatro-anos-de-chatgpt-treinta-anos-de-oficio.html', titulo: 'Cuatro años de ChatGPT, treinta años de oficio' },
    { archivo: '11-delegar-lo-que-no-comprendemos.html', titulo: 'Delegar lo que no comprendemos' },
    { archivo: '12-pensantes-y-operarios.html', titulo: 'Pensantes y operarios' },
    { archivo: '13-la-democratizacion-del-dano.html', titulo: 'La democratización del daño' },
  ];

  const INDICE = 'humanos-en-tiempos-de-maquinas-pensantes.html#articulos';
  const base = document.currentScript && document.currentScript.src
    ? new URL('.', document.currentScript.src)
    : new URL('.', window.location.href);
  const numero = posicion => String(posicion + 1).padStart(2, '0');

  function elemento(etiqueta, clase, texto) {
    const nodo = document.createElement(etiqueta);
    if (clase) nodo.className = clase;
    if (texto !== undefined) nodo.textContent = texto;
    return nodo;
  }

  function direccion(entrada, posicion, siguiente) {
    const enlace = elemento('a', 'hum-pagination__link ' +
      (siguiente ? 'hum-pagination__link--next' : 'hum-pagination__link--prev'));
    enlace.href = new URL(entrada.archivo, base).href;
    enlace.rel = siguiente ? 'next' : 'prev';

    const etiqueta = elemento('span', 'hum-pagination__label');
    const flecha = elemento('span', 'hum-pagination__arrow', siguiente ? '→' : '←');
    flecha.setAttribute('aria-hidden', 'true');
    const texto = elemento('span', '', siguiente ? 'Artículo siguiente' : 'Artículo anterior');
    if (siguiente) etiqueta.append(texto, flecha);
    else etiqueta.append(flecha, texto);

    const orden = elemento('span', 'hum-pagination__number', numero(posicion));
    orden.setAttribute('aria-hidden', 'true');
    const titulo = elemento('span', 'hum-pagination__title', entrada.titulo);
    // El número editorial también se comunica a lectores de pantalla.
    enlace.setAttribute('aria-label',
      (siguiente ? 'Artículo siguiente' : 'Artículo anterior') +
      ': ' + numero(posicion) + '. ' + entrada.titulo);
    enlace.append(etiqueta, orden, titulo);
    return enlace;
  }

  function estilos() {
    if (document.getElementById('hum-pagination-styles')) return;
    const style = elemento('style');
    style.id = 'hum-pagination-styles';
    style.textContent = `
      #hum-pagination {
        --hum-nav-ink: #25221e;
        --hum-nav-muted: #5c5148;
        --hum-nav-accent: #8c2638;
        --hum-nav-rule: #bfb0a1;
        --hum-nav-hover: rgba(140,38,56,.055);
        --hum-nav-sans: "DM Sans", Arial, sans-serif;
        --hum-nav-serif: "Cormorant Garamond", Georgia, "Times New Roman", serif;
        display: block;
        width: 100%;
        box-sizing: border-box;
        margin-block: 64px 32px;
        padding: 24px 0 0;
        border-top: 2px solid var(--hum-nav-accent);
        color: var(--hum-nav-ink);
        font: 400 1rem/1.5 var(--hum-nav-sans);
      }
      html[data-theme="dark"] #hum-pagination {
        --hum-nav-ink: #f7efe2;
        --hum-nav-muted: #d3c7ba;
        --hum-nav-accent: #e8a4b0;
        --hum-nav-rule: #6f6259;
        --hum-nav-hover: rgba(232,164,176,.075);
      }
      #hum-pagination *, #hum-pagination *::before, #hum-pagination *::after {
        box-sizing: border-box;
      }
      #hum-pagination .hum-pagination__position {
        margin: 0 0 24px;
        color: var(--hum-nav-muted);
        font: 500 .875rem/1.5 var(--hum-nav-sans);
        text-align: center;
        font-variant-numeric: tabular-nums;
      }
      #hum-pagination .hum-pagination__links {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 24px;
      }
      #hum-pagination a.hum-pagination__link {
        display: flex;
        min-width: 0;
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
        padding: 24px 16px;
        min-height: 144px;
        border: 1px solid var(--hum-nav-rule);
        text-decoration: none;
        background: transparent;
        color: var(--hum-nav-ink);
        transition: background-color .18s ease, border-color .18s ease;
      }
      #hum-pagination a.hum-pagination__link--prev { grid-column: 1; }
      #hum-pagination a.hum-pagination__link--next {
        grid-column: 2;
        align-items: flex-end;
        text-align: right;
      }
      #hum-pagination .hum-pagination__label {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        color: var(--hum-nav-accent);
        font: 700 .875rem/1.4 var(--hum-nav-sans);
      }
      #hum-pagination .hum-pagination__arrow {
        font-size: 1.15rem;
        line-height: 1;
      }
      #hum-pagination .hum-pagination__number {
        color: var(--hum-nav-accent);
        font: 600 1.625rem/1 var(--hum-nav-serif);
        font-variant-numeric: lining-nums tabular-nums;
      }
      #hum-pagination .hum-pagination__title {
        margin: 0;
        font: 600 clamp(1.25rem, 2.45vw, 1.625rem)/1.22 var(--hum-nav-serif);
        letter-spacing: -.015em;
        overflow-wrap: anywhere;
      }
      #hum-pagination a.hum-pagination__link:hover {
        background: var(--hum-nav-hover);
        border-color: var(--hum-nav-accent);
      }
      #hum-pagination a.hum-pagination__link:hover .hum-pagination__title {
        text-decoration: underline;
        text-decoration-thickness: 1px;
        text-underline-offset: .15em;
      }
      #hum-pagination a:focus-visible {
        outline: 2px solid var(--hum-nav-accent);
        outline-offset: 4px;
      }
      #hum-pagination .hum-pagination__index-row {
        display: flex;
        justify-content: center;
        margin-top: 24px;
      }
      #hum-pagination a.hum-pagination__index {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        min-height: 44px;
        padding: 8px 12px;
        color: var(--hum-nav-accent);
        font: 700 .925rem/1.4 var(--hum-nav-sans);
        text-align: center;
        text-decoration: underline;
        text-underline-offset: .2em;
      }
      @media (max-width: 600px) {
        #hum-pagination { margin-block: 48px 24px; }
        #hum-pagination .hum-pagination__links {
          grid-template-columns: minmax(0, 1fr);
          gap: 16px;
        }
        #hum-pagination a.hum-pagination__link--prev,
        #hum-pagination a.hum-pagination__link--next {
          grid-column: 1;
          min-height: auto;
          padding: 20px 16px;
          align-items: flex-start;
          text-align: left;
        }
        #hum-pagination .hum-pagination__title { font-size: 1.375rem; }
        #hum-pagination .hum-pagination__position { margin-bottom: 16px; }
      }
      @media (prefers-reduced-motion: reduce) {
        #hum-pagination a.hum-pagination__link { transition: none; }
      }
      @media (forced-colors: active) {
        #hum-pagination a:focus-visible { outline-color: Highlight; }
        #hum-pagination a.hum-pagination__link { border-color: CanvasText; }
      }
    `;
    document.head.append(style);
  }

  function iniciar() {
    if (document.getElementById('hum-pagination')) return;
    const nombre = window.location.pathname.split('/').pop();
    const actual = ARTICULOS.findIndex(articulo => articulo.archivo === nombre);
    if (actual < 0) return; // No modificar páginas ajenas a la colección.

    const original = document.querySelector('.essay-end');
    const destino = document.querySelector('[data-hum-article-navigation]');
    const ensayo = document.querySelector('main article.essay') ||
      document.querySelector('main article') || document.querySelector('main');
    if (!original && !destino && !ensayo) return;

    const nav = elemento('nav', 'hum-pagination');
    nav.id = 'hum-pagination';
    nav.setAttribute('aria-label', 'Navegación entre artículos de la colección');
    nav.setAttribute('lang', 'es');

    const posicion = elemento('p', 'hum-pagination__position',
      'Artículo ' + numero(actual) + ' de ' + ARTICULOS.length);
    const enlaces = elemento('div', 'hum-pagination__links');
    if (actual > 0) enlaces.append(direccion(ARTICULOS[actual - 1], actual - 1, false));
    if (actual < ARTICULOS.length - 1) enlaces.append(direccion(ARTICULOS[actual + 1], actual + 1, true));

    const filaIndice = elemento('div', 'hum-pagination__index-row');
    const indice = elemento('a', 'hum-pagination__index', 'Ver todos los artículos');
    indice.href = new URL(INDICE, base).href;
    filaIndice.append(indice);
    nav.append(posicion, enlaces, filaIndice);

    estilos();
    // Se sustituye únicamente la navegación ya existente, conservando el ensayo.
    if (original) original.replaceWith(nav);
    else if (destino) destino.replaceWith(nav);
    else ensayo.append(nav);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar, { once: true });
  } else {
    iniciar();
  }
})();

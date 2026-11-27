import fs from 'node:fs';
import path from 'node:path';
import { SHARED_COPY, SOURCE_META, VERSIONS } from './src/content.mjs';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SRC_ASSETS = path.join(ROOT, 'src', 'assets');

const esc = s => String(s)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const ICON_CHECK = `<svg class="fact-marker" aria-hidden="true" viewBox="0 0 20 20" fill="none"><path d="M4.2 10.5l3.6 3.5 8-8" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"/></svg>`;
const ICON_ARROW = `<svg class="cta-btn__arrow" aria-hidden="true" viewBox="0 0 20 20" fill="none"><path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>`;
const ICON_FIT_YES = `<svg class="fit-icon fit-icon--yes" aria-hidden="true" viewBox="0 0 20 20" fill="none"><path d="M4 10.5l3.8 3.6L16 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>`;
const ICON_FIT_NO = `<svg class="fit-icon fit-icon--no" aria-hidden="true" viewBox="0 0 20 20" fill="none"><path d="M5 10h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>`;

const FOLIO_ICONS = [
  `<svg class="folio-card__icon" aria-hidden="true" viewBox="0 0 28 28" fill="none"><rect x="5" y="3.5" width="18" height="21" stroke="currentColor" stroke-width="1.5"/><path d="M9.5 10h9M9.5 14.5h9M9.5 19h6" stroke="#B8975A" stroke-width="1.6"/></svg>`,
  `<svg class="folio-card__icon" aria-hidden="true" viewBox="0 0 28 28" fill="none"><path d="M4.5 6.5L10.5 4.5L17.5 7L23.5 5V21.5L17.5 23.5L10.5 21L4.5 23V6.5Z" stroke="currentColor" stroke-width="1.5"/><path d="M10.5 4.5V21M17.5 7V23.5" stroke="#B8975A" stroke-width="1.5"/></svg>`,
  `<svg class="folio-card__icon" aria-hidden="true" viewBox="0 0 28 28" fill="none"><path d="M5 5.5h8.5c1.8 0 3 1 3 2.5v14.5c-.8-.9-2-1.4-3.3-1.4H5V5.5Z" stroke="currentColor" stroke-width="1.5"/><path d="M23 5.5h-8.5c-1.8 0-3 1-3 2.5v14.5c.8-.9 2-1.4 3.3-1.4H23V5.5Z" stroke="currentColor" stroke-width="1.5"/><path d="M14 8v13" stroke="#B8975A" stroke-width="1.5"/></svg>`,
];

function renderHead(title, description, canonicalPath) {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="theme-color" content="#13213D" />
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Lato:wght@400;700&family=Playfair+Display:wght@500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/assets/styles.css" />
  <script>document.documentElement.classList.add('js-motion');</script>
  <script src="/assets/config.js" defer></script>
  <script src="/assets/main.js" defer></script>
</head>`;
}

function renderHeader() {
  return `  <header class="site-header">
    <div class="container site-header__inner">
      <a class="brand-mark" href="#topo" aria-label="Programa Escola Protege">
        <img class="brand-mark__img" src="/assets/images/escola-protege-logo.png" alt="Logo Programa Escola Protege" width="384" height="138" decoding="async" />
      </a>
      <span class="header-rule" aria-hidden="true"></span>
    </div>
  </header>`;
}

function renderFooter() {
  return `  <footer class="site-footer">
    <div class="container site-footer__inner">
      <img class="site-footer__logo" src="/assets/images/escola-protege-logo.png" alt="Logo Programa Escola Protege" width="384" height="138" loading="lazy" decoding="async" />
      <div class="site-footer__meta">
        <p data-copy-id="footer-brand">${esc(SHARED_COPY.ui.footerBrand)}</p>
        <p data-copy-id="footer-event">${esc(SHARED_COPY.ui.footerEvent)}</p>
      </div>
    </div>
  </footer>`;
}

function renderSalesPage(version, isRoot = false) {
  const pageTitle = `${version.title} | ${SOURCE_META.pageTitleBase}`;
  const serStages = ['Sinalizar', 'Estruturar', 'Responder', 'Rever'];

  const heroBulletsHtml = SHARED_COPY.heroBullets.map((item, i) => `
            <li class="hero__fact" data-enter style="--enter-delay:${120 + i * 65}ms">
              ${ICON_CHECK}
              <span data-copy-id="hero-bullet-${i + 1}">${esc(item)}</span>
            </li>`).join('');

  const sec3Html = SHARED_COPY.sec3Items.map((item, i) => `
          <li class="shift-card" data-enter style="--enter-delay:${i * 75}ms">
            <span class="shift-card__index" aria-hidden="true">0${i + 1}</span>
            <p class="shift-card__text" data-copy-id="sec3-item-${i + 1}">${esc(item)}</p>
          </li>`).join('');

  const sec4Html = SHARED_COPY.sec4Items.map((item, i) => {
    const serRail = i === 3
      ? `\n            <div class="ser-rail" aria-hidden="true">${serStages.map((stage, si) => `
              <div class="ser-step" style="--ser-delay:${si * 120}ms">
                <span class="ser-step__bar"></span>
                <span class="ser-step__code">${stage}</span>
              </div>`).join('')}
            </div>`
      : '';
    return `
          <li class="syllabus-item" data-syllabus-item data-enter style="--enter-delay:${i * 55}ms">
            <span class="syllabus-item__dot" aria-hidden="true"></span>
            <span class="syllabus-item__num" aria-hidden="true">0${i + 1}</span>
            <p class="syllabus-item__text" data-copy-id="sec4-item-${i + 1}"><strong>${esc(item.lead)}</strong> ${esc(item.body)}</p>${serRail}
          </li>`;
  }).join('');

  const lotsHtml = SHARED_COPY.lots.map((lot, i) => `
          <article class="lot-card${lot.current ? ' lot-card--featured' : ''}" data-enter style="--enter-delay:${i * 80}ms">
            <span class="lot-card__rule" aria-hidden="true"></span>
            <div class="lot-price-wrap">
              <p class="lot-line" data-copy-id="${lot.sourceId}">
                <span class="lot-name">${esc(lot.name)}: </span><span class="lot-amount" data-price-target="${lot.priceNumber}" data-price-final="${esc(lot.priceText)}">${esc(lot.priceText)}</span>
              </p>
              <span class="lot-amount-overlay" aria-hidden="true"></span>
            </div>
          </article>`).join('');

  const foliosHtml = SHARED_COPY.sec7Items.map((item, i) => `
          <article class="folio-card" data-enter style="--enter-delay:${i * 85}ms">
            ${FOLIO_ICONS[i]}
            <p class="folio-card__text" data-copy-id="sec7-item-${i + 1}"><strong>${esc(item.lead)}</strong> ${esc(item.body)}</p>
          </article>`).join('');

  const bioHtml = SHARED_COPY.sec8Paragraphs.map((p, i) => `
          <p class="bio-paragraph" data-copy-id="sec8-p${i + 1}" data-enter style="--enter-delay:${i * 75}ms">${esc(p)}</p>`).join('');

  const sec9Html = SHARED_COPY.sec9Items.map((item, i) => `
            <li class="fit-item">
              ${ICON_FIT_YES}
              <span data-copy-id="sec9-item-${i + 1}">${esc(item)}</span>
            </li>`).join('');

  const sec10Html = SHARED_COPY.sec10Items.map((item, i) => `
            <li class="fit-item">
              ${ICON_FIT_NO}
              <span data-copy-id="sec10-item-${i + 1}">${esc(item)}</span>
            </li>`).join('');

  const faqHtml = SHARED_COPY.faqs.map((faq, i) => `
          <div class="faq-item">
            <button type="button" class="faq-trigger" data-faq-trigger aria-expanded="false" aria-controls="faq-panel-${i + 1}" id="faq-btn-${i + 1}">
              <span data-copy-id="sec12-faq-q${i + 1}">${esc(faq.q)}</span>
              <span class="faq-plus" aria-hidden="true"></span>
            </button>
            <div class="faq-panel" id="faq-panel-${i + 1}" role="region" aria-labelledby="faq-btn-${i + 1}" hidden>
              <p class="faq-answer" data-copy-id="sec12-faq-a${i + 1}">${esc(faq.a)}</p>
            </div>
          </div>`).join('');

  return `${renderHead(pageTitle, version.metaDescription, isRoot ? '/' : version.route)}
<body id="topo">
  <a class="skip-link" href="#conteudo-principal">Ir para o conteúdo principal</a>
  <div data-copy-root>
${renderHeader()}

  <main id="conteudo-principal">
    <!-- Section 1: Primeira dobra -->
    <section class="hero" aria-labelledby="hero-heading">
      <div class="container hero__grid">
        <div class="hero__copy">
          <p class="hero__eyebrow" data-copy-id="hero-eyebrow">${esc(version.eyebrow)}</p>
          <h1 id="hero-heading" class="display-title" data-copy-id="hero-title" data-word-reveal="hero">${esc(version.title)}</h1>
          <p class="hero__subtitle" data-copy-id="hero-subtitle" data-enter style="--enter-delay:90ms">${esc(version.subtitle)}</p>
          <p class="hero__audience" data-copy-id="hero-audience" data-enter style="--enter-delay:140ms">${esc(SHARED_COPY.heroAudience)}</p>
          <ul class="hero__facts">${heroBulletsHtml}
          </ul>
          <div class="hero__actions" data-enter style="--enter-delay:280ms">
            <a class="cta-btn" href="#investimento" data-cta>
              <span data-copy-id="hero-cta">${esc(SHARED_COPY.heroCta)}</span>
              ${ICON_ARROW}
            </a>
          </div>
        </div>

        <div class="hero__media" data-enter style="--enter-delay:120ms">
          <div class="portrait-frame portrait-frame--ambient">
            <div class="portrait-frame__inner">
              <img
                class="portrait-frame__img"
                src="/assets/images/sue-ellen-abertura.jpg"
                alt="Sue Ellen Gelli com microfone durante apresentação para educadores"
                width="960"
                height="1280"
                fetchpriority="high"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section 2: Destaque da versao (substitui o bloco geral da secao 2) -->
    <section class="statement-band" aria-label="Destaque da aula">
      <div class="container">
        <div class="statement-box" data-observe-visible>
          <span class="statement-box__rule" aria-hidden="true"></span>
          <p class="statement-text" data-copy-id="sec2-destaque" data-enter>${esc(version.destaque)}</p>
        </div>
      </div>
    </section>

    <!-- Section 3: O que muda pra voce depois da aula -->
    <section class="band band--sand" aria-labelledby="sec3-heading">
      <div class="container split-showcase">
        <div class="split-showcase__aside">
          <div>
            <div class="section-head__rule" aria-hidden="true"></div>
            <h2 id="sec3-heading" class="section-title" data-copy-id="sec3-title" data-word-reveal="section">${esc(SHARED_COPY.sec3Title)}</h2>
          </div>
          <div class="editorial-still" data-enter>
            <div class="editorial-still__inner">
              <img
                class="editorial-still__img"
                src="/assets/images/editorial-mesa-gestao.jpg"
                alt="Mesa de madeira iluminada com caderno de gestão escolar e fichário institucional"
                width="1200"
                height="896"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
        <ul class="shift-list">${sec3Html}
        </ul>
      </div>
    </section>

    <!-- Section 4: O que voce vai ver na aula -->
    <section class="band band--ivory" aria-labelledby="sec4-heading">
      <div class="container">
        <div class="section-head">
          <div class="section-head__rule" aria-hidden="true"></div>
          <h2 id="sec4-heading" class="section-title" data-copy-id="sec4-title" data-word-reveal="section">${esc(SHARED_COPY.sec4Title)}</h2>
        </div>
        <div class="syllabus-wrap" data-syllabus-wrap>
          <div class="syllabus-rail" aria-hidden="true">
            <div class="syllabus-rail__fill" data-syllabus-fill></div>
          </div>
          <ol class="syllabus-list">${sec4Html}
          </ol>
        </div>
      </div>
    </section>

    <!-- Section 5: O autodiagnostico, ao vivo -->
    <section class="band band--navy" aria-labelledby="sec5-heading">
      <div class="container diagnostic-grid">
        <div>
          <div class="section-head__rule" aria-hidden="true"></div>
          <h2 id="sec5-heading" class="section-title" data-copy-id="sec5-title" data-word-reveal="section">${esc(SHARED_COPY.sec5Title)}</h2>
          <p class="diagnostic-copy" data-copy-id="sec5-body" data-enter>${esc(SHARED_COPY.sec5Body)}</p>
        </div>

        <div class="pillar-panel" data-observe-visible aria-hidden="true">
          <div class="pillar-panel__head">
            <span class="pillar-panel__code">Checklist 360°</span>
            <svg class="pillar-panel__ring" viewBox="0 0 36 36" fill="none">
              <circle cx="18" cy="18" r="15" stroke="currentColor" stroke-opacity="0.25" stroke-width="1.5"/>
              <path d="M18 3a15 15 0 0 1 13.5 8.5" stroke="currentColor" stroke-width="2"/>
            </svg>
          </div>
          <div class="pillar-rows">
            <button type="button" class="pillar-row is-active" data-pillar-row tabindex="-1">
              <div class="pillar-row__top"><span>Educação</span><span class="pillar-row__num">01</span></div>
              <div class="pillar-track"><div class="pillar-fill" style="--bar-scale:0.78;--bar-delay:80ms"></div></div>
            </button>
            <button type="button" class="pillar-row" data-pillar-row tabindex="-1">
              <div class="pillar-row__top"><span>Prevenção</span><span class="pillar-row__num">02</span></div>
              <div class="pillar-track"><div class="pillar-fill" style="--bar-scale:0.64;--bar-delay:200ms"></div></div>
            </button>
            <button type="button" class="pillar-row" data-pillar-row tabindex="-1">
              <div class="pillar-row__top"><span>Intervenção</span><span class="pillar-row__num">03</span></div>
              <div class="pillar-track"><div class="pillar-fill" style="--bar-scale:0.86;--bar-delay:320ms"></div></div>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Section 6: Investimento -->
    <section class="band band--ivory" id="investimento" aria-labelledby="sec6-heading">
      <div class="container">
        <div class="invest-head">
          <div>
            <div class="section-head__rule" aria-hidden="true"></div>
            <h2 id="sec6-heading" class="section-title" data-copy-id="sec6-title" data-word-reveal="section">${esc(SHARED_COPY.sec6Title)}</h2>
          </div>

          <div class="countdown-card" data-enter>
            <p class="countdown-card__label" data-copy-id="ui-countdown-heading">${esc(SHARED_COPY.ui.countdownHeading)}</p>
            <div class="countdown-grid" role="timer" aria-live="off">
              <div class="countdown-unit">
                <span class="countdown-unit__value" data-copy-dynamic="cd-days">00</span>
                <span class="countdown-unit__name" data-copy-id="ui-countdown-unit-1">${esc(SHARED_COPY.ui.countdownUnits[0])}</span>
              </div>
              <div class="countdown-unit">
                <span class="countdown-unit__value" data-copy-dynamic="cd-hours">00</span>
                <span class="countdown-unit__name" data-copy-id="ui-countdown-unit-2">${esc(SHARED_COPY.ui.countdownUnits[1])}</span>
              </div>
              <div class="countdown-unit">
                <span class="countdown-unit__value" data-copy-dynamic="cd-minutes">00</span>
                <span class="countdown-unit__name" data-copy-id="ui-countdown-unit-3">${esc(SHARED_COPY.ui.countdownUnits[2])}</span>
              </div>
              <div class="countdown-unit">
                <span class="countdown-unit__value" data-copy-dynamic="cd-seconds">00</span>
                <span class="countdown-unit__name" data-copy-id="ui-countdown-unit-4">${esc(SHARED_COPY.ui.countdownUnits[3])}</span>
              </div>
            </div>
            <p class="countdown-ended" data-countdown-ended hidden aria-hidden="true">${esc(SHARED_COPY.ui.countdownEnded)}</p>
          </div>
        </div>

        <div class="lots-grid" data-lots-grid>${lotsHtml}
        </div>

        <div class="invest-footer" data-enter>
          <p class="invest-details" data-copy-id="sec6-details">${esc(SHARED_COPY.sec6Details)}</p>
          <a class="cta-btn" href="#investimento" data-cta>
            <span data-copy-id="sec6-cta">${esc(SHARED_COPY.sec6Cta)}</span>
            ${ICON_ARROW}
          </a>
        </div>
      </div>
    </section>

    <!-- Section 7: Voce tambem recebe -->
    <section class="band band--sand" aria-labelledby="sec7-heading">
      <div class="container">
        <div class="section-head">
          <div class="section-head__rule" aria-hidden="true"></div>
          <h2 id="sec7-heading" class="section-title" data-copy-id="sec7-title" data-word-reveal="section">${esc(SHARED_COPY.sec7Title)}</h2>
        </div>
        <div class="folios-grid">${foliosHtml}
        </div>
      </div>
    </section>

    <!-- Section 8: Quem vai estar com voce -->
    <section class="band band--navy" aria-labelledby="sec8-heading">
      <div class="container bio-grid">
        <div class="bio-media" data-enter>
          <div class="portrait-frame">
            <div class="portrait-frame__inner">
              <img
                class="portrait-frame__img"
                src="/assets/images/sue-ellen-autora.jpg"
                alt="Sue Ellen Gelli sorrindo com microfone em palestra"
                width="960"
                height="1280"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>

        <div class="bio-content">
          <div>
            <div class="section-head__rule" aria-hidden="true"></div>
            <h2 id="sec8-heading" class="section-title" data-copy-id="sec8-title" data-word-reveal="section">${esc(SHARED_COPY.sec8Title)}</h2>
          </div>${bioHtml}
        </div>
      </div>
    </section>

    <!-- Sections 9 & 10: Pra quem e / Pra quem nao e -->
    <section class="band band--ivory" aria-label="Perfil da aula">
      <div class="container fit-grid">
        <article class="fit-panel fit-panel--yes" data-enter aria-labelledby="sec9-heading">
          <h2 id="sec9-heading" class="section-title" data-copy-id="sec9-title" data-word-reveal="section">${esc(SHARED_COPY.sec9Title)}</h2>
          <ul class="fit-list">${sec9Html}
          </ul>
        </article>

        <article class="fit-panel fit-panel--no" data-enter style="--enter-delay:90ms" aria-labelledby="sec10-heading">
          <h2 id="sec10-heading" class="section-title" data-copy-id="sec10-title" data-word-reveal="section">${esc(SHARED_COPY.sec10Title)}</h2>
          <ul class="fit-list">${sec10Html}
          </ul>
        </article>
      </div>
    </section>

    <!-- Section 11: Um compromisso -->
    <section class="band band--navy" aria-labelledby="sec11-heading">
      <div class="container commitment-grid">
        <div>
          <div class="section-head__rule" aria-hidden="true"></div>
          <h2 id="sec11-heading" class="section-title" data-copy-id="sec11-title" data-word-reveal="section">${esc(SHARED_COPY.sec11Title)}</h2>
          <p class="commitment-body" data-copy-id="sec11-body" data-enter>${esc(SHARED_COPY.sec11Body)}</p>
        </div>

        <div class="commitment-media" data-enter style="--enter-delay:100ms">
          <div class="portrait-frame">
            <div class="portrait-frame__inner">
              <img
                class="portrait-frame__img"
                src="/assets/images/sue-ellen-editorial.jpg"
                alt="Sue Ellen Gelli em mesa de escritório com caderno aberto"
                width="896"
                height="1200"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section 12: Duvidas frequentes + CTA final -->
    <section class="band band--ivory" aria-labelledby="sec12-heading">
      <div class="container faq-wrap">
        <div class="section-head">
          <div class="section-head__rule" aria-hidden="true"></div>
          <h2 id="sec12-heading" class="section-title" data-copy-id="sec12-title" data-word-reveal="section">${esc(SHARED_COPY.sec12Title)}</h2>
        </div>

        <div class="faq-list">${faqHtml}
        </div>

        <div class="closing-cta" data-enter>
          <a class="cta-btn" href="#investimento" data-cta>
            <span data-copy-id="sec12-cta">${esc(SHARED_COPY.sec12Cta)}</span>
            ${ICON_ARROW}
          </a>
        </div>
      </div>
    </section>
  </main>

${renderFooter()}
  </div>
</body>
</html>
`;
}

function renderObrigadoPage() {
  const ob = SHARED_COPY.obrigado;
  return `${renderHead(`${ob.title} | ${SOURCE_META.pageTitleBase}`, ob.subtitle, '/obrigado')}
<body id="topo">
  <a class="skip-link" href="#conteudo-principal">Ir para o conteúdo principal</a>
  <div data-copy-root>
${renderHeader()}

  <main id="conteudo-principal" class="obrigado-main">
    <div class="container">
      <article class="obrigado-card" data-enter>
        <div class="section-head__rule" aria-hidden="true"></div>
        <h1 class="section-title" data-copy-id="obrigado-title" data-word-reveal="hero">${esc(ob.title)}</h1>
        <p data-copy-id="obrigado-subtitle">${esc(ob.subtitle)}</p>
        <p data-copy-id="obrigado-details">${esc(ob.details)}</p>
        <p data-copy-id="obrigado-note">${esc(ob.note)}</p>
        <div class="obrigado-card__back">
          <a class="cta-btn" href="/" data-preserve-params>
            <span data-copy-id="obrigado-back">${esc(ob.backLabel)}</span>
            ${ICON_ARROW}
          </a>
        </div>
      </article>
    </div>
  </main>

${renderFooter()}
  </div>
</body>
</html>
`;
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(srcPath, destPath);
    else fs.copyFileSync(srcPath, destPath);
  }
}

// Clean and rebuild dist/
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
copyDir(SRC_ASSETS, path.join(DIST, 'assets'));

const principal = VERSIONS.find(v => v.role === 'principal');
fs.writeFileSync(path.join(DIST, 'index.html'), renderSalesPage(principal, true), 'utf8');

for (const v of VERSIONS) {
  const dir = path.join(DIST, v.id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), renderSalesPage(v, false), 'utf8');
}

const obrigadoDir = path.join(DIST, 'obrigado');
fs.mkdirSync(obrigadoDir, { recursive: true });
fs.writeFileSync(path.join(obrigadoDir, 'index.html'), renderObrigadoPage(), 'utf8');

console.log('Built static routes in dist/: /, /a1, /a2, /a3, /a4, /obrigado');

const deliveryPages = [
  { route: 'materiais-31bc0911988a3539ebbbb71170d479f7', file: 'materiais.html' },
  { route: 'tutorial-dominio-d94b9b7523124ea5b73684c5dc774dd2', file: 'tutorial-dominio.html' },
];

for (const page of deliveryPages) {
  const destination = path.join(DIST, page.route);
  fs.mkdirSync(destination, { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'src', 'delivery', page.file), path.join(destination, 'index.html'));
}

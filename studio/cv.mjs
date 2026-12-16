import { readFile, writeFile } from 'node:fs/promises';
import puppeteer from 'puppeteer-core';

// Only public, anonymised material goes into these two documents.
const portfolio = 'https://portfolio-wordpress-cybersecurity.netlify.app/';
const links = {
  plugins: `${portfolio}recursos-y-auditorias/`,
  bash: 'https://github.com/EmaMSanchez/auditoria-prevencion-mitigacion-WordPress',
  cabrales: 'https://cabrales-dxp.netlify.app/',
  fly: 'https://dxp-fly.netlify.app/hero',
};
const es = {
  role: 'Desarrollador WordPress | PHP, WooCommerce y seguridad web',
  profile: 'Desarrollé o administré alrededor de <strong>150 sitios WordPress</strong> para agencias y clientes directos. Analicé la seguridad de unos <strong>40 sitios</strong> y resolví <strong>3 incidentes</strong>, dos de ellos sin respaldo previo.',
  headings: ['Experiencia profesional', 'Proyectos y casos de seguridad', 'Competencias técnicas', 'Formación e idiomas'],
  jobs: [
    ['1810 Web Design', 'Consultor principal de WordPress por proyecto', 'ene. 2024 – actualidad',
      'Desarrollo plugins en PHP, adapto diseños de Figma a WordPress y gestiono migraciones y SEO técnico. Audito sitios y colaboro en proyectos con Storyblok como CMS headless.'],
    ['Grupo Kelsoft / NetKEL Consulting', 'Desarrollador web y de e-commerce', 'mar. 2021 – actualidad',
      'Desarrollo en WordPress, asesoro en seguridad y SEO y automatizo con IA la vinculación de productos de Mercado Libre. Como desarrollador full stack integré APIs REST con JavaScript, Python y .NET.'],
    ['Arx Data', 'Cofundador y consultor de soporte IT', 'nov. 2023 – actualidad',
      'Brindo soporte a demanda a SADAIC para equipos Windows e incidentes de seguridad. También documenté procesos de recuperación de sitios WordPress.'],
    ['Proyecto Thor', 'Desarrollador WordPress freelance', 'ene. 2023 – ene. 2024',
      'Entregué sitios y plugins a medida, desde la maquetación hasta el despliegue y el soporte en producción.'],
    ['Beskar Blockchain', 'Desarrollador frontend', 'sep. 2021 – sep. 2022',
      'Implementé autenticación y control de acceso por roles en una plataforma con Next.js y Firebase.'],
  ],
  work: [
    ['Recuperación de WordPress', 'Rastreé un falso CAPTCHA hasta la caché. Preservé 70 archivos HTML como evidencia, aislé la caché y verifiqué la integridad de 4 paquetes de plugins. En la prueba final, el aviso dejó de aparecer y pude acceder al panel.'],
    ['Auditoría y prevención', `Prioricé 5 hallazgos (2 de riesgo alto y 3 de riesgo medio) y preparé un plan de remediación. También desarrollé <a href="${links.bash}">7 scripts en Bash</a> para automatizar controles de seguridad. Reporté una vulnerabilidad de plugin que WPScan validó y aceptó (CVE por asignar); la NASA también aceptó un reporte sobre WordPress.`],
    ['Plugins e integraciones', `Creé <a href="${links.plugins}">3 plugins</a>: un exportador de pedidos de WooCommerce a Google Sheets y Excel, un chatbot integrado con la API de Claude y un botón de descarga configurable para Elementor.`],
    ['Frontend headless', `Reduje un 51&nbsp;% el peso del video de la <a href="${links.cabrales}">demo para Cabrales</a> (de 16,31 a 7,91&nbsp;MB). En mi proyecto <a href="${links.fly}">DXP Fly</a> sincronicé video y texto con React y GSAP, con contenido editable en Storyblok.`],
  ],
  skills: [
    ['IA aplicada', 'Automatización de datos, integración de la API de Claude y asistentes conversacionales.'],
    ['WordPress', 'PHP, WooCommerce, Elementor, ACF, Gravity Forms, WP-CLI, MySQL, hooks y filtros.'],
    ['Seguridad y hosting', 'Limpieza de malware, hardening, análisis de logs, Bash, Linux, cPanel y Wordfence.'],
    ['Frontend y herramientas', 'JavaScript, TypeScript, React, Astro, Storyblok, GSAP, Git, Docker y Playwright.'],
  ],
  education: [
    '<strong>Ciberseguridad</strong> · Coderhouse, Top 10 (2024) &nbsp;·&nbsp; <strong>Desarrollo Front-End</strong> · UNNE (2023).',
    'Estudios de programación en la Universidad Tecnológica Nacional (UTN), carrera incompleta.',
    '<strong>Idiomas:</strong> español nativo e inglés intermedio, en formación continua en CEM English.',
  ],
};
const en = {
  role: 'WordPress Engineer | PHP, WooCommerce &amp; Web Security',
  profile: 'I’ve built or managed around <strong>150 WordPress sites</strong> for agencies and direct clients. I’ve assessed the security of roughly <strong>40 sites</strong> and resolved <strong>3 incidents</strong>, including two recoveries without prior backups.',
  headings: ['Professional experience', 'Selected projects and security cases', 'Technical skills', 'Education and languages'],
  jobs: [
    ['1810 Web Design', 'Lead WordPress Consultant, project-based', 'Jan 2024 – Present',
      'I build PHP plugins, turn Figma designs into responsive WordPress sites and manage migrations and technical SEO. I also audit sites and build headless websites with Storyblok.'],
    ['Grupo Kelsoft / NetKEL Consulting', 'Developer &amp; E-commerce Specialist', 'Mar 2021 – Present',
      'I develop WordPress sites, advise on security and SEO, and automate product matching for Mercado Libre with AI. In my earlier full-stack role, I built REST integrations with JavaScript, Python and .NET.'],
    ['Arx Data', 'Co-founder &amp; IT Support Consultant', 'Nov 2023 – Present',
      'I provide on-demand Windows support and help SADAIC respond to security incidents. I’ve also documented recovery procedures for WordPress sites.'],
    ['Proyecto Thor', 'Freelance WordPress Developer', 'Jan 2023 – Jan 2024',
      'I built custom WordPress sites and plugins, managed deployments and provided post-launch support.'],
    ['Beskar Blockchain', 'Frontend Developer', 'Sep 2021 – Sep 2022',
      'I implemented authentication and role-based access control on a Next.js and Firebase platform.'],
  ],
  work: [
    ['WordPress recovery', 'I traced a recurring fake CAPTCHA to cached pages. I preserved 70 HTML files as evidence, isolated the cache and checked the integrity of 4 plugin packages. A final test confirmed that the prompt was gone and the WordPress dashboard was accessible.'],
    ['Security audits', `I prioritized 5 findings (2 high risk and 3 medium risk) and prepared a remediation plan. I also built <a href="${links.bash}">7 Bash scripts</a> to automate security checks. I reported a plugin vulnerability that WPScan validated and accepted (CVE pending), and NASA accepted a WordPress report.`],
    ['Plugins and integrations', `I built <a href="${links.plugins}">3 plugins</a>: a WooCommerce order exporter for Google Sheets and Excel, a chatbot that uses the Claude API and a customizable download button for Elementor.`],
    ['Headless frontend', `I reduced video size by 51% (16.31 to 7.91 MB) for a <a href="${links.cabrales}">Cabrales pitch demo</a>. For <a href="${links.fly}">DXP Fly</a>, a personal project, I synchronized video and text with React and GSAP and managed content in Storyblok.`],
  ],
  skills: [
    ['Applied AI', 'Data automation, Claude API integration and conversational assistants.'],
    ['WordPress', 'PHP, WooCommerce, Elementor, ACF, Gravity Forms, WP-CLI, MySQL, hooks and filters.'],
    ['Security and hosting', 'Malware removal, hardening, log analysis, Bash, Linux, cPanel and Wordfence.'],
    ['Frontend and tools', 'JavaScript, TypeScript, React, Astro, Storyblok, GSAP, Git, Docker and Playwright.'],
  ],
  education: [
    '<strong>Cybersecurity</strong> · Coderhouse, Top 10 (2024) &nbsp;·&nbsp; <strong>Front-End Development</strong> · UNNE (2023).',
    'Computer programming coursework at Universidad Tecnológica Nacional (UTN), no degree.',
    '<strong>Languages:</strong> native Spanish and intermediate English, currently studying at CEM English.',
  ],
};

const font = await readFile('node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2', 'base64');
const styles = `
  @font-face { font-family: Manrope; src: url(data:font/woff2;base64,${font}); font-weight: 200 800; }
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  body { margin: 0; width: 210mm; padding: 13mm 15mm; font: 10.5pt/1.36 Arial, sans-serif; color: #243446; }
  h1,h2,h3,p { margin: 0; }
  h1,h2,.role { font-family: Manrope, Arial, sans-serif; }
  h1 { font-size: 26pt; letter-spacing: -.85pt; line-height: 1.18; color: #10253c; font-weight: 800; }
  .role { margin: 3pt 0 7pt; color: #075a80; font-size: 13pt; font-weight: 750; }
  address { font: 10pt/1.48 Arial, sans-serif; }
  a { color: #005b83; text-underline-offset: 1.7pt; text-decoration-thickness: .55pt; }
  .profile { border-top: 1.5pt solid #0b6189; padding-top: 8pt; margin-top: 8pt; font-size: 11pt; }
  section { margin-top: 12pt; }
  h2 { display: flex; align-items: center; gap: 9pt; margin-bottom: 6pt; font-size: 10pt;
       color: #075a80; font-weight: 800; letter-spacing: 1.05pt; text-transform: uppercase; }
  h2::after { content: ''; flex: 1; height: .7pt; background: #b5cbd6; }
  h3 { display: flex; justify-content: space-between; align-items: baseline; gap: 6pt;
       margin-bottom: 1.4pt; font: 10.5pt/1.3 Arial, sans-serif; color: #10253c; }
  h3 small { font-size: 9.5pt; white-space: nowrap; color: #42596d; }
  strong { color: #10253c; }
  article + article { margin-top: 7pt; }
  .projects p + p { margin-top: 6pt; }
  .lines p + p { margin-top: 2pt; }
`;
function template(lang, cv) {
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
    <title>Emanuel Martín Sánchez | ${cv.role}</title><style>${styles}</style></head>
    <body><header>
      <h1>Emanuel Martín Sánchez</h1>
      <p class="role">${cv.role}</p>
      <address>Mar del Plata, Argentina &nbsp;·&nbsp; <a href="mailto:emamsanchez07@gmail.com">emamsanchez07@gmail.com</a> &nbsp;·&nbsp; <a href="tel:+5492235189067">+54 9 223 518 9067</a><br>
      <a href="https://www.linkedin.com/in/emanuel-sanchez-dev/">linkedin.com/in/emanuel-sanchez-dev</a> &nbsp;·&nbsp;
      <a href="https://github.com/EmaMSanchez">github.com/EmaMSanchez</a> &nbsp;·&nbsp;
      <a href="${portfolio}">${lang === 'es' ? 'Portfolio WordPress' : 'WordPress portfolio'}</a></address>
      <p class="profile">${cv.profile}</p>
    </header>
    <section><h2>${cv.headings[0]}</h2>
      ${cv.jobs.map(([company, role, period, details]) => `<article>
        <h3><span><strong>${company}</strong> · ${role}</span><small>${period}</small></h3>
        <p>${details}</p></article>`).join('')}
    </section>
    <section class="projects"><h2>${cv.headings[1]}</h2>
      ${cv.work.map(([name, details]) => `<p><strong>${name}.</strong> ${details}</p>`).join('')}
    </section>
    <section class="lines"><h2>${cv.headings[2]}</h2>
      ${cv.skills.map(([name, list]) => `<p><strong>${name}:</strong> ${list}</p>`).join('')}
    </section>
    <section class="lines"><h2>${cv.headings[3]}</h2>
      ${cv.education.map(line => `<p>${line}</p>`).join('')}
    </section></body></html>`;
}

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});
try {
  const page = await browser.newPage();
  await page.emulateMediaType('print');
  const exports = [];
  for (const [lang, cv] of Object.entries({ es, en })) {
    await page.setContent(template(lang, cv));
    await page.evaluate(() => document.fonts.ready);
    const height = await page.evaluate(() => document.body.getBoundingClientRect().height);
    console.log(`${lang}: ${Math.ceil(height)} / 1122 px`);
    if (height > 1122) throw new Error(`CV ${lang}: el contenido excede una página A4.`);
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true });
    exports.push([`Emanuel-Sanchez-CV-${lang.toUpperCase()}.pdf`, pdf]);
  }
  for (const [name, pdf] of exports) await writeFile(`public/descargas/${name}`, pdf);
  // Keep the original Spanish download URL valid for existing links.
  await writeFile('public/descargas/Emanuel-Sanchez-CV.pdf', exports[0][1]);
} finally {
  await browser.close();
}

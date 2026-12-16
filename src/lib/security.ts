// Public summaries only. The original reports and correspondence stay outside the site.
type Study = {
  id: string;
  count: number;
  es: StudyText;
  en: StudyText;
};

type StudyText = {
  caption: string;
  title: string;
  context: string;
  work: string;
  detail: string;
  outcome: string;
};

const studies: Study[] = [
  {
    id: 'recuperacion',
    count: 70,
    es: {
      caption: 'archivos HTML preservados como evidencia',
      title: 'El falso CAPTCHA que volvía',
      context: 'Tras la primera limpieza de malware, seguía apareciendo una verificación falsa. Encontré rastros del problema en la caché.',
      detail: 'Cómo lo resolví',
      work: 'Preservé las copias de las páginas afectadas, aislé la caché y verifiqué la integridad de cuatro paquetes de plugins.',
      outcome: 'En la prueba final, la página cargó sin el aviso falso y pude acceder al panel de WordPress. Dejé por escrito qué actualizaciones faltaban antes de reabrir el sitio y qué revisar en la versión móvil del blog.',
    },
    en: {
      caption: 'HTML files preserved as evidence',
      title: 'The fake CAPTCHA that kept coming back',
      context: 'A fake verification prompt persisted after the first malware cleanup. I found traces of it in cached pages.',
      detail: 'How I handled it',
      work: 'I preserved copies of the affected pages, isolated the cache and verified the integrity of four plugin packages.',
      outcome: 'During testing, the page loaded without the fake prompt and I could sign in to the WordPress dashboard. I documented the updates needed before reopening the site and the outstanding review of the blog on mobile.',
    },
  },
  {
    id: 'auditoria',
    count: 5,
    es: {
      caption: 'hallazgos priorizados por riesgo',
      title: 'Qué corregir primero',
      context: 'En una auditoría de WordPress para un grupo de empresas, identifiqué dos riesgos altos y tres medios.',
      work: 'Preparé un resumen ejecutivo con las prioridades y un plan técnico con las medidas de protección para cada capa del sitio.',
      detail: 'Cómo organicé el plan',
      outcome: 'Agrupé las recomendaciones en cuatro áreas: WordPress, configuración del servidor, permisos y monitoreo. En el informe registré el estado de cada hallazgo para distinguir las acciones propuestas de las correcciones verificadas.',
    },
    en: {
      caption: 'findings ranked by risk',
      title: 'What to fix first in WordPress',
      context: 'I audited WordPress sites for a group of companies and identified two high risks and three medium risks.',
      work: 'I wrote an executive summary outlining priorities and a technical plan with safeguards for each layer of the site.',
      detail: 'How I organised the plan',
      outcome: 'I grouped the recommendations into four areas: WordPress, server configuration, permissions and monitoring. I recorded the status of each finding so the team could tell proposed changes from verified fixes.',
    },
  },
];

export function securityStudies(en: boolean) {
  return studies.map(({ id, count, ...text }) => ({ id, count, ...text[en ? 'en' : 'es'] }));
}

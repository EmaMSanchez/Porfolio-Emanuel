import { createApiClient } from '@storyblok/api-client';

export type Project = {
  slug: string;
  name: string;
  stack: string;
  url: string;
  image: string;
  summary: string;
  summary_en: string;
  body: string;
  body_en: string;
};

const projects: Project[] = [
  {
    slug: 'cabrales', name: 'Café Cabrales', stack: 'React, Storyblok, GSAP',
    url: 'https://cabrales-home.netlify.app/', image: '/media/cabrales.webp',
    summary: 'Propuesta comercial en negociación. Una portada que sigue el recorrido del café, del grano al paquete.',
    summary_en: 'A commercial proposal currently under discussion. The homepage follows coffee from whole beans to the finished pack.',
    body: 'Para presentar la propuesta preparé una demo navegable. Al bajar por la página, los granos entran en el molino, el café cae en el paquete y aparece el catálogo por origen.\n\nEn la versión con React separé el video de los textos de cada escena. GSAP sincroniza el recorrido con el desplazamiento y Storyblok permite editar el contenido. Preparé encuadres distintos para escritorio y celular.',
    body_en: 'I built an interactive demo for the pitch. As visitors scroll, beans drop into the grinder, ground coffee fills the pack and the catalogue opens by origin.\n\nIn the React version, I separated video playback from the text in each scene. GSAP synchronises playback with scrolling and Storyblok handles content editing. I prepared separate compositions for desktop and mobile.',
  },
  {
    slug: 'argentina-at-silicon-valley', name: 'Argentina at Silicon Valley', stack: 'WordPress',
    url: 'https://argentinaatsiliconvalley.com/', image: '/media/argentina-at-silicon-valley.webp',
    summary: 'Participé en la creación del sitio en WordPress para el encuentro de emprendedores argentinos e inversores en San Francisco.',
    summary_en: 'I helped create the WordPress site for a San Francisco event connecting Argentine founders and investors.',
    body: 'La página reúne la agenda, los perfiles de los oradores y la información del encuentro en inglés. El menú lleva directamente a cada sección.\n\nDespués del evento de 2026, la portada pasó a presentar la edición de 2027. Quienes vuelven pueden consultar el programa anterior y las empresas interesadas en participar tienen un contacto directo con la organización.',
    body_en: 'The site brings the schedule, speaker profiles and event details together on one page in English. Visitors can jump straight to each section from the menu.\n\nAfter the 2026 event, the homepage shifted its focus to 2027. Visitors can still browse the previous programme, while prospective partners can contact the organisers directly.',
  },
  {
    slug: 'port-school', name: 'Port School', stack: 'WordPress',
    url: 'https://portschoolmadero.com/', image: '/media/port-school.webp',
    summary: 'Trabajé en el sitio del colegio, audité WordPress y eliminé malware.',
    summary_en: 'I worked on the school website, audited WordPress and removed malware.',
    body: 'En la portada del colegio, una familia puede elegir entre Pre Kinder, Kinder y Primaria sin recorrer todo el menú. La misma pantalla reúne el acceso a la propuesta educativa, el video institucional y el contacto.\n\nAdemás de trabajar en la web del colegio, realicé una auditoría de seguridad de WordPress y tareas de eliminación de malware.',
    body_en: 'Families can go straight to Pre Kinder, Kinder or Primary from the homepage. The same screen links to the school’s approach, its introduction video and contact details.\n\nMy work on the school website also included a WordPress security audit and malware removal.',
  },
  {
    slug: 'deseado', name: 'Deseado', stack: 'WooCommerce',
    url: 'https://deseado.com.ar/', image: '/media/deseado.webp',
    summary: 'Una tienda de bebidas donde cada sabor tiene su propio color.',
    summary_en: 'A drinks store with a distinct colour for every flavour.',
    body: 'La lata ocupa el centro de la pantalla. Las flechas llevan de un sabor al siguiente y el fondo cambia con el envase. Desde la portada se puede explorar la colección o entrar directo a la tienda.\n\nUsé WooCommerce para conectar esa presentación de marca con el catálogo, el carrito y la compra.',
    body_en: 'The can takes centre stage. Visitors switch flavours with the arrows, and the backdrop changes with the packaging. From the homepage they can explore the collection or go straight to the store.\n\nI used WooCommerce to connect that introduction to the catalogue, basket and checkout.',
  },
  {
    slug: 'dxp-fly', name: 'DXP Fly', stack: 'React, GSAP, Storyblok',
    url: 'https://dxp-fly.netlify.app/hero', image: '/media/dxp-fly.webp',
    summary: 'Proyecto personal. Un viaje desde el atardecer en la ventanilla hasta el interior de la cabina.',
    summary_en: 'A personal project that moves from a sunset outside the window to the aircraft cabin.',
    body: 'Quería probar si el movimiento de la cámara podía seguir el ritmo de quien recorre la página. Al avanzar, la vista se aleja de la ventanilla y descubre los asientos y los detalles de la cabina. Al subir, el viaje se invierte.\n\nUsé React y GSAP para coordinar el video y los textos de cada escena. Storyblok gestiona el contenido. Para quienes prefieren menos movimiento, el recorrido también funciona con imágenes fijas.',
    body_en: 'I wanted to see whether a camera move could follow the reader’s pace. Scrolling pulls the view back from the window to reveal the seats and cabin details. Scrolling up reverses the journey.\n\nI used React and GSAP to coordinate video playback with the text in each scene. Storyblok manages the content. Visitors who prefer reduced motion can follow the journey through still images.',
  },
  {
    slug: 'tonina', name: 'Tonina', stack: 'WordPress',
    url: 'https://somostonina.com/', image: '/media/tonina.webp',
    summary: 'La identidad de una agencia de marketing nacida en la Patagonia.',
    summary_en: 'An online identity for a marketing agency from Patagonia.',
    body: 'El mar de la Patagonia ocupa la primera pantalla. Sobre esa imagen, la portada presenta la agencia y abre dos caminos: conocer al equipo o iniciar una conversación.\n\nDesarrollé el sitio en WordPress. La navegación separa servicios, etapas de trabajo y equipo para que un potencial cliente pueda entender cómo sería trabajar con Tonina.',
    body_en: 'The Patagonian sea fills the opening screen. Against that image, the homepage introduces the agency and offers two paths: meet the team or start a conversation.\n\nI developed the site in WordPress. The navigation separates services, process and people so a prospective client can understand what working with Tonina entails.',
  },
  {
    slug: 'eifa', name: 'EIFA', stack: 'WordPress',
    url: 'https://eifa.com.ar/', image: '/media/eifa.webp',
    summary: 'Consultoría en ingeniería, geotecnia y energía en la Patagonia.',
    summary_en: 'Engineering, geotechnical and energy consulting in Patagonia.',
    body: 'La portada recorre las áreas de la consultora con fotografías del terreno y una descripción breve de cada servicio. El enlace para solicitar asesoramiento queda junto a la información de la especialidad.\n\nDesarrollé la web institucional en WordPress para reunir en un mismo sitio la ingeniería civil, el sector petrolero y las energías renovables.',
    body_en: 'The homepage presents consulting services through field photography and a short description of each discipline. The enquiry link sits alongside the relevant information.\n\nI built the corporate site in WordPress to bring civil engineering, oil services and renewable energy together.',
  },
  {
    slug: 'cec', name: 'CEC', stack: 'WordPress',
    url: 'https://cec-engineers.com/', image: '/media/cec.webp',
    summary: 'Un sitio de ingeniería civil contado a través de sus obras.',
    summary_en: 'A civil engineering practice presented through its fieldwork.',
    body: 'Para Civil Engineering Consultants, la primera referencia es una obra en ejecución. La fotografía muestra la escala del trabajo antes de que el visitante lea el listado de servicios.\n\nDesarrollé la presentación institucional en WordPress, con una portada en inglés y accesos laterales a los perfiles de la empresa.',
    body_en: 'For Civil Engineering Consultants, the first reference is a project underway. The image shows the scale of the work before visitors read a list of services.\n\nI developed the corporate presence in WordPress, with an English homepage and a side rail linking to the company’s profiles.',
  },
  {
    slug: 'portfolio-wordpress', name: 'Portfolio WordPress', stack: 'WordPress, Elementor, Netlify',
    url: 'https://portfolio-wordpress-cybersecurity.netlify.app/', image: '/media/portfolio-wp.webp',
    summary: 'Mi portfolio de desarrollo y ciberseguridad, con plugins propios e informes de auditoría.',
    summary_en: 'My WordPress development and security portfolio, with custom plugins and audit reports.',
    body: 'Organicé la portada en bloques para que cada visita tenga un punto de partida: conocer mi experiencia, ver los trabajos o descargar recursos. En esa última sección reuní plugins de Elementor y WooCommerce junto con informes de seguridad.\n\nConstruí las páginas en WordPress con Elementor y usé Simply Static para publicar una versión estática en Netlify.',
    body_en: 'I organised the homepage around what people came to do: learn about my experience, explore projects or download resources. The resource library brings Elementor and WooCommerce plugins together with security reports.\n\nI built the pages in WordPress with Elementor and used Simply Static to publish a static version on Netlify.',
  },
];

// The published story may override individual entries or append new projects.
// Presentation code and the local fallback also work without a CMS account.
async function loadProjects(): Promise<Project[]> {
  const accessToken = import.meta.env.STORYBLOK_PUBLIC_TOKEN;
  if (!accessToken) return projects;
  try {
    const client = createApiClient({
      accessToken, region: import.meta.env.STORYBLOK_REGION || 'eu',
      timeout: 4000, retry: { limit: 0 },
    });
    const { data } = await client.stories.get('portfolio', { query: { version: 'published' } });
    const items = data?.story?.content?.projects;
    if (!Array.isArray(items)) throw new Error('Missing projects');
    const bySlug = new Map(projects.map(project => [project.slug, project]));
    for (const entry of items) {
      if (!entry || typeof entry.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug)) continue;
      const original = bySlug.get(entry.slug);
      const fields = { ...original } as Project;
      for (const key of Object.keys(projects[0]) as (keyof Project)[]) {
        const value = key === 'image' ? entry.image?.filename : entry[key];
        if (typeof value === 'string' && value.trim()) fields[key] = value.trim();
      }
      if (Object.keys(projects[0]).some(key => !fields[key as keyof Project])) continue;
      if (!/^https:\/\/[^\s]+$/i.test(fields.url) || !URL.canParse(fields.url)) continue;
      if (fields.image !== original?.image && !/^https:\/\/a(?:-[a-z]+)?\.storyblok\.com\/f\//.test(fields.image)) continue;
      bySlug.set(fields.slug, fields);
    }
    return [...bySlug.values()];
  } catch {
    console.warn('Storyblok no disponible. Se usan los proyectos locales.');
    return projects;
  }
}

export const catalogue = loadProjects();
export const featured = catalogue.then(items => items.slice(0, 5));
export const galleryPath = (en: boolean) => `${en ? '/en' : ''}/proyectos/`;
export const projectPath = (slug: string, en: boolean) => `${galleryPath(en)}${slug}/`;
export const projectLabel = (project: Project, en: boolean) =>
  project.slug === 'port-school' ? (en ? 'WordPress and security' : 'WordPress y seguridad') : project.stack;
export const email = 'emamsanchez07@gmail.com';

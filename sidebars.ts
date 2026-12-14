import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';
import generatedApiSidebar from './docs/api/sidebar';
import generatedApiDevSidebar from './docs/api-develop/sidebar';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

type SidebarItem = {label?: string; type?: string; [key: string]: unknown};

/**
 * docusaurus-plugin-openapi-docs regenerates docs/api/sidebar.ts (and
 * docs/api-develop/sidebar.ts) on every `npm run gen-api-docs` run: one flat
 * category per OpenAPI tag, in spec order. That's ~30 categories, which is
 * functional but not a great reading experience on its own. Rather than
 * hand-copying the (large, ID-heavy) generated items into a hand-maintained
 * sidebar -- which would silently go stale on the next regeneration -- we
 * re-group the *generated* category objects by their tag label into a
 * handful of topic groups that mirror how someone actually thinks about the
 * product. Add a new backend tag to a group below when it shows up; one that
 * nobody has filed yet lands in the "Altro" group rather than breaking the
 * build, so everything else keeps working unchanged.
 *
 * The same grouping is applied to both the production and develop API trees
 * (see docusaurus.config.ts) since they share the same tag structure -- only
 * which endpoints/fields exist under each tag can differ between the two.
 */
function categoriesByLabel(generatedSidebar: unknown): Map<string, SidebarItem> {
  return new Map(
    (generatedSidebar as SidebarItem[])
      .filter((item) => item.type === 'category' && typeof item.label === 'string')
      .map((item) => [item.label as string, item]),
  );
}

/** Where tags no group claims end up, so a new backend tag never breaks the build. */
const FALLBACK_GROUP_LABEL = 'Altro';

const TOPIC_GROUPS: Array<{label: string; tags: string[]}> = [
  {label: 'Autenticazione', tags: ['Auth']},
  {
    label: 'Famiglia, Lezioni & Prenotazioni',
    tags: [
      'Family',
      'Family Students',
      'Family Student Subjects',
      'Family Favourite Teachers',
      'Family Addresses',
      'Family Referral',
      'Lesson',
      'Availability',
      'Availability Group',
      'Booking windows',
      'Promotion',
      'Contract',
    ],
  },
  {
    label: 'Insegnanti',
    tags: ['Teacher', 'Teacher Application', 'Teacher Credit', 'Teacher Google', 'Teacher Stripe Onboarding', 'Teacher Expected Hours'],
  },
  {
    label: 'Contenuti didattici',
    tags: ['Subject', 'Topic', 'Subtopic', 'StudentExercise', 'Exercise', 'Video'],
  },
  // 'Track' is the event-collection endpoint, not a didactic "track": it belongs with the
  // metric definitions that aggregate the events it collects, not with subjects and exercises.
  {label: 'Tracking & metriche', tags: ['Track', 'Admin - Tracking Metrics', 'Metric Options']},
  {label: 'Pagamenti & Fatturazione', tags: ['PriceList', 'Invoice', 'InvoiceLegislation', 'CreditNote']},
  // Called by Stripe and ACube, never by a client: kept apart so nobody wires them into a UI.
  {label: 'Webhook (server to server)', tags: ['Webhooks']},
  {label: 'Notifiche & annunci', tags: ['Notification', 'Announcements']},
  {label: 'Anagrafiche geografiche', tags: ['City', 'Province', 'School', 'Headquarter']},
  // What an external school reads about its own competence; 'Headquarter activity' also holds the
  // admin twins (assignment, any headquarter's agenda), kept together since they share the schemas.
  {label: 'Scuole esterne', tags: ['Headquarter activity', 'School - Statistics']},
  {
    label: 'Amministrazione',
    tags: [
      'Admin',
      'Admin - Availability',
      'Admin - Band Changes',
      'Admin - Bands',
      'Admin - Booking windows',
      'Admin - Cost Items',
      'Admin - Credits',
      'Admin - Diagnostics',
      'Admin - External Schools',
      'Admin - Finance',
      'Admin - Incentives',
      'Admin - Invoices',
      'Admin - Job Runs',
      'Admin - Lesson orders',
      'Admin - Lessons',
      'Admin - Monitoring',
      'Admin - Platform fee',
      'Admin - Price Changes',
      'Admin - Pricing Simulation',
      'Admin - Products',
      'Admin - Provisioning',
      'Admin - Settlements',
      'Admin - Users',
    ],
  },
];

function buildApiSidebar(generatedSidebar: unknown, infoDocId: string, envLabel: string): SidebarsConfig[string] {
  const byLabel = categoriesByLabel(generatedSidebar);
  const coveredTags = new Set(TOPIC_GROUPS.flatMap((group) => group.tags));
  const uncovered = [...byLabel.keys()].filter((tag) => !coveredTags.has(tag));
  if (uncovered.length > 0) {
    // A tag no group claims used to throw, which meant a backend shipping a
    // brand-new tag broke the docs build until someone edited this file. The
    // endpoints still have to reach the sidebar, so they are collected into a
    // fallback group instead; the warning is the reminder to file them under a
    // real topic above.
    console.warn(
      `[sidebars] OpenAPI tag(s) ${uncovered.map((t) => `"${t}"`).join(', ')} in the ${envLabel} spec are not ` +
        `assigned to any group in TOPIC_GROUPS: they are shown under "${FALLBACK_GROUP_LABEL}". Add them to an ` +
        `existing group (or a new one) in sidebars.ts.`,
    );
  }

  // A tag configured in a group but absent from *this* generated sidebar is
  // tolerated, not an error: fetch-openapi.js's live endpoint can be ahead of
  // its git-based fallback (a brand-new tag not yet reflected in the
  // committed web/doc/openapi.yaml), so a build using the fallback would
  // otherwise fail on content that simply isn't in that particular spec yet.
  const groups = TOPIC_GROUPS.map(({label, tags}) => {
    const items = tags.map((tag) => byLabel.get(tag)).filter((category): category is SidebarItem => Boolean(category));
    return {type: 'category', label, items, collapsed: true} as SidebarItem;
  }).filter((group) => (group.items as unknown[]).length > 0);

  if (uncovered.length > 0) {
    groups.push({
      type: 'category',
      label: FALLBACK_GROUP_LABEL,
      items: uncovered.map((tag) => byLabel.get(tag) as SidebarItem),
      collapsed: true,
    } as SidebarItem);
  }

  return [{type: 'doc', id: infoDocId}, ...groups] as unknown as SidebarsConfig[string];
}

const apiSidebar = buildApiSidebar(generatedApiSidebar, 'api/formando-percorsi-api', 'production');
const apiDevSidebar = buildApiSidebar(generatedApiDevSidebar, 'api-develop/formando-percorsi-api', 'develop');

const sidebars: SidebarsConfig = {
  guidesSidebar: [
    'intro',
    {
      type: 'category',
      label: 'Panoramica',
      collapsed: false,
      items: ['guides/piattaforma', 'guides/architettura', 'guides/da-fare-frontend'],
    },
    {
      type: 'category',
      label: 'Accesso e utenti',
      items: ['guides/autenticazione', 'guides/condizioni-contrattuali', 'guides/insegnanti', 'guides/famiglie-studenti'],
    },
    {
      type: 'category',
      label: 'Prenotazione delle lezioni',
      items: [
        'guides/disponibilita',
        'guides/ranking-insegnanti',
        'guides/percorsi-formativi',
        'guides/modifiche-cancellazioni',
        'guides/calendario-lezioni-online',
        'guides/prenotazione-assistita',
        'guides/diagnostica-prenotazioni',
      ],
    },
    {
      type: 'category',
      label: 'Flussi economici',
      items: [
        'guides/pagamenti',
        'guides/promozioni',
        'guides/scuole-esterne',
        'guides/documenti-fiscali',
        'guides/referral-crediti',
        'guides/crediti-insegnanti',
        'guides/assicurazione',
      ],
    },
    {
      type: 'category',
      label: 'Amministrazione e dati',
      items: ['guides/amministrazione', 'guides/simulazione-tariffe', 'guides/statistiche', 'guides/tracking-metriche'],
    },
    {
      type: 'category',
      label: 'Comunicazioni e contenuti',
      items: ['guides/notifiche', 'guides/annunci-guide', 'guides/contenuti-didattici'],
    },
    {
      type: 'category',
      label: 'Applicazioni client',
      items: ['guides/guida-frontend'],
    },
    {
      type: 'category',
      label: 'Sviluppo ed esercizio',
      items: ['guides/setup-locale', 'guides/ambienti', 'guides/rilascio-fpc', 'guides/attivita-pianificate'],
    },
  ],
  apiSidebar,
  apiDevSidebar,
};

export default sidebars;

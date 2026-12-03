import type { Core } from '@strapi/strapi';

const PUBLIC_READ_ACTIONS = [
  'api::story.story.find',
  'api::story.story.findOne',
  'api::partner.partner.find',
  'api::partner.partner.findOne',
  'api::finding.finding.find',
  'api::finding.finding.findOne',
  'api::case-study.case-study.find',
  'api::case-study.case-study.findOne',
  'api::policy.policy.find',
  'api::policy.policy.findOne',
  'api::what-work.what-work.find',
  'api::what-work.what-work.findOne',
  'api::recommendation.recommendation.find',
  'api::recommendation.recommendation.findOne',
  'api::home-page.home-page.find',
  'api::about-page.about-page.find',
  'api::global-setting.global-setting.find',
  'api::page.page.find',
  'api::page.page.findOne',
  'plugin::i18n.locales.listLocales',
];

export default {
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    try {
      const publicRole = await strapi
        .query('plugin::users-permissions.role')
        .findOne({ where: { type: 'public' } });

      if (!publicRole) return;

      const existing = await strapi
        .query('plugin::users-permissions.permission')
        .findMany({ where: { role: publicRole.id } });

      const existingActions = new Set(existing.map((p: { action: string }) => p.action));

      for (const action of PUBLIC_READ_ACTIONS) {
        if (!existingActions.has(action)) {
          await strapi.query('plugin::users-permissions.permission').create({
            data: { action, role: publicRole.id },
          });
        }
      }

      // Ensure Hindi (hi) locale exists in Strapi i18n
      try {
        const i18nLocales = strapi.plugin('i18n')?.service('locales');
        if (i18nLocales) {
          const existingLocales = await i18nLocales.find();
          const hasHindi = existingLocales.some((l: { code: string }) => l.code === 'hi');
          if (!hasHindi) {
            await i18nLocales.create({ name: 'Hindi (hi)', code: 'hi' });
          }
        }
      } catch (localeErr) {
        strapi.log.warn('Could not auto-create Hindi locale:', localeErr);
      }

      // Seed default Global Settings navigation menu if not already set
      try {
        const globalDoc = strapi.documents('api::global-setting.global-setting');
        const existingGlobal = await globalDoc.findFirst({
          locale: 'en',
          populate: ['menu_items', 'footer_columns'],
        });

        const defaultMenuItems = [
          { label: 'About the Study', href: '/about', children: [] },
          {
            label: 'Pathways & Findings',
            href: '/findings',
            children: [
              { label: 'Findings', href: '/findings' },
              { label: 'What Works', href: '/findings/what-works' },
              { label: 'Key Recommendations', href: '/findings/recommendations' },
            ],
          },
          {
            label: 'Partner Approaches',
            href: '/approaches',
            children: [
              { label: 'India — 4 partners', href: '/approaches/india' },
              { label: 'Nepal — 3 partners', href: '/approaches/nepal' },
            ],
          },
          { label: 'Stories', href: '/stories', children: [] },
        ];

        const defaultFooterColumns = [
          {
            title: 'Explore',
            links: [
              { label: 'Home', href: '/', external: false },
              { label: 'About the Study', href: '/about', external: false },
              { label: 'Pathways & Findings', href: '/findings', external: false },
              { label: 'Partner Approaches', href: '/approaches', external: false },
              { label: 'Stories', href: '/stories', external: false },
            ],
          },
          {
            title: 'Downloads',
            links: [
              { label: 'Evaluation report', href: '/stories#full-report', external: false },
              { label: 'Policy briefs', href: '/stories#policies', external: false },
              { label: 'Partner materials', href: '/approaches', external: false },
              { label: 'Case studies', href: '/stories#case-studies', external: false },
            ],
          },
          {
            title: 'About',
            links: [
              { label: 'HomeNet South Asia', href: 'https://hnsatrust.org', external: true },
              { label: 'Implementing partners', href: '/approaches', external: false },
              { label: 'Evaluation by BridgeBounds', href: '/about', external: false },
              { label: 'Supported by [DONOR NAME]', href: '/about', external: false },
            ],
          },
          {
            title: 'Trust & safety',
            links: [
              { label: 'Ethics & safeguarding', href: '/about', external: false },
              { label: 'Privacy', href: '/about', external: false },
              { label: 'Accessibility', href: '/about', external: false },
              { label: 'How to leave this site quickly', href: '/about', external: false },
            ],
          },
          {
            title: 'Get help & contact',
            links: [
              { label: 'Helplines in India & Nepal', href: '/about', external: false },
              { label: 'Contact us', href: '/about', external: false },
              { label: 'Get updates by email', href: '/about', external: false },
            ],
          },
        ];

        if (!existingGlobal) {
          await globalDoc.create({
            locale: 'en',
            status: 'published',
            data: {
              get_help_label: 'Get help',
              get_help_url: '#get-help',
              quick_exit_label: 'Quick exit ×',
              quick_exit_url: 'https://www.google.com',
              show_draft_banner: true,
              menu_items: defaultMenuItems,
              footer_columns: defaultFooterColumns,
            },
          });
        } else {
          const needsMenu = !existingGlobal.menu_items || existingGlobal.menu_items.length === 0;
          const needsFooter = !existingGlobal.footer_columns || existingGlobal.footer_columns.length === 0;
          if (needsMenu || needsFooter) {
            await globalDoc.update({
              documentId: existingGlobal.documentId,
              locale: 'en',
              status: 'published',
              data: {
                ...(needsMenu ? { menu_items: defaultMenuItems } : {}),
                ...(needsFooter ? { footer_columns: defaultFooterColumns } : {}),
              },
            });
          }
        }
      } catch (seedErr) {
        strapi.log.warn('Could not seed default Global Settings:', seedErr);
      }

      // Seed default Home Page evidence_cards if empty
      try {
        const homeDoc = strapi.documents('api::home-page.home-page');
        const existingHome = await homeDoc.findFirst({
          locale: 'en',
          populate: ['evidence_cards', 'who_cards'],
        });
        const defaultEvidenceCards = [
          {
            title: 'What Works',
            description: 'Strategies that made home and work safer across seven partners.',
            link_label: 'Read what works →',
            link_url: '/findings/what-works',
          },
          {
            title: 'Policies',
            description: 'Policy briefs for governments, brands and supply chains, and donors.',
            link_label: 'Download the briefs →',
            link_url: '/stories#policies',
          },
          {
            title: 'Key Recommendations',
            description: 'What key groups need to do, grouped by who needs to act.',
            link_label: 'See the recommendations →',
            link_url: '/findings/recommendations',
          },
        ];

        const defaultWhoCards = [
          {
            title: 'Donors & funders',
            description: 'Find out what works and the return on investment.',
            link_label: 'Pathways & Findings →',
            link_url: '/findings',
          },
          {
            title: 'Network members',
            description: 'See how partners used collective approaches.',
            link_label: 'Partner Approaches →',
            link_url: '/approaches',
          },
          {
            title: 'Researchers',
            description: 'Get the full methodology, data tables and report.',
            link_label: 'About the Study →',
            link_url: '/about',
          },
          {
            title: 'Master trainers',
            description: 'Download training guides and partner materials.',
            link_label: 'Partner materials →',
            link_url: '/approaches',
          },
        ];

        if (existingHome) {
          const needsEvidence = !existingHome.evidence_cards || existingHome.evidence_cards.length === 0;
          const needsWho = !existingHome.who_cards || existingHome.who_cards.length === 0;
          if (needsEvidence || needsWho) {
            await homeDoc.update({
              documentId: existingHome.documentId,
              locale: 'en',
              status: 'published',
              data: {
                ...(needsEvidence ? { evidence_cards: defaultEvidenceCards } : {}),
                ...(needsWho ? { who_cards: defaultWhoCards } : {}),
              },
            });
          }
        }
      } catch (homeSeedErr) {
        strapi.log.warn('Could not seed Home Page evidence_cards:', homeSeedErr);
      }
    } catch (err) {
      strapi.log.warn('Could not auto-configure public permissions:', err);
    }
  },
};

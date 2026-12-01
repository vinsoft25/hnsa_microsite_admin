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
    } catch (err) {
      strapi.log.warn('Could not auto-configure public permissions:', err);
    }
  },
};

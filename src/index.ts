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
    } catch (err) {
      strapi.log.warn('Could not auto-configure public permissions:', err);
    }
  },
};

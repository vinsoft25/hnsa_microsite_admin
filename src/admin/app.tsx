import type { StrapiApp } from '@strapi/strapi/admin';
import AuthLogo from './extensions/homenet-logo.webp';

export default {
  config: {
    auth: {
      logo: AuthLogo,
    },
    menu: {
      logo: AuthLogo,
    },
    translations: {
      en: {
        'Auth.form.welcome.title': 'Welcome to HNSA!',
        'Auth.form.welcome.subtitle': 'Log in to your HNSA CMS account',
        'Auth.form.register.subtitle':
          'Credentials are only used to authenticate in HNSA CMS. All saved data will be stored in your database.',
        'app.components.LeftMenu.navbrand.title': 'HNSA Admin',
        'app.components.LeftMenu.navbrand.workplace': 'VAW Microsite',
      },
    },
    tutorials: false,
    notifications: { releases: false },
  },
  bootstrap(_app: StrapiApp) {},
};

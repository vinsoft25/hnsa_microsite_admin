import type { Schema, Struct } from '@strapi/strapi';

export interface HomeActionCard extends Struct.ComponentSchema {
  collectionName: 'components_home_action_cards';
  info: {
    description: 'Card for From evidence to action section';
    displayName: 'Action Card';
  };
  attributes: {
    description: Schema.Attribute.Text;
    link_label: Schema.Attribute.String;
    link_url: Schema.Attribute.String;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface NavigationFooterColumn extends Struct.ComponentSchema {
  collectionName: 'components_navigation_footer_columns';
  info: {
    description: 'Footer link column with title and links';
    displayName: 'Footer Column';
  };
  attributes: {
    links: Schema.Attribute.Component<'navigation.sub-link', true>;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface NavigationMenuItem extends Struct.ComponentSchema {
  collectionName: 'components_navigation_menu_items';
  info: {
    description: 'Top-level navigation link with optional dropdown children';
    displayName: 'Menu Item';
  };
  attributes: {
    children: Schema.Attribute.Component<'navigation.sub-link', true>;
    href: Schema.Attribute.String & Schema.Attribute.Required;
    label: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface NavigationSubLink extends Struct.ComponentSchema {
  collectionName: 'components_navigation_sub_links';
  info: {
    description: 'Dropdown or footer child link';
    displayName: 'Sub Link';
  };
  attributes: {
    external: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    href: Schema.Attribute.String & Schema.Attribute.Required;
    label: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface PartnerMaterial extends Struct.ComponentSchema {
  collectionName: 'components_partner_materials';
  info: {
    description: 'Downloadable material for a partner';
    displayName: 'Material';
  };
  attributes: {
    file: Schema.Attribute.Media<'files'>;
    language: Schema.Attribute.String;
    title: Schema.Attribute.String;
    type: Schema.Attribute.Enumeration<
      ['training_manual', 'awareness_poster', 'leaflet', 'case_study', 'other']
    >;
  };
}

export interface SectionsCtaBanner extends Struct.ComponentSchema {
  collectionName: 'components_sections_cta_banners';
  info: {
    description: 'Call to action banner with button';
    displayName: 'CTA Banner';
  };
  attributes: {
    button_label: Schema.Attribute.String;
    button_url: Schema.Attribute.String;
    description: Schema.Attribute.Text;
    heading: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SectionsHero extends Struct.ComponentSchema {
  collectionName: 'components_sections_heroes';
  info: {
    description: 'Hero banner with title, subtitle, quote and CTA';
    displayName: 'Hero Section';
  };
  attributes: {
    cta_label: Schema.Attribute.String;
    cta_url: Schema.Attribute.String;
    image: Schema.Attribute.Media<'images'>;
    quote: Schema.Attribute.Text;
    quote_author: Schema.Attribute.String;
    subtitle: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SectionsRichText extends Struct.ComponentSchema {
  collectionName: 'components_sections_rich_texts';
  info: {
    description: 'Heading and rich text content block';
    displayName: 'Rich Text Section';
  };
  attributes: {
    body: Schema.Attribute.RichText;
    heading: Schema.Attribute.String;
  };
}

export interface SectionsStatsRow extends Struct.ComponentSchema {
  collectionName: 'components_sections_stats_rows';
  info: {
    description: 'Up to 4 highlight statistics';
    displayName: 'Stats Row';
  };
  attributes: {
    heading: Schema.Attribute.String;
    stat_1_label: Schema.Attribute.String;
    stat_1_value: Schema.Attribute.String;
    stat_2_label: Schema.Attribute.String;
    stat_2_value: Schema.Attribute.String;
    stat_3_label: Schema.Attribute.String;
    stat_3_value: Schema.Attribute.String;
    stat_4_label: Schema.Attribute.String;
    stat_4_value: Schema.Attribute.String;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'home.action-card': HomeActionCard;
      'navigation.footer-column': NavigationFooterColumn;
      'navigation.menu-item': NavigationMenuItem;
      'navigation.sub-link': NavigationSubLink;
      'partner.material': PartnerMaterial;
      'sections.cta-banner': SectionsCtaBanner;
      'sections.hero': SectionsHero;
      'sections.rich-text': SectionsRichText;
      'sections.stats-row': SectionsStatsRow;
    }
  }
}

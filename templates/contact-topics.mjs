// Stable, public topic IDs. Only these values may preselect the contact form.
export const contactTopics = {
  'rednote-marketing': {
    label: 'Rednote (Xiaohongshu) marketing program',
    cta: 'Plan your Rednote launch',
    prompt: 'Share your category, target audience, current account status and what you want to launch first on Rednote.',
    path: '/rednote-marketing/'
  },
  'wechat-marketing': {
    label: 'WeChat ecosystem and operations',
    cta: 'Plan your WeChat strategy',
    prompt: 'Share your audience, existing WeChat setup and the customer journey (Official Account, Channels or Mini Program) you want to build.',
    path: '/wechat-marketing/'
  },
  'rednote-vs-wechat': {
    label: 'Choosing Rednote or WeChat',
    cta: 'Discuss your platform choice',
    prompt: 'Tell us who you want to reach and what you want them to do next.'
  },
  'rednote-content-localization': {
    label: 'Rednote content localization',
    cta: 'Discuss your content brief',
    prompt: 'Tell us about your audience, existing assets and the content you need to adapt.'
  },
  'wechat-launch-checklist': {
    label: 'WeChat launch planning',
    cta: 'Discuss your WeChat launch',
    prompt: 'Share your account status, intended customer journey and what is ready for launch.'
  },
  'rednote-keyword-research': {
    label: 'Rednote keyword research',
    cta: 'Discuss your research scope',
    prompt: 'Describe your category, audience and the questions your content should answer.'
  },
  'rednote-creator-brief': {
    label: 'Rednote creator collaboration',
    cta: 'Discuss your creator brief',
    prompt: 'Share the content idea, proposed deliverables and any creator or production constraints.'
  },
  'wechat-content-calendar': {
    label: 'WeChat content planning',
    cta: 'Discuss your WeChat content plan',
    prompt: 'Tell us about your customer journey, available assets and review capacity.'
  },
  'rednote-marketing-costs': {
    label: 'Rednote budget and scope',
    cta: 'Discuss your budget and scope',
    prompt: 'Share your intended scope, timing and budget constraints, if you have them.'
  },
  'rednote-90-day-pilot': {
    label: 'Rednote pilot planning',
    cta: 'Discuss your pilot plan',
    prompt: 'What should a first pilot help you learn, and what can your team support?'
  },
  'evaluate-china-social-media-agency': {
    label: 'Agency fit and delivery scope',
    cta: 'Discuss your delivery requirements',
    prompt: 'Share your priorities, required deliverables and the evidence you need to assess fit.'
  },
  'rednote-juguang-ads': {
    label: 'Rednote Juguang advertising',
    cta: 'Discuss your Juguang ad scope',
    prompt: 'Share your company registration country, product category and target market.'
  },
  'rednote-kol-koc-seeding': {
    label: 'Rednote KOL & KOC seeding',
    cta: 'Discuss your creator seeding plan',
    prompt: 'Tell us about your category, target audience and available product samples.'
  },
  'rednote-account-setup': {
    label: 'Rednote account setup and verification',
    cta: 'Discuss your Rednote account setup',
    prompt: 'Share where your company is registered, what you sell and whether you need a profile, shop or ad account.'
  },
  'rednote-travel-marketing': {
    label: 'Rednote travel and hospitality marketing',
    cta: 'Discuss your hotel or travel brief',
    prompt: 'Share your destination, guest experience and how Chinese travellers currently enquire or book.'
  },
  'wechat-official-account-registration': {
    label: 'WeChat Official Account registration',
    cta: 'Discuss your WeChat registration',
    prompt: 'Share your company registration country, intended account name and target launch timeline.'
  },
  'wechat-service-account-vs-mini-program': {
    label: 'WeChat Service Account vs Mini Program',
    cta: 'Discuss your WeChat scope',
    prompt: 'Tell us what customers need to finish in WeChat and which booking or CRM system holds the record.'
  },
  'wechat-channels-marketing': {
    label: 'WeChat Channels video and livestreaming',
    cta: 'Discuss your Channels plan',
    prompt: 'Share your existing video assets, Official Account status and what you want viewers to do next.'
  },
  'wechat-marketing-costs': {
    label: 'WeChat budget and scope',
    cta: 'Discuss your WeChat budget',
    prompt: 'Share your registration country, existing WeChat setup, intended customer task and budget constraints.'
  }
};

export const contactHref = article => article && contactTopics[article.slug]
  ? `/?topic=${encodeURIComponent(article.slug)}#contact`
  : '/#contact';

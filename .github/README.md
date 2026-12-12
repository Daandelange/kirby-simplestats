# SimpleStats

**Simple, self-hosted analytics for Kirby CMS.**

Track page views, referrers and visitor devices without relying on third-party analytics services. SimpleStats provides a minimal, non-intrusive way to understand how visitors interact with your website, while keeping your analytics data under your control.

![SimpleStats Preview](simplestats-preview.gif)

## Features

### Visitor Tracking

- **Page views:** Count one visit per unique user, per page and language, within a 24-hour period.
- **Referrers:** Track incoming traffic from search engines, social networks and other websites.
- **Device information:** Identify device types, browser engines and operating system families without storing version details.

### Data & Analytics

- **Privacy-conscious:** Anonymised and aggregated analytics, with configurable reporting timeframes.
- **Self-hosted storage:** All analytics data is stored in a single SQLite database, making it easy to manage and back up.
- **Flexible API:** Access statistics through the `Stats` class and use them in your own frontend templates.
- **Visual reports:** Explore your website statistics through an integrated Panel area with interactive charts and page-specific data.

## Compatibility

SimpleStats 2.x is built for **Kirby CMS 6** and requires **PHP 8.3 or later**.

For Kirby 4 and 5 projects, use the maintained 1.x release line.

## Getting Started

For installation, configuration, frontend integration, usage examples and development instructions, see the [SETUP.md](SETUP.md) guide.

## Credits

### Powered by

- [Chart.js](https://www.chartjs.org) for interactive charts. [MIT License](https://github.com/chartjs/Chart.js/blob/master/LICENSE.md)
- [WhichBrowser/Parser-PHP](https://github.com/WhichBrowser/Parser-PHP) for browser, operating system and device detection. [MIT License](https://github.com/WhichBrowser/Parser-PHP/blob/master/LICENSE)
- [simplestats/referer-parser](https://packagist.org/packages/simplestats/referer-parser) for referrer parsing. [MIT License](https://packagist.org/packages/simplestats/referer-parser)
- [Kirby CMS](https://getkirby.com) for the CMS and Panel framework. [License](https://getkirby.com/license)

Built with the help of PNPM, Parcel, Composer and Yarn.

### Alternatives & Similar Projects

- [distantnative/retour-for-kirby](https://github.com/distantnative/retour-for-kirby): Manage redirects and track 404 errors from the Panel.
- [bnomei/kirby-pageviewcounter](https://github.com/bnomei/kirby3-pageviewcounter): Count page hits and track the last visited date on Kirby pages.
- [sylvainjule/kirby-matomo](https://github.com/sylvainjule/kirby-matomo): A Matomo integration for Kirby.
- [medienbaecker/kirby-plausibly](https://github.com/medienbaecker/kirby-plausibly): A Plausible integration for Kirby.
- [felix-rabe/kirby-pure-stats](https://github.com/felix-rabe/kirby-pure-stats): Simple statistics for Kirby.
- [arnoson/kirby-stats](https://github.com/arnoson/kirby-stats): Simple statistics for Kirby.

### License

[MIT](./LICENSE.md). Free to use and improve.

*For commercial usage, please consider contributing or sponsoring the project.*

Copyright 2020–2026 [Daan de Lange](https://github.com/daandelange) and [contributors](https://github.com/Daandelange/kirby-simplestats/graphs/contributors?all=1).

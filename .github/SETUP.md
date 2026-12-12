# Setup Guide

This guide covers installing, configuring, and using SimpleStats with Kirby CMS.

## Table of Contents

- [Requirements](#requirements)
- [Installation](#installation)
- [Getting Started](#getting-started)
  - [Tracking Resolution](#tracking-resolution)
  - [Language Setup](#language-setup)
  - [Database Configuration](#database-configuration)
  - [Understanding Data Processing](#understanding-data-processing)
- [Configuration](#configuration)
  - [Essential Configuration](#essential-configuration)
  - [All Configuration Options](#all-configuration-options)
- [Tracking Integration](#tracking-integration)
  - [Tracking Methods](#tracking-methods)
  - [User Permissions](#user-permissions)
  - [Custom Panel Menu](#custom-panel-menu)
  - [Page Statistics](#page-statistics)
- [Using the Panel](#using-the-panel)
- [Updating SimpleStats](#updating-simplestats)
- [API Reference](#api-reference)
- [Development](#development)
- [Contributing](#contributing)

---

## Requirements

SimpleStats v2 requires:

- **Kirby CMS:** 6.0.0 or newer.
- **PHP:** 8.3 or newer.
- **SQLite:** Both the PDO SQLite driver and SQLite3 extension must be available.

You can check whether your server meets these requirements in the `Information` tab of the SimpleStats Panel area.

> [!NOTE]
> **Using an older Kirby version?**
>
> SimpleStats maintains separate branches for different Kirby versions:
>
> | Kirby version | SimpleStats branch |
> |---|---|
> | Kirby 3 | [0.6.6-beta](https://github.com/Daandelange/kirby-simplestats/tree/0.6.6-beta) |
> | Kirby 4 and 5 | [1.x](https://github.com/Daandelange/kirby-simplestats/tree/1.x) |
> | Kirby 6 | [2.x](https://github.com/Daandelange/kirby-simplestats/tree/2.x) |
>
> The `1.x` branch remains available for Kirby 4 and 5 installations. The `2.x` branch targets Kirby 6.

## Installation

Choose one of the following installation methods.

### Option 1: Download

Download the [latest v2 release](https://github.com/Daandelange/kirby-simplestats/releases) and copy the plugin into:

```text
site/plugins/simplestats/
```

### Option 2: Git Submodule

Add the repository as a Git submodule, using the `2.x` branch:

```bash
git submodule add -b 2.x https://github.com/daandelange/kirby-simplestats.git site/plugins/simplestats
```

You can optionally add `--depth 1` to avoid downloading the complete repository history.

### Option 3: Composer

Install the latest v2 release:

```bash
composer require daandelange/simplestats:^2.0
```

To update an existing Composer installation:

```bash
composer update daandelange/simplestats
```

---

## Getting Started

Before collecting statistics, there are a few important settings to configure.

> [!IMPORTANT]
> Configure your tracking resolution, language setup, and tracking salt before collecting data.
>
> Some of these settings are tied to the database structure and cannot safely be changed without starting with a fresh database.

### Tracking Resolution

The tracking resolution determines how statistics are grouped over time.

SimpleStats supports three resolutions:

- `daily`
- `weekly`
- `monthly`

The default is `monthly`.

You can configure the resolution using:

```php
'daandelange.simplestats.tracking.timeFrameUtility' => 'monthly',
```

Choose your preferred resolution before collecting data.

> [!WARNING]
> The tracking resolution is tied to the database structure. Do not change it while keeping your existing database file.
>
> If you want to change the resolution, start with a fresh database.

### Language Setup

SimpleStats supports both single-language and multi-language Kirby websites.

For each page, it maintains a global visit counter and, when enabled, a separate counter for each language.

Language-specific tracking can be controlled using:

```php
'daandelange.simplestats.tracking.enableVisitLanguages' => true,
```

This option is enabled by default and only applies to multi-language installations when page visit tracking is enabled.

> [!WARNING]
> Do not add or remove languages from your Kirby installation while keeping your existing SimpleStats database.
>
> The database structure depends on the languages configured when it was initialized. Start with a fresh database when changing your language setup.

SimpleStats currently includes Panel translations for:

- English
- Hungarian

Additional translations are welcome.

### Database Configuration

SimpleStats stores tracking data in a SQLite database file.

The database contains aggregated statistics that can be viewed in the Panel or retrieved programmatically through the `Stats` helper class. You can also open the database using other SQLite-compatible tools.

#### Database compatibility

The database structure depends on two configuration choices:

1. Tracking resolution.
2. Language setup.

These settings should be considered permanent once tracking has started.

Changing either setting while keeping the same database file can result in unexpected behavior. There is currently no migration mechanism for changing these settings while preserving existing statistics.

If you need to change either setting, create a fresh database.

> [!TIP]
> Back up your database regularly, especially before updating SimpleStats or making configuration changes.

#### Database Query Limit

SimpleStats uses a configurable limit to control the maximum number of rows fetched by database queries and database upgrade operations.

The default limit is `1000000`, which should be sufficient for most installations.

You can increase it for larger databases:

```php
'daandelange.simplestats.tracking.databaseQueryLimit' => 1000000,
```

This option does not change the tracking resolution or database structure. It controls how many rows SimpleStats can process in the relevant queries and upgrade operations.

### Understanding Data Processing

SimpleStats is designed to collect a minimal amount of visitor information and process it into aggregated statistics.

Here's how the tracking process works:

1. **Tracking:** When a page is served by Kirby, SimpleStats records the visit.
2. **Temporary visitor data:** An anonymized visitor fingerprint is used to identify unique visitors and avoid counting repeated page views as separate visits.
3. **Data processing:** After 24 hours, the collected visitor data is processed:
   - Page visit counts are incremented globally and per language.
   - Device, browser engine, and operating system statistics are aggregated.
   - Temporary user-identifying data is deleted.
4. **Referrers:** Referrer information is processed immediately and is not associated with a visitor identifier.
5. **Aggregation:** Statistics are grouped according to the configured tracking resolution.

The visitor fingerprint is generated using anonymized IP information, a truncated user agent, and a private salt.

You can inspect the implementation in the [SimpleStats source code](https://github.com/Daandelange/kirby-simplestats/search?q=getUserUniqueString).

> [!NOTE]
> SimpleStats is not a replacement for a full consent management or privacy compliance solution. Make sure your tracking configuration and privacy documentation comply with the requirements applicable to your website.

---

## Configuration

SimpleStats follows Kirby's standard plugin configuration system.

All configuration options can be defined in:

```text
site/config/config.php
```

### Essential Configuration

For a typical installation, these are the most important settings to review:

```php
<?php

return [
    // Tracking resolution
    'daandelange.simplestats.tracking.timeFrameUtility' => 'monthly',

    // Unique private salt used for visitor fingerprints
    'daandelange.simplestats.tracking.salt' => 'CHANGE-THIS-TO-A-UNIQUE-VALUE',

    // Maximum number of rows processed by queries
    'daandelange.simplestats.tracking.databaseQueryLimit' => 1000000,

    // Enable referrer tracking
    'daandelange.simplestats.tracking.enableReferers' => true,

    // Enable page visit tracking
    'daandelange.simplestats.tracking.enableVisits' => true,

    // Enable device statistics
    'daandelange.simplestats.tracking.enableDevices' => true,
];
```

The values above are examples. Review the available options below to adapt SimpleStats to your website.

### Advanced Configuration

SimpleStats also allows you to customize the tracking resolution and tracking method using PHP classes.

If you use `SimpleStatsTrackingMode` or a `SimpleStatsTimeFrameUtility` class directly in your configuration, include their definitions before returning your configuration array:

```php
require_once(__DIR__ . '/../plugins/simplestats/src/models/SimpleStatsTrackingMode.php');
require_once(__DIR__ . '/../plugins/simplestats/src/models/SimpleStatsTimeFrameUtility.php');
```

For example, you can configure a custom timeframe utility:

```php
'daandelange.simplestats.tracking.timeFrameUtility' =>
    new \daandelange\SimpleStats\SimpleStatsTimeFrameUtilityWeekly(),
```

Or select a tracking method:

```php
'daandelange.simplestats.tracking.method' =>
    \daandelange\SimpleStats\SimpleStatsTrackingMode::OnImage,
```

### All Configuration Options

The following table lists the available configuration options. The `daandelange.simplestats` prefix has been omitted for readability.

For more details, refer to the comments in `src/config/options.php`.

| Option | Type | Default | Description |
|---|---|---|---|
| **TRACKING** | | | |
| `tracking.timeFrameUtility` | String or `SimpleStatsTimeFrameUtility` | `'monthly'` | Defines the tracking resolution. Supported string values: `daily`, `weekly`, `monthly`. |
| `tracking.databaseQueryLimit` | Integer | `1000000` | Maximum number of rows fetched by database queries and upgrade operations. |
| `tracking.enableReferers` | Boolean | `true` | Enables referrer tracking. |
| `tracking.enableDevices` | Boolean | `true` | Enables device information tracking. |
| `tracking.enableVisits` | Boolean | `true` | Enables page visit tracking. |
| `tracking.enableVisitLanguages` | Boolean | `true` | Enables page visit counters per language. Only applies to multi-language installations when `enableVisits` is enabled. |
| `tracking.ignore.roles` | Array | `['admin']` | Excludes visits from users with the specified roles. |
| `tracking.ignore.pages` | Array | `[]` | Excludes visits to specific page IDs. Use the full page ID, not the slug. |
| `tracking.ignore.templates` | Array | `['error']` | Excludes pages using the specified templates. Checked against `template()` and `intendedTemplate()`. |
| `tracking.ignore.localhost` | Array | `false` | Controls ignoring visits from localhost. |
| `tracking.ignore.bots` | Boolean | `false` | Ignores all bot tracking. |
| `tracking.ignore.botVisits` | Boolean | `true` | Excludes bot page views from visit counts. |
| `tracking.ignore.botReferers` | Boolean | `true` | Excludes referrers sent by bots. |
| `tracking.salt` | String | `'CHANGEME'` | Private salt used to generate unique visitor identifiers. Change this to a unique value. |
| `tracking.anonimizeIpBits` | Number | `1` | Controls IP anonymization. Use `0` for no anonymization and `4` for full anonymization. This influences unique visit identification. |
| `tracking.method` | `SimpleStatsTrackingMode` | `'onLoad'` | Selects the tracking method. See [Tracking Methods](#tracking-methods). |
| `tracking.imageStyle` | String | See `options.php` | CSS style applied to the tracking image. |
| **PANEL** | | | |
| `panel.dismissDisclaimer` | Boolean | `false` | Controls the disclaimer dismissal configuration. |
| `panel.enable` | Boolean | `true` | Enables or disables the SimpleStats Panel area. |
| `panel.breadcrumbLabel` | String | `'SimpleStats'` | Customizes the Panel breadcrumb label. |
| `panel.hideBots` | Boolean | `false` | Hides bot information from the devices tab. |
| `panel.defaultTimeSpan` | Integer | `-1` | Sets the default number of periods displayed. Use `-1` to show the entire available range. |

> [!NOTE]
> Some options affect how data is collected or stored. Review their descriptions carefully before changing them, especially the tracking resolution, language settings, and visitor salt.

---

## Tracking Integration

SimpleStats can track page visits automatically or through an explicitly integrated tracking method.

### Tracking Methods

The tracking method is configured through:

```php
'daandelange.simplestats.tracking.method' => 'onLoad',
```

SimpleStats provides four tracking methods:

#### `SimpleStatsTrackingMode::OnLoad`

The default method.

Uses Kirby's route hooks to track content when it is served.

- **Advantages:** Automatically tracks page requests without requiring template changes.
- **Disadvantages:** Tracking is performed during the page request and adds processing time.
- **Integration:** No additional implementation is required.

#### `SimpleStatsTrackingMode::OnImage`

Uses an image request to trigger tracking.

- **Advantages:** Does not add the same tracking work to the initial page-serving process.
- **Disadvantages:** Depends on the browser loading the tracking image.
- **Integration:** Add `$page->simpleStatsImage()` to your template code.

For example, you can add it to your footer snippet:

```php
<?= $page->simpleStatsImage() ?>
```

#### `SimpleStatsTrackingMode::Disabled`

Disables tracking completely.

- **Advantages:** No tracking requests are performed.
- **Disadvantages:** No statistics are collected.
- **Integration:** No additional implementation is required.

#### `SimpleStatsTrackingMode::Manual`

Allows you to trigger tracking manually.

- **Advantages:** Provides flexibility for custom implementations and edge cases.
- **Disadvantages:** Requires additional development and correct request information.
- **Integration:** Call `SimpleStats::track()` manually. You also need to populate the HTTP headers argument appropriately to track referrers and device information.

---

### User Permissions

SimpleStats provides two permissions to control access to its Panel area.

| Permission | Default | Description |
|---|---|---|
| `daandelange.simplestats.access` | `true` | Allows users to view statistics in the Panel. |
| `daandelange.simplestats.configure` | `false` | Allows users to access and use the `Information` tab. |

You can configure these permissions in your user role blueprint.

Example:

```yaml
# site/blueprints/users/admin.yml

title: Admin

permissions:
  daandelange.simplestats:
    access: true
    configure: true
```

### Custom Panel Menu

If you're using a custom Panel menu, you can add the SimpleStats area to it:

```php
<?php

// site/config/config.php

return [
    'panel' => [
        'menu' => [
            // ... your other menu items
            'simplestats',
        ],
    ],
];
```

### Page Statistics

You can display individual page statistics in the Kirby Panel by adding a `pagestats` field to your page blueprint.

```yaml
fields:
  pagestats:
    type: pagestats
    label: Analytics
    size: small
    showTotals: true
    showTimeline: true
    showLanguages: true
    showFullInfo: false
```

Available options:

| Option | Description |
|---|---|
| `size` | Chart height. Available values: `tiny`, `small`, `medium`, `large`. |
| `showTotals` | Displays total and average visits. |
| `showTimeline` | Displays visits over time. |
| `showLanguages` | Displays the popularity of different languages. |
| `showFullInfo` | Displays additional information, including the data timespan and number of samples. |

---

## Using the Panel

Once installed and configured, SimpleStats provides a dedicated area in the Kirby Panel.

You can access it through the main Panel menu or directly at:

```text
/panel/simplestats
```

### Information

The `Information` tab provides information about your installation and tracking setup.

Depending on your configuration, it can be used to:

- Check server requirements.
- Inspect database information.
- Review database upgrade requirements.
- Generate test statistics.
- Test timeframe utilities and tracking-related functionality.

If a database upgrade is required, follow the instructions displayed in this section.

### Time Span Selector

The time span selector allows you to choose the period used to display statistics.

The available data depends on your configured tracking resolution and the amount of data stored in the database.

### Charts

Charts provide visual representations of your website statistics.

You can:

- Hover over chart elements to inspect their values.
- Click chart labels to toggle filtering.
- Download timeline charts as PNG images.

### Tables

Tables provide searchable and sortable views of your statistics.

You can:

- Search within the available data.
- Sort columns by clicking their headers.
- Navigate through paginated results.
- Click rows to open additional page-specific statistics where available.

---

## Updating SimpleStats

Before updating SimpleStats, always **back up your database file**.

The database contains your collected statistics, and having a backup allows you to restore your data if an update causes problems.

### Updating through Composer

Run:

```bash
composer update daandelange/simplestats
```

### Updating a Git Submodule

If you installed SimpleStats using a Git submodule, update it using:

```bash
cd site/plugins/simplestats
git checkout 2.x
git pull
```

### Updating a Manual Installation

Download the latest compatible release and replace the existing plugin files.

Make sure you preserve your configuration and database files.

### After Updating

After installing an update:

1. Review the changelog for new features, configuration options, and compatibility requirements.
2. Check the `Information` tab in the Panel for database upgrade instructions.
3. Follow any database upgrade instructions provided by SimpleStats.
4. Check the error log for potential issues:

   ```text
   site/logs/simplestats_errors.txt
   ```

> [!IMPORTANT]
> Database upgrades and changes to your tracking configuration are two different things.
>
> SimpleStats can provide database upgrade operations for supported schema changes. However, changing the tracking resolution or language setup still requires a fresh database if you want to avoid inconsistent data.

---

## API Reference

SimpleStats exposes several helpers and methods for retrieving statistics and integrating tracking into your own code.

### Singleton Methods

- `SimpleStats::safeTrack($id)`

  Throw-safe alternative to `track()`. `$id` is the ID of the page to track.

- `SimpleStats::track($id)`

  Tracks visitor data for the specified page.

- `Stats::*()`

  Helper class for retrieving raw statistics from the database.

- `Stats::syncDayStats()`

  Synchronizes temporary 24-hour visitor statistics with the database. Can be scheduled using a cron job.

- `Stats::getVisitors()`

  Returns the current visitors table data as displayed in the Panel.

- `Stats::getDbTimeSpan()`

  Returns the time range covered by the database.

- `Stats::pageStats($from = null, $to = null)`

  Returns page visit statistics as displayed in the Panel.

- `Stats::deviceStats($from = null, $to = null)`

  Returns device statistics.

- `Stats::refererStats($from = null, $to = null)`

  Returns referrer statistics.

### Page Methods

- `$page->simpleStatsImage()`

  Returns the HTML code for the tracking image when using the `OnImage` tracking method.

- `$page->getPageStats()`

  Returns an array containing useful tracking information for the page.

- `$page->getSimplestatsCount()`

  Returns the total number of visits to the page.

### User Methods

- `$user->hasSimpleStatsPanelAccess($forSpecialAdminAccess = false)`

  Returns whether the user is authorized to access the SimpleStats Panel area, with or without admin rights.

---

## Development

If you wish to build SimpleStats yourself or contribute to its development, follow these instructions.

These steps are optional and only required when building the plugin from source.

### Development Environment

Development is usually done using a [Kirby PluginKit](https://github.com/getkirby/pluginkit).

Follow the PluginKit setup instructions, then install SimpleStats into your development environment.

### Setup & Compilation

Navigate to the SimpleStats plugin directory:

```bash
cd site/plugins/simplestats
```

Install the dependencies:

```bash
pnpm install
```

Start the development environment:

```bash
pnpm run dev
```

Build the production assets:

```bash
pnpm run build
```

Update dependencies:

```bash
pnpm update
```

SimpleStats uses `pnpm`, but `npm` can also be used.

For more information, see [Kirby's plugin development guide](https://getkirby.com/docs/guide/plugins/plugin-setup-basic).

### Current State

SimpleStats has been developed and maintained over several years and has been tested and deployed on various websites.

The Panel components have also been modernized to use more native Kirby Panel UI components, reducing the plugin's footprint and making future Kirby updates easier to maintain.

### Contributing

There are many opportunities to extend SimpleStats and make it suitable for a wider variety of website setups.

Areas where contributions are welcome include:

- New features and integrations.
- Improvements to the Panel interface.
- Additional translations.
- Documentation improvements.
- Bug reports and general feedback.

Contributions are welcome through pull requests and GitHub issues, provided that collected statistics remain minimal and reasonably non-intrusive.

You can also browse the [open issues](https://github.com/Daandelange/kirby-simplestats/issues/) for ideas.

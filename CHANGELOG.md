# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.6.0] - 2026-12-16

### Changed
- The search page's example queries use ActivityLog's shared example class instead of a copy of their own. Requires
  ActivityLog 1.6.

### Removed
- `Model\Search\Example\ConfiguredExample`. A module that declares an example as a virtual type of it now uses
  `Hryvinskyi\ActivityLog\Model\Search\Example\ConfiguredExample`, which takes the same arguments.

## [1.5.2] - 2026-12-09

### Added
- Composer suggests `hryvinskyi/magento2-admin-action-log-inventory`.

## [1.5.1] - 2026-12-08

### Fixed
- On Stores › Configuration, a setting with a help tooltip ("?") showed its history button on top of the tooltip. The
  tooltip now sits between the control and the history button.

## [1.5.0] - 2026-11-09

### Added
- The activity detail page links the entity change's subject to the record's edit page when the admin may open that
  page and the record still exists; otherwise the subject stays plain text.

### Changed
- On the activity detail page, a changed long value that is neither masked nor a JSON list is shown as a split diff:
  numbered lines side by side, removed lines light red and added ones light green, the words that changed in a darker
  shade, and long unchanged stretches folded behind a "Show N unchanged lines" button. The server prints the two
  values as JSON beside the row, exactly as they were stored. Without JavaScript the row keeps its red and green
  blocks. The diff and its table come from hryvinskyi/magento2-activity-log's published split diff modules and layout
  handle.
- The settings history popover on Stores › Configuration shows a long value the way the activity timeline does, as
  a split diff across the change's row, in place of the red and green before → after blocks. Short, masked and JSON
  list values are shown as before. When the search cut the values, a line under the split diff says that only
  their first 4,000 characters are shown. The popover now takes the document and window it works with from the element it is mounted on.
- Requires hryvinskyi/magento2-activity-log ^1.4.

## [1.4.1] - 2026-11-07

### Changed
- Allows hryvinskyi/magento2-base 3.

## [1.4.0] - 2026-11-07

### Added
- The stock a product import writes is recorded as a change of each product whose stock row changed, the way a saved
  stock item is: through the tracked entity pool's `product_stock_item` part, so a module that records part of the
  stock from another source keeps it recorded once (`Plugin\CatalogImportExport\RecordStockImport`). The rows of a
  batch are read once before and once after the import's write. Where the importer's other plugins then derive a
  composite product's stock status from the imported children (a store without per-source stock), they save the
  parent's stock item through the stock item repository, and that save is recorded like any saved stock item: a
  parent inside the batch shows the imported status and then the derived one.
- `Api\TrackedEntityReadAheadInterface` and the tracked entity pool's `readAheads` argument (keyed by entity code,
  then item name): a write recorded for many entities at once announces them first, so whatever an entity or its part
  needs for each of them is read in one go instead of once per entity. The pool tells each read-ahead on its own: one
  that throws, whatever it throws, is logged, the next is still told, and the write is recorded one entity at a time,
  so a read-ahead never fails what is being recorded.

### Changed
- A call of the stock's quantity correction (`correctItemsQty`, one query past the stock item, which the classic
  inventory makes for an order placed, cancelled or refunded) is recorded through the tracked entity pool's
  `product_stock_item` part too, instead of as a `qty` field the correction plugin chose itself
  (`Plugin\CatalogInventory\RecordStockCorrection`). A module that replaces that part to record part of the stock from
  another source now rules corrections as it rules saved stock items and imports, so a correction is recorded once;
  the change carries the stock item's scope, as a saved stock item's does. Who made the correction is recorded as
  before. A store that keeps its stock per source places reservations for orders and never reaches the correction, so
  nothing is recorded for its sales; only a direct caller of the correction is.
- A correction's change is exact when several requests correct the same products at once. The stock rows are read
  once, right after the correction's write and inside a transaction around it (part of the caller's transaction when
  it holds one), and the rows before are told from them and the correction's own quantities and operator
  (`Model\EntityChange\StockItem\CorrectedRows`) instead of being read before the correction, where a concurrent sale
  could fall between the two reads. The rows are read through the stock's own connection, the one the transaction is
  on, even where the stock item tables are given a connection of their own. Nothing is wrapped while stock changes are
  not recorded. A correction whose write fails rolls back every transaction level opened since it was called, the
  stock's own inner one included, so the request is never left inside an open transaction.
- `Model\EntityChange\TrackedEntityPool` takes a `Psr\Log\LoggerInterface` as its second constructor argument.
- Requires `magento/module-catalog-import-export`.
- Requires `hryvinskyi/magento2-configuration-fields` 1.1 or later, whose widget fields the history button's placement
  tests render.
- The element data key of the settings' history button moved from `Model\ConfigHistory\HistoryButton::ELEMENT_DATA`
  to `Model\ConfigHistory\ElementButton::ELEMENT_DATA` (same value).
- The Activity Log menu entries of this module moved into the menu's groups: **Admin requests** (was "Admin
  Requests") and **Entity changes** (was "Entity Changes") are under Logs, **Admin logging** (was "Admin Logging
  Settings") under Settings. Their item names are unchanged.
- Requires `hryvinskyi/magento2-activity-log` ^1.3, which declares the menu's groups, and
  `hryvinskyi/magento2-base` ^2.3.

### Removed
- `Plugin\Config\PrintHistoryButton` (the after plugin on a form element's `getElementHtml()`): it put the button
  after the first part a frontend model prints. The row printer places every setting's button.

### Fixed
- The settings' history button takes the admin control's size and top (3.3rem, level with the control), and a
  setting that never changed keeps the normal border with a softer icon instead of a pale button.
- The history popover opens just below its button rather than below the whole setting row, and draws no focus ring
  around itself when it opens.
- Every setting's history button closes the row's value cell, after the whole control and the setting's comment and
  outside every label (`Plugin\Config\PrintRowHistoryButton`), so the Tab key reaches it after every part of the
  control. That gives a button to a setting drawn by a configuration field widget (tag list, cron editor, code
  editor, category select) and to one drawn by a frontend model that prints no control of Magento's (a table of rows
  such as this module's own "Per Entity" setting), and puts the button of a control printed in parts (a year range, a
  date fields order, a month and a day select) after its last part instead of between the first two.
- A setting's history button is printed once, even when its element is rendered again or a widget also prints the
  element's own control (`Model\ConfigHistory\ElementButton`).
- A setting's history button stays usable while the setting inherits its value: the "Use Default" or "Use Website"
  checkbox disables every control of the setting's value cell, the button included, on load for a table of rows and
  on every click for every setting; the button is now enabled again right after (a mutation observer on the history
  buttons only, `config-history/keep-enabled.js`), before the page is drawn or takes input.

## [1.3.0] - 2026-10-23

### Changed
- A customer account changed while nobody is signed in (signing up, resetting a forgotten password, confirming the
  email address) is recorded as the customer's own change instead of "anonymous" (`Model\EntityChange\OwnAccountActors`).

### Fixed
- The id of an EAV record (customer, product, category) is no longer listed as a changed field when the record is saved
  again in the request that created it.

## [1.2.0] - 2026-10-23

### Added
- A request the admin's role refused (403) that was sent to change or delete something is described on the search
  page as "tried to change" or "tried to delete", with the kind of record and, when the request named it, the
  record (`#5`), linked when it exists. A refused page view keeps its description.
- An order comment links to its order, and a stored setting to its configuration section in its scope.
- In a store that keeps stock without sources, the quantities a sale, a cancellation or a refund takes or puts back
  are recorded as changes of the product.

### Fixed
- A setting saved for the first time in a scope is compared with the value it inherited (from a wider scope or the
  module's default). Saving the value it already had is no change, and a new value is recorded as changed from the
  inherited one. Before, the first save of a section recorded every field as created.
- A request stopped by an unexpected error says so, and that the error is in the exception log, instead of showing
  the error's own text, which may quote a query or a path. An error written for people is still shown.
- The configuration history button is printed after its setting's control, outside the label Magento wraps around
  the markup after a control, so a screen reader no longer reads "History of …" as part of the setting's name.
- `AdminRequestTest` runs the access checks it inherits instead of skipping them.

## [1.1.0] - 2026-10-22

### Added
- Search keys for entity changes on the Activity Log search page: `entity`, `product`, `category`, `page`, `block`,
  `customer`, `order`, `rule`, `config`, `field`, `store` (the scope of a change), `value` and `text`.
  - A record key takes `#id` for exactly one record; for an order, `#<n>` is also the exact increment id. Any other
    value matches the record's natural key typed in full (SKU, email, identifier, increment id) or part of its name.
    When no existing record matches, the names the journal recorded are used, so deleted and renamed records are
    found.
  - `config` matches whole path segments.
  - `field: "price"`, in quotes, matches that field code exactly. Without quotes, the value matches part of a field
    code or a whole label.
  - Masked values are never matched.
  - Suggestions for these keys, and four example searches for an empty log.
  - The `entity` channel is registered as one that records changes, so "Changes only" is offered.
- Search results describe entity changes: the verb, the fields named as the admin sees them, values shown as options
  name them, and a link to the record's edit page.
- An Activity button on the edit pages of products, categories, CMS pages, CMS blocks and customers. It shows the
  number of changes of the last 30 days and opens a slide-out panel with the filters Field, Actor and Period, and
  "All store views" for a record edited per store view.
- On the product page, a hint under each field changed in the last 7 days, with a History link that opens the panel
  on that field.
- A history icon after each setting on Stores › Configuration that stores a value. An orange dot means a change in the
  last 7 days. The icon opens a popover with the setting's changes in all scopes, Copy and "Open in Activity Log".
- No admin markup is added, and no query runs, for an admin without `Hryvinskyi_ActivityLog::view`.
- An index on the change table's fields `(field, is_changed, activity_id)`. `setup:upgrade` builds it; on a large log
  that takes a moment.
- A tracked entity can be named by several fields (`labelFields` of `Model\EntityChange\TrackedEntity`).
- A product's stock item is recorded as a change of the product, under its id and name, when it is saved through the
  catalog inventory services (the product form, `PUT /V1/products/{sku}/stockItems/{itemId}`, the stock registry and the
  stock item repository): Quantity, Stock Status and the Advanced Inventory settings, each with its "Use Config
  Settings". They are shown under the form's labels, quantities without padding zeros.
- `Api\TrackedEntityPartInterface` and the tracked entity pool's `parts` argument: a model that keeps part of an
  entity's data is recorded as that entity. A module that records the same values from elsewhere replaces the
  `product_stock_item` part. `Model\EntityChange\TrackedEntity` takes `readsStoredState`, to compare with the stored row
  rather than the original data a request kept.
- `Api\EntityChangeRecorderInterface` with `Api\Data\EntityChangeInterface`: records a change of a tracked entity that
  was written without its model, under the same rules as the changes of saved models (switches, mode, retention,
  actors, masking, comparison, no record without a changed field). The record is written at once, inside the
  caller's transaction when one is open, and recording never fails the caller. Changes of saved models and recorded
  changes are written by the same code.
- `Model\Data\EntityScope` can be created without arguments (the global scope) and copied with `withValues()`.
- The default **Ignored Routes** list holds the routes of the search page: `hryvinskyi_activitylog/activity/search`,
  `…/suggest` and `…/savePreference`.
- Changes Magento makes on its own while an admin saves a form are marked "set automatically": a changed field the
  form submitted no value for (an attribute of the record), submitted as it was, or kept on its "Use Default Value" or
  "Use Config Settings" box. Examples: image labels the media gallery clears, a Yes/No setting stored as "No" where
  it followed the configuration. The mark is stored with the field (`is_automatic` on the change field table,
  set by `setup:upgrade`); rows recorded before stay unmarked. Only the record the form saves is judged; changes made
  outside an admin action are never marked. The forms are described per tracked entity in `di.xml` (products,
  categories, customers, CMS pages and blocks).
- Search results, the record panel and the detail page tag such fields; the sentence counts only the fields asked for,
  and a change made only of them reads "Magento updated …". The grid's change columns show the fields asked for. The
  product field hints leave them out.
- `Api\EntityChangeRecorderInterface::recordAll()` records the changes of one write together: the records they name
  are read in one query, from their naming fields only (SKU and name for a product), and each change is recorded on
  its own.
- `Api\SecretFieldsInterface` and the tracked entity pool's `secretFields` argument: fields secret by an entity's
  nature, told from the field alone. Changes of saved models and recorded changes are masked by the same rule; a
  setting the configuration keeps encrypted is masked whatever its path is called.
- `Api\TrackedEntityPartInterface::getModelClass()` and `stateAfter()`. The pool holds at most one part per entity and
  model class and fails when a second one is added beside it.
- The `store` key also matches any name a change recorded for its scope, typed whole ("Default Source").
- `Model\Search\Field\StaticFields`, `Model\Search\Field\Value\ValueNamesInterface`, `…\Value\Quantities` and
  `…\Value\OptionSourceNames` are `@api`; the README's *Extending* section lists the stable item and virtual type names.
- Requirements: `hryvinskyi/magento2-activity-log` ^1.1, `Magento_Ui` and `Magento_CatalogInventory`.

### Changed
- Values and field names are shown as the admin sees them: Yes and No and other option labels, "Group › Field" for a
  setting, and attribute labels. A decimal keeps at least two places.
- A change is named when it is recorded as "Product <SKU> · <name>" or "Category <name> (#id)". A sentence leaves out
  the repeated kind of record and the field list at the end of a recorded name, for old and new rows alike.
- A store that saved its own **Ignored Routes** keeps its list. Add the three search routes to it by hand.

### Fixed
- Admin edits are no longer marked "set automatically" when the product form sends the field twice or not at all:
  - "Use Default Value" ticked at a store view over a value of "1" (Enabled) is asked for: the field's own old value
    no longer reads as a ticked box;
  - the Quantity and Stock Status typed into the product form are read before the values the form loaded and sends
    back under `stock_data`;
  - removing every category, or emptying another list, is asked for, although the form then sends no list.
- A stock item's change is compared with its stored row after it commits, so a save rolled back by an outer
  transaction records nothing when its commit callback fires later.
- A part of an entity that reports no state before its change records an update of the entity, never its creation.
- A Yes/No field (`frontend_input` boolean) that held no value and is saved as No is no longer recorded as changed:
  no value and "0" are the same for it. This applies to saves from 1.1.0 on; changes recorded before keep their rows.
- Saving a form without touching a text field no longer records it as changed when only its line endings differ
  ("\n" stored, "\r\n" submitted). The rule holds for every field.
- A product's stock setting with "Use Config Settings" ticked before and after a save is no longer recorded as changed
  when the save writes the configuration's value into its column (0 → 10000 for Maximum Qty Allowed in Shopping Cart
  on the first admin save of an imported product). `FieldEquivalences` takes the boxes as `followedSettings`.
- `field: Attribute Set` (and the other labelled product fields kept by id) finds the field by its label.
- The record panel's count "N of M" counts M over all the record's changes, whatever field, actor, scope or period is
  chosen.
- A setting cleared to an empty value shows "(empty)" in the configuration history popover.
- A product's categories are shown by their path and id ("Gear › Bags & Luggage #42"), so categories of the same name
  stay apart, with a deleted category as `#42`, and the items added and removed are told by name. The attribute set and the product type are shown by name, under the labels
  "Attribute Set" and "Product Type". Search still matches the stored ids.
- Date attributes are shown as a date in the admin's locale ("Oct 5, 2026"); date-and-time attributes with their time.
  What is stored and searched is unchanged.
- A change recorded in "Changed fields only" mode no longer offers to open unchanged fields that were never stored, and
  no longer calls them a snapshot: it gives their number only.
- Categories no longer record `entity_id` as a field when they are created.
- A product created through the product repository is recorded as created, not saved: a model without an id is new,
  whatever original data its own save filled in (a product notes its websites while it saves).
- **Ignored Routes** patterns match without regard to letter case.
- The "Admin Requests" and "Entity Changes" menu entries are built from the route id, so they work with **Add Secret
  Key to URLs** on.

## [1.0.0] - 2026-10-21

### Added
- Admin requests (`admin` channel): route, sanitized parameters, response and the messages the admin saw, for each admin
  action; sign-ins, failed sign-ins and sign-outs. Page views are left out by default, and routes can be ignored with
  patterns.
- Entity changes (`entity` channel), recorded when the transaction commits, with each field's value before and after,
  for products, categories, price rules, URL rewrites, customers, orders and their comments, CMS pages and blocks,
  configuration values, admin users and roles, integrations, store views and websites.
- An admin request panel and an entity change panel on the Activity Log detail page, and the menu entries "Admin
  Requests" and "Entity Changes".
- Settings for both channels, with a retention and a mode (changed fields only, or full snapshot) for each entity.

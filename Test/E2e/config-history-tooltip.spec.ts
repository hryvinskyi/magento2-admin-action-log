import { ADMIN_TAG, expect, test } from '@hryvinskyi/magento2-e2e';
import type { Locator } from '@hryvinskyi/magento2-e2e';

// A trace would keep the admin's session cookie.
test.use({ trace: 'off' });

/** The box a locator's element draws, which a visible element always has. */
async function boxOf(locator: Locator, what: string): Promise<{ x: number; y: number; width: number; height: number }> {
    const box = await locator.boundingBox();
    if (box === null) {
        throw new Error(`${what} draws no box on the page.`);
    }

    return box;
}

test(
    'a setting that has a help tooltip shows the tooltip and its history button side by side, neither covering the other',
    { tag: ADMIN_TAG },
    async ({ admin }) => {
        const page = admin.page;

        await admin.openMenuItem('menu-magento-config-system-config');
        await admin.settled();
        await admin.follow(page.locator('.config-nav a').filter({ hasText: /^\s*Delivery Methods\s*$/ }));
        await admin.settled();

        // The USPS group holds the AES/ITN setting, whose help tooltip core declares; the setting shows for the REST
        // type only, and choosing the type on the page shows it without saving anything. A shop without the USPS
        // module, or on a Magento release whose USPS carrier has no REST type, prints no such row.
        const row = page.locator('#row_carriers_usps_aesitn');
        test.skip((await row.count()) === 0, 'The page has no USPS AES/ITN setting, the row this test reads.');
        const groupHead = page.locator('#carriers_usps-head');
        if (!(await groupHead.evaluate(head => head.classList.contains('open')))) {
            await groupHead.click();
        }
        const inheritType = page.locator('#carriers_usps_usps_type_inherit');
        if (await inheritType.isChecked()) {
            await inheritType.uncheck();
        }
        await page.locator('#carriers_usps_usps_type').selectOption('USPS_REST');

        const help = row.locator('td.value .tooltip');
        const history = row.locator('td.value button[data-role="config-history-open"]');
        await expect(help).toBeVisible();
        await expect(history).toBeVisible();

        const helpBox = await boxOf(help, 'The help tooltip');
        const historyBox = await boxOf(history, 'The history button');
        expect(
            helpBox.x + helpBox.width <= historyBox.x || historyBox.x + historyBox.width <= helpBox.x,
            `the help tooltip (x ${helpBox.x}–${helpBox.x + helpBox.width}) and the history button `
                + `(x ${historyBox.x}–${historyBox.x + historyBox.width}) do not overlap`,
        ).toBe(true);

        // A pointer on each one reaches that one: the tooltip's text opens, and nothing covers the button.
        await help.hover();
        await expect(row.locator('.tooltip-content')).toBeVisible();
        await history.click({ trial: true });
    },
);

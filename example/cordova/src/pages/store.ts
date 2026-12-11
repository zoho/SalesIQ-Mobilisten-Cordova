/**
 * Zylker demo store — a self-contained shopping app that shows SalesIQ woven into
 * real retail moments. Additive: its own pages; no catalog page is modified.
 */
(function (App) {
    'use strict';

    // Format a number as a price string, e.g. 129 → "$129".
    const formatPrice = (amount: number): string => '$' + amount;
    // Build the CSS class for a product thumbnail's tinted background.
    const thumbClass = (tint: string): string => 'store-thumb tint-' + (tint || 'primary') + '-bg';

    // The department picked on the Core & Config screen (Department row), or none. With none, SalesIQ
    // routes the chat by itself.
    function storeDepartment(): string | undefined {
        return (App.coreConfig && App.coreConfig.department) || undefined;
    }

    // Open a live chat with a first question and an optional custom chat id. Every store chat goes to
    // the department picked on the Core & Config screen, or to none.
    function openChat(question: string, chatId?: string) {
        if (!window.ZohoSalesIQ) { App.toast('Add keys in Settings to run live', 'warning'); return; }
        // Start (or resume) a chat conversation.
        ZohoSalesIQ.Chat.start(question, chatId || null, storeDepartment() || null,
            () => { App.toast('Opening chat…', 'success'); },
            (error: any) => {
                // The chat could not be started, so open the SalesIQ window instead. With a custom chat ID, it
                // opens the chat that is linked to this product, order, or cart.
                App.toast('Chat failed' + App.reason(error) + '. Opening SalesIQ…', 'warning');
                const screen = chatId ? ZohoSalesIQ.SIQConversationScreen.withId(chatId, ZohoSalesIQ.SIQSessionType.CHAT) : null;
                ZohoSalesIQ.present(screen)
                    .catch((presentError) => { App.toast('Could not open SalesIQ' + App.reason(presentError), 'danger'); });
            });
    }

    // A small tinted square showing a product's icon.
    function thumb(product: Product) {
        return App.createElement('div', { class: thumbClass(product.tint) }, [App.icon(product.icon)]);
    }

    // The back button of a Zylker detail screen returns to the store instead of the sample's Home.
    const STORE_BACK = { onBack: () => { App.goToPage('store'); }, backLabel: 'Back to Zylker' };

    // Zylker has its own chat button, so the SalesIQ launcher is hidden on every Zylker page. Leaving
    // the store shows the launcher again, with the visibility that the Launcher screen last applied.
    let isLauncherHiddenByStore = false;
    App.onPageShown((key: string) => {
        if (!window.ZohoSalesIQ || !ZohoSalesIQ.Launcher) { return; }
        const isStorePage = key.indexOf('store') === 0;
        if (isStorePage && !isLauncherHiddenByStore) {
            ZohoSalesIQ.Launcher.show(ZohoSalesIQ.Launcher.VisibilityMode.NEVER);
            isLauncherHiddenByStore = true;
        } else if (!isStorePage && isLauncherHiddenByStore) {
            const launcherState = App.launcherState || { mode: ZohoSalesIQ.Launcher.VisibilityMode.ALWAYS, isCustom: false };
            if (launcherState.isCustom) { ZohoSalesIQ.Launcher.setVisibilityModeToCustomLauncher(launcherState.mode); }
            else { ZohoSalesIQ.Launcher.show(launcherState.mode); }
            isLauncherHiddenByStore = false;
        }
    });

    // ── Store shell (tabs) ──────────────────────────────────────────────────
    App.registerPage('store', {
        title: 'Zylker',
        render: function (root: HTMLElement) {
            let currentTab = 'shop';
            const page = App.createElement('div', { class: 'store-page' }, []);
            const content = App.createElement('div', { class: 'store-content' }, []);

            const cartBadge = App.createElement('span', { class: 'store-cart-badge' }, [String(App.storeCart.count())]);
            if (App.storeCart.count() === 0) { cartBadge.style.display = 'none'; }
            const backButton = App.createElement('button', { class: 'scaffold-back', type: 'button', 'aria-label': 'Back to home', onClick: () => { App.goToPage('home'); } }, [App.icon('back')]);
            const topBar = App.createElement('div', { class: 'store-topbar' }, [
                App.createElement('div', { class: 'store-title' }, [backButton, App.createElement('div', { class: 'store-name' }, ['Zylker'])]),
                App.createElement('button', { class: 'store-cart-btn', type: 'button', onClick: () => { App.goToPage('storeCart'); } }, [App.icon('cart'), cartBadge])
            ]);

            // Each tab is [key, label, icon].
            const tabs = [['shop', 'Shop', 'store'], ['orders', 'Orders', 'package'], ['help', 'Help', 'help'], ['account', 'Account', 'visitor']];
            const tabBar = App.createElement('div', { class: 'store-tabbar' }, []);
            function renderTabBar() {
                tabBar.innerHTML = '';
                tabs.forEach((tab) => {
                    tabBar.appendChild(App.createElement('button', { class: 'store-tab' + (currentTab === tab[0] ? ' active' : ''), type: 'button', onClick: () => { currentTab = tab[0]; renderContent(); renderTabBar(); } }, [App.icon(tab[2]), App.createElement('span', {}, [tab[1]])]));
                });
            }
            function renderContent() {
                content.innerHTML = '';
                if (currentTab === 'shop') { renderShop(); }
                else if (currentTab === 'orders') { renderOrders(); }
                else if (currentTab === 'help') { renderHelp(); }
                else { renderAccount(); }
            }

            // Floating chat button, present on every tab.
            const chatFab = App.createElement('button', { class: 'store-fab', type: 'button', onClick: () => { openChat('Hi, I need help with Zylker'); } }, [App.icon('message')]);

            page.appendChild(topBar);
            page.appendChild(content);
            page.appendChild(tabBar);
            page.appendChild(chatFab);
            root.appendChild(page);
            renderTabBar();
            renderContent();

            if (window.ZohoSalesIQ) {
                // Tag the current screen so operators see where the visitor is.
                try { ZohoSalesIQ.Tracking.setPageTitle('Zylker store'); } catch (e) { /* Best effort: the store keeps working if this call fails. */ }
            }

            // ── Tabs ────────────────────────────────────────────────────────
            function renderShop() {
                content.appendChild(App.createElement('div', { class: 'store-search' }, [App.icon('search'), 'Search products']));
                content.appendChild(App.createElement('div', { class: 'store-hero' }, [
                    App.createElement('div', { class: 'store-hero-title' }, ['Summer sale · up to 20% off']),
                    App.createElement('div', { class: 'store-hero-sub' }, ['Free delivery over $50'])
                ]));
                const grid = App.createElement('div', { class: 'store-grid' }, []);
                App.storeCatalog.products.forEach((product: Product) => {
                    const priceEl = App.createElement('div', { class: 'store-card-price' }, [formatPrice(product.price)]);
                    if (product.oldPrice) { priceEl.appendChild(App.createElement('s', {}, [formatPrice(product.oldPrice)])); }
                    grid.appendChild(App.createElement('div', { class: 'store-card', onClick: () => { App.nav.product = product; App.goToPage('storeProduct'); } }, [
                        thumb(product),
                        App.createElement('div', { class: 'store-card-name' }, [product.name]),
                        priceEl
                    ]));
                });
                content.appendChild(grid);
            }

            function renderOrders() {
                content.appendChild(App.createElement('div', { class: 'section-header', style: 'padding-top:4px' }, ['Your orders']));
                const card = App.card([]);
                App.storeCatalog.orders.forEach((order: Order) => {
                    const product = App.storeCatalog.productById(order.productId);
                    const delivered = order.status === 'Delivered';
                    card.appendChild(App.listRow({
                        title: product.name, subtitle: '#' + order.id + ' · ' + order.placed, icon: product.icon, tint: product.tint, chevron: true,
                        trailing: App.badge(order.status, delivered ? 'success' : 'primary'),
                        onClick: () => { App.nav.order = order; App.goToPage('storeOrderDetail'); }
                    }));
                });
                content.appendChild(card);
            }

            function renderHelp() {
                if (window.ZohoSalesIQ && ZohoSalesIQ.KnowledgeBase) {
                    // Warm up the article list so help content is ready (result ignored here).
                    try { ZohoSalesIQ.KnowledgeBase.getResources((ZohoSalesIQ.Resource && ZohoSalesIQ.Resource.ARTICLES) || 'RESOURCE_ARTICLES', null, null, 1, 10, null, () => {}, () => {}); } catch (e) { /* Best effort: the store keeps working if this call fails. */ }
                }
                content.appendChild(App.createElement('div', { class: 'scaffold-title', style: 'padding:4px 0 12px' }, ['How can we help?']));
                content.appendChild(App.createElement('div', { class: 'store-search' }, [App.icon('search'), 'Search help articles']));
                const topics = ['Track or change my delivery', 'Returns and refunds', 'Payment and billing'];
                const topicsCard = App.card(topics.map((topic) => {
                    return App.listRow({ title: topic, icon: 'article', tint: 'accent', chevron: true, onClick: () => { openChat('I need help: ' + topic); } });
                }));
                content.appendChild(App.section('Popular topics', [topicsCard]));
                const helpCard = App.createElement('div', { class: 'store-hero' }, [
                    App.createElement('div', { class: 'store-hero-title' }, ['Still need help?']),
                    App.createElement('div', { class: 'store-hero-sub' }, ['Our team replies in a few minutes.'])
                ]);
                helpCard.appendChild(App.createElement('div', { style: 'height:12px' }, []));
                helpCard.appendChild(App.button({ title: 'Start live chat', variant: 'primary', onClick: () => { openChat('Hi, I have a question'); } }));
                helpCard.appendChild(App.createElement('div', { style: 'height:10px' }, []));
                helpCard.appendChild(App.button({ title: 'Request a callback', variant: 'secondary', onClick: () => {
                    if (!window.ZohoSalesIQCalls) { App.toast('Calls unavailable', 'danger'); return; }
                    // Start a callback request (no id, callback = true, no department).
                    ZohoSalesIQCalls.start(null, true, null).then(() => { App.toast('Callback requested', 'success'); }).catch((error) => { App.toast('Failed' + App.reason(error), 'danger'); });
                } }));
                content.appendChild(helpCard);
            }

            function renderAccount() {
                const account = { name: 'Alex Rivera', email: 'alex.rivera@example.com' };
                content.appendChild(App.createElement('div', { style: 'text-align:center;padding:8px 0 18px' }, [
                    App.createElement('div', { class: 'store-thumb tint-primary-bg', style: 'width:64px;height:64px;border-radius:32px;margin:0 auto' }, [App.icon('visitor')]),
                    App.createElement('div', { style: 'font-size:16px;font-weight:600;margin-top:10px', class: 'store-name' }, [account.name])
                ]));
                content.appendChild(App.card([
                    App.field({ label: 'Name', value: account.name, onInput: (value: string) => { account.name = value; } }),
                    App.field({ label: 'Email', value: account.email, autocapitalize: 'none', onInput: (value: string) => { account.email = value; } })
                ]));
                content.appendChild(App.createElement('div', { style: 'height:12px' }, []));
                content.appendChild(App.button({ title: 'Sign in', variant: 'primary', onClick: () => {
                    if (!window.ZohoSalesIQ) { App.toast('Add keys in Settings to run live', 'warning'); return; }
                    const nameParts = account.name.trim().split(' ');
                    const profile = { firstName: nameParts[0] || undefined, lastName: nameParts.slice(1).join(' ') || undefined, emailID: account.email.trim() || undefined, customInfo: { tier: 'Gold', lifetimeOrders: '14' } };
                    // Attach the visitor's profile details to the SalesIQ session.
                    ZohoSalesIQ.Visitor.updateProfile(profile);
                    App.toast('Signed in', 'success');
                } }));
                content.appendChild(App.createElement('div', { style: 'height:16px' }, []));
                content.appendChild(App.card([
                    App.switchRow({ title: 'Order notifications', subtitle: 'Shipping and delivery alerts', value: true, onValueChange: (isOn: boolean) => {
                        if (!window.ZohoSalesIQ) { return; }
                        // Turn in-app notification banners on or off.
                        ZohoSalesIQ.Notification.enableInAppNotification(isOn);
                        App.toast(isOn ? 'Notifications on' : 'Notifications off', 'success');
                    } })
                ]));
            }
        }
    });

    // ── Product detail ──────────────────────────────────────────────────────
    App.registerPage('storeProduct', {
        title: 'Product',
        render: function (root: HTMLElement) {
            const product: Product = App.nav.product || App.storeCatalog.products[0];
            const priceRow = App.createElement('div', { style: 'display:flex;align-items:baseline;gap:10px;margin-top:8px' }, [
                App.createElement('div', { style: 'font-size:22px;font-weight:600', class: 'store-name' }, [formatPrice(product.price)])
            ]);
            if (product.oldPrice) { priceRow.appendChild(App.createElement('div', { style: 'color:var(--color-text-secondary);text-decoration:line-through;font-size:14px' }, [formatPrice(product.oldPrice)])); }

            const image = App.createElement('div', { class: thumbClass(product.tint), style: 'height:170px;border-radius:16px' }, [App.icon(product.icon)]);
            const rating = App.createElement('div', { style: 'display:flex;align-items:center;gap:6px;margin-top:14px;color:var(--color-text-secondary);font-size:12.5px' }, [App.icon('eye'), (product.rating + ' · ' + product.reviews + ' reviews')]);
            const blurb = App.createElement('div', { style: 'font-size:13px;line-height:1.5;color:var(--color-text-secondary);margin-top:10px' }, [product.blurb]);

            const addButton = App.button({ title: 'Add to cart', variant: 'primary', onClick: () => { App.storeCart.add(product); App.toast('Added to cart', 'success'); } });
            const askButton = App.button({ title: 'Ask about this product', variant: 'secondary', onClick: () => {
                if (!window.ZohoSalesIQ) { App.toast('Add keys in Settings to run live', 'warning'); return; }
                // Product-scoped chat: attributes + customChatId pin it to this SKU.
                // Attach product info to the conversation before opening chat.
                try { ZohoSalesIQ.Conversation.setAttributes({ name: product.name, additionalInfo: 'SKU ' + product.id }); } catch (e) { /* Best effort: the store keeps working if this call fails. */ }
                openChat('I have a question about ' + product.name, product.id);
            } });
            const hint = App.createElement('div', { style: 'text-align:center;font-size:11px;color:var(--color-text-secondary);margin-top:9px' }, ['Opens a chat scoped to this item']);
            const viewCartButton = App.button({ title: 'View cart', variant: 'ghost', onClick: () => { App.goToPage('storeCart'); } });

            App.screen(root, Object.assign({ title: product.name, subtitle: 'Zylker · product' }, STORE_BACK), [image, rating, priceRow, blurb, App.createElement('div', { style: 'height:18px' }, []), addButton, App.createElement('div', { style: 'height:10px' }, []), askButton, hint, App.createElement('div', { style: 'height:12px' }, []), viewCartButton]);
        }
    });

    // ── Cart ────────────────────────────────────────────────────────────────
    App.registerPage('storeCart', {
        title: 'Your cart',
        render: function (root: HTMLElement) {
            const items = App.storeCart.items();
            const sections = [];
            if (!items.length) {
                sections.push(App.card([App.createElement('div', { class: 'state-block' }, [
                    App.createElement('span', { class: 'state-block-icon' }, [App.icon('cart')]),
                    App.createElement('div', { class: 'state-block-title' }, ['Your cart is empty']),
                    App.createElement('div', { class: 'state-block-sub' }, ['Browse the store and add something you like'])
                ])]));
                sections.push(App.button({ title: 'Continue shopping', variant: 'secondary', onClick: () => { App.goToPage('store'); } }));
            } else {
                const itemsCard = App.card(items.map((item: CartItem) => {
                    const trailing = App.createElement('div', { style: 'display:flex;align-items:center;gap:12px' }, [
                        App.createElement('div', { class: thumbClass(item.product.tint), style: 'width:34px;height:34px;border-radius:9px' }, [App.icon(item.product.icon)]),
                        (() => { const removeIcon = App.icon('close', { class: 'list-row-chevron' }); removeIcon.addEventListener('click', (event) => { event.stopPropagation(); App.storeCart.remove(item.product.id); App.goToPage('storeCart'); }); return removeIcon; })()
                    ]);
                    return App.listRow({ title: item.product.name, subtitle: 'Qty ' + item.qty + ' · ' + formatPrice(item.product.price), trailing: trailing });
                }));
                sections.push(itemsCard);
                sections.push(App.createElement('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin:16px 4px 12px' }, [
                    App.createElement('div', { style: 'color:var(--color-text-secondary);font-size:14px' }, ['Total']),
                    App.createElement('div', { style: 'font-size:20px;font-weight:600', class: 'store-name' }, [formatPrice(App.storeCart.total())])
                ]));
                sections.push(App.button({ title: 'Place order', variant: 'primary', onClick: () => {
                    if (window.ZohoSalesIQ) {
                        // A proactive trigger — offer help at checkout the way a store would.
                        const department = storeDepartment();
                        try { ZohoSalesIQ.Chat.startWithTrigger('checkout_completed', { customChatId: 'cart', attributes: department ? { departments: [department] } : null }).catch(() => {}); } catch (e) { /* Best effort: the store keeps working if this call fails. */ }
                    }
                    App.storeCart.clear();
                    App.toast('Order placed 🎉', 'success');
                    App.goToPage('store');
                } }));
                sections.push(App.createElement('div', { style: 'height:10px' }, []));
                sections.push(App.button({ title: 'Chat about payment', variant: 'secondary', onClick: () => { openChat('I have a question about payment', 'cart'); } }));
            }
            App.screen(root, Object.assign({ title: 'Your cart', subtitle: 'Zylker' }, STORE_BACK), sections);
        }
    });

    // ── Order detail ──────────────────────────────────────────────────────────
    App.registerPage('storeOrderDetail', {
        title: 'Order',
        render: function (root: HTMLElement) {
            const order: Order = App.nav.order || App.storeCatalog.orders[0];
            const product = App.storeCatalog.productById(order.productId);
            const delivered = order.status === 'Delivered';

            const header = App.card([App.listRow({ title: product.name, subtitle: 'Qty 1 · ' + formatPrice(product.price), icon: product.icon, tint: product.tint, trailing: App.badge(order.status, delivered ? 'success' : 'primary') })]);

            // Each step is [label, isDone].
            const steps = [['Ordered · ' + order.placed, true], ['Shipped · Jul 5', order.status !== 'Processing'], [order.eta, delivered]];
            const timeline = App.createElement('div', { style: 'margin:16px 0 0;padding-left:6px' }, steps.map((step) => {
                return App.createElement('div', { style: 'display:flex;align-items:center;gap:10px;padding:4px 0;color:' + (step[1] ? 'var(--color-text-primary)' : 'var(--color-text-secondary)') + ';font-size:12.5px' }, [App.icon(step[1] ? 'check' : 'package'), step[0]]);
            }));

            function getHelp() { openChat('I need help with order ' + order.id, order.id); }
            const helpButton = App.button({ title: 'Get help with this order', variant: 'primary', onClick: getHelp });
            const actionButtons = App.createElement('div', { style: 'display:flex;gap:10px;margin-top:10px' }, [
                (() => { const trackButton = App.button({ title: 'Track', variant: 'secondary', onClick: () => { App.toast('Tracking opened'); } }); trackButton.style.flex = '1'; return trackButton; })(),
                (() => { const returnButton = App.button({ title: 'Return', variant: 'secondary', onClick: getHelp }); returnButton.style.flex = '1'; return returnButton; })()
            ]);

            App.screen(root, Object.assign({ title: 'Order #' + order.id, subtitle: 'Zylker' }, STORE_BACK), [header, timeline, App.createElement('div', { style: 'height:18px' }, []), helpButton, actionButtons]);
        }
    });
})(window.MQA);

/**
 * Screen 04 — Visitor. Full profile via Visitor.updateProfile (salutation, first/
 * last name, email, phone, user ID, custom info). No deprecated visitor setters.
 */
(function (App) {
    'use strict';

    const SALUTATIONS = ['Mr', 'Ms', 'Mrs', 'Dr', 'Prof', 'None'];

    App.registerPage('visitor', {
        title: 'Visitor',
        render(root: HTMLElement) {
            const state: any = {
                salutationIdx: 0,
                firstName: 'Jordan', lastName: 'Rivera',
                email: 'jordan@acme.com', phoneCode: '', phone: '', userId: '',
                city: 'San Francisco', countryCode: 'US',
                customInfo: [{ key: 'plan', value: 'Enterprise' }]
            };

            const firstField = App.field({ label: 'First name', value: state.firstName, onInput: (value: string) => { state.firstName = value; } });
            const lastField = App.field({ label: 'Last name', value: state.lastName, onInput: (value: string) => { state.lastName = value; } });
            const nameGrid = App.createElement('div', { class: 'row-grid' }, [firstField, lastField]);

            const salutationRow = App.listRow({
                title: 'Salutation', value: SALUTATIONS[state.salutationIdx], chevron: true,
                onClick: () => {
                    state.salutationIdx = (state.salutationIdx + 1) % SALUTATIONS.length;
                    salutationRow.querySelector('.list-row-value').textContent = SALUTATIONS[state.salutationIdx];
                }
            });

            const emailField = App.field({ label: 'Email', value: state.email, type: 'email', autocapitalize: 'none', onInput: (value: string) => { state.email = value; } });
            const phoneCodeField = App.field({ label: 'Country code', placeholder: '+1', type: 'tel', onInput: (value: string) => { state.phoneCode = value; } });
            const phoneField = App.field({ label: 'Phone', placeholder: '(555) 000-0000', type: 'tel', onInput: (value: string) => { state.phone = value; } });
            const userIdField = App.field({ label: 'User ID', placeholder: 'Unique visitor identifier', autocapitalize: 'none', onInput: (value: string) => { state.userId = value; } });
            const cityField = App.field({ label: 'City', value: state.city, placeholder: 'San Francisco', onInput: (value: string) => { state.city = value; } });
            const countryCodeField = App.field({ label: 'Country code', value: state.countryCode, placeholder: 'US', autocapitalize: 'characters', onInput: (value: string) => { state.countryCode = value; } });

            const profileCard = App.card([nameGrid, salutationRow, emailField, phoneCodeField, phoneField, userIdField, cityField, countryCodeField]);

            // Rebuild the custom-info card whenever a key/value row is added or removed.
            const customCard = App.card([]);
            function renderCustom() {
                customCard.innerHTML = '';
                state.customInfo.forEach((row: any, index: number) => {
                    const keyField = App.field({ label: index === 0 ? 'Key' : 'Key ' + (index + 1), value: row.key, placeholder: 'e.g. plan', autocapitalize: 'none', onInput: (value: string) => { row.key = value; } });
                    const valField = App.field({ label: index === 0 ? 'Value' : 'Value ' + (index + 1), value: row.value, placeholder: 'e.g. Enterprise', onInput: (value: string) => { row.value = value; } });
                    const removeButton = App.createElement('button', { class: 'kv-remove', type: 'button', 'aria-label': 'Remove field', onClick: () => { state.customInfo.splice(index, 1); renderCustom(); } }, []);
                    removeButton.appendChild(App.icon('close'));
                    customCard.appendChild(App.createElement('div', { class: 'row-grid' }, [keyField, valField, removeButton]));
                });
                customCard.appendChild(App.listRow({ title: 'Add key / value', icon: 'plus', tint: 'primary', brand: true, onClick: () => { state.customInfo.push({ key: '', value: '' }); renderCustom(); } }));
            }
            renderCustom();

            const updateButton = App.button({ title: 'Update profile', variant: 'primary', onClick: () => {
                if (!window.ZohoSalesIQ) { App.toast('SDK plugin unavailable', 'danger'); return; }
                const info: any = {};
                state.customInfo.forEach((row: any) => { if (row.key.trim()) { info[row.key.trim()] = row.value; } });
                const profile: any = {};
                if (SALUTATIONS[state.salutationIdx] !== 'None') { profile.salutation = SALUTATIONS[state.salutationIdx]; }
                if (state.firstName) { profile.firstName = state.firstName; }
                if (state.lastName) { profile.lastName = state.lastName; }
                if (state.email) { profile.emailID = state.email; }
                if (state.userId) { profile.userID = state.userId; }
                // Country dialing code (e.g. "+1") and number are sent as separate fields.
                if (state.phone || state.phoneCode) { profile.phone = { code: state.phoneCode || undefined, number: state.phone || undefined }; }
                // The visitor's geographic location, sent as part of the profile.
                if (state.city || state.countryCode) { profile.location = { city: state.city || undefined, countryCode: state.countryCode || undefined }; }
                if (Object.keys(info).length) { profile.customInfo = info; }
                // Send the visitor's profile details to SalesIQ.
                ZohoSalesIQ.Visitor.updateProfile(profile);
                App.toast('Profile updated', 'success');
                App.showResult(scaffold, profile);
            }});

            // ── Registration + custom action ─────────────────────────────────
            state.visitorId = '';
            state.customActionName = '';
            const visitorIdField = App.field({ label: 'Visitor ID', placeholder: 'Unique registered-visitor id', autocapitalize: 'none', onInput: (value: string) => { state.visitorId = value; } });
            const actionNameField = App.field({ label: 'Custom action name', placeholder: 'e.g. checkout_started', autocapitalize: 'none', onInput: (value: string) => { state.customActionName = value; } });
            const performButton = App.button({ title: 'Perform custom action', variant: 'ghost', onClick: () => {
                if (!window.ZohoSalesIQ) { App.toast('SDK plugin unavailable', 'danger'); return; }
                if (!state.customActionName.trim()) { App.toast('Enter a custom action name', 'warning'); return; }
                // Fire a named custom action for this visitor.
                ZohoSalesIQ.Visitor.performCustomAction(state.customActionName.trim());
                App.toast('Custom action performed', 'success');
                App.showResult(scaffold, { action: state.customActionName.trim() });
            }});
            const registrationCard = App.card([visitorIdField, actionNameField]);

            const registerButton = App.button({ title: 'Register visitor', variant: 'secondary', onClick: () => {
                if (!window.ZohoSalesIQ) { App.toast('SDK plugin unavailable', 'danger'); return; }
                const id = (state.visitorId || state.userId).trim();
                if (!id) { App.toast('Add a visitor ID first', 'danger'); return; }
                // Register a known visitor by their unique ID.
                ZohoSalesIQ.registerVisitor(id,
                    (response) => { App.toast('Visitor registered', 'success'); App.showResult(scaffold, response || { registered: id }); },
                    (error) => { App.toast('Registration failed' + App.reason(error), 'danger'); App.showResult(scaffold, App.normalizeError(error), 'error'); });
            }});
            const unregisterButton = App.button({ title: 'Unregister', variant: 'secondary', onClick: () => {
                if (!window.ZohoSalesIQ) { App.toast('SDK plugin unavailable', 'danger'); return; }
                // Clear the currently registered visitor.
                ZohoSalesIQ.unregisterVisitor(
                    () => { App.toast('Visitor unregistered', 'success'); App.showResult(scaffold, { unregistered: true }); },
                    (error) => { App.toast('Unregister failed' + App.reason(error), 'danger'); App.showResult(scaffold, App.normalizeError(error), 'error'); });
            }});

            const scaffold = App.screen(root, {
                title: 'Visitor',
                subtitle: 'Profile, custom info, and registration'
            }, [
                App.section('Profile', [profileCard]),
                App.section('Custom info', [customCard]),
                updateButton,
                App.section('Registration', [registrationCard, performButton]),
                App.buttonRow([registerButton, unregisterButton])
            ]);
        }
    });
})(window.MQA);

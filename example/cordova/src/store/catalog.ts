/**
 * Zylker demo store — catalog data + in-memory cart. Shared by the store pages.
 *
 * This is plain demo data with no SDK calls. It exposes two things on `App`:
 *   - App.storeCatalog — the fixed list of products + past orders (read-only).
 *   - App.storeCart    — a tiny in-memory shopping cart (add/remove/clear/totals).
 */
// A single product shown on the Shop tab. Declared at the top level so the store
// pages (which are plain global scripts too) can annotate products with `Product`.
interface Product {
    id: string;
    name: string;
    price: number;
    oldPrice: number | null;
    rating: number;
    reviews: number;
    blurb: string;
    icon: string;
    tint: string;
}

// A past order (each points at a product id).
interface Order {
    id: string;
    productId: string;
    status: string;
    placed: string;
    eta: string;
}

// One entry in the cart: a product plus how many units.
interface CartItem {
    product: Product;
    qty: number;
}

(function (App) {
    'use strict';

    // The products shown on the Shop tab. Each has a price, rating, and an icon.
    const PRODUCTS: Product[] = [
        { id: 'ZY-HP1', name: 'Wireless headphones', price: 129, oldPrice: 159, rating: 4.6, reviews: 2318, blurb: 'Active noise cancellation, 30-hour battery, USB-C fast charge.', icon: 'headphones', tint: 'primary' },
        { id: 'ZY-WT2', name: 'Smart watch', price: 199, oldPrice: null, rating: 4.4, reviews: 1102, blurb: 'AMOLED display, GPS, heart-rate and SpO2 tracking, 7-day battery.', icon: 'watch', tint: 'secondary' },
        { id: 'ZY-SP3', name: 'Bluetooth speaker', price: 89, oldPrice: 99, rating: 4.7, reviews: 845, blurb: '360° sound, IP67 waterproof, 20-hour playtime.', icon: 'speaker', tint: 'accent' },
        { id: 'ZY-EB4', name: 'Wireless earbuds', price: 59, oldPrice: null, rating: 4.3, reviews: 3760, blurb: 'Compact, sweat-resistant, wireless charging case.', icon: 'headphones', tint: 'primary' },
        { id: 'ZY-PC5', name: 'Phone case', price: 19, oldPrice: null, rating: 4.1, reviews: 512, blurb: 'Shock-absorbing bumper with a matte finish.', icon: 'phone', tint: 'secondary' },
        { id: 'ZY-CM6', name: 'Action camera', price: 249, oldPrice: 279, rating: 4.5, reviews: 289, blurb: '4K60 video, stabilization, waterproof to 10m.', icon: 'camera', tint: 'accent' }
    ];

    // Sample past orders shown on the Orders tab (each points at a product id).
    const ORDERS: Order[] = [
        { id: 'A-1024', productId: 'ZY-HP1', status: 'Shipped', placed: 'Jul 3', eta: 'Arriving Jul 9' },
        { id: 'A-1009', productId: 'ZY-SP3', status: 'Delivered', placed: 'Jun 21', eta: 'Delivered Jun 25' }
    ];

    // Look up a product by its id, or return null if there's no match.
    function productById(id: string): Product | null {
        for (let i = 0; i < PRODUCTS.length; i++) { if (PRODUCTS[i].id === id) { return PRODUCTS[i]; } }
        return null;
    }

    // The cart's contents live here: an array of { product, qty } entries.
    let cartItems: CartItem[] = [];

    App.storeCatalog = { products: PRODUCTS, orders: ORDERS, productById: productById };
    App.storeCart = {
        // Every cart entry ({ product, qty }).
        items: function (): CartItem[] { return cartItems; },
        // Total number of units across all entries (used for the cart badge).
        count: function (): number { return cartItems.reduce((sum, item) => sum + item.qty, 0); },
        // Total price across all entries.
        total: function (): number { return cartItems.reduce((sum, item) => sum + item.product.price * item.qty, 0); },
        // Add one unit of a product — bump the quantity if it's already in the cart.
        add: function (product: Product): void {
            const existing = cartItems.filter((item) => item.product.id === product.id)[0];
            if (existing) { existing.qty++; } else { cartItems.push({ product: product, qty: 1 }); }
        },
        // Drop a product from the cart entirely.
        remove: function (id: string): void { cartItems = cartItems.filter((item) => item.product.id !== id); },
        // Empty the cart (e.g. after placing an order).
        clear: function (): void { cartItems = []; }
    };
})(window.MQA);

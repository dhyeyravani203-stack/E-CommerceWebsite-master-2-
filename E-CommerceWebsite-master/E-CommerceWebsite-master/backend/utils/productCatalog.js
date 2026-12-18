const fetch = require('node-fetch');

const CATALOG_URL = 'https://5d76bf96515d1a0014085cf9.mockapi.io/product';
const CACHE_TTL = 5 * 60 * 1000;
let cache = { data: null, fetchedAt: 0 };

async function getProducts() {
    if (cache.data && Date.now() - cache.fetchedAt < CACHE_TTL) {
        return cache.data;
    }

    const response = await fetch(CATALOG_URL, { timeout: 10000 });
    if (!response.ok) {
        throw new Error('Product catalog request failed with status ' + response.status);
    }

    const products = await response.json();
    if (!Array.isArray(products)) {
        throw new Error('Product catalog returned an invalid response');
    }

    cache = { data: products, fetchedAt: Date.now() };
    return products;
}

async function getProductById(productId) {
    const products = await getProducts();
    return products.find(product => String(product.id) === String(productId)) || null;
}

function getCatalogPrice(product) {
    const price = Number(product && product.price);
    if (!Number.isFinite(price) || price <= 0) {
        throw new Error('Product catalog returned an invalid price');
    }
    return price;
}

module.exports = { getProducts, getProductById, getCatalogPrice };

// content.js — renders product cards, search, filter & sort

/* ---- All products cache ---- */
var allProducts = [];

function mergeCatalog(baseProducts) {
    return Array.isArray(baseProducts) ? baseProducts.slice() : [];
}

/* ---- Current filter state ---- */
var filterState = {
    search:   '',
    category: 'all',   // all | clothing | accessories
    sort:     'default' // default | price-asc | price-desc | name-asc
};

/* ---- Wishlist helpers (backend + localStorage fallback) ---- */
var API_BASE_CONTENT = 'http://localhost:5000/api';

function getToken() { return localStorage.getItem('shoplane_token') || null; }

/* local cache so we don't re-fetch on every toggle */
var _wishlistCache = null;

function getWishlistLocal() {
    try {
        var user = (typeof Auth !== 'undefined') ? Auth.getUser() : null;
        var key  = 'shoplane_wishlist_' + (user ? user.id : 'guest');
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch(e) { return []; }
}
function saveWishlistLocal(list) {
    try {
        var user = (typeof Auth !== 'undefined') ? Auth.getUser() : null;
        var key  = 'shoplane_wishlist_' + (user ? user.id : 'guest');
        localStorage.setItem(key, JSON.stringify(list));
    } catch(e) {}
}

/* Seed cache from backend on page load */
function loadWishlistFromBackend(cb) {
    var token = getToken();
    if (!token) { _wishlistCache = getWishlistLocal(); if (cb) cb(); return; }
    var xhr = new XMLHttpRequest();
    xhr.open('GET', API_BASE_CONTENT + '/wishlist', true);
    xhr.setRequestHeader('Authorization', 'Bearer ' + token);
    xhr.onreadystatechange = function() {
        if (xhr.readyState !== 4) return;
        try {
            var data = JSON.parse(xhr.responseText);
            if (data.success) {
                _wishlistCache = (data.items || []).map(function(i) {
                    return { id: i.productId, name: i.name, brand: i.brand, price: i.price, preview: i.preview };
                });
                saveWishlistLocal(_wishlistCache);
            } else {
                _wishlistCache = getWishlistLocal();
            }
        } catch(e) { _wishlistCache = getWishlistLocal(); }
        if (cb) cb();
    };
    xhr.onerror = function() { _wishlistCache = getWishlistLocal(); if (cb) cb(); };
    xhr.send();
}

function getWishlist() {
    return _wishlistCache !== null ? _wishlistCache : getWishlistLocal();
}

function isWishlisted(id) {
    return getWishlist().some(function(p) { return String(p.id) === String(id); });
}

function toggleWishlist(product) {
    var list  = getWishlist();
    var previous = list.slice();
    var idx   = list.findIndex(function(p) { return String(p.id) === String(product.id); });
    var added = idx < 0;
    var token = getToken();

    if (added) { list.push(product); }
    else        { list.splice(idx, 1); }
    _wishlistCache = list;
    saveWishlistLocal(list);

    if (!token) return Promise.resolve(added);

    return fetch(API_BASE_CONTENT + '/wishlist' + (added ? '' : '/' + encodeURIComponent(product.id)), {
        method: added ? 'POST' : 'DELETE',
        headers: {
            Authorization: 'Bearer ' + token,
            ...(added ? { 'Content-Type': 'application/json' } : {})
        },
        ...(added ? { body: JSON.stringify({
            productId: String(product.id),
            name: product.name,
            brand: product.brand || '',
            price: Number(product.price),
            preview: product.preview || ''
        }) } : {})
    }).then(function (response) {
        return response.json().then(function (data) {
            if (!response.ok || !data.success) throw new Error(data.message || 'Wishlist update failed.');
            return added;
        });
    }).catch(function (error) {
        _wishlistCache = previous;
        saveWishlistLocal(previous);
        throw error;
    });
}

/* ---- Build a single product card ---- */
function buildCard(ob) {
    var boxDiv  = document.createElement('div');
    boxDiv.id   = 'box';
    boxDiv.setAttribute('data-id',       ob.id);
    boxDiv.setAttribute('data-name',     (ob.name || '').toLowerCase());
    boxDiv.setAttribute('data-brand',    (ob.brand || '').toLowerCase());
    boxDiv.setAttribute('data-price',    ob.price || 0);
    boxDiv.setAttribute('data-category', ob.isAccessory ? 'accessories' : 'clothing');

    var wishlisted = isWishlisted(ob.id);

    boxDiv.innerHTML =
        '<a href="contentDetails.html?' + ob.id + '">' +
            '<img src="' + ob.preview + '" alt="' + ob.name + '" loading="lazy">' +
            '<div id="details">' +
                '<h3>' + ob.name + '</h3>' +
                '<h4>' + ob.brand + '</h4>' +
                '<h2>₹' + ob.price + '</h2>' +
            '</div>' +
        '</a>' +
        '<button class="wl-btn' + (wishlisted ? ' wishlisted' : '') + '" ' +
            'title="' + (wishlisted ? 'Remove from wishlist' : 'Add to wishlist') + '" ' +
            'data-id="' + ob.id + '">' +
            '<i class="fa-' + (wishlisted ? 'solid' : 'regular') + ' fa-heart"></i>' +
        '</button>';

    /* Wishlist toggle */
    var wlBtn = boxDiv.querySelector('.wl-btn');
    wlBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        wlBtn.disabled = true;
        toggleWishlist(ob).then(function (added) {
            wlBtn.classList.toggle('wishlisted', added);
            wlBtn.title = added ? 'Remove from wishlist' : 'Add to wishlist';
            wlBtn.innerHTML = '<i class="fa-' + (added ? 'solid' : 'regular') + ' fa-heart"></i>';
            showToast(added ? '❤️ Added to wishlist' : 'Removed from wishlist');
        }).catch(function (error) {
            showToast(error.message || 'Could not update wishlist.');
        }).then(function () {
            wlBtn.disabled = false;
        });
    });

    return boxDiv;
}

/* ---- Toast notification ---- */
function showToast(msg) {
    var t = document.getElementById('contentToast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(function() { t.classList.remove('show'); }, 2500);
}

/* ---- Render filtered products ---- */
function renderProducts() {
    var search   = filterState.search.toLowerCase().trim();
    var category = filterState.category;
    var sort     = filterState.sort;

    var filtered = allProducts.filter(function(p) {
        var matchSearch = !search ||
            (p.name  || '').toLowerCase().includes(search) ||
            (p.brand || '').toLowerCase().includes(search);
        var matchCategory =
            category === 'all' ||
            (category === 'clothing'    && !p.isAccessory) ||
            (category === 'accessories' &&  p.isAccessory);
        return matchSearch && matchCategory;
    });

    /* Sort */
    filtered.sort(function(a, b) {
        if (sort === 'price-asc')  return Number(a.price) - Number(b.price);
        if (sort === 'price-desc') return Number(b.price) - Number(a.price);
        if (sort === 'name-asc')   return (a.name || '').localeCompare(b.name || '');
        return 0;
    });

    var clothing    = filtered.filter(function(p) { return !p.isAccessory; });
    var accessories = filtered.filter(function(p) { return  p.isAccessory; });

    var containerC = document.getElementById('containerClothing');
    var containerA = document.getElementById('containerAccessories');
    var noResults  = document.getElementById('noResults');

    if (containerC) containerC.innerHTML = '';
    if (containerA) containerA.innerHTML = '';

    if (filtered.length === 0) {
        if (noResults) noResults.style.display = 'block';
        return;
    }
    if (noResults) noResults.style.display = 'none';

    clothing.forEach(function(p) {
        if (containerC) containerC.appendChild(buildCard(p));
    });
    accessories.forEach(function(p) {
        if (containerA) containerA.appendChild(buildCard(p));
    });

    /* Hide section headings if empty */
    var h1s = document.querySelectorAll('#mainContainer > h1');
    if (h1s[0]) h1s[0].style.display = clothing.length    ? '' : 'none';
    if (h1s[1]) h1s[1].style.display = accessories.length ? '' : 'none';

    /* Update result count */
    var countEl = document.getElementById('filterResultCount');
    if (countEl) countEl.textContent = filtered.length + ' product' + (filtered.length !== 1 ? 's' : '') + ' found';
}

/* ---- Update cart badge ---- */
function updateBadge() {
    if (document.cookie.indexOf(',counter=') >= 0) {
        var counter = parseInt(document.cookie.split(',')[1].split('=')[1], 10) || 0;
        var badge = document.getElementById('badge');
        if (badge) {
            badge.innerHTML = counter;
            badge.style.display = counter > 0 ? '' : 'none';
        }
    }
}

/* ---- Wire up search in header ---- */
function wireHeaderSearch() {
    var input = document.getElementById('input');
    if (!input) { setTimeout(wireHeaderSearch, 200); return; }
    input.addEventListener('input', function() {
        filterState.search = this.value;
        renderProducts();
    });
    input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') { filterState.search = this.value; renderProducts(); }
    });
}

/* ---- Wait for containers ---- */
var containerClothing    = document.getElementById('containerClothing');
var containerAccessories = document.getElementById('containerAccessories');

function waitForContainers(cb, attemptsLeft) {
    containerClothing    = document.getElementById('containerClothing');
    containerAccessories = document.getElementById('containerAccessories');
    if (containerClothing && containerAccessories) { cb(); }
    else if (attemptsLeft > 0) {
        setTimeout(function() { waitForContainers(cb, attemptsLeft - 1); }, 100);
    } else {
        var content = document.getElementById('content');
        if (content) {
            content.innerHTML = '<p role="alert" style="margin:24px auto;padding:16px;width:90%;max-width:900px;background:#fff3f3;color:#8b1e1e;border-radius:6px;">' +
                'The shop content did not load. Confirm Live Server is serving the project folder, then refresh the page.' +
                '</p>';
        }
    }
}

function wireCatalogControls() {
    var catBtns = document.querySelectorAll('.filter-cat-btn');
    catBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            catBtns.forEach(function(b) { b.classList.remove('active'); });
            btn.classList.add('active');
            filterState.category = btn.getAttribute('data-cat');
            renderProducts();
        });
    });

    var sortSel = document.getElementById('filterSort');
    if (sortSel) {
        sortSel.addEventListener('change', function() {
            filterState.sort = this.value;
            renderProducts();
        });
    }

    var searchBar = document.getElementById('filterSearch');
    if (searchBar) {
        searchBar.addEventListener('input', function() {
            filterState.search = this.value;
            var headerInput = document.getElementById('input');
            if (headerInput) headerInput.value = this.value;
            renderProducts();
        });
    }

    var clearBtn = document.getElementById('filterClear');
    if (clearBtn) {
        clearBtn.addEventListener('click', function() {
            filterState = { search: '', category: 'all', sort: 'default' };
            if (sortSel) sortSel.value = 'default';
            var headerInput = document.getElementById('input');
            if (headerInput) headerInput.value = '';
            catBtns.forEach(function(b) { b.classList.remove('active'); });
            var allBtn = document.querySelector('.filter-cat-btn[data-cat="all"]');
            if (allBtn) allBtn.classList.add('active');
            renderProducts();
        });
    }
}

function displayCatalog(products) {
    if (!Array.isArray(products) || products.length === 0) {
        throw new Error('The product catalog is empty or invalid.');
    }
    allProducts = mergeCatalog(products);
    try { sessionStorage.setItem('shoplane_products_cache', JSON.stringify(allProducts)); } catch(e) {}
    renderProducts();
    wireCatalogControls();
}

function loadLocalCatalog() {
    fetch('data/products.json')
        .then(function(response) {
            if (!response.ok) throw new Error('Local catalog request failed with status ' + response.status);
            return response.json();
        })
        .then(displayCatalog)
        .catch(function(error) {
            console.error('Could not load the local product catalog.', error);
            showCatalogError();
        });
}

waitForContainers(function() {
    updateBadge();
    wireHeaderSearch();

    /* Load products locally so a slow or unavailable API cannot block the shop. */
    loadWishlistFromBackend(function() {
        renderProducts();
    });
    loadLocalCatalog();
}, 50); // end waitForContainers

function showCatalogError() {
    var noResults = document.getElementById('noResults');
    if (noResults) {
        noResults.style.display = 'block';
        noResults.innerHTML = '<h3>Could not load products</h3><p>Check your connection and confirm that data/products.json is available, then refresh the page.</p>';
    }
    var resultCount = document.getElementById('filterResultCount');
    if (resultCount) resultCount.textContent = '';
}

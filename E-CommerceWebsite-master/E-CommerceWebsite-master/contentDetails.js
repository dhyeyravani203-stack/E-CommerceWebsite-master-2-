/* ============================================================
   SHOPLANE — Product Details Page
   ============================================================ */

var API_BASE = 'http://localhost:5000/api';
var MOCKAPI = 'https://5d76bf96515d1a0014085cf9.mockapi.io/product';

function getToken() {
    return localStorage.getItem('shoplane_token') || null;
}

function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem('shoplane_session') || 'null');
    } catch (e) {
        return null;
    }
}

function getWishlistKey() {
    var user = typeof Auth !== 'undefined' && Auth && Auth.getUser ? Auth.getUser() : getCurrentUser();
    return 'shoplane_wishlist_' + (user && user.id ? user.id : 'guest');
}

function getWishlistLocal() {
    try {
        return JSON.parse(localStorage.getItem(getWishlistKey()) || '[]');
    } catch (e) {
        return [];
    }
}

function saveWishlistLocal(list) {
    localStorage.setItem(getWishlistKey(), JSON.stringify(list || []));
}

function isWishlisted(id) {
    return getWishlistLocal().some(function (p) { return String(p.id) === String(id); });
}

function showToast(msg, type) {
    var el = document.getElementById('pdToast');
    if (!el) return;
    el.innerHTML = '<i class="fas fa-' + (type === 'success' ? 'circle-check' : type === 'error' ? 'circle-xmark' : 'circle-info') + '"></i> ' + msg;
    el.className = 'pd-toast ' + (type || '');
    clearTimeout(el._t);
    el.classList.add('show');
    el._t = setTimeout(function () { el.classList.remove('show'); }, 2800);
}

function getProductIdFromUrl() {
    var params = new URLSearchParams(window.location.search);
    return params.get('id') || params.get('productId') || (window.location.search || '').replace(/^\?/, '').trim();
}

function buildRelatedCards(list, selectedProductId) {
    if (!list || !list.length) {
        return '<div class="pd-empty">No related products found.</div>';
    }

    return list.filter(function (p) {
        return String(p.id) !== String(selectedProductId);
    }).slice(0, 4).map(function (p) {
        var price = Number(p.price) || 0;
        return '<a class="pd-rel-card" href="contentDetails.html?id=' + encodeURIComponent(p.id) + '">' +
            '<img class="pd-rel-img" src="' + (p.preview || '') + '" alt="' + (p.name || 'Product') + '" loading="lazy">' +
            '<div class="pd-rel-info">' +
                '<div class="pd-rel-name">' + (p.name || 'Product') + '</div>' +
                '<div class="pd-rel-brand">' + (p.brand || '') + '</div>' +
                '<div class="pd-rel-price">₹' + price.toLocaleString('en-IN') + '</div>' +
            '</div>' +
        '</a>';
    }).join('');
}

function renderProduct(product) {
    if (!product) {
        document.getElementById('containerProduct').innerHTML = '<div style="text-align:center;padding:100px 20px;">' +
            '<i class="fas fa-box-open" style="font-size:60px;color:#ddd;"></i>' +
            '<h2 style="font-weight:300;margin:20px 0 10px;">Product not found</h2>' +
            '<a href="index.html" style="color:#037a7a;">← Back to shop</a>' +
            '</div>';
        return;
    }

    var id = String(product.id);
    var name = product.name || 'Product';
    var brand = product.brand || 'ShopLane';
    var price = Number(product.price) || 0;
    var preview = product.preview || '';
    var photos = Array.isArray(product.photos) ? product.photos : [];
    var description = product.description || 'No product description is available.';
    var category = product.isAccessory ? 'Accessories' : 'Clothing';
    var wishlistActive = isWishlisted(id);
    var sizes = Array.isArray(product.sizes) && product.sizes.length
        ? product.sizes
        : (product.isAccessory ? ['One Size'] : ['XS', 'S', 'M', 'L', 'XL', 'XXL']);
    var selectedSize = sizes[1] || sizes[0];
    var qty = 1;
    var maxQuantity = 99;

    document.getElementById('containerProduct').innerHTML =
        '<div class="pd-breadcrumb">' +
            '<a href="index.html"><i class="fas fa-home"></i> Home</a>' +
            '<i class="fas fa-chevron-right"></i>' +
            '<a href="index.html#containerClothing">' + category + '</a>' +
            '<i class="fas fa-chevron-right"></i>' +
            '<span>' + name + '</span>' +
        '</div>' +
        '<div id="containerD">' +
            '<div class="pd-image-panel">' +
                '<div class="pd-main-img-wrap">' +
                    '<div class="pd-badge new">New</div>' +
                    '<img id="pdMainImg" src="' + preview + '" alt="' + name + '">' +
                '</div>' +
                '<div class="pd-thumbs" id="pdThumbs"></div>' +
                '<div class="pd-share">' +
                    '<span>Share:</span>' +
                    '<button class="pd-share-btn" id="pdShareWA" title="WhatsApp"><i class="fab fa-whatsapp"></i></button>' +
                    '<button class="pd-share-btn" id="pdCopyLink" title="Copy link"><i class="fas fa-link"></i></button>' +
                    '<button class="pd-share-btn" id="pdShareTW" title="Twitter"><i class="fab fa-twitter"></i></button>' +
                '</div>' +
            '</div>' +
            '<div id="productDetails">' +
                '<div class="pd-brand">' + brand + '</div>' +
                '<div class="pd-title">' + name + '</div>' +
                '<div class="pd-rating-row">' +
                    '<span class="pd-rating-count">No verified ratings yet</span>' +
                '</div>' +
                '<div class="pd-price-row">' +
                    '<span class="pd-price">₹' + price.toLocaleString('en-IN') + '</span>' +
                '</div>' +
                '<div class="pd-availability">Demo catalog: stock availability is not verified.</div>' +
                '<hr class="pd-divider">' +
                '<div class="pd-section-label">' +
                    '<i class="fas fa-ruler-horizontal" style="color:#037a7a"></i> Select Size ' +
                    '<span style="margin-left:auto;color:#888">Size guide unavailable</span>' +
                '</div>' +
                '<div class="pd-sizes" id="pdSizes"></div>' +
                '<div class="pd-section-label"><i class="fas fa-cubes" style="color:#037a7a"></i> Quantity</div>' +
                '<div class="pd-qty-wrap">' +
                    '<div class="pd-qty-ctrl">' +
                        '<button class="pd-qty-btn" id="pdQtyMinus">−</button>' +
                        '<input class="pd-qty-val" id="pdQtyVal" type="text" value="1" readonly>' +
                        '<button class="pd-qty-btn" id="pdQtyPlus">+</button>' +
                    '</div>' +
                    '<span style="font-size:13px;color:#888;"><span data-i18n="product.maxQuantity">Maximum per item: </span>' + maxQuantity + ' <span data-i18n="product.inventoryNotTracked">(inventory not tracked)</span></span>' +
                '</div>' +
                '<div class="pd-cta">' +
                    '<button class="pd-btn-cart" id="pdAddCart"><i class="fas fa-shopping-cart"></i> Add to Cart</button>' +
                    '<button class="pd-btn-wish' + (wishlistActive ? ' active' : '') + '" id="pdWishBtn" title="Wishlist">' +
                        '<i class="fa-' + (wishlistActive ? 'solid' : 'regular') + ' fa-heart"></i>' +
                    '</button>' +
                    '<button class="pd-btn-buy" id="pdBuyNow"><i class="fas fa-bolt"></i> Buy Now</button>' +
                '</div>' +
                '<div class="pd-delivery-strip">' +
                    '<div class="pd-deliv-item"><i class="fas fa-truck-fast"></i><strong>Delivery</strong><span>Coverage and charges not verified</span></div>' +
                    '<div class="pd-deliv-item"><i class="fas fa-rotate-left"></i><strong>Returns</strong><span>Policy not configured</span></div>' +
                    '<div class="pd-deliv-item"><i class="fas fa-shield-halved"></i><strong>Payment</strong><span>Cash on delivery only</span></div>' +
                '</div>' +
                '<div class="pd-section-label"><i class="fas fa-location-dot" style="color:#037a7a"></i> Delivery Availability</div>' +
                '<div class="pd-pincode-wrap">' +
                    '<input class="pd-pincode-input" id="pdPincodeInput" placeholder="Pincode checking unavailable" maxlength="6" inputmode="numeric" disabled>' +
                    '<button class="pd-pincode-btn" id="pdPincodeBtn" disabled>Unavailable</button>' +
                '</div>' +
                '<div class="pd-pincode-result" id="pdPincodeResult">Delivery serviceability cannot be checked in this demo.</div>' +
            '</div>' +
        '</div>' +
        '<div class="pd-bottom-reviews">' +
            '<div class="pd-bottom-header">' +
                '<div>' +
                    '<span class="pd-inline-badge">Reviews</span>' +
                    '<h3>Customer Reviews</h3>' +
                '</div>' +
                '<div class="pd-inline-rating">No verified reviews</div>' +
            '</div>' +
            '<div class="pd-bottom-review-grid" id="pdBottomReviews"></div>' +
        '</div>' +
        '<div class="pd-tabs-section">' +
            '<div class="pd-tabs">' +
                '<button class="pd-tab active" data-tab="description">Description</button>' +
                '<button class="pd-tab" data-tab="specs">Specifications</button>' +
                '<button class="pd-tab" data-tab="reviews">Reviews</button>' +
                '<button class="pd-tab" data-tab="related">Related Products</button>' +
            '</div>' +
            '<div class="pd-tab-panel active" id="tab-description">' +
                '<p class="pd-desc-text">' + description + '</p>' +
            '</div>' +
            '<div class="pd-tab-panel" id="tab-specs">' +
                '<table class="pd-spec-table">' +
                    '<tr><td>Brand</td><td>' + brand + '</td></tr>' +
                    '<tr><td>Category</td><td>' + category + '</td></tr>' +
                    '<tr><td>Material</td><td>' + (product.material || 'Not provided') + '</td></tr>' +
                    '<tr><td>Fit Type</td><td>' + (product.fit || 'Not provided') + '</td></tr>' +
                    '<tr><td>Care Instructions</td><td>' + (product.careInstructions || 'Not provided') + '</td></tr>' +
                    '<tr><td>Country of Origin</td><td>' + (product.countryOfOrigin || 'Not provided') + '</td></tr>' +
                    '<tr><td>Size options</td><td>' + (Array.isArray(product.sizes) ? product.sizes.join(', ') : 'Sample options only; availability not verified') + '</td></tr>' +
                '</table>' +
            '</div>' +
            '<div class="pd-tab-panel" id="tab-reviews">' +
                '<div class="pd-reviews-summary">' +
                    '<div class="pd-big-rating">' +
                        '<div class="pd-big-count">No verified reviews are available.</div>' +
                    '</div>' +
                '</div>' +
            '</div>' +
            '<div class="pd-tab-panel" id="tab-related">' +
                '<div class="pd-related-grid" id="pdRelatedGrid">Loading related products…</div>' +
            '</div>' +
        '</div>';

    var thumbs = [preview].concat(photos);
    var thumbsEl = document.getElementById('pdThumbs');
    thumbs.forEach(function (src, index) {
        if (!src) return;
        var div = document.createElement('div');
        div.className = 'pd-thumb' + (index === 0 ? ' active' : '');
        div.innerHTML = '<img src="' + src + '" alt="view ' + (index + 1) + '">';
        div.addEventListener('click', function () {
            document.getElementById('pdMainImg').src = src;
            document.querySelectorAll('.pd-thumb').forEach(function (t) { t.classList.remove('active'); });
            div.classList.add('active');
        });
        thumbsEl.appendChild(div);
    });

    var reviewBottom = document.getElementById('pdBottomReviews');
    if (reviewBottom) {
        reviewBottom.textContent = 'No verified reviews are available.';
    }

    var sizesEl = document.getElementById('pdSizes');
    sizes.forEach(function (sz) {
        var btn = document.createElement('button');
        btn.className = 'pd-size-btn' + (sz === selectedSize ? ' active' : '');
        btn.textContent = sz;
        btn.addEventListener('click', function () {
            document.querySelectorAll('.pd-size-btn').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            selectedSize = sz;
        });
        sizesEl.appendChild(btn);
    });

    document.getElementById('pdQtyMinus').addEventListener('click', function () {
        if (qty > 1) {
            qty--;
            document.getElementById('pdQtyVal').value = qty;
        }
    });

    document.getElementById('pdQtyPlus').addEventListener('click', function () {
        if (qty < maxQuantity) {
            qty++;
            document.getElementById('pdQtyVal').value = qty;
        } else {
            showToast('Maximum quantity is ' + maxQuantity + '.', 'error');
        }
    });

    document.getElementById('pdAddCart').addEventListener('click', function () {
        addToCart(product, qty, selectedSize);
    });

    document.getElementById('pdBuyNow').addEventListener('click', function () {
        addToCart(product, qty, selectedSize).then(function (added) {
            if (added) window.location.href = 'checkout.html';
        });
    });

    var wishBtn = document.getElementById('pdWishBtn');
    wishBtn.addEventListener('click', function () {
        var list = getWishlistLocal();
        var previous = list.slice();
        var foundIndex = list.findIndex(function (p) { return String(p.id) === String(id); });
        var added = foundIndex === -1;

        if (added) {
            list.push({ id: id, name: name, brand: brand, price: price, preview: preview });
        } else {
            list.splice(foundIndex, 1);
        }

        saveWishlistLocal(list);
        wishBtn.disabled = true;

        var token = getToken();
        var request = token
            ? fetch(API_BASE + '/wishlist' + (added ? '' : '/' + encodeURIComponent(id)), {
                method: added ? 'POST' : 'DELETE',
                headers: {
                    Authorization: 'Bearer ' + token,
                    ...(added ? { 'Content-Type': 'application/json' } : {})
                },
                ...(added ? { body: JSON.stringify({ productId: id, name: name, brand: brand, price: price, preview: preview }) } : {})
            }).then(function (response) {
                return response.json().then(function (data) {
                    if (!response.ok || !data.success) throw new Error(data.message || 'Wishlist update failed.');
                });
            })
            : Promise.resolve();

        request.then(function () {
            wishBtn.className = 'pd-btn-wish' + (added ? ' active' : '');
            wishBtn.innerHTML = '<i class="fa-' + (added ? 'solid' : 'regular') + ' fa-heart"></i>';
            showToast(added ? '❤️ Added to wishlist!' : 'Removed from wishlist', added ? 'success' : 'info');
        }).catch(function (error) {
            saveWishlistLocal(previous);
            wishBtn.className = 'pd-btn-wish' + (isWishlisted(id) ? ' active' : '');
            wishBtn.innerHTML = '<i class="fa-' + (isWishlisted(id) ? 'solid' : 'regular') + ' fa-heart"></i>';
            showToast(error.message || 'Could not update wishlist.', 'error');
        }).then(function () {
            wishBtn.disabled = false;
        });
    });

    document.getElementById('pdCopyLink').addEventListener('click', function () {
        if (!navigator.clipboard) {
            showToast('Clipboard access is not available in this browser.', 'error');
            return;
        }
        navigator.clipboard.writeText(window.location.href).then(function () {
            showToast('Link copied!', 'success');
        }).catch(function () {
            showToast('Could not copy the link.', 'error');
        });
    });

    document.getElementById('pdShareWA').addEventListener('click', function () {
        window.open('https://wa.me/?text=' + encodeURIComponent('Check out ' + name + ' on ShopLane! ' + window.location.href), '_blank');
    });

    document.getElementById('pdShareTW').addEventListener('click', function () {
        window.open('https://twitter.com/intent/tweet?text=' + encodeURIComponent('Check out ' + name + ' on ShopLane!') + '&url=' + encodeURIComponent(window.location.href), '_blank');
    });

    document.querySelectorAll('.pd-tab').forEach(function (tab) {
        tab.addEventListener('click', function () {
            document.querySelectorAll('.pd-tab').forEach(function (t) { t.classList.remove('active'); });
            document.querySelectorAll('.pd-tab-panel').forEach(function (p) { p.classList.remove('active'); });
            tab.classList.add('active');
            var panel = document.getElementById('tab-' + tab.getAttribute('data-tab'));
            if (panel) panel.classList.add('active');

            if (tab.getAttribute('data-tab') === 'related') {
                var grid = document.getElementById('pdRelatedGrid');
                if (grid && !grid.dataset.loaded) {
                    grid.dataset.loaded = '1';
                    fetch(MOCKAPI)
                        .then(function (res) { return res.json(); })
                        .then(function (all) { grid.innerHTML = buildRelatedCards(all, id); })
                        .catch(function () { grid.innerHTML = '<div class="pd-empty">Unable to load related products.</div>'; });
                }
            }
        });
    });
}

function addToCart(product, quantity, size) {
    var qty = Number(quantity) || 1;
    var token = getToken();

    if (token) {
        return fetch(API_BASE + '/cart', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + token
            },
            body: JSON.stringify({
                productId: String(product.id),
                name: product.name,
                brand: product.brand || '',
                price: Number(product.price),
                preview: product.preview || '',
                size: size || '',
                quantity: qty
            })
        }).then(function (response) {
            return response.json().then(function (data) {
                if (response.status === 401 && window.Auth) Auth.handleUnauthorized();
                if (!response.ok || !data.success) throw new Error(data.message || 'Could not add item to cart.');
                return data;
            });
        }).then(function (data) {
            var total = (data.items || []).reduce(function (sum, item) { return sum + item.qty; }, 0);
            var badge = document.getElementById('badge');
            if (badge) {
                badge.textContent = total;
                badge.style.display = total > 0 ? '' : 'none';
            }
            showToast('🛒 Added to cart!', 'success');
            return true;
        }).catch(function (error) {
            showToast(error.message || 'Could not add item to cart.', 'error');
            return false;
        });
    } else {
        var guestItems;
        try {
            guestItems = JSON.parse(localStorage.getItem('shoplane_guest_cart') || '[]');
            if (!Array.isArray(guestItems)) guestItems = [];
        } catch (error) {
            guestItems = [];
        }

        var existingItem = guestItems.find(function (item) {
            return String(item.productId) === String(product.id) && String(item.size || '') === String(size || '');
        });
        if (existingItem) existingItem.qty += qty;
        else guestItems.push({
            productId: String(product.id),
            size: size || '',
            name: product.name,
            brand: product.brand || '',
            price: Number(product.price),
            preview: product.preview || '',
            qty: qty
        });
        try {
            localStorage.setItem('shoplane_guest_cart', JSON.stringify(guestItems));
        } catch (error) {
            showToast('Could not save your cart in this browser.', 'error');
            return Promise.resolve(false);
        }

        var legacyCookie = document.cookie.split(';').map(function (item) { return item.trim(); })
            .find(function (item) { return item.indexOf('orderId=') === 0; });
        var legacyValue = legacyCookie ? legacyCookie.slice(legacyCookie.indexOf('=') + 1) : '0';
        var legacyPart = legacyValue.split(',counter=')[0];
        var legacyIds = legacyPart === '0' ? [] : legacyPart.split(/\s+/).filter(Boolean);
        var cartIds = [];
        guestItems.forEach(function (item) {
            for (var i = 0; i < item.qty; i++) cartIds.push(item.productId);
        });
        var legacyCount = {};
        legacyIds.forEach(function (id) { legacyCount[id] = (legacyCount[id] || 0) + 1; });
        guestItems.forEach(function (item) {
            var count = Math.min(legacyCount[item.productId] || 0, item.qty);
            legacyCount[item.productId] -= count;
        });
        Object.keys(legacyCount).forEach(function (id) {
            for (var i = 0; i < legacyCount[id]; i++) cartIds.push(id);
        });
        document.cookie = 'orderId=' + (cartIds.length ? cartIds.join(' ') : '0') + ',counter=' + cartIds.length + '; path=/';
    }

    var badge = document.getElementById('badge');
    if (badge) {
        badge.textContent = cartIds.length;
        badge.style.display = cartIds.length > 0 ? '' : 'none';
    }
    showToast('🛒 Added to cart!', 'success');
    return Promise.resolve(true);
}

function loadProduct() {
    var productId = getProductIdFromUrl();
    if (!productId) {
        document.getElementById('containerProduct').innerHTML = '<div style="text-align:center;padding:100px 20px;">' +
            '<i class="fas fa-exclamation-circle" style="font-size:60px;color:#ddd;"></i>' +
            '<h2 style="font-weight:300;margin:20px 0 10px;">Product not found</h2>' +
            '<a href="index.html" style="color:#037a7a;">← Back to shop</a>' +
            '</div>';
        return;
    }

    var cache = null;
    try {
        cache = sessionStorage.getItem('shoplane_products_cache');
    } catch (e) {}

    if (cache) {
        try {
            var products = JSON.parse(cache);
            var match = products.find(function (p) { return String(p.id) === String(productId); });
            if (match) {
                renderProduct(match);
                return;
            }
        } catch (e) {}
    }

    fetch(MOCKAPI + '/' + productId)
        .then(function (res) {
            if (!res.ok) throw new Error('Product not found');
            return res.json();
        })
        .then(function (product) {
            renderProduct(product);
        })
        .catch(function () {
            fetch('data/products.json')
                .then(function (res) {
                    if (!res.ok) throw new Error('Local catalog request failed with status ' + res.status);
                    return res.json();
                })
                .then(function (products) {
                    var product = Array.isArray(products)
                        ? products.find(function (item) { return String(item.id) === String(productId); })
                        : null;
                    renderProduct(product);
                })
                .catch(function (error) {
                    console.error('Could not load product details.', error);
                    document.getElementById('containerProduct').innerHTML = '<div role="alert" style="text-align:center;padding:100px 20px;">' +
                        '<i class="fas fa-box-open" style="font-size:60px;color:#ddd;"></i>' +
                        '<h2 style="font-weight:300;margin:20px 0 10px;">Could not load this product</h2>' +
                        '<p style="margin-bottom:20px;color:#666;">Please check your connection and try again.</p>' +
                        '<a href="index.html" style="color:#037a7a;">Back to shop</a>' +
                        '</div>';
                });
        });
}

loadProduct();

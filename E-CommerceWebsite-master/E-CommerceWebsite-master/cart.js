// cart.js — renders cart items with quantity +/- controls

/* ---- Cookie helpers ---- */
function getCartCookie() {
    var raw = document.cookie.split(';').map(function(c){ return c.trim(); });
    var entry = raw.find(function(c){ return c.startsWith('orderId='); });
    if (!entry) return { items: [], count: 0 };
    var val = entry.split('=').slice(1).join('=');
    var ci  = val.indexOf(',counter=');
    var orderPart   = ci >= 0 ? val.slice(0, ci).trim() : val.trim();
    var counterPart = ci >= 0 ? val.slice(ci + 9).trim() : '0';
    var items = orderPart === '0' ? [] : orderPart.split(/\s+/).filter(Boolean);
    return { items: items, count: Number(counterPart) || items.length };
}

function saveCartCookie(items) {
    var str = items.length ? items.join(' ') : '0';
    document.cookie = 'orderId=' + str + ',counter=' + items.length + '; path=/';
}

function updateBadge(count) {
    var badge = document.getElementById('badge');
    if (!badge) return;
    badge.innerHTML = count;
    badge.style.display = count > 0 ? '' : 'none';
}

/* ---- Build cart from item array & product map ---- */
function renderCart(itemIds, productMap) {
    var cartContainer = document.getElementById('cartContainer');
    cartContainer.innerHTML = '';

    if (itemIds.length === 0) {
        cartContainer.innerHTML =
            '<div style="text-align:center;padding:60px 20px;">' +
            '<i class="fa-solid fa-cart-shopping" style="font-size:70px;color:#ccc;"></i>' +
            '<h2 style="margin:20px 0 10px;font-weight:300;">Your cart is empty</h2>' +
            '<p style="color:#888;margin-bottom:30px;">Looks like you haven\'t added anything yet.</p>' +
            '<a href="index.html" style="background:rgb(3,122,122);color:#fff;padding:14px 30px;border-radius:8px;text-decoration:none;font-size:16px;">Continue Shopping</a>' +
            '</div>';
        document.getElementById('totalItem').innerHTML = 'Total Items: 0';
        return;
    }

    /* Group items by id */
    var groups = {};
    var order  = [];
    itemIds.forEach(function(id) {
        if (!groups[id]) { groups[id] = 0; order.push(id); }
        groups[id]++;
    });

    var totalAmount = 0;
    var boxContainer  = document.createElement('div');
    boxContainer.id   = 'boxContainer';
    var totalContainer = document.createElement('div');
    totalContainer.id  = 'totalContainer';

    order.forEach(function(id) {
        var qty = groups[id];
        var p   = productMap[id];
        if (!p) return;
        totalAmount += Number(p.price) * qty;

        var box = document.createElement('div');
        box.id  = 'box';
        box.setAttribute('data-id', id);
        box.innerHTML =
            '<img src="' + p.preview + '" alt="' + p.name + '">' +
            '<div class="cart-item-details">' +
                '<h3>' + p.name + '</h3>' +
                '<h4>' + p.brand + '</h4>' +
                '<h4 class="cart-price">₹' + p.price + '</h4>' +
            '</div>' +
            '<div class="qty-controls">' +
                '<button class="qty-btn qty-minus" data-id="' + id + '">−</button>' +
                '<span class="qty-value">' + qty + '</span>' +
                '<button class="qty-btn qty-plus"  data-id="' + id + '">+</button>' +
            '</div>' +
            '<div class="cart-item-total">₹' + (Number(p.price) * qty) + '</div>' +
            '<button class="cart-remove-btn" data-id="' + id + '" title="Remove">' +
                '<i class="fas fa-trash"></i>' +
            '</button>';

        boxContainer.appendChild(box);
    });

    /* Summary */
    totalContainer.innerHTML =
        '<h2>PRICE DETAILS</h2>' +
        '<h4><span>Total Amount</span><span>₹' + totalAmount + '</span></h4>' +
        '<h4><span>Delivery</span><span>To be confirmed</span></h4>' +
        '<h3 id="grandTotal"><span>Items total</span><span>₹' + totalAmount + '</span></h3>' +
        '<button id="placeOrderBtn"><a href="checkout.html">Place Order</a></button>';

    cartContainer.appendChild(boxContainer);
    cartContainer.appendChild(totalContainer);

    var totalCount = itemIds.length;
    document.getElementById('totalItem').innerHTML = 'Total Items: ' + totalCount;
    updateBadge(totalCount);

    /* ---- Quantity & remove handlers ---- */
    function recalc() {
        var newItems = [];
        var newTotal = 0;
        order.forEach(function(id) {
            if (groups[id] > 0) {
                for (var i = 0; i < groups[id]; i++) newItems.push(id);
                newTotal += Number(productMap[id].price) * groups[id];
            }
        });
        saveCartCookie(newItems);
        updateBadge(newItems.length);
        document.getElementById('totalItem').innerHTML = 'Total Items: ' + newItems.length;

        /* Update displayed totals */
        var gt = document.getElementById('grandTotal');
        if (gt) gt.innerHTML = '<span>Total</span><span>₹' + newTotal + '</span>';
        var amtEl = totalContainer.querySelector('h4');
        if (amtEl) amtEl.innerHTML = '<span>Total Amount</span><span>₹' + newTotal + '</span>';

        /* If cart empty after removal, re-render */
        if (newItems.length === 0) { renderCart([], productMap); }
    }

    cartContainer.addEventListener('click', function(e) {
        var btn = e.target.closest('.qty-minus, .qty-plus, .cart-remove-btn');
        if (!btn) return;

        var id  = btn.getAttribute('data-id');
        var box = cartContainer.querySelector('[data-id="' + id + '"].card-box, #box[data-id="' + id + '"]') ||
                  btn.closest('#box[data-id="' + id + '"]') ||
                  btn.closest('[data-id="' + id + '"]');

        if (btn.classList.contains('cart-remove-btn')) {
            groups[id] = 0;
            if (box) box.remove();
            order = order.filter(function(x) { return x !== id; });
        } else if (btn.classList.contains('qty-minus')) {
            if (groups[id] > 1) {
                groups[id]--;
            } else {
                groups[id] = 0;
                if (box) box.remove();
                order = order.filter(function(x) { return x !== id; });
            }
        } else if (btn.classList.contains('qty-plus')) {
            groups[id]++;
        }

        /* Update qty display */
        if (groups[id] > 0 && box) {
            var qv = box.querySelector('.qty-value');
            if (qv) qv.textContent = groups[id];
            var itemTotalEl = box.querySelector('.cart-item-total');
            if (itemTotalEl) itemTotalEl.textContent = '₹' + (Number(productMap[id].price) * groups[id]);
        }

        recalc();
    });
}

function showCartError(message) {
    var container = document.getElementById('cartContainer');
    var error = document.getElementById('cartError');
    if (!error) {
        error = document.createElement('p');
        error.id = 'cartError';
        error.setAttribute('role', 'alert');
        error.style.cssText = 'color:#c0392b;text-align:center;padding:12px;';
        container.prepend(error);
    }
    error.textContent = message;
}

function renderLineCart(items, mode, token) {
    var cartContainer = document.getElementById('cartContainer');
    cartContainer.innerHTML = '';
    var validItems = items.filter(function (item) { return Number(item.qty) > 0; });
    var count = validItems.reduce(function (sum, item) { return sum + Number(item.qty); }, 0);
    updateBadge(count);
    document.getElementById('totalItem').textContent = 'Total Items: ' + count;

    if (!validItems.length) {
        renderCart([], {});
        updateBadge(0);
        return;
    }

    var boxContainer = document.createElement('div');
    boxContainer.id = 'boxContainer';
    var totalContainer = document.createElement('div');
    totalContainer.id = 'totalContainer';
    var total = 0;

    validItems.forEach(function (item) {
        var lineTotal = Number(item.price) * Number(item.qty);
        total += lineTotal;
        var box = document.createElement('div');
        box.id = 'box';
        box.innerHTML =
            '<img src="' + item.preview + '" alt="' + item.name + '">' +
            '<div class="cart-item-details">' +
                '<h3>' + item.name + '</h3>' +
                '<h4>' + (item.brand || '') + '</h4>' +
                (item.size ? '<h4>Size: ' + item.size + '</h4>' : '') +
                '<h4 class="cart-price">₹' + item.price + '</h4>' +
            '</div>' +
            '<div class="qty-controls">' +
                '<button class="qty-btn qty-minus" type="button">−</button>' +
                '<span class="qty-value">' + item.qty + '</span>' +
                '<button class="qty-btn qty-plus" type="button">+</button>' +
            '</div>' +
            '<div class="cart-item-total">₹' + lineTotal + '</div>' +
            '<button class="cart-remove-btn" type="button" title="Remove" aria-label="Remove ' + item.name + '">' +
                '<i class="fas fa-trash"></i>' +
            '</button>';

        function saveQuantity(quantity) {
            if (mode === 'guest') {
                var updated = validItems.map(function (line) {
                    return line === item ? Object.assign({}, line, { qty: quantity }) : line;
                }).filter(function (line) { return line.qty > 0; });
                try {
                    localStorage.setItem('shoplane_guest_cart', JSON.stringify(updated));
                    var ids = [];
                    updated.forEach(function (line) {
                        for (var i = 0; i < line.qty; i++) ids.push(line.productId);
                    });
                    saveCartCookie(ids);
                    renderLineCart(updated, mode, token);
                } catch (error) {
                    showCartError('Could not update the cart in this browser.');
                }
                return;
            }

            var url = API_BASE_CART + '/cart/' + encodeURIComponent(item.productId) +
                '?size=' + encodeURIComponent(item.size || '');
            var request = quantity > 0
                ? fetch(url, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
                    body: JSON.stringify({ qty: quantity })
                })
                : fetch(url, { method: 'DELETE', headers: { Authorization: 'Bearer ' + token } });
            request.then(function (response) {
                return response.json().then(function (data) {
                    if (!response.ok || !data.success) throw new Error(data.message || 'Could not update cart.');
                    renderLineCart(data.items || [], mode, token);
                });
            }).catch(function (error) {
                showCartError(error.message || 'Could not update cart. Check your connection and try again.');
            });
        }

        box.querySelector('.qty-minus').addEventListener('click', function () {
            saveQuantity(Number(item.qty) - 1);
        });
        box.querySelector('.qty-plus').addEventListener('click', function () {
            if (Number(item.qty) >= 99) {
                showCartError('The maximum quantity per item is 99.');
                return;
            }
            saveQuantity(Number(item.qty) + 1);
        });
        box.querySelector('.cart-remove-btn').addEventListener('click', function () {
            saveQuantity(0);
        });
        boxContainer.appendChild(box);
    });

    totalContainer.innerHTML =
        '<h2>PRICE DETAILS</h2>' +
        '<h4><span>Total Amount</span><span>₹' + total + '</span></h4>' +
        '<h4><span>Delivery</span><span>To be confirmed</span></h4>' +
        '<h3 id="grandTotal"><span>Items total</span><span>₹' + total + '</span></h3>' +
        '<button id="placeOrderBtn"><a href="checkout.html">Place Order</a></button>';
    cartContainer.appendChild(boxContainer);
    cartContainer.appendChild(totalContainer);
}

/* ---- Extra cart styles ---- */
(function injectCartStyles() {
    var style = document.createElement('style');
    style.textContent =
        '.cart-item-details { flex:1; min-width:0; }' +
        '.cart-price { color: var(--color-primary); margin-top:4px; }' +
        '.qty-controls { display:flex; align-items:center; gap:8px; margin:0 16px; }' +
        '.qty-btn { width:30px; height:30px; border-radius:6px; border:1px solid #ddd; background:#f5f5f5; font-size:18px; cursor:pointer; display:flex; align-items:center; justify-content:center; font-weight:600; transition:background 0.15s; line-height:1; padding:0; }' +
        '.qty-btn:hover { background:#e0e0e0; }' +
        '.qty-value { font-size:16px; font-weight:700; min-width:24px; text-align:center; }' +
        '.cart-item-total { font-weight:700; font-size:16px; color:var(--color-primary); min-width:70px; text-align:right; margin-right:12px; }' +
        '.cart-remove-btn { background:none; border:none; color:#e74c3c; cursor:pointer; font-size:16px; padding:6px; border-radius:6px; transition:background 0.15s; width:auto; height:auto; }' +
        '.cart-remove-btn:hover { background:#fdecea; }' +
        '#box { display:flex; align-items:center; flex-wrap:wrap; gap:8px; }' +
        '#box img { width:90px; height:90px; object-fit:cover; border-radius:8px; flex-shrink:0; }';
    document.head.appendChild(style);
})();

/* ---- Main ---- */
var API_BASE_CART = 'http://localhost:5000/api';
var authToken = localStorage.getItem('shoplane_token');

function loadLegacyGuestCart(localItems) {
    var legacy = getCartCookie();
    var localCounts = {};
    localItems.forEach(function (item) {
        localCounts[item.productId] = (localCounts[item.productId] || 0) + Number(item.qty);
    });
    var extras = legacy.items.filter(function (id) {
        if (localCounts[id] > 0) {
            localCounts[id]--;
            return false;
        }
        return true;
    });
    if (!extras.length) {
        renderLineCart(localItems, 'guest', null);
        return;
    }

    var xhr = new XMLHttpRequest();
    xhr.onreadystatechange = function () {
        if (xhr.readyState !== 4) return;
        if (xhr.status !== 200) {
            showCartError('Could not load older cart items. Check your connection and try again.');
            return;
        }
        try {
            var products = JSON.parse(xhr.responseText);
            var productMap = {};
            products.forEach(function (product) { productMap[String(product.id)] = product; });
            extras.forEach(function (id) {
                var product = productMap[id];
                if (!product) return;
                var existing = localItems.find(function (item) {
                    return String(item.productId) === String(id) && !item.size;
                });
                if (existing) existing.qty++;
                else localItems.push({
                    productId: id,
                    size: '',
                    name: product.name,
                    brand: product.brand || '',
                    price: Number(product.price),
                    preview: product.preview || '',
                    qty: 1
                });
            });
            localStorage.setItem('shoplane_guest_cart', JSON.stringify(localItems));
            var ids = [];
            localItems.forEach(function (item) {
                for (var i = 0; i < item.qty; i++) ids.push(item.productId);
            });
            saveCartCookie(ids);
            renderLineCart(localItems, 'guest', null);
        } catch (error) {
            showCartError('Could not read older cart items.');
        }
    };
    xhr.open('GET', 'https://5d76bf96515d1a0014085cf9.mockapi.io/product', true);
    xhr.send();
}

if (authToken && authToken !== 'local-demo-token') {
    fetch(API_BASE_CART + '/cart', { headers: { Authorization: 'Bearer ' + authToken } })
        .then(function (response) {
            return response.json().then(function (data) {
                if (!response.ok || !data.success) throw new Error(data.message || 'Could not load your cart.');
                renderLineCart(data.items || [], 'account', authToken);
            });
        })
        .catch(function (error) {
            showCartError(error.message || 'Could not load your account cart. Please sign in again.');
        });
} else {
    var guestItems = [];
    try {
        guestItems = JSON.parse(localStorage.getItem('shoplane_guest_cart') || '[]');
        if (!Array.isArray(guestItems)) guestItems = [];
    } catch (error) {
        showCartError('Your saved cart could not be read.');
    }
    loadLegacyGuestCart(guestItems);
}

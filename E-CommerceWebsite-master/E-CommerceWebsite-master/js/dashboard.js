(function () {
    var API_BASE = 'http://localhost:5000/api';

    function waitForAuth(cb) {
        if (typeof Auth !== 'undefined') cb();
        else setTimeout(function () { waitForAuth(cb); }, 50);
    }

    function getToken() { return localStorage.getItem('shoplane_token') || null; }

    function apiGet(path, cb) {
        var token = getToken();
        if (!token) { cb(null); return; }
        var done = false;
        var xhr = new XMLHttpRequest();
        xhr.open('GET', API_BASE + path, true);
        xhr.setRequestHeader('Authorization', 'Bearer ' + token);
        xhr.timeout = 8000;
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4) return;
            if (done) return;
            done = true;
            try { cb(JSON.parse(xhr.responseText)); }
            catch (e) { cb(null); }
        };
        xhr.onerror   = function () { if (!done) { done = true; cb(null); } };
        xhr.ontimeout = function () { if (!done) { done = true; cb(null); } };
        xhr.send();
    }

    waitForAuth(function () {
        if (!Auth.requireAuth()) return;

        var user = Auth.getUser();

        /* ── Greet user ── */
        function translate(key, fallback) {
            return window.i18n ? window.i18n.t(key) : fallback;
        }

        var nameEl = document.getElementById('dashboardName');
        if (nameEl && user) nameEl.textContent = user.name.split(' ')[0];

        var subtitleEl = document.getElementById('dashboardSubtitle');
        if (subtitleEl && user)
            subtitleEl.textContent = translate('dashboard.welcome', 'Welcome back') + ', ' +
                user.name.split(' ')[0] + '! ' +
                translate('dashboard.subtitle', "Here's your account overview.");

        var memberEl = document.getElementById('dashboardMemberSince');
        if (memberEl && user && user.createdAt) {
            var d = new Date(user.createdAt);
            var lang = window.i18n ? window.i18n.getLang() : 'en';
            var locale = lang === 'hi' ? 'hi-IN' : (lang === 'gu' ? 'gu-IN' : 'en-IN');
            memberEl.textContent = translate('dashboard.memberSince', 'Member since') + ' ' +
                d.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
        }

        /* ── Load cart count ── */
        apiGet('/cart', function (data) {
            var count = 0;
            if (data && data.success && data.items) {
                count = data.items.reduce(function (s, i) { return s + i.qty; }, 0);
            }
            var cartCount = document.getElementById('cartCount');
            if (cartCount) cartCount.textContent = count;

            var badge = document.getElementById('badge');
            if (badge) {
                badge.textContent = count;
                badge.style.display = count > 0 ? '' : 'none';
            }
        });

        /* ── Load order count + recent orders table ── */
        apiGet('/orders', function (data) {
            var orders = (data && data.success) ? (data.orders || []) : [];

            var orderCount = document.getElementById('orderCount');
            if (orderCount) orderCount.textContent = orders.length;

            /* Fill recent orders table */
            var tbody = document.getElementById('ordersTableBody');
            if (!tbody) return;
            tbody.innerHTML = '';

            if (!orders.length) {
                tbody.innerHTML =
                    '<tr><td colspan="5" style="text-align:center;color:#aaa;padding:24px;">No orders yet</td></tr>';
                return;
            }

            orders.slice(0, 5).forEach(function (order) {
                var status    = order.status || 'Processing';
                var badgeCls  = status.toLowerCase();
                var firstName = order.items && order.items[0] ? order.items[0].name : 'Order';
                var date      = order.createdAt
                    ? new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                    : '';
                var tr = document.createElement('tr');
                tr.innerHTML =
                    '<td><a href="orders.html">#' + order.orderId + '</a></td>' +
                    '<td>' + firstName + (order.items && order.items.length > 1 ? ' +' + (order.items.length - 1) + ' more' : '') + '</td>' +
                    '<td>' + date + '</td>' +
                    '<td><span class="badge ' + badgeCls + '">' + status + '</span></td>' +
                    '<td class="amount">₹' + order.total + '</td>';
                tbody.appendChild(tr);
            });
        });

        /* ── Load wishlist count ── */
        apiGet('/wishlist', function (data) {
            var count = (data && data.success && data.items) ? data.items.length : 0;
            var wishlistCount = document.getElementById('wishlistCount');
            if (wishlistCount) wishlistCount.textContent = count;
        });
    });
})();

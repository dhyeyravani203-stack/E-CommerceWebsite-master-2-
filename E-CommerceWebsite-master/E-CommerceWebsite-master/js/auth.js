/* ==========================================================
   SHOPLANE — Auth Library (Real API backend)
   All calls go to the Express + MongoDB backend
   ========================================================== */

(function (window) {
    'use strict';

    var API_BASE    = 'http://localhost:5000/api';
    var SESSION_KEY = 'shoplane_session';
    var TOKEN_KEY   = 'shoplane_token';

    if (localStorage.getItem(TOKEN_KEY) === 'local-demo-token') {
        clearToken();
        clearSession();
    }
    try {
        var localUsers = JSON.parse(localStorage.getItem('shoplane_local_users') || '[]');
        if (Array.isArray(localUsers)) {
            localStorage.setItem('shoplane_local_users', JSON.stringify(localUsers.map(function (user) {
                return {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    mobile: user.mobile,
                    dob: user.dob,
                    address: user.address,
                    avatar: user.avatar,
                    createdAt: user.createdAt
                };
            })));
        } else {
            localStorage.removeItem('shoplane_local_users');
        }
    } catch (e) {
        localStorage.removeItem('shoplane_local_users');
    }

    /* ── Token helpers ─────────────────────────────────── */
    function getToken() { return localStorage.getItem(TOKEN_KEY) || null; }
    function setToken(t) { localStorage.setItem(TOKEN_KEY, t); }
    function clearToken() { localStorage.removeItem(TOKEN_KEY); }

    /* ── Session helpers ───────────────────────────────── */
    function getSession() {
        try { return JSON.parse(localStorage.getItem(SESSION_KEY)) || null; }
        catch(e) { return null; }
    }
    function setSession(user) { localStorage.setItem(SESSION_KEY, JSON.stringify(user)); }
    function clearSession()   { localStorage.removeItem(SESSION_KEY); }

    /* ── Generic API call ──────────────────────────────── */
    function apiCall(method, path, body, cb) {
        var xhr = new XMLHttpRequest();
        xhr.open(method, API_BASE + path, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        var token = getToken();
        if (token) xhr.setRequestHeader('Authorization', 'Bearer ' + token);

        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4) return;
            var data;
            try { data = JSON.parse(xhr.responseText); }
            catch(e) {
                data = {
                    success: false,
                    message: 'The API returned a non-JSON response' +
                        (xhr.status ? ' (HTTP ' + xhr.status + ').' : '.') +
                        ' Check that the backend is running at http://localhost:5000.'
                };
            }
            if (xhr.status === 401 && path.indexOf('/auth/login') !== 0 && path.indexOf('/auth/register') !== 0) {
                Auth.handleUnauthorized();
            }
            cb(null, data, xhr.status);
        };
        xhr.onerror = function () { cb(new Error('Network error'), null, 0); };
        xhr.send(body ? JSON.stringify(body) : null);
    }

    /* ── Promise wrapper ───────────────────────────────── */
    function api(method, path, body) {
        return new Promise(function(resolve, reject) {
            apiCall(method, path, body, function(err, data, status) {
                if (err) return reject(err);
                resolve({ data: data, status: status });
            });
        });
    }

    var Auth = {};

    /* ── register ──────────────────────────────────────── */
    Auth.register = function(name, email, mobile, password, confirmPassword) {
        return api('POST', '/auth/register', { name, email, mobile, password, confirmPassword })
            .then(function(res) {
                if (res.data && res.data.success) {
                    setToken(res.data.token);
                    setSession(res.data.user);
                    return res.data;
                }
                return res.data || { success: false, message: 'Registration failed' };
            })
            .catch(function(err) {
                return { success: false, message: err.message === 'Network error'
                    ? 'Cannot reach the API. Start the backend and MongoDB, then open the site through VS Code Live Server (http://localhost:5500), not directly as a file.'
                    : err.message };
            });
    };

    /* ── login ─────────────────────────────────────────── */
    Auth.login = function(email, password) {
        return api('POST', '/auth/login', { email, password })
            .then(function(res) {
                if (res.data && res.data.success) {
                    setToken(res.data.token);
                    setSession(res.data.user);
                    return res.data;
                }
                return res.data || { success: false, message: 'Login failed' };
            })
            .catch(function(err) {
                return { success: false, message: err.message === 'Network error'
                    ? 'Cannot reach the API. Start the backend and MongoDB, then open the site through VS Code Live Server (http://localhost:5500), not directly as a file.'
                    : err.message };
            });
    };

    /* ── logout ────────────────────────────────────────── */
    Auth.logout = function() {
        clearToken();
        clearSession();
        window.location.href = 'login.html';
    };

    /* ── getUser ───────────────────────────────────────── */
    Auth.getUser = function() { return getSession(); };

    /* ── requireAuth ───────────────────────────────────── */
    Auth.requireAuth = function() {
        if (!getSession() || !getToken()) {
            sessionStorage.setItem('shoplane_return_to', window.location.pathname + window.location.search + window.location.hash);
            window.location.href = 'login.html';
            return false;
        }
        return true;
    };

    Auth.handleUnauthorized = function() {
        sessionStorage.setItem('shoplane_return_to', window.location.pathname + window.location.search + window.location.hash);
        clearToken();
        clearSession();
        window.location.href = 'login.html?session=expired';
    };

    Auth.postLoginRedirect = function() {
        var target = sessionStorage.getItem('shoplane_return_to');
        sessionStorage.removeItem('shoplane_return_to');
        if (!target) return 'dashboard.html';
        var destination = new URL(target, window.location.origin);
        if (destination.origin !== window.location.origin ||
            !/^\/[A-Za-z0-9_-]+\.html$/.test(destination.pathname) ||
            destination.pathname === '/login.html' ||
            destination.pathname === '/signup.html') {
            return 'dashboard.html';
        }
        return destination.pathname + destination.search + destination.hash;
    };

    /* ── refreshUser — re-fetch from backend ───────────── */
    Auth.refreshUser = function() {
        return api('GET', '/auth/me')
            .then(function(res) {
                if (res.data.success) setSession(res.data.user);
                return res.data;
            });
    };

    /* ── updateUser ────────────────────────────────────── */
    Auth.updateUser = function(fields) {
        return api('PUT', '/users/profile', fields)
            .then(function(res) {
                if (res.data.success) {
                    setSession(res.data.user);
                    initHeaderAuth();
                }
                return res.data;
            })
            .catch(function() {
                return { success: false, message: 'Network error' };
            });
    };

    /* ── changePassword ────────────────────────────────── */
    Auth.changePassword = function(currentPassword, newPassword, confirmPassword) {
        return api('PUT', '/users/change-password', { currentPassword, newPassword, confirmPassword })
            .then(function(res) { return res.data; })
            .catch(function() { return { success: false, message: 'Network error' }; });
    };

    /* ── resetPasswordWithOtp — REMOVED (was broken, use Auth.resetPassword instead) ── */

    /* ── deleteAccount ─────────────────────────────────── */
    Auth.deleteAccount = function() {
        return api('DELETE', '/users/account')
            .then(function(res) {
                if (res.data.success) {
                    clearToken();
                    clearSession();
                    window.location.href = 'signup.html';
                }
                return res.data;
            })
            .catch(function() { return { success: false, message: 'Network error' }; });
    };

    /* ── forgotPassword ────────────────────────────────── */
    Auth.forgotPassword = function(email) {
        return api('POST', '/auth/forgot-password', { email })
            .then(function(res) { return res.data; })
            .catch(function() { return { success: false, message: 'Network error' }; });
    };

    /* ── verifyOtp ─────────────────────────────────────── */
    Auth.verifyOtp = function(email, otp) {
        return api('POST', '/auth/verify-otp', { email, otp })
            .then(function(res) { return res.data; })
            .catch(function() { return { success: false, message: 'Network error' }; });
    };

    /* ── resetPassword ─────────────────────────────────── */
    Auth.resetPassword = function(resetToken, newPassword, confirmPassword) {
        return api('POST', '/auth/reset-password', { resetToken, newPassword, confirmPassword })
            .then(function(res) { return res.data; })
            .catch(function() { return { success: false, message: 'Network error' }; });
    };

    /* ── getSettings / saveSettings ────────────────────── */
    Auth.getSettings = function() {
        var user = getSession();
        var key = 'shoplane_settings_' + (user ? user.id : 'guest');
        try { return JSON.parse(localStorage.getItem(key)) || {}; }
        catch(e) { return {}; }
    };

    Auth.saveSettings = function(settings) {
        var user = getSession();
        var key = 'shoplane_settings_' + (user ? user.id : 'guest');
        localStorage.setItem(key, JSON.stringify(settings));
    };

    /* ── API helpers for cart / wishlist / orders ───────── */
    Auth.api = api;
    Auth.getToken = getToken;
    Auth.initHeaderAuth = initHeaderAuth;

    window.Auth = Auth;

    function initHeaderAuth() {
        var loginLink = document.getElementById('headerLoginLink');
        var userMenu = document.getElementById('headerUserMenu');
        var userBtn = document.getElementById('headerUserBtn');
        var userName = document.getElementById('headerUserName');
        var avatar = document.getElementById('headerAvatar');
        var avatarImage = document.getElementById('headerAvatarImage');
        var avatarInitial = document.getElementById('headerAvatarInitial');
        var dropdown = document.getElementById('headerDropdown');
        var logoutBtn = document.getElementById('headerLogoutBtn');
        if (!loginLink || !userMenu) return;

        var user = Auth.getUser();
        loginLink.style.display = user ? 'none' : '';
        userMenu.style.display = user ? 'flex' : 'none';
        if (user) {
            var name = String(user.name || '').trim();
            userName.textContent = name.split(/\s+/)[0] || '';

            if (avatar && avatarImage && avatarInitial) {
                var firstLetter = Array.from(name)[0] || '?';
                var palette = ['#087979', '#4863a0', '#9b5b8f', '#b15d32', '#477a4b', '#8060a8', '#a06b26'];
                var colorIndex = Array.from(name).reduce(function(hash, character) {
                    return (hash * 31 + character.charCodeAt(0)) >>> 0;
                }, 7) % palette.length;
                avatarInitial.textContent = firstLetter.toLocaleUpperCase();
                avatar.style.backgroundColor = palette[colorIndex];
                avatar.classList.remove('photo');
                avatar.classList.add('initial');
                avatarImage.onerror = function() {
                    avatar.classList.remove('photo');
                    avatar.classList.add('initial');
                };
                if (user.avatar) {
                    avatarImage.src = user.avatar;
                    avatar.classList.remove('initial');
                    avatar.classList.add('photo');
                } else {
                    avatarImage.removeAttribute('src');
                }
            }
        }

        if (!userMenu.dataset.authInitialized) {
            userMenu.dataset.authInitialized = 'true';
            userBtn.addEventListener('click', function (event) {
                event.stopPropagation();
                dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
            });
            logoutBtn.addEventListener('click', function () { Auth.logout(); });
        }
    }

    document.addEventListener('click', function (event) {
        var dropdown = document.getElementById('headerDropdown');
        if (dropdown && !event.target.closest('#headerUserMenu')) dropdown.style.display = 'none';
    });

    // Only watch for the header elements to appear in the DOM.
    // Once both #headerLoginLink and #headerUserMenu exist, initialize and stop observing.
    // This avoids re-running initHeaderAuth on every single DOM mutation across the whole page
    // (which caused the page to be unresponsive during dashboard load).
    var headerObserver = new MutationObserver(function () {
        if (document.getElementById('headerLoginLink') && document.getElementById('headerUserMenu')) {
            headerObserver.disconnect();
            initHeaderAuth();
        }
    });
    headerObserver.observe(document.documentElement, { childList: true, subtree: true });
    initHeaderAuth();

})(window);

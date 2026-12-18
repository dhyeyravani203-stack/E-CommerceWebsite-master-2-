/* ==========================================
   SHOPLANE — AI Chatbot (Groq)
   Personalized per logged-in user
========================================== */

var CHATBOT_API = 'http://localhost:5000/api/chatbot';

/* ---- Per-user chat history key ---- */
function getHistoryKey() {
    var user = (typeof Auth !== 'undefined') ? Auth.getUser() : null;
    return 'cb_history_' + (user ? user.id : 'guest');
}

/* ---- Conversation history (per user, persisted in sessionStorage) ---- */
var chatHistory = [];

function loadHistory() {
    try {
        var raw = sessionStorage.getItem(getHistoryKey());
        chatHistory = raw ? JSON.parse(raw) : [];
    } catch(e) { chatHistory = []; }
}

function saveHistory() {
    try {
        // Keep last 20 turns
        var trimmed = chatHistory.slice(-40);
        sessionStorage.setItem(getHistoryKey(), JSON.stringify(trimmed));
    } catch(e) {}
}

/* ---- Quick replies — differ for logged-in vs guest ---- */
function getQuickReplies() {
    var user = (typeof Auth !== 'undefined') ? Auth.getUser() : null;
    if (user) {
        return [
            'My orders',
            'What\'s trending?',
            'Help with sizing',
            'Go to my profile',
            'Return policy',
        ];
    }
    return [
        'What\'s trending?',
        'Help with sizing',
        'How do I sign up?',
        'Return policy',
        'Go to cart',
    ];
}

/* ================================================
   DOM HELPERS
   ============================================== */

function cbEl(id) { return document.getElementById(id); }

function scrollToBottom() {
    var msgs = cbEl('chatbot-messages');
    if (msgs) msgs.scrollTop = msgs.scrollHeight;
}

function addMessage(text, role) {
    var msgs = cbEl('chatbot-messages');
    if (!msgs) return;

    var wrap   = document.createElement('div');
    wrap.className = 'cb-msg ' + role;

    var icon   = document.createElement('div');
    icon.className = 'cb-icon';
    icon.innerHTML = role === 'bot'
        ? '<i class="fa-solid fa-robot"></i>'
        : '<i class="fa-solid fa-user"></i>';

    var bubble = document.createElement('div');
    bubble.className = 'cb-bubble';
    bubble.innerHTML = formatText(text);

    wrap.appendChild(icon);
    wrap.appendChild(bubble);
    msgs.appendChild(wrap);
    scrollToBottom();
    return wrap;
}

function showTyping() {
    var msgs = cbEl('chatbot-messages');
    if (!msgs) return;
    var wrap   = document.createElement('div');
    wrap.className = 'cb-msg bot cb-typing';
    wrap.id = 'cb-typing-indicator';
    var icon   = document.createElement('div');
    icon.className = 'cb-icon';
    icon.innerHTML = '<i class="fa-solid fa-robot"></i>';
    var bubble = document.createElement('div');
    bubble.className = 'cb-bubble';
    bubble.innerHTML = '<div class="cb-dots"><span></span><span></span><span></span></div>';
    wrap.appendChild(icon);
    wrap.appendChild(bubble);
    msgs.appendChild(wrap);
    scrollToBottom();
}

function removeTyping() {
    var el = cbEl('cb-typing-indicator');
    if (el) el.remove();
}

function formatText(text) {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/\n/g, '<br>')
        .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
}

/* ================================================
   GROQ API CALL  (with timeout + clear error messages)
   ============================================== */

function callAI(userMessage) {
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timeoutId  = controller ? setTimeout(function () { controller.abort(); }, 15000) : null;

    var messages = chatHistory.slice(-39).concat([{ role: 'user', content: userMessage }]);

    /* Send the auth token so the backend can load the user's cart/wishlist/orders */
    var token = (typeof Auth !== 'undefined' && Auth.getToken) ? Auth.getToken() : localStorage.getItem('shoplane_token');
    var headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = 'Bearer ' + token;

    return fetch(CHATBOT_API, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({ messages: messages }),
        signal: controller ? controller.signal : undefined
    })
    .then(function (response) {
        clearTimeout(timeoutId);
        return response.json().then(function (data) {
            if (!response.ok) {
                throw new Error(data.message || 'Chat service error (HTTP ' + response.status + ').');
            }
            if (!data.reply) throw new Error('Empty response from AI.');
            return data.reply;
        });
    })
    .catch(function (err) {
        clearTimeout(timeoutId);
        if (err.name === 'AbortError') {
            throw new Error('Request timed out. The backend may be slow or unavailable.');
        }
        if (err.message === 'Failed to fetch' || err.message.indexOf('NetworkError') !== -1) {
            throw new Error('Cannot reach the backend. Make sure the server is running on http://localhost:5000.');
        }
        throw err;
    });
}

/* ================================================
   SEND MESSAGE
   ============================================== */

function sendMessage() {
    var input   = cbEl('chatbot-input');
    var sendBtn = cbEl('chatbot-send');
    if (!input) return;

    var text = input.value.trim();
    if (!text) return;

    input.value = '';
    input.style.height = 'auto';
    if (sendBtn) sendBtn.disabled = true;

    var qr = cbEl('chatbot-quick-replies');
    if (qr) qr.style.display = 'none';

    addMessage(text, 'user');
    showTyping();

    callAI(text)
        .then(function (reply) {
            chatHistory.push({ role: 'user',      content: text  });
            chatHistory.push({ role: 'assistant', content: reply });
            saveHistory();
            removeTyping();
            addMessage(reply, 'bot');
        })
        .catch(function (err) {
            removeTyping();
            addMessage('Sorry, something went wrong: **' + (err.message || 'Unknown error') + '**', 'bot');
            console.error('[ShopBot]', err);
        })
        .then(function () {
            if (sendBtn) sendBtn.disabled = false;
            if (input) input.focus();
        });
}

/* ================================================
   WELCOME MESSAGE — personalized
   ============================================== */

function getWelcomeMessage() {
    var user = (typeof Auth !== 'undefined') ? Auth.getUser() : null;
    if (user) {
        var firstName = user.name.split(' ')[0];
        return 'Hi **' + firstName + '**! 👋 Welcome back to SHOPLANE.\n\nI\'m ShopBot — I can help with sizing, recommendations and website navigation. For private account or order information, please use your account pages. What can I do for you?';
    }
    return 'Hi there! 👋 I\'m **ShopBot**, your SHOPLANE assistant.\n\nI can help you find products, answer sizing questions, or give style recommendations. **Log in** for a personalized experience with order tracking and more!';
}

/* ================================================
   WIDGET INIT
   ============================================== */

function initChatbot() {
    loadHistory();

    var html = '\
    <button id="chatbot-toggle" aria-label="Open chat assistant" title="Chat with ShopBot">\
        <i class="fa-solid fa-comment-dots cb-open-icon"></i>\
        <i class="fa-solid fa-xmark cb-close-icon"></i>\
    </button>\
    <div id="chatbot-window" role="dialog" aria-label="ShopBot chat assistant">\
        <div id="chatbot-header">\
            <div class="cb-avatar"><i class="fa-solid fa-robot"></i></div>\
            <div class="cb-title">\
                <strong>ShopBot</strong>\
                <span id="cb-subtitle">SHOPLANE AI Assistant</span>\
            </div>\
            <button class="cb-clear-btn" id="chatbot-clear" title="Clear chat">\
                <i class="fa-solid fa-rotate-right"></i> New Chat\
            </button>\
        </div>\
        <div id="cb-api-notice" class="hidden"></div>\
        <div id="chatbot-messages" aria-live="polite"></div>\
        <div id="chatbot-quick-replies"></div>\
        <div id="chatbot-input-row">\
            <textarea id="chatbot-input" placeholder="Ask me anything about SHOPLANE\u2026" rows="1" aria-label="Type your message"></textarea>\
            <button id="chatbot-send" aria-label="Send message">\
                <i class="fa-solid fa-paper-plane"></i>\
            </button>\
        </div>\
    </div>';

    var container = document.createElement('div');
    container.id = 'chatbot-root';
    container.innerHTML = html;
    document.body.appendChild(container);

    var toggle  = cbEl('chatbot-toggle');
    var window_ = cbEl('chatbot-window');
    var sendBtn = cbEl('chatbot-send');
    var input   = cbEl('chatbot-input');
    var clearBtn= cbEl('chatbot-clear');
    var qrArea  = cbEl('chatbot-quick-replies');
    var subtitle= cbEl('cb-subtitle');

    /* Set subtitle with user name */
    var user = (typeof Auth !== 'undefined') ? Auth.getUser() : null;
    if (user && subtitle) {
        subtitle.textContent = 'Hi, ' + user.name.split(' ')[0] + '!';
    }

    /* Toggle */
    toggle.addEventListener('click', function() {
        var isOpen = window_.classList.toggle('open');
        toggle.classList.toggle('open', isOpen);
        toggle.setAttribute('aria-expanded', isOpen);
        if (isOpen) input.focus();
    });

    /* Escape to close */
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && window_.classList.contains('open')) {
            window_.classList.remove('open');
            toggle.classList.remove('open');
        }
    });

    sendBtn.addEventListener('click', sendMessage);

    input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    input.addEventListener('input', function() {
        input.style.height = 'auto';
        input.style.height = Math.min(input.scrollHeight, 100) + 'px';
    });

    /* Clear / new chat */
    clearBtn.addEventListener('click', function() {
        chatHistory = [];
        saveHistory();
        cbEl('chatbot-messages').innerHTML = '';
        renderQuickReplies();
        showWelcome();
    });

    function renderQuickReplies() {
        qrArea.style.display = '';
        qrArea.innerHTML = '';
        getQuickReplies().forEach(function(label) {
            var btn = document.createElement('button');
            btn.className = 'cb-quick-btn';
            btn.textContent = label;
            btn.addEventListener('click', function() {
                input.value = label;
                sendMessage();
            });
            qrArea.appendChild(btn);
        });
    }

    function showWelcome() {
        addMessage(getWelcomeMessage(), 'bot');
    }

    /* If no history, show welcome — else restore last session */
    if (chatHistory.length === 0) {
        renderQuickReplies();
        showWelcome();
    } else {
        /* Replay history into bubbles */
        chatHistory.forEach(function(m) {
            addMessage(m.content, m.role === 'assistant' ? 'bot' : 'user');
        });
        /* Don't show quick replies if chat already started */
        qrArea.style.display = 'none';
    }
}

/* Boot */
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChatbot);
} else {
    initChatbot();
}

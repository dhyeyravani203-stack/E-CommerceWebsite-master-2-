// fragments.js — loads header and footer into every inner page
(function () {
    function loadFragment(file, id) {
        var xhr = new XMLHttpRequest();
        xhr.onreadystatechange = function () {
            if (this.readyState === 4 && this.status === 200) {
                document.getElementById(id).innerHTML = this.responseText;
                if (id === 'siteHeader' && window.Auth) window.Auth.initHeaderAuth();
                if (window.i18n) window.i18n.apply();
            }
        };
        xhr.open('GET', file, true);
        xhr.send();
    }
    if (document.getElementById('siteHeader')) loadFragment('header.html', 'siteHeader');
    if (document.getElementById('siteFooter')) loadFragment('footer.html', 'siteFooter');
})();

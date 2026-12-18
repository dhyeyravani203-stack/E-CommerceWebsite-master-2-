/* =====================================================================
   SHOPLANE — i18n (Internationalisation) Module
   Usage:
     window.i18n.apply()          — translate current page
     window.i18n.setLang('hi')    — switch language immediately and persist it
     window.i18n.t('key')         — get translated string
   ===================================================================== */
(function (window) {

    var TRANSLATIONS = {
        en: {
            /* Nav / Header */
            'nav.home': 'Home', 'nav.cart': 'Cart', 'nav.wishlist': 'Wishlist',
            'nav.orders': 'Orders', 'nav.profile': 'My Profile', 'nav.dashboard': 'Dashboard',
            'nav.settings': 'Settings', 'nav.logout': 'Logout', 'nav.login': 'Login',
            'nav.signup': 'Sign Up', 'nav.admin': 'Admin',
            'search.placeholder': 'Search products…',

            /* Product page */
            'product.addToCart': 'Add to Cart', 'product.wishlist': 'Wishlist',
            'product.wishlisted': 'Wishlisted', 'product.buyNow': 'Buy Now',
            'product.description': 'Description', 'product.preview': 'Product Preview',
            'product.delivery': 'Delivery & Returns', 'product.freeDelivery': 'Free Delivery',
            'product.return': '7-Day Easy Returns', 'product.secure': '100% Secure Payment',
            'product.reviews': 'Customer Reviews', 'product.noReviews': 'No reviews yet. Be the first!',
            'product.writeReview': 'Write a Review', 'product.related': 'You May Also Like',
            'product.selectSize': 'Select Size', 'product.qty': 'Quantity',
            'product.maxQuantity': 'Maximum per item: ',
            'product.inventoryNotTracked': '(inventory not tracked)',
            'product.inStock': 'In Stock', 'product.outOfStock': 'Out of Stock',
            'product.off': 'OFF', 'product.emi': 'EMI from ₹199/month',

            /* Cart */
            'cart.title': 'My Cart', 'cart.empty': 'Your cart is empty',
            'cart.total': 'Total', 'cart.placeOrder': 'Place Order',
            'cart.delivery': 'Delivery', 'cart.free': 'FREE',

            /* Orders */
            'orders.title': 'My Orders', 'orders.empty': 'No orders yet',
            'orders.status.processing': 'Processing', 'orders.status.shipped': 'Shipped',
            'orders.status.delivered': 'Delivered', 'orders.status.cancelled': 'Cancelled',

            /* Wishlist */
            'wishlist.title': 'My Wishlist', 'wishlist.empty': 'Your wishlist is empty',
            'wishlist.addCart': 'Add to Cart', 'wishlist.remove': 'Remove',

            /* Settings */
            'settings.title': 'Settings', 'settings.save': 'Save Settings',
            'settings.notifications': 'Notifications', 'settings.appearance': 'Appearance',
            'settings.privacy': 'Privacy & Security', 'settings.danger': 'Danger Zone',
            'settings.language': 'Language', 'settings.currency': 'Currency',
            'settings.deleteAccount': 'Delete Account', 'settings.logout': 'Logout',

            /* Dashboard */
            'dashboard.welcome': 'Welcome back', 'dashboard.orders': 'Total Orders',
            'dashboard.wishlist': 'Wishlist Items', 'dashboard.cart': 'Cart Items',
            'dashboard.subtitle': "Here's your account overview.",
            'dashboard.memberSince': 'Member since',

            /* Auth */
            'auth.login': 'Login', 'auth.signup': 'Create Account',
            'auth.logout': 'Logout', 'auth.forgot': 'Forgot Password?',
            'auth.email': 'Email Address', 'auth.password': 'Password',
            'auth.name': 'Full Name', 'auth.mobile': 'Mobile Number',
        },

        hi: {
            'nav.home': 'होम', 'nav.cart': 'कार्ट', 'nav.wishlist': 'विशलिस्ट',
            'nav.orders': 'ऑर्डर', 'nav.profile': 'मेरी प्रोफ़ाइल', 'nav.dashboard': 'डैशबोर्ड',
            'nav.settings': 'सेटिंग्स', 'nav.logout': 'लॉगआउट', 'nav.login': 'लॉगिन',
            'nav.signup': 'साइन अप', 'nav.admin': 'एडमिन',
            'search.placeholder': 'उत्पाद खोजें…',

            'product.addToCart': 'कार्ट में जोड़ें', 'product.wishlist': 'विशलिस्ट',
            'product.wishlisted': 'विशलिस्ट में है', 'product.buyNow': 'अभी खरीदें',
            'product.description': 'विवरण', 'product.preview': 'उत्पाद प्रीव्यू',
            'product.delivery': 'डिलीवरी और रिटर्न', 'product.freeDelivery': 'मुफ़्त डिलीवरी',
            'product.return': '7 दिन आसान रिटर्न', 'product.secure': '100% सुरक्षित भुगतान',
            'product.reviews': 'ग्राहक समीक्षाएं', 'product.noReviews': 'अभी तक कोई समीक्षा नहीं।',
            'product.writeReview': 'समीक्षा लिखें', 'product.related': 'आपको यह भी पसंद आ सकता है',
            'product.selectSize': 'साइज़ चुनें', 'product.qty': 'मात्रा',
            'product.maxQuantity': 'प्रति आइटम अधिकतम: ',
            'product.inventoryNotTracked': '(इन्वेंट्री ट्रैक नहीं होती)',
            'product.inStock': 'स्टॉक में है', 'product.outOfStock': 'स्टॉक में नहीं',
            'product.off': 'छूट', 'product.emi': '₹199/माह से EMI',

            'cart.title': 'मेरा कार्ट', 'cart.empty': 'कार्ट खाली है',
            'cart.total': 'कुल', 'cart.placeOrder': 'ऑर्डर करें',
            'cart.delivery': 'डिलीवरी', 'cart.free': 'मुफ़्त',

            'orders.title': 'मेरे ऑर्डर', 'orders.empty': 'अभी तक कोई ऑर्डर नहीं',
            'orders.status.processing': 'प्रोसेसिंग', 'orders.status.shipped': 'भेज दिया',
            'orders.status.delivered': 'डिलीवर हो गया', 'orders.status.cancelled': 'रद्द',

            'wishlist.title': 'मेरी विशलिस्ट', 'wishlist.empty': 'विशलिस्ट खाली है',
            'wishlist.addCart': 'कार्ट में जोड़ें', 'wishlist.remove': 'हटाएं',

            'settings.title': 'सेटिंग्स', 'settings.save': 'सेटिंग्स सहेजें',
            'settings.notifications': 'सूचनाएं', 'settings.appearance': 'दिखावट',
            'settings.privacy': 'गोपनीयता और सुरक्षा', 'settings.danger': 'खतरनाक क्षेत्र',
            'settings.language': 'भाषा', 'settings.currency': 'मुद्रा',
            'settings.deleteAccount': 'अकाउंट हटाएं', 'settings.logout': 'लॉगआउट',

            'dashboard.welcome': 'वापस स्वागत है', 'dashboard.orders': 'कुल ऑर्डर',
            'dashboard.wishlist': 'विशलिस्ट आइटम', 'dashboard.cart': 'कार्ट आइटम',
            'dashboard.subtitle': 'यहां आपके खाते का सारांश है।',
            'dashboard.memberSince': 'सदस्यता शुरू',

            'auth.login': 'लॉगिन', 'auth.signup': 'अकाउंट बनाएं',
            'auth.logout': 'लॉगआउट', 'auth.forgot': 'पासवर्ड भूल गए?',
            'auth.email': 'ईमेल पता', 'auth.password': 'पासवर्ड',
            'auth.name': 'पूरा नाम', 'auth.mobile': 'मोबाइल नंबर',
        },

        gu: {
            'nav.home': 'હોમ', 'nav.cart': 'કાર્ટ', 'nav.wishlist': 'વિશલિસ્ટ',
            'nav.orders': 'ઓર્ડર', 'nav.profile': 'મારી પ્રોફાઇલ', 'nav.dashboard': 'ડેશબોર્ડ',
            'nav.settings': 'સેટિંગ્સ', 'nav.logout': 'લૉગઆઉટ', 'nav.login': 'લૉગિન',
            'nav.signup': 'સાઇન અપ', 'nav.admin': 'એડમિન',
            'search.placeholder': 'ઉત્પાદો શોધો…',

            'product.addToCart': 'કાર્ટમાં ઉમેરો', 'product.wishlist': 'વિશલિસ્ટ',
            'product.wishlisted': 'વિશલિસ્ટ કરેલ', 'product.buyNow': 'હવે ખરીદો',
            'product.description': 'વર્ણન', 'product.preview': 'ઉત્પાદ પ્રીવ્યૂ',
            'product.delivery': 'ડિલિવરી અને રિટર્ન', 'product.freeDelivery': 'મફત ડિલિવરી',
            'product.return': '7 દિવસ સરળ રિટર્ન', 'product.secure': '100% સુરક્ષિત ચૂકવણી',
            'product.reviews': 'ગ્રાહક સમીક્ષાઓ', 'product.noReviews': 'હજુ કોઈ સમીક્ષા નથી.',
            'product.writeReview': 'સમીક્ષા લખો', 'product.related': 'તમને આ પણ ગમશે',
            'product.selectSize': 'સાઇઝ પસંદ કરો', 'product.qty': 'જથ્થો',
            'product.maxQuantity': 'દરેક આઇટમ માટે મહત્તમ: ',
            'product.inventoryNotTracked': '(ઇન્વેન્ટરી ટ્રૅક થતી નથી)',
            'product.inStock': 'સ્ટૉકમાં છે', 'product.outOfStock': 'સ્ટૉક નથી',
            'product.off': 'છૂટ', 'product.emi': '₹199/માસ EMI',

            'cart.title': 'મારી કાર્ટ', 'cart.empty': 'કાર્ટ ખાલી છે',
            'cart.total': 'કુલ', 'cart.placeOrder': 'ઓર્ડર કરો',
            'cart.delivery': 'ડિલિવરી', 'cart.free': 'મફત',

            'orders.title': 'મારા ઓર્ડર', 'orders.empty': 'હજુ કોઈ ઓર્ડર નહીં',
            'orders.status.processing': 'પ્રોસેસ થઈ રહ્યો', 'orders.status.shipped': 'મોકલ્યો',
            'orders.status.delivered': 'ડિલિવર થઈ ગયો', 'orders.status.cancelled': 'રદ',

            'wishlist.title': 'મારી વિશલિસ્ટ', 'wishlist.empty': 'વિશલિસ્ટ ખાલી છે',
            'wishlist.addCart': 'કાર્ટમાં ઉમેરો', 'wishlist.remove': 'દૂર કરો',

            'settings.title': 'સેટિંગ્સ', 'settings.save': 'સેટિંગ્સ સાચવો',
            'settings.notifications': 'સૂચનાઓ', 'settings.appearance': 'દેખાવ',
            'settings.privacy': 'ગોપનીયતા અને સુરક્ષા', 'settings.danger': 'જોખમ ઝોન',
            'settings.language': 'ભાષા', 'settings.currency': 'ચલણ',
            'settings.deleteAccount': 'એકાઉન્ટ ડિલીટ કરો', 'settings.logout': 'લૉગઆઉટ',

            'dashboard.welcome': 'પાછા સ્વાગત', 'dashboard.orders': 'કુલ ઓર્ડર',
            'dashboard.wishlist': 'વિશલિસ્ટ આઇટમ', 'dashboard.cart': 'કાર્ટ આઇટમ',
            'dashboard.subtitle': 'અહીં તમારા એકાઉન્ટનો સારાંશ છે.',
            'dashboard.memberSince': 'સભ્ય બન્યા',

            'auth.login': 'લૉગિન', 'auth.signup': 'એકાઉન્ટ બનાવો',
            'auth.logout': 'લૉગઆઉટ', 'auth.forgot': 'પાસવર્ડ ભૂલ્યા?',
            'auth.email': 'ઇમેઇલ સરનામું', 'auth.password': 'પાસવર્ડ',
            'auth.name': 'પૂરું નામ', 'auth.mobile': 'મોબાઇલ નંબર',
        }
    };

    var currentLang = 'en';
    var TEXT_TRANSLATIONS = { hi: {}, gu: {} };
    var TEXT_ENTRIES = [
        ['Home', 'होम', 'હોમ'],
        ['ONLINE STORE', 'ऑनलाइन स्टोर', 'ઑનલાઇન સ્ટોર'],
        ['HELPFUL LINKS', 'उपयोगी लिंक', 'ઉપયોગી લિંક્સ'],
        ['PARTNERS', 'साझेदार', 'ભાગીદારો'],
        ['CONTACT', 'संपर्क', 'સંપર્ક'],
        ['Signup', 'साइन अप', 'સાઇન અપ'],
        ['CLOTHING', 'कपड़े', 'કપડાં'],
        ['ACCESSORIES', 'एक्सेसरीज़', 'એસેસરીઝ'],
        ['Dashboard', 'डैशबोर्ड', 'ડેશબોર્ડ'],
        ['My Profile', 'मेरी प्रोफ़ाइल', 'મારી પ્રોફાઇલ'],
        ['My Orders', 'मेरे ऑर्डर', 'મારા ઓર્ડર'],
        ['Orders', 'ऑर्डर', 'ઓર્ડર'],
        ['Order ID', 'ऑर्डर आईडी', 'ઓર્ડર આઈડી'],
        ['Wishlist', 'विशलिस्ट', 'વિશલિસ્ટ'],
        ['Cart', 'कार्ट', 'કાર્ટ'],
        ['Checkout', 'चेकआउट', 'ચેકઆઉટ'],
        ['Settings', 'सेटिंग्स', 'સેટિંગ્સ'],
        ['Back to Shop', 'शॉप पर वापस जाएं', 'શોપ પર પાછા જાઓ'],
        ['Logout', 'लॉगआउट', 'લૉગઆઉટ'],
        ['Login', 'लॉगिन', 'લૉગિન'],
        ['Sign Up', 'साइन अप', 'સાઇન અપ'],
        ['Continue Shopping', 'खरीदारी जारी रखें', 'ખરીદી ચાલુ રાખો'],
        ['Back to Dashboard', 'डैशबोर्ड पर वापस जाएं', 'ડેશબોર્ડ પર પાછા જાઓ'],
        ['Back to Home', 'होम पर वापस जाएं', 'હોમ પર પાછા જાઓ'],
        ['Back to Login', 'लॉगिन पर वापस जाएं', 'લૉગિન પર પાછા જાઓ'],
        ['← Back to Home', '← होम पर वापस जाएं', '← હોમ પર પાછા જાઓ'],
        ['← Back to Login', '← लॉगिन पर वापस जाएं', '← લૉગિન પર પાછા જાઓ'],
        ['Welcome back,', 'वापस स्वागत है,', 'પાછા સ્વાગત છે,'],
        ['Manage your ShopLane account from one place.', 'अपने ShopLane खाते को एक ही जगह से प्रबंधित करें।', 'તમારા ShopLane એકાઉન્ટને એક જ જગ્યાએથી મેનેજ કરો.'],
        ["Here's your account overview.", 'यहां आपके खाते का सारांश है।', 'અહીં તમારા એકાઉન્ટનો સારાંશ છે.'],
        ['Member since', 'सदस्यता शुरू', 'સભ્ય બન્યા'],
        ['Total Orders', 'कुल ऑर्डर', 'કુલ ઓર્ડર'],
        ['Wishlist Items', 'विशलिस्ट आइटम', 'વિશલિસ્ટ આઇટમ'],
        ['Cart Items', 'कार्ट आइटम', 'કાર્ટ આઇટમ'],
        ['Profile', 'प्रोफ़ाइल', 'પ્રોફાઇલ'],
        ['Profile photo saved.', 'प्रोफ़ाइल फ़ोटो सहेजी गई।', 'પ્રોફાઇલ ફોટો સાચવાયો.'],
        ['Profile photo removed.', 'प्रोफ़ाइल फ़ोटो हटा दी गई।', 'પ્રોફાઇલ ફોટો દૂર કર્યો.'],
        ['Saving profile photo…', 'प्रोफ़ाइल फ़ोटो सहेजी जा रही है…', 'પ્રોફાઇલ ફોટો સાચવાઈ રહ્યો છે…'],
        ['My Account', 'मेरा खाता', 'મારું એકાઉન્ટ'],
        ['Active', 'सक्रिय', 'સક્રિય'],
        ['Recent Orders', 'हाल के ऑर्डर', 'તાજેતરના ઓર્ડર'],
        ['Product', 'उत्पाद', 'ઉત્પાદન'],
        ['Date', 'तारीख', 'તારીખ'],
        ['Status', 'स्थिति', 'સ્થિતિ'],
        ['Cancel item', 'आइटम रद्द करें', 'આઇટમ રદ કરો'],
        ['Cancel entire order', 'पूरा ऑर्डर रद्द करें', 'આખો ઓર્ડર રદ કરો'],
        ['Items in this order', 'इस ऑर्डर के आइटम', 'આ ઓર્ડરના આઇટમ'],
        ['Amount', 'राशि', 'રકમ'],
        ['Total', 'कुल', 'કુલ'],
        ['Total Items:', 'कुल आइटम:', 'કુલ આઇટમ:'],
        ['Processing', 'प्रोसेसिंग', 'પ્રોસેસિંગ'],
        ['Shipped', 'भेज दिया गया', 'મોકલી દીધું'],
        ['Delivered', 'डिलीवर हो गया', 'ડિલિવર થયું'],
        ['Cancelled', 'रद्द', 'રદ'],
        ['No orders yet', 'अभी तक कोई ऑर्डर नहीं', 'હજુ સુધી કોઈ ઓર્ડર નથી'],
        ['No products found', 'कोई उत्पाद नहीं मिला', 'કોઈ ઉત્પાદન મળ્યું નથી'],
        ['Try a different search or reset filters.', 'कोई दूसरा खोज शब्द आज़माएं या फ़िल्टर रीसेट करें।', 'બીજું શોધો અથવા ફિલ્ટર રીસેટ કરો.'],
        ['Track and manage all your ShopLane orders.', 'अपने ShopLane के सभी ऑर्डर ट्रैक और प्रबंधित करें।', 'તમારા ShopLaneના બધા ઓર્ડર ટ્રૅક અને મેનેજ કરો.'],
        ['View and update your personal information.', 'अपनी व्यक्तिगत जानकारी देखें और अपडेट करें।', 'તમારી વ્યક્તિગત માહિતી જુઓ અને અપડેટ કરો.'],
        ['Select or search an address to fill your profile location.', 'प्रोफ़ाइल का स्थान भरने के लिए पता चुनें या खोजें।', 'પ્રોફાઇલનું સ્થાન ભરવા સરનામું પસંદ કરો અથવા શોધો.'],
        ['Complete your order securely.', 'अपना ऑर्डर सुरक्षित रूप से पूरा करें।', 'તમારો ઓર્ડર સુરક્ષિત રીતે પૂર્ણ કરો.'],
        ['100% Secure', '100% सुरक्षित', '100% સુરક્ષિત'],
        ['Easy Returns', 'आसान रिटर्न', 'સરળ રિટર્ન'],
        ['Estimated Delivery', 'अनुमानित डिलीवरी', 'અંદાજિત ડિલિવરી'],
        ['Unavailable in this demo', 'इस डेमो में उपलब्ध नहीं', 'આ ડેમોમાં ઉપલબ્ધ નથી'],
        ['Your order was recorded by this demo. Fulfillment and delivery are not configured.', 'आपका ऑर्डर इस डेमो में दर्ज किया गया। ऑर्डर की पूर्ति और डिलीवरी कॉन्फ़िगर नहीं हैं।', 'તમારો ઓર્ડર આ ડેમોમાં નોંધાયો છે. ઓર્ડર પૂર્ણતા અને ડિલિવરી ગોઠવેલ નથી.'],
        ['Ship To', 'यहां भेजें', 'અહીં મોકલો'],
        ['3 – 5 Business Days', '3 – 5 कार्यदिवस', '3 – 5 કામકાજના દિવસો'],
        ["We've sent you a confirmation with the order details.", 'हमने ऑर्डर की जानकारी के साथ पुष्टि भेज दी है।', 'અમે ઓર્ડરની વિગતો સાથે પુષ્ટિ મોકલી છે.'],
        ['Email: support@shoplane.com', 'ईमेल: support@shoplane.com', 'ઇમેઇલ: support@shoplane.com'],
        ['Search products', 'उत्पाद खोजें', 'ઉત્પાદનો શોધો'],
        ['My Wishlist', 'मेरी विशलिस्ट', 'મારી વિશલિસ્ટ'],
        ['Your wishlist is empty', 'आपकी विशलिस्ट खाली है', 'તમારી વિશલિસ્ટ ખાલી છે'],
        ['Add to Wishlist', 'विशलिस्ट में जोड़ें', 'વિશલિસ્ટમાં ઉમેરો'],
        ['Remove from Wishlist', 'विशलिस्ट से हटाएं', 'વિશલિસ્ટમાંથી દૂર કરો'],
        ['Start Shopping', 'खरीदारी शुरू करें', 'ખરીદી શરૂ કરો'],
        ['No users found', 'कोई उपयोगकर्ता नहीं मिला', 'કોઈ વપરાશકર્તા મળ્યો નથી'],
        ['My Cart', 'मेरा कार्ट', 'મારી કાર્ટ'],
        ["Products you've saved for later.", 'वे उत्पाद जिन्हें आपने बाद के लिए सहेजा है।', 'તમે પછી માટે સાચવેલા ઉત્પાદનો.'],
        ['Your cart is empty', 'आपका कार्ट खाली है', 'તમારી કાર્ટ ખાલી છે'],
        ['Place Order', 'ऑर्डर करें', 'ઓર્ડર આપો'],
        ['Place Secure Order', 'सुरक्षित ऑर्डर करें', 'સુરક્ષિત ઓર્ડર આપો'],
        ['Place Demo Order', 'डेमो ऑर्डर दें', 'ડેમો ઓર્ડર આપો'],
        ['Redemption unavailable', 'रिडेम्पशन उपलब्ध नहीं', 'રિડીમ કરવું ઉપલબ્ધ નથી'],
        ['Order Summary', 'ऑर्डर सारांश', 'ઓર્ડરનો સારાંશ'],
        ['Shipping Address', 'डिलीवरी का पता', 'શિપિંગ સરનામું'],
        ['Payment Method', 'भुगतान का तरीका', 'ચુકવણી પદ્ધતિ'],
        ['Cash on Delivery', 'कैश ऑन डिलीवरी', 'કેશ ઓન ડિલિવરી'],
        ['Card (Coming soon)', 'कार्ड (जल्द आ रहा है)', 'કાર્ડ (ટૂંક સમયમાં)'],
        ['UPI (Coming soon)', 'UPI (जल्द आ रहा है)', 'UPI (ટૂંક સમયમાં)'],
        ['Net Banking (Coming soon)', 'नेट बैंकिंग (जल्द आ रहा है)', 'નેટ બેન્કિંગ (ટૂંક સમયમાં)'],
        ['Delivery', 'डिलीवरी', 'ડિલિવરી'],
        ['To be confirmed', 'पुष्टि की जाएगी', 'પુષ્ટિ કરવામાં આવશે'],
        ['Items total', 'आइटम कुल', 'આઇટમનો કુલ'],
        ['Delivery details not configured', 'डिलीवरी विवरण कॉन्फ़िगर नहीं हैं', 'ડિલિવરીની વિગતો ગોઠવેલ નથી'],
        ['Returns policy unavailable', 'रिटर्न नीति उपलब्ध नहीं है', 'રિટર્ન નીતિ ઉપલબ્ધ નથી'],
        ['Cash on Delivery only', 'केवल कैश ऑन डिलीवरी', 'માત્ર કેશ ઑન ડિલિવરી'],
        ['Only Cash on Delivery is enabled. The demo does not process online payments.', 'केवल कैश ऑन डिलीवरी उपलब्ध है। यह डेमो ऑनलाइन भुगतान संसाधित नहीं करता।', 'માત્ર કેશ ઑન ડિલિવરી ઉપલબ્ધ છે. આ ડેમો ઑનલાઇન ચુકવણી કરતું નથી.'],
        ['Demo catalog: stock availability is not verified.', 'डेमो कैटलॉग: स्टॉक उपलब्धता सत्यापित नहीं है।', 'ડેમો કેટલોગ: સ્ટોક ઉપલબ્ધતાની પુષ્ટિ નથી.'],
        ['Coverage and charges not verified', 'कवरेज और शुल्क सत्यापित नहीं हैं', 'કવરેજ અને ચાર્જની પુષ્ટિ નથી'],
        ['Delivery serviceability cannot be checked in this demo.', 'इस डेमो में डिलीवरी सेवा उपलब्धता जांची नहीं जा सकती।', 'આ ડેમોમાં ડિલિવરી સેવા ઉપલબ્ધતા તપાસી શકાતી નથી.'],
        ['Demo catalog: stock and delivery coverage are not verified. Delivery charges are not included in the items total.', 'डेमो कैटलॉग: स्टॉक और डिलीवरी कवरेज सत्यापित नहीं हैं। आइटम कुल में डिलीवरी शुल्क शामिल नहीं हैं।', 'ડેમો કેટલોગ: સ્ટોક અને ડિલિવરી કવરેજની પુષ્ટિ નથી. આઇટમના કુલમાં ડિલિવરી ચાર્જ સામેલ નથી.'],
        ['Free Delivery', 'मुफ़्त डिलीवरी', 'મફત ડિલિવરી'],
        ['FREE', 'मुफ़्त', 'મફત'],
        ['Reset', 'रीसेट करें', 'રીસેટ કરો'],
        ['Clear all filters', 'सभी फ़िल्टर हटाएं', 'બધા ફિલ્ટર સાફ કરો'],
        ['All', 'सभी', 'બધા'],
        ['Clothing', 'कपड़े', 'કપડાં'],
        ['Accessories', 'एक्सेसरीज़', 'એસેસરીઝ'],
        ['Men Clothing', 'पुरुषों के कपड़े', 'પુરુષોનાં કપડાં'],
        ['Women Clothing', 'महिलाओं के कपड़े', 'મહિલાઓનાં કપડાં'],
        ['Men Accessories', 'पुरुषों की एक्सेसरीज़', 'પુરુષોની એસેસરીઝ'],
        ['Women Accessories', 'महिलाओं की एक्सेसरीज़', 'મહિલાઓની એસેસરીઝ'],
        ['Sort: Default', 'क्रम: डिफ़ॉल्ट', 'ક્રમ: ડિફૉલ્ટ'],
        ['Price: Low to High', 'कीमत: कम से ज़्यादा', 'કિંમત: ઓછીથી વધુ'],
        ['Price: High to Low', 'कीमत: ज़्यादा से कम', 'કિંમત: વધુથી ઓછી'],
        ['Name: A → Z', 'नाम: A → Z', 'નામ: A → Z'],
        ['Add to Cart', 'कार्ट में जोड़ें', 'કાર્ટમાં ઉમેરો'],
        ['Buy Now', 'अभी खरीदें', 'હમણાં ખરીદો'],
        ['Select Size', 'साइज़ चुनें', 'સાઇઝ પસંદ કરો'],
        ['Quantity', 'मात्रा', 'જથ્થો'],
        ['In Stock', 'स्टॉक में उपलब्ध', 'સ્ટૉકમાં ઉપલબ્ધ'],
        ['Out of Stock', 'स्टॉक में उपलब्ध नहीं', 'સ્ટૉકમાં ઉપલબ્ધ નથી'],
        ['Description', 'विवरण', 'વર્ણન'],
        ['Customer Reviews', 'ग्राहक समीक्षाएं', 'ગ્રાહક સમીક્ષાઓ'],
        ['No reviews yet. Be the first!', 'अभी कोई समीक्षा नहीं। पहली समीक्षा लिखें!', 'હજુ સમીક્ષા નથી. પ્રથમ સમીક્ષા લખો!'],
        ['Write a Review', 'समीक्षा लिखें', 'સમીક્ષા લખો'],
        ['Order Placed Successfully!', 'ऑर्डर सफलतापूर्वक दिया गया!', 'ઓર્ડર સફળતાપૂર્વક આપવામાં આવ્યો!'],
        ['Demo Order Recorded', 'डेमो ऑर्डर दर्ज हुआ', 'ડેમો ઓર્ડર નોંધાયો'],
        ['Your order has been placed and will be processed shortly.', 'आपका ऑर्डर मिल गया है और जल्द ही प्रोसेस किया जाएगा।', 'તમારો ઓર્ડર મળી ગયો છે અને ટૂંક સમયમાં પ્રોસેસ થશે.'],
        ['Go to Dashboard', 'डैशबोर्ड पर जाएं', 'ડેશબોર્ડ પર જાઓ'],
        ['View Dashboard', 'डैशबोर्ड देखें', 'ડેશબોર્ડ જુઓ'],
        ['Welcome Back', 'वापस स्वागत है', 'પાછા સ્વાગત છે'],
        ['Already have an account?', 'पहले से खाता है?', 'પહેલેથી એકાઉન્ટ છે?'],
        ['Login to continue shopping', 'खरीदारी जारी रखने के लिए लॉगिन करें', 'ખરીદી ચાલુ રાખવા લૉગિન કરો'],
        ["Don't have an account?", 'खाता नहीं है?', 'એકાઉન્ટ નથી?'],
        ['Forgot Password?', 'पासवर्ड भूल गए?', 'પાસવર્ડ ભૂલી ગયા?'],
        ['Create Account', 'खाता बनाएं', 'એકાઉન્ટ બનાવો'],
        ['Join ShopLane and start shopping', 'ShopLane से जुड़ें और खरीदारी शुरू करें', 'ShopLane સાથે જોડાઓ અને ખરીદી શરૂ કરો'],
        ['Full Name', 'पूरा नाम', 'પૂરું નામ'],
        ['Email Address', 'ईमेल पता', 'ઇમેઇલ સરનામું'],
        ['Mobile Number', 'मोबाइल नंबर', 'મોબાઇલ નંબર'],
        ['Password', 'पासवर्ड', 'પાસવર્ડ'],
        ['Confirm Password', 'पासवर्ड की पुष्टि करें', 'પાસવર્ડની પુષ્ટિ કરો'],
        ['Forgot Password', 'पासवर्ड भूल गए', 'પાસવર્ડ ભૂલી ગયા'],
        ['Reset Password', 'पासवर्ड रीसेट करें', 'પાસવર્ડ રીસેટ કરો'],
        ['Current Password', 'वर्तमान पासवर्ड', 'વર્તમાન પાસવર્ડ'],
        ['New Password', 'नया पासवर्ड', 'નવો પાસવર્ડ'],
        ['Confirm New Password', 'नए पासवर्ड की पुष्टि करें', 'નવા પાસવર્ડની પુષ્ટિ કરો'],
        ['Update Password', 'पासवर्ड अपडेट करें', 'પાસવર્ડ અપડેટ કરો'],
        ['OTP via Email', 'ईमेल से OTP', 'ઇમેઇલ દ્વારા OTP'],
        ['OTP will be sent to:', 'OTP यहां भेजा जाएगा:', 'OTP અહીં મોકલવામાં આવશે:'],
        ['Simulated SMS: Your OTP is', 'सिम्युलेटेड SMS: आपका OTP है', 'સિમ્યુલેટેડ SMS: તમારો OTP છે'],
        ['Enter your registered email address to receive an OTP.', 'OTP पाने के लिए अपना पंजीकृत ईमेल पता दर्ज करें।', 'OTP મેળવવા તમારું નોંધાયેલ ઇમેઇલ સરનામું દાખલ કરો.'],
        ['Enter the 6-digit OTP sent to your mobile number.', 'अपने मोबाइल नंबर पर भेजा गया 6 अंकों का OTP दर्ज करें।', 'તમારા મોબાઇલ નંબર પર મોકલાયેલ 6 અંકનો OTP દાખલ કરો.'],
        ['Simulated OTP:', 'सिम्युलेटेड OTP:', 'સિમ્યુલેટેડ OTP:'],
        ['OTP verified! Set your new password.', 'OTP सत्यापित! अपना नया पासवर्ड सेट करें।', 'OTP ચકાસાયું! તમારો નવો પાસવર્ડ સેટ કરો.'],
        ['Already have an account?', 'पहले से खाता है?', 'પહેલેથી એકાઉન્ટ છે?'],
        ['Thank you for shopping with', 'खरीदारी करने के लिए धन्यवाद,', 'ખરીદી કરવા બદલ આભાર,'],
        ['Send OTP', 'OTP भेजें', 'OTP મોકલો'],
        ['Verify OTP', 'OTP सत्यापित करें', 'OTP ચકાસો'],
        ['Resend OTP', 'OTP फिर से भेजें', 'OTP ફરીથી મોકલો'],
        ['Cancel', 'रद्द करें', 'રદ કરો'],
        ['Save', 'सहेजें', 'સાચવો'],
        ['Save Changes', 'बदलाव सहेजें', 'ફેરફારો સાચવો'],
        ['Change Password', 'पासवर्ड बदलें', 'પાસવર્ડ બદલો'],
        ['Personal Information', 'व्यक्तिगत जानकारी', 'વ્યક્તિગત માહિતી'],
        ['Update your details below and save.', 'नीचे अपनी जानकारी अपडेट करके सहेजें।', 'નીચે તમારી વિગતો અપડેટ કરીને સાચવો.'],
        ['Date of Birth', 'जन्म तिथि', 'જન્મ તારીખ'],
        ['Address', 'पता', 'સરનામું'],
        ['Upload photo', 'फ़ोटो अपलोड करें', 'ફોટો અપલોડ કરો'],
        ['Remove', 'हटाएं', 'દૂર કરો'],
        ['Saved Address', 'सहेजा गया पता', 'સાચવેલું સરનામું'],
        ['Change Location', 'स्थान बदलें', 'સ્થાન બદલો'],
        ['No saved location yet.', 'अभी तक कोई स्थान सहेजा नहीं गया।', 'હજુ સુધી કોઈ સ્થાન સાચવ્યું નથી.'],
        ['Premium Customer', 'प्रीमियम ग्राहक', 'પ્રીમિયમ ગ્રાહક'],
        ['Points', 'पॉइंट्स', 'પૉઇન્ટ્સ'],
        ['pts', 'पॉइंट्स', 'પૉઇન્ટ્સ'],
        ['ShopLane Rewards', 'ShopLane रिवॉर्ड्स', 'ShopLane રિવોર્ડ્સ'],
        ['Keep shopping to earn more!', 'और पॉइंट्स कमाने के लिए खरीदारी जारी रखें!', 'વધુ પૉઇન્ટ્સ મેળવવા ખરીદી ચાલુ રાખો!'],
        ['How to Earn', 'कैसे कमाएं', 'કેવી રીતે મેળવો'],
        ['Tier Benefits', 'टियर के लाभ', 'ટિયરના લાભો'],
        ['5% extra discount', '5% अतिरिक्त छूट', '5% વધારાનું ડિસ્કાઉન્ટ'],
        ['10% off + free delivery', '10% छूट + मुफ़्त डिलीवरी', '10% છૂટ + મફત ડિલિવરી'],
        ['per ₹100 after an order is delivered.', 'ऑर्डर डिलीवर होने पर हर ₹100 पर।', 'ઓર્ડર ડિલિવર થયા પછી દરેક ₹100 દીઠ.'],
        ['welcome bonus, granted once to your account.', 'स्वागत बोनस, आपके खाते में केवल एक बार मिलता है।', 'વેલકમ બોનસ, તમારા એકાઉન્ટમાં એક જ વાર મળે છે.'],
        ['Coming soon; reviews are not yet connected to rewards.', 'जल्द आ रहा है; समीक्षाओं को अभी रिवॉर्ड्स से नहीं जोड़ा गया है।', 'ટૂંક સમયમાં; સમીક્ષાઓ હજી રિવોર્ડ્સ સાથે જોડાયેલી નથી.'],
        ['Coming soon; wishlist activity does not yet earn points.', 'जल्द आ रहा है; विशलिस्ट गतिविधि से अभी पॉइंट्स नहीं मिलते।', 'ટૂંક સમયમાં; વિશલિસ્ટ પ્રવૃત્તિથી હજી પૉઇન્ટ્સ મળતા નથી.'],
        ['Coming soon; referrals are not yet available.', 'जल्द आ रहा है; रेफ़रल अभी उपलब्ध नहीं हैं।', 'ટૂંક સમયમાં; રેફરલ હજી ઉપલબ્ધ નથી.'],
        ['Coming soon; birthday rewards are not yet available.', 'जल्द आ रहा है; जन्मदिन रिवॉर्ड्स अभी उपलब्ध नहीं हैं।', 'ટૂંક સમયમાં; જન્મદિવસ રિવોર્ડ્સ હજી ઉપલબ્ધ નથી.'],
        ['On your next order', 'आपके अगले ऑर्डर पर', 'તમારા આગામી ઓર્ડર પર'],
        ['On orders above ₹499', '₹499 से अधिक के ऑर्डर पर', '₹499થી વધુના ઓર્ડર પર'],
        ['On orders above ₹999', '₹999 से अधिक के ऑर्डर पर', '₹999થી વધુના ઓર્ડર પર'],
        ['On any order', 'किसी भी ऑर्डर पर', 'કોઈપણ ઓર્ડર પર'],
        ['Rewards are a local preview only; redeemed discounts are not applied to real orders.', 'रिवॉर्ड्स केवल पूर्वावलोकन हैं; रिडीम की गई छूट वास्तविक ऑर्डर पर लागू नहीं होती।', 'રિવોર્ડ્સ માત્ર પ્રીવ્યૂ છે; રિડીમ કરેલી છૂટ વાસ્તવિક ઓર્ડર પર લાગુ થતી નથી.'],
        ['Reward examples (redemption is not available yet):', 'रिवॉर्ड के उदाहरण (रिडेम्पशन अभी उपलब्ध नहीं है):', 'રિવોર્ડના ઉદાહરણો (રિડીમ કરવું હજી ઉપલબ્ધ નથી):'],
        ['Preview only', 'केवल पूर्वावलोकन', 'માત્ર પ્રીવ્યૂ'],
        ['Discount unavailable at checkout', 'चेकआउट पर छूट उपलब्ध नहीं', 'ચેકઆઉટ પર ડિસ્કાઉન્ટ ઉપલબ્ધ નથી'],
        ['Points can still be earned, but redemption and tier benefits are inactive; points will not be deducted.', 'पॉइंट्स अभी भी कमाए जा सकते हैं, लेकिन रिडेम्पशन और टियर लाभ निष्क्रिय हैं; पॉइंट्स नहीं काटे जाएंगे।', 'પૉઇન્ટ્સ હજી મેળવી શકાય છે, પરંતુ રિડીમ અને ટિયર લાભ નિષ્ક્રિય છે; પૉઇન્ટ્સ કપાશે નહીં.'],
        ['Tier preview; benefits inactive', 'टियर पूर्वावलोकन; लाभ निष्क्रिय', 'ટિયર પ્રીવ્યૂ; લાભ નિષ્ક્રિય'],
        ['Delete Account?', 'खाता हटाएं?', 'એકાઉન્ટ કાઢી નાખવું છે?'],
        ['Your Password', 'आपका पासवर्ड', 'તમારો પાસવર્ડ'],
        ['Yes, Delete My Account', 'हां, मेरा खाता हटाएं', 'હા, મારું એકાઉન્ટ કાઢી નાખો'],
        ['Confirm Redemption', 'रिडीम करने की पुष्टि करें', 'રિડીમ કરવાની પુષ્ટિ કરો'],
        ['You have', 'आपके पास', 'તમારી પાસે'],
        ["Choose how you'd like to use them:", 'चुनें कि आप उनका उपयोग कैसे करना चाहते हैं:', 'તમે તેનો ઉપયોગ કેવી રીતે કરવા માંગો છો તે પસંદ કરો:'],
        ['This will permanently remove your account, orders, cart and wishlist. Enter your password to confirm.', 'इससे आपका खाता, ऑर्डर, कार्ट और विशलिस्ट हमेशा के लिए हट जाएंगे। पुष्टि करने के लिए पासवर्ड दर्ज करें।', 'આથી તમારું એકાઉન્ટ, ઓર્ડર, કાર્ટ અને વિશલિસ્ટ કાયમ માટે દૂર થશે. પુષ્ટિ માટે પાસવર્ડ દાખલ કરો.'],
        ['= ₹10 Discount', '= ₹10 की छूट', '= ₹10 ડિસ્કાઉન્ટ'],
        ['= ₹30 Discount', '= ₹30 की छूट', '= ₹30 ડિસ્કાઉન્ટ'],
        ['= ₹75 Discount', '= ₹75 की छूट', '= ₹75 ડિસ્કાઉન્ટ'],
        ['= ₹200 Discount', '= ₹200 की छूट', '= ₹200 ડિસ્કાઉન્ટ'],
        ['Redemptions are saved to your account across devices. Discounts are previews and are not applied to orders.', 'रिडीम की जानकारी आपके खाते में सभी डिवाइस पर सहेजी जाती है। छूट केवल पूर्वावलोकन है और ऑर्डर पर लागू नहीं होती।', 'રિડીમની વિગતો તમારા એકાઉન્ટમાં બધા ઉપકરણો પર સાચવાય છે. છૂટ માત્ર પ્રીવ્યૂ છે અને ઓર્ડર પર લાગુ થતી નથી.'],
        ['Notifications', 'सूचनाएं', 'સૂચનાઓ'],
        ['Appearance', 'दिखावट', 'દેખાવ'],
        ['Bronze', 'ब्रॉन्ज़', 'બ્રોન્ઝ'],
        ['Silver', 'सिल्वर', 'સિલ્વર'],
        ['Gold', 'गोल्ड', 'ગોલ્ડ'],
        ['Privacy & Security', 'गोपनीयता और सुरक्षा', 'ગોપનીયતા અને સુરક્ષા'],
        ['Danger Zone', 'खतरा क्षेत्र', 'જોખમ ઝોન'],
        ['Language', 'भाषा', 'ભાષા'],
        ['Currency', 'मुद्रा', 'ચલણ'],
        ['Delete Account', 'खाता हटाएं', 'એકાઉન્ટ કાઢી નાખો'],
        ['Save Settings', 'सेटिंग्स सहेजें', 'સેટિંગ્સ સાચવો'],
        ['Manage your account, preferences and rewards.', 'अपना खाता, प्राथमिकताएं और रिवॉर्ड्स प्रबंधित करें।', 'તમારું એકાઉન્ટ, પસંદગીઓ અને રિવોર્ડ્સ મેનેજ કરો.'],
        ["Every action on ShopLane earns you reward points. Here's how:", 'ShopLane पर हर गतिविधि से रिवॉर्ड पॉइंट्स मिलते हैं। जानें कैसे:', 'ShopLane પર દરેક પ્રવૃત્તિથી રિવોર્ડ પૉઇન્ટ્સ મળે છે. જાણો કેવી રીતે:'],
        ['Place an Order', 'ऑर्डर दें', 'ઓર્ડર આપો'],
        ['Sign Up', 'साइन अप करें', 'સાઇન અપ કરો'],
        ['Write a Review', 'समीक्षा लिखें', 'સમીક્ષા લખો'],
        ['Add to Wishlist', 'विशलिस्ट में जोड़ें', 'વિશલિસ્ટમાં ઉમેરો'],
        ['Refer a Friend', 'दोस्त को आमंत्रित करें', 'મિત્રને આમંત્રણ આપો'],
        ['Birthday Bonus', 'जन्मदिन बोनस', 'જન્મદિવસ બોનસ'],
        ['Earn', 'कमाएं', 'મેળવો'],
        ['100 pts', '100 पॉइंट्स', '100 પૉઇન્ટ્સ'],
        ['Standard benefits', 'सामान्य लाभ', 'સામાન્ય લાભ'],
        ['No points activity yet. Start shopping to earn!', 'अभी कोई पॉइंट गतिविधि नहीं। कमाने के लिए खरीदारी शुरू करें!', 'હજુ પૉઇન્ટ પ્રવૃત્તિ નથી. પૉઇન્ટ મેળવવા ખરીદી શરૂ કરો!'],
        ['Order Updates', 'ऑर्डर अपडेट', 'ઓર્ડર અપડેટ્સ'],
        ['Get notified when your order status changes.', 'ऑर्डर की स्थिति बदलने पर सूचना पाएं।', 'ઓર્ડરની સ્થિતિ બદલાય ત્યારે સૂચના મેળવો.'],
        ['Promotional Emails', 'प्रचार ईमेल', 'પ્રમોશનલ ઇમેઇલ્સ'],
        ['Receive deals, offers and new arrivals.', 'डील, ऑफ़र और नए उत्पादों की जानकारी पाएं।', 'ડીલ, ઑફર અને નવા ઉત્પાદનોની માહિતી મેળવો.'],
        ['Wishlist Alerts', 'विशलिस्ट अलर्ट', 'વિશલિસ્ટ એલર્ટ્સ'],
        ['Get notified when wishlist items go on sale.', 'विशलिस्ट के उत्पादों पर छूट आने पर सूचना पाएं।', 'વિશલિસ્ટની વસ્તુઓ પર વેચાણ હોય ત્યારે સૂચના મેળવો.'],
        ['Get notified when you earn or can redeem points.', 'पॉइंट्स कमाने या रिडीम करने पर सूचना पाएं।', 'પૉઇન્ટ્સ મેળવો અથવા રિડીમ કરી શકો ત્યારે સૂચના મેળવો.'],
        ['Preference only: prices are currently shown in INR and are not converted.', 'यह केवल प्राथमिकता है: कीमतें अभी INR में दिखाई जाती हैं और बदली नहीं जातीं।', 'આ માત્ર પસંદગી છે: કિંમતો હાલમાં INRમાં દર્શાવાય છે અને રૂપાંતરિત થતી નથી.'],
        ['Unavailable until server-side two-factor verification is configured.', 'सर्वर पर दो-चरण सत्यापन सेट होने तक उपलब्ध नहीं।', 'સર્વર પર ટૂ-ફેક્ટર ચકાસણી ગોઠવાય ત્યાં સુધી ઉપલબ્ધ નથી.'],
        ['Unavailable: login details are not stored by this preference.', 'उपलब्ध नहीं: यह विकल्प लॉगिन जानकारी सहेजता नहीं है।', 'ઉપલબ્ધ નથી: આ પસંદગી લૉગિન વિગતો સાચવતી નથી.'],
        ['Permanently delete your ShopLane account, all orders, cart and wishlist. This cannot be undone.', 'अपना ShopLane खाता, सभी ऑर्डर, कार्ट और विशलिस्ट हमेशा के लिए हटाएं। इसे वापस नहीं किया जा सकता।', 'તમારું ShopLane એકાઉન્ટ, બધા ઓર્ડર, કાર્ટ અને વિશલિસ્ટ કાયમ માટે કાઢી નાખો. આ પાછું ફેરવી શકાશે નહીં.'],
        ['Changes the display language across the entire website.', 'पूरी वेबसाइट की भाषा बदलें।', 'આખી વેબસાઇટની ભાષા બદલો.'],
        ['How to Earn Points', 'पॉइंट्स कैसे कमाएं', 'પૉઇન્ટ્સ કેવી રીતે મેળવો'],
        ['Redeem Points', 'पॉइंट्स रिडीम करें', 'પૉઇન્ટ્સ રિડીમ કરો'],
        ['Points History', 'पॉइंट्स का इतिहास', 'પૉઇન્ટ્સનો ઇતિહાસ'],
        ['Redeem Selected', 'चुने हुए रिडीम करें', 'પસંદ કરેલા રિડીમ કરો'],
        ['Order Updates', 'ऑर्डर अपडेट', 'ઓર્ડર અપડેટ્સ'],
        ['Promotions', 'ऑफ़र', 'પ્રમોશન્સ'],
        ['Wishlist Updates', 'विशलिस्ट अपडेट', 'વિશલિસ્ટ અપડેટ્સ'],
        ['Reward Points', 'रिवॉर्ड पॉइंट्स', 'રિવોર્ડ પૉઇન્ટ્સ'],
        ['Two-Factor Authentication', 'दो-चरण प्रमाणीकरण', 'ટૂ-ફેક્ટર ઓથેન્ટિકેશન'],
        ['Save Login Info', 'लॉगिन जानकारी सहेजें', 'લૉગિન માહિતી સાચવો'],
        ['Email', 'ईमेल', 'ઇમેઇલ'],
        ['Mobile', 'मोबाइल', 'મોબાઇલ'],
        ['User', 'उपयोगकर्ता', 'વપરાશકર્તા'],
        ['Users', 'उपयोगकर्ता', 'વપરાશકર્તાઓ'],
        ['Admin Panel', 'एडमिन पैनल', 'એડમિન પેનલ'],
        ['Update', 'अपडेट करें', 'અપડેટ કરો'],
        ['Loading…', 'लोड हो रहा है…', 'લોડ થઈ રહ્યું છે…'],
        ['Loading...', 'लोड हो रहा है...', 'લોડ થઈ રહ્યું છે...'],
        ['placeholder:Email Address', 'ईमेल पता', 'ઇમેઇલ સરનામું'],
        ['placeholder:Email', 'ईमेल', 'ઇમેઇલ'],
        ['placeholder:Registered Email Address', 'पंजीकृत ईमेल पता', 'નોંધાયેલ ઇમેઇલ સરનામું'],
        ['placeholder:Full Name', 'पूरा नाम', 'પૂરું નામ'],
        ['placeholder:Mobile Number', 'मोबाइल नंबर', 'મોબાઇલ નંબર'],
        ['placeholder:Password', 'पासवर्ड', 'પાસવર્ડ'],
        ['placeholder:Confirm Password', 'पासवर्ड की पुष्टि करें', 'પાસવર્ડની પુષ્ટિ કરો'],
        ['placeholder:Search products…', 'उत्पाद खोजें…', 'ઉત્પાદનો શોધો…'],
        ['placeholder:Search for Clothing and Accessories', 'कपड़े और एक्सेसरीज़ खोजें', 'કપડાં અને એસેસરીઝ શોધો'],
        ['placeholder:Search products', 'उत्पाद खोजें', 'ઉત્પાદનો શોધો'],
        ['placeholder:First Name', 'पहला नाम', 'પ્રથમ નામ'],
        ['placeholder:Last Name', 'उपनाम', 'અટક'],
        ['placeholder:City', 'शहर', 'શહેર'],
        ['placeholder:State', 'राज्य', 'રાજ્ય'],
        ['placeholder:Country', 'देश', 'દેશ'],
        ['placeholder:Pincode', 'पिनकोड', 'પિનકોડ'],
        ['placeholder:Complete Address (Street, Area)', 'पूरा पता (सड़क, क्षेत्र)', 'સંપૂર્ણ સરનામું (શેરી, વિસ્તાર)'],
        ['placeholder:Enter your current password', 'अपना वर्तमान पासवर्ड दर्ज करें', 'તમારો વર્તમાન પાસવર્ડ દાખલ કરો']
    ];
    TEXT_ENTRIES.forEach(function(entry) {
        TEXT_TRANSLATIONS.hi[entry[0]] = entry[1];
        TEXT_TRANSLATIONS.gu[entry[0]] = entry[2];
    });
    var sourceTextByNode = new WeakMap();
    var lastTranslatedTextByNode = new WeakMap();
    var sourcePlaceholderByElement = new WeakMap();
    var lastTranslatedPlaceholderByElement = new WeakMap();
    var sourceAttributesByElement = new WeakMap();
    var lastTranslatedAttributesByElement = new WeakMap();
    var sourceTitle = document.title;
    var lastTranslatedTitle = '';
    var PAGE_TITLES = {
        'Dashboard | ShopLane': ['डैशबोर्ड | ShopLane', 'ડેશબોર્ડ | ShopLane'],
        'My Profile | ShopLane': ['मेरी प्रोफ़ाइल | ShopLane', 'મારી પ્રોફાઇલ | ShopLane'],
        'Settings | ShopLane': ['सेटिंग्स | ShopLane', 'સેટિંગ્સ | ShopLane'],
        'Cart | ShopLane': ['कार्ट | ShopLane', 'કાર્ટ | ShopLane'],
        'Checkout | ShopLane': ['चेकआउट | ShopLane', 'ચેકઆઉટ | ShopLane'],
        'My Orders | ShopLane': ['मेरे ऑर्डर | ShopLane', 'મારા ઓર્ડર | ShopLane'],
        'Login | ShopLane': ['लॉगिन | ShopLane', 'લૉગિન | ShopLane'],
        'Signup | ShopLane': ['साइन अप | ShopLane', 'સાઇન અપ | ShopLane'],
        'Forgot Password | ShopLane': ['पासवर्ड भूल गए | ShopLane', 'પાસવર્ડ ભૂલી ગયા | ShopLane'],
        'Order Successful | ShopLane': ['ऑर्डर सफल | ShopLane', 'ઓર્ડર સફળ | ShopLane'],
        'Order Placed | ShopLane': ['ऑर्डर दिया गया | ShopLane', 'ઓર્ડર આપવામાં આવ્યો | ShopLane'],
        'Wishlist | ShopLane': ['विशलिस्ट | ShopLane', 'વિશલિસ્ટ | ShopLane'],
        'SHOPLANE | Home': ['ShopLane | होम', 'ShopLane | હોમ'],
        'Product Details | ShopLane': ['उत्पाद विवरण | ShopLane', 'ઉત્પાદન વિગતો | ShopLane']
    };

    function getOriginalText(node) {
        var text = node.nodeValue;
        if (sourceTextByNode.has(node) &&
            (!lastTranslatedTextByNode.has(node) || lastTranslatedTextByNode.get(node) === text)) {
            return sourceTextByNode.get(node);
        }
        var reverse = currentLang !== 'en' && TEXT_TRANSLATIONS[currentLang];
        var original = reverse && Object.keys(reverse).find(function(key) {
            return reverse[key] === text.trim();
        });
        original = original || text.trim();
        sourceTextByNode.set(node, original);
        lastTranslatedTextByNode.delete(node);
        return original;
    }

    function translateTextNodes(root) {
        if (!root || !document.createTreeWalker) return;
        var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode: function(node) {
                var parent = node.parentElement;
                if (!node.nodeValue.trim() || !parent ||
                    /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|INPUT|OPTION)$/.test(parent.tagName)) {
                    return NodeFilter.FILTER_REJECT;
                }
                return NodeFilter.FILTER_ACCEPT;
            }
        });
        var nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        nodes.forEach(function(node) {
            var original = getOriginalText(node);
            var translation = TEXT_TRANSLATIONS[currentLang] && TEXT_TRANSLATIONS[currentLang][original];
            if (!translation && TEXT_TRANSLATIONS[currentLang]) {
                var prefix = Object.keys(TEXT_TRANSLATIONS[currentLang]).find(function(key) {
                    return key.slice(-1) === ':' && original.indexOf(key) === 0;
                });
                if (prefix) {
                    translation = TEXT_TRANSLATIONS[currentLang][prefix] + original.slice(prefix.length);
                }
            }
            if (!translation && currentLang !== 'en') {
                var pointsMatch = original.match(/^([\d,]+) pts(?: to (Silver|Gold))?$/);
                if (pointsMatch) {
                    var pointsLabel = currentLang === 'hi' ? 'पॉइंट्स' : 'પૉઇન્ટ્સ';
                    var tierLabel = pointsMatch[2] === 'Silver'
                        ? (currentLang === 'hi' ? 'सिल्वर' : 'સિલ્વર')
                        : (currentLang === 'hi' ? 'गोल्ड' : 'ગોલ્ડ');
                    translation = pointsMatch[1] + ' ' + pointsLabel +
                        (pointsMatch[2] ? (currentLang === 'hi' ? ' तक ' : ' માટે ') + tierLabel : '');
                }
                var orderCountMatch = original.match(/^(\d+) orders? placed$/);
                if (!translation && orderCountMatch) {
                    translation = orderCountMatch[1] + (currentLang === 'hi' ? ' ऑर्डर दिए गए' : ' ઓર્ડર આપ્યા');
                }
                var pointsRangeMatch = original.match(/^([\d,]+)[–-]([\d,]+) pts$/);
                if (!translation && pointsRangeMatch) {
                    var pointsWord = currentLang === 'hi' ? 'पॉइंट्स' : 'પૉઇન્ટ્સ';
                    translation = pointsRangeMatch[1] + '–' + pointsRangeMatch[2] + ' ' + pointsWord;
                }
                var pointsPlusMatch = original.match(/^([\d,]+)\+ pts$/);
                if (!translation && pointsPlusMatch) {
                    translation = pointsPlusMatch[1] + '+ ' +
                        (currentLang === 'hi' ? 'पॉइंट्स' : 'પૉઇન્ટ્સ');
                }
                var redemptionMatch = original.match(/^Redeem ([\d,]+) points for (.+) discount on your next order\?$/);
                if (!translation && redemptionMatch) {
                    translation = currentLang === 'hi'
                        ? 'अगले ऑर्डर पर ' + redemptionMatch[2] + ' की छूट के लिए ' + redemptionMatch[1] + ' पॉइंट्स रिडीम करें?'
                        : 'આગામી ઓર્ડર પર ' + redemptionMatch[2] + ' ડિસ્કાઉન્ટ માટે ' + redemptionMatch[1] + ' પૉઇન્ટ્સ રિડીમ કરો?';
                }
            }
            var current = node.nodeValue;
            var leading = current.match(/^\s*/)[0];
            var trailing = current.match(/\s*$/)[0];
            var next = leading + (translation || original) + trailing;
            lastTranslatedTextByNode.set(node, next);
            if (current !== next) node.nodeValue = next;
        });
    }

    function getLang() {
        try {
            var s = JSON.parse(localStorage.getItem('shoplane_settings_' +
                ((JSON.parse(localStorage.getItem('shoplane_session') || '{}')).id || 'guest')
            ) || '{}');
            return s.lang || localStorage.getItem('shoplane_lang') || 'en';
        } catch(e) { return 'en'; }
    }

    function t(key) {
        var lang = currentLang;
        return (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) ||
               (TRANSLATIONS['en'] && TRANSLATIONS['en'][key]) ||
               key;
    }

    /* Apply translations to elements with data-i18n attribute */
    function apply() {
        currentLang = getLang();
        if (!TRANSLATIONS[currentLang]) currentLang = 'en';
        document.querySelectorAll('[data-i18n]').forEach(function(el) {
            var key = el.getAttribute('data-i18n');
            var val = t(key);
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.placeholder = val;
            } else {
                el.textContent = val;
            }
        });
        /* Apply placeholders via data-i18n-placeholder */
        document.querySelectorAll('[data-i18n-placeholder]').forEach(function(el) {
            el.placeholder = t(el.getAttribute('data-i18n-placeholder'));
        });
        document.querySelectorAll('[placeholder]').forEach(function(el) {
            if (el.hasAttribute('data-i18n-placeholder')) return;
            if (!sourcePlaceholderByElement.has(el) ||
                (lastTranslatedPlaceholderByElement.has(el) &&
                    lastTranslatedPlaceholderByElement.get(el) !== el.placeholder)) {
                var reversePlaceholder = TEXT_TRANSLATIONS[currentLang] &&
                    Object.keys(TEXT_TRANSLATIONS[currentLang]).find(function(key) {
                        return key.indexOf('placeholder:') === 0 &&
                            TEXT_TRANSLATIONS[currentLang][key] === el.placeholder;
                    });
                sourcePlaceholderByElement.set(el, reversePlaceholder
                    ? reversePlaceholder.slice('placeholder:'.length)
                    : el.placeholder);
                lastTranslatedPlaceholderByElement.delete(el);
            }
            var sourcePlaceholder = sourcePlaceholderByElement.get(el);
            var translation = TEXT_TRANSLATIONS[currentLang] &&
                TEXT_TRANSLATIONS[currentLang]['placeholder:' + sourcePlaceholder];
            if (translation) el.placeholder = translation;
            else el.placeholder = sourcePlaceholder;
            lastTranslatedPlaceholderByElement.set(el, el.placeholder);
        });
        document.querySelectorAll('[title], [aria-label]').forEach(function(el) {
            var attributes = ['title', 'aria-label'].filter(function(attribute) {
                return el.hasAttribute(attribute);
            });
            attributes.forEach(function(attribute) {
                var current = el.getAttribute(attribute);
                var saved = sourceAttributesByElement.get(el) || {};
                var last = lastTranslatedAttributesByElement.get(el) || {};
                if (!(attribute in saved) || (attribute in last && last[attribute] !== current)) {
                    var reverseAttribute = TEXT_TRANSLATIONS[currentLang] &&
                        Object.keys(TEXT_TRANSLATIONS[currentLang]).find(function(key) {
                            return TEXT_TRANSLATIONS[currentLang][key] === current;
                        });
                    saved[attribute] = reverseAttribute || current;
                    sourceAttributesByElement.set(el, saved);
                }
                var original = saved[attribute];
                var translated = TEXT_TRANSLATIONS[currentLang] &&
                    TEXT_TRANSLATIONS[currentLang][original];
                el.setAttribute(attribute, translated || original);
                last[attribute] = el.getAttribute(attribute);
                lastTranslatedAttributesByElement.set(el, last);
            });
        });
        translateTextNodes(document.body);
        if (!lastTranslatedTitle || document.title === lastTranslatedTitle) {
            var titleTranslation = currentLang !== 'en' && PAGE_TITLES[sourceTitle] &&
                (typeof PAGE_TITLES[sourceTitle] === 'string'
                    ? PAGE_TITLES[sourceTitle]
                    : PAGE_TITLES[sourceTitle][currentLang === 'hi' ? 0 : 1]);
            document.title = titleTranslation || sourceTitle;
            lastTranslatedTitle = document.title;
        } else {
            sourceTitle = document.title;
            lastTranslatedTitle = '';
        }
        /* Update html lang attribute */
        document.documentElement.lang = currentLang;
    }

    function setLang(lang) {
        if (!TRANSLATIONS[lang]) return;
        /* persist to settings */
        try {
            var userId = (JSON.parse(localStorage.getItem('shoplane_session') || '{}')).id || 'guest';
            var key    = 'shoplane_settings_' + userId;
            var s      = JSON.parse(localStorage.getItem(key) || '{}');
            s.lang     = lang;
            localStorage.setItem(key, JSON.stringify(s));
            localStorage.setItem('shoplane_lang', lang);
        } catch(e) {}
        currentLang = lang;
        apply();
    }

    window.i18n = { t: t, apply: apply, setLang: setLang, getLang: getLang, langs: Object.keys(TRANSLATIONS) };

    /* Auto-apply on DOMContentLoaded */
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', apply);
    } else {
        apply();
    }
    if (typeof MutationObserver !== 'undefined') {
        function observePageText() {
            if (!document.body || document.body.dataset.i18nObserved) return;
            document.body.dataset.i18nObserved = 'true';
            new MutationObserver(function(records) {
                records.forEach(function(record) {
                    if (record.type === 'characterData') {
                        translateTextNodes(record.target.parentElement);
                    } else {
                        record.addedNodes.forEach(function(node) {
                            if (node.nodeType === 1) translateTextNodes(node);
                            else if (node.nodeType === 3) translateTextNodes(node.parentElement);
                        });
                    }
                });
            }).observe(document.body, { childList: true, characterData: true, subtree: true });
        }
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', observePageText);
        } else {
            observePageText();
        }
    }

})(window);

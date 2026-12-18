# E-CommerceWebsite
 A mobile responsive sample of E-Commerce Website using HTML, CSS, JavaScript and API's

## Running locally

1. Open a terminal in the project directory (the same directory as this README), then enter the backend folder:
   ```powershell
   Set-Location .\backend
   ```
   If you opened the outer `E-CommerceWebsite-master (2)` folder, first enter the nested project folder:
   ```powershell
   Set-Location .\E-CommerceWebsite-master\E-CommerceWebsite-master\backend
   ```
2. Copy `.env.example` to `.env` if needed, replace the JWT and admin secrets, and set a valid `MONGO_URI`. Keep `.env` private and do not commit it.
3. From `backend`, run `npm install` once, then `npm run dev`. Do not run `npm run dev` from the outer project folder; it has no `package.json`.
4. Serve the project directory (the parent of `backend`) with VS Code Live Server (port 5500) and open `index.html`.
5. Account, cart, wishlist, and order features require the backend and MongoDB. Processing orders can be cancelled fully or item by item from My Orders. Only Cash on Delivery is available; online payments are not configured.

## Demo catalog and checkout limitations

The displayed products and prices use the bundled catalog snapshot in `data/products.json`, based on a public demo catalog. The home page loads this local file so displaying products does not depend on the public API being reachable. The backend checks product identity and prices against the demo catalog when items are added and again before an order is placed, but this is not a production-managed inventory. Stock, delivery coverage, delivery charges, return policies, and order fulfillment are not configured. Orders recorded by this project are demo orders and should not be treated as real purchases.

The chatbot uses a server-side Groq API key. Set `GROQ_API_KEY` in `backend/.env` to enable it; never put provider keys in frontend files. The chatbot does not receive account details automatically.

Reward balances and history are stored with the user's MongoDB account. The backend grants a one-time 100-point welcome bonus and awards 10 points per ₹100 on delivered orders. Redemption and tier benefits are previews only; points cannot be redeemed until discounts are actually applied during checkout.
 
 
 
### Home page
![1](https://user-images.githubusercontent.com/17312616/65086776-b1beb080-d9d0-11e9-9983-143d61ed8fdc.png)



### Content Description page
![2](https://user-images.githubusercontent.com/17312616/65086777-b1beb080-d9d0-11e9-9e2b-af3b7210bdf3.png)



### Ordered List page
![3](https://user-images.githubusercontent.com/17312616/65086778-b2574700-d9d0-11e9-9377-8e4886f582a8.png)



### Order confirm page
![4](https://user-images.githubusercontent.com/17312616/65086779-b2efdd80-d9d0-11e9-95d5-4b1a48eafe04.png)

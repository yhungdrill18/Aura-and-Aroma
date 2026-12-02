# Aura and Aroma

A simple perfume shop with a password-protected product admin dashboard. Prices are displayed in Ghana cedis (GH₵).

## Run locally
1. Install Node.js 16 or newer.
2. Open a terminal in this folder.
3. Set a private admin password and start the server:
   - Windows PowerShell: `$env:ADMIN_PASSWORD="choose-a-strong-password"; node server.js`
   - macOS/Linux: `ADMIN_PASSWORD="choose-a-strong-password" node server.js`
4. Open `http://localhost:3000` for the shop.
5. Open `http://localhost:3000/admin.html` to add, edit, hide, restock or delete perfumes.

The admin dashboard supports product photos, descriptions, fragrance concentration, scent notes, bottle sizes, prices, stock visibility, and JSON catalogue export/import. With the server running, changes are saved in `data/products.json` and appear on the shop.

## Before going live
Update the WhatsApp number, email, Instagram, phone and address in `js/data.js`. Replace sample products/prices with your real stock. Set a strong `ADMIN_PASSWORD`; do not publish using the example password. Configure HTTPS and persistent storage on your hosting provider. Review privacy/terms for your business and Ghanaian legal requirements.

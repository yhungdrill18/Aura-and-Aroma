# AURA AND AROMA

A professional online perfume store with a password-protected product admin dashboard. Prices are displayed in Ghana cedis (GH₵).

## Features
- Online perfume catalogue
- Product photos and descriptions
- Shopping cart
- Admin dashboard
- Add, edit, hide, restock and delete products
- Supabase database integration for product storage

## Run locally
1. Install Node.js.
2. Open a terminal in the project folder.
3. Install dependencies using `npm install`.
4. Configure your private environment variables in `.env`.
5. Start the server using `node server.js`.
6. Open `http://localhost:3000` for the shop.
7. Open `http://localhost:3000/admin.html` for the admin dashboard.

## Database
The product catalogue is stored in Supabase using the `shop_catalogue` table.

## Security
- Keep `.env` private.
- Never publish your Supabase secret key.
- Use a strong admin password.
- Enable HTTPS when deploying online.

## Project
AURA AND AROMA — Online Perfume Store.
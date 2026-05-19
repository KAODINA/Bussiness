TYESO Cambodia — Simple Website
================================

📁 FILES IN THIS FOLDER:
  - index.html  → The page content (text, products, sections)
  - style.css   → All the colors, fonts, spacing, layout
  - script.js   → The modal popup and Telegram button logic
  - images/     → All product photos and the hero image

▶️ HOW TO OPEN:
  Just double-click "index.html" — it opens in any web browser.
  No install, no build tools needed.

✏️ COMMON EDITS:

1. CHANGE COLORS
   Open style.css. At the top you'll see:
       --navy: #1e3a5f;
   Change that color code to anything you want (e.g. #d4527a for pink).

2. CHANGE TEXT
   Open index.html. Find the words you want to change and edit them.
   Example: <h1>Stay Hydrated.</h1>

3. CHANGE PRODUCT PRICE OR NAME
   Open index.html. Find the product card. Edit the <h3> (name)
   and <p class="price"> (price). Also update the onclick="openModal(...)"
   call so the modal shows the new info.

4. CHANGE TELEGRAM USERNAME
   Open script.js. Edit the line:
       const TELEGRAM_USERNAME = "Kao_Dina";

5. REPLACE A PRODUCT IMAGE
   Put a new image into the "images/" folder with the same name,
   OR change the <img src="..."> path in index.html.

6. ADD A NEW PRODUCT
   Copy one of the <div class="product-card">...</div> blocks in
   index.html and paste it inside <div class="product-grid">.
   Update the name, price, and image.

That's it — happy editing! 🎉

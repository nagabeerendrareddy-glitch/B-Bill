# B-Bill — Voice-Led Bill, Expense & Udhaar Management

**B-Bill** is a mobile-first, responsive web application built for India's everyday commerce: **small shopkeepers** (Kirana, mechanics, tailors, bakeries), **long-haul truck drivers**, and **buyers/helpers**. It replaces rough paper slips and pocket receipts with **3-second voice commands**, **QR digital bills**, **WhatsApp sharing**, and **offline-first local storage**—with **zero required API keys**.

---

## Key Features

### 1. Multilingual & Voice-First Engine
- Supports **Hindi (हिन्दी), Telugu (తెలుగు), Tamil (தமிழ்), Marathi (मराठी), and English (EN)**, including Hinglish/mixed-language speech.
- **Universal Speak Assistant (`Speak / बोलें`):** Navigate anywhere (`"Open QR page"`, `"Open Khata"`), add shop items (`"Add item Sugar 60"`), send bills on WhatsApp (`"Send bill to Customer"`), log driver trip expenses, or create & correct customer bills (`"240 nahi, 340 tha"`).
- **Smooth Multilingual Voice Readback:** Automatically selects Natural/Neural/Google voices per locale (`hi-IN`, `te-IN`, `ta-IN`, `mr-IN`, `en-IN`).
- **Noisy-Environment Safeguards:** Highlights uncertain amounts with a **Repeat Unclear Word** button and quick disambiguation pills before saving.

### 2. Three Role-Specific Workflows
- **🏪 Kirana / Shopkeeper:**
  - **Closing Drawer Check:** Live Cash in Drawer vs. UPI Received vs. Udhaar Due with 1-tap WhatsApp Hisaab summary.
  - **Universal Shop Items & Prices:** Add, edit, or delete products/services for any shop type (Kirana, Mechanic, Tailor, Bakery, Medical).
  - **Customer Khata:** Track Udhaar balances, record Cash/UPI payments, edit/delete entries with confirmation, and send WhatsApp reminders.
  - **To-Supply Queue:** Receive buyer QR orders, mark them supplied, and share the itemized bill + UPI link.
- **🚛 Truck Driver:**
  - **Custom Trip Details:** Drivers can add their own **From → To** route and **Vehicle Number** when no fixed route is assigned.
  - **Hands-Free Neckband Mode:** Log `Diesel`, `Tolls`, `Repairs`, `Spares`, `Food`, and `Other` by voice or category tiles, and share the Trip Summary with the fleet owner on WhatsApp.
- **🛒 Buyer / Helper:**
  - **Scan Shop QR → Full Shop Items Page:** Scanning a shop QR opens the entire catalog with `−` / `+` quantity steppers and automatic price calculation (`Unit Price × Quantity`).
  - **Pay Now or Pay After Receiving:** Pay immediately via simulated UPI (`PAID via UPI`) or send the order to the shopkeeper's **To-Supply** list and forward the bill + `upi://pay` link to a Parent, Boss, Customer, or Accountant.

### 3. Memory Bot, Login & Offline Sync
- **B-Bill Memory Bot:** Persistent AI-style assistant that recalls customer balances, daily sales, shop items, trip expenses, and custom notes (`"Remember Sunita pays on Friday"`).
- **Role-Based Login:** Remembers user details (name, phone, shop name, vehicle number) per role in `localStorage`.
- **Offline-First Sync:** Works offline with unique transaction IDs, `Pending Sync` / `Synced` badges, and automatic sync when back online.

---

## Getting Started

### Prerequisites
- **Node.js 20+** and **npm** (for local development), **OR**
- **Docker** and **Docker Compose** (for one-command containerized startup).
- **No API keys or `.env` files are required.**

### Option 1: Run Locally with Node.js
```bash
git clone https://github.com/nagabeerendrareddy-glitch/B-Bill.git
cd B-Bill
npm install
npm run dev
```
Open **http://localhost:5173/** in Google Chrome or Microsoft Edge (recommended for Web Speech API microphone support).

### Option 2: Run with One Command Using Docker
```bash
git clone https://github.com/nagabeerendrareddy-glitch/B-Bill.git
cd B-Bill
docker compose up --build
```
Then open **http://localhost:5173/** in your browser.

### Production Build
```bash
npm run build
```

---

## Project Structure

```text
├── docker-compose.yml        # One-command Docker setup (port 5173 -> 80)
├── Dockerfile                # Multi-stage Node build + Nginx serve
├── nginx.conf                # SPA routing configuration
├── index.html                # App entry HTML
├── package.json              # Dependencies & scripts
└── src/
    ├── App.tsx               # Responsive shell, state & localStorage persistence
    ├── types.ts              # TypeScript interfaces
    ├── i18n.ts               # 5-language UI translations & speech locales
    ├── data/demoData.ts      # Clean initial state
    ├── utils/
    │   ├── speech.ts         # Web Speech API STT & smooth multilingual TTS
    │   ├── voiceParser.ts    # Universal voice intent & Hinglish parser
    │   └── format.ts         # INR formatting & unique TXN ID helpers
    ├── components/
    │   ├── TopBar.tsx        # Header, Login pill, Memory Bot, Sync & Language switcher
    │   ├── BottomNav.tsx     # Mobile 4-tab bar + floating Speak button
    │   ├── SplashLoader.tsx  # 3.2s animated splash & skeleton transition
    │   ├── LoginModal.tsx    # Role-based login & profile memory
    │   ├── MemoryChatModal.tsx # Persistent Memory Bot chat
    │   ├── ShopCatalogModal.tsx # Universal shop item & price manager
    │   ├── WhatsAppBotModal.tsx # Interactive WhatsApp voice-note simulator
    │   ├── WhatsAppModal.tsx # WhatsApp share preview modal
    │   └── ConfirmDeleteModal.tsx # Confirmation dialog before deleting records
    └── screens/
        ├── HomeScreen.tsx    # Role-adaptive Home (Kirana, Driver, Buyer)
        ├── VoiceBillOverlay.tsx # Universal Speak & Voice Bill generator
        ├── AccountsScreen.tsx # Customer Khata & payment ledger
        ├── TripExpensesScreen.tsx # Driver trip & highway expense logger
        ├── QRBillsScreen.tsx # QR scanner, full shop menu & digital receipt
        └── SyncStatusScreen.tsx # Offline mode toggle & sync queue
```

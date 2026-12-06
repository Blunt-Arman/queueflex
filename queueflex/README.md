# QueueFlex — Digital Flexible Queue Management System
> **"Join the queue. Leave the line. Keep your place."**

QueueFlex is a complete, working web application designed as a prototype for a college **Design Thinking** project. It addresses the real-world problem of people being physically forced to wait near service counters (college offices, clinics, banks, salons, photocopy shops, railway counters, and government desks).

QueueFlex allows a person to scan a QR code, receive a live digital ticket, monitor their position remotely, leave the waiting room, and uniquely **postpone their position when they need more time** without forfeiting their ticket or compromising fairness.

---

## 💡 Design Thinking Framework

* **Problem Statement:**
  > *"People often waste significant time physically waiting in service queues even when their turn is still far away. They cannot easily leave the queue without risking losing their place."*
* **Proposed Solution:**
  > *"A flexible digital queue that allows users to join remotely, monitor their live position, receive estimated waiting times, and postpone their service position when necessary while other customers automatically step forward."*
* **How Might We (HMW) Question:**
  > *"How might we allow people to move freely while waiting for a service without compromising queue fairness?"*

---

## 🌟 Key Features

### 1. Two Primary Interfaces
- **Host / Admin Dashboard:**
  - Create and configure queues (name, department/counter, avg service time, max capacity).
  - Live Queue Order table showing Ticket #, Position, Customer info, Wait times, and Status.
  - One-click **Call Next Customer**, with real-time push to customer screens.
  - Actions per customer: **Mark Served** (with duration tracking), **Skip**, **Mark Missed**, and **Remove**.
  - Dynamic service time updates based on recent actual service durations.
  - Pause and Resume queue controls.
  - Instant QR code poster generator with one-click print flyer formatting.
- **Customer Smartphone Dashboard:**
  - Realistic digital ticket card with perforated stub visual design.
  - Distinct **Ticket Number** (immutable) vs. **Service Position** (dynamic).
  - Live **People Ahead** count and **Estimated Waiting Time** (e.g. `~14 min`).
  - **"Delay My Turn"** postponement button with remaining allowances indicator.
  - **"I'm Almost There"** ping button (notifies host that the customer is returning, preventing premature skips).
  - **"Leave Queue"** option to cancel cleanly.
  - In-app toasts and optional browser notifications for approaching turns.

### 2. The Postponement Algorithm & Fairness Rules
- **Rule 1 (Direction):** Customers can only postpone forward/later, never move ahead.
- **Rule 2 (Allowance Limit):** Each ticket can postpone a maximum of **2 times**.
- **Rule 3 (Lifecycle):** A customer cannot postpone once their turn has been called or finalized.
- **Rule 4 (Boundary):** Cannot postpone beyond the end of the active waiting list.
- **Rule 5 (Approaching Warnings):** Automatically triggers approaching alerts when position $\le 3$.
- **Rule 6 (Host Discretion):** If a customer fails to arrive when called, the host can mark them as **Skipped** or **Missed**.

#### Mathematical Reordering Example
Suppose the active waiting order is:
```
[#47 (Pos 1), #48 (Pos 2), #49 (Pos 3), #50 (Pos 4), #51 (Pos 5), #52 (Pos 6), #53 (Pos 7)]
```
If **Ticket #50** postpones to **Position 7** (+3 spots):
1. Ticket `#50` is moved to position 7.
2. Intervening tickets `#51`, `#52`, `#53` automatically move **forward by 1 spot**:
   - `#51`: was Pos 5 $\rightarrow$ now **Pos 4**
   - `#52`: was Pos 6 $\rightarrow$ now **Pos 5**
   - `#53`: was Pos 7 $\rightarrow$ now **Pos 6**
   - `#50`: was Pos 4 $\rightarrow$ now **Pos 7**
3. Notice: **Ticket numbers remain 100% immutable.** Only service positions change.

### 3. Public Display Mode (TV / Monitor)
- High-contrast airport/kiosk-style display board designed for waiting area monitors.
- Massive **NOW SERVING** counter callout with glowing animations.
- **NEXT IN LINE** list with current queue length.
- Web Audio API dual-tone chime (ding-dong) when a new ticket is called.

### 4. Zero-Latency Real-Time Multi-Window Sync
- Built using the browser's native `BroadcastChannel` API and `storage` event listeners.
- **Test it yourself:** Open Host Dashboard in Tab 1, Customer Ticket in Tab 2, and Public Display in Tab 3.
- When the Host clicks **"Call Next"** in Tab 1:
  - Tab 2 instantly vibrates/alerts: *"It's your turn! Please proceed to the service counter."*
  - Tab 3 instantly updates: *"NOW SERVING #42"*, and plays an audio chime.
- When Customer clicks **"Delay My Turn"** in Tab 2:
  - Tab 1's live queue table reorders immediately in real time!

### 5. Demo Sandbox Controller
- Floating testbar at the bottom of the screen with one-click buttons:
  - `Call Next`: Triggers next ticket.
  - `Service Done`: Completes service and records time.
  - `+ Add Customer`: Inserts a realistic demo customer.
  - `Test Multi-Tab ↗`: Launches a separate customer window for live split-screen demo.
  - `Reset`: Reinitializes sample tickets (`#41` to `#50` at College Office).

---

## 📁 Project Structure

```
queueflex/
├── index.html                    # Single Page Application entry, layout & demo controller
├── css/
│   └── custom.css                # Custom ticket perforation, animations, design tokens
├── js/
│   ├── app.js                    # SPA hash router, notification system, and global events
│   ├── state.js                  # Reactive state store, LocalStorage & BroadcastChannel bus
│   ├── algorithm.js              # Pure functions for queue sorting, delay math & fairness checks
│   ├── sound.js                  # Web Audio API chime synthesizer (zero external mp3 assets)
│   ├── qr.js                     # Standalone Canvas/SVG QR code generator (works 100% offline)
│   ├── demoData.js               # Sample data generator ("College Office" #41-#50)
│   └── views/
│       ├── landingView.js        # Screen 1: Welcome & Design Thinking context & Demo Quickstart
│       ├── hostView.js           # Screen 2: Host dashboard, caller controls, live table, stats
│       ├── createQueueView.js    # Screen 3: Create Queue modal with preset templates
│       ├── qrJoinView.js         # Screen 4: QR Code display, printable flyer & join preview
│       ├── customerView.js       # Screen 5 & 7: Customer Ticket dashboard & live position tracker
│       ├── delayModal.js         # Screen 6: "Delay My Turn" postponement picker with live preview
│       ├── publicDisplayView.js  # Screen 8: Fullscreen TV / Monitor display (Now Serving)
│       └── completedView.js      # Screen 9: Thank you / Served / Missed feedback screen
├── test_algorithm.py             # Automated unit tests for postponement & fairness rules
├── verify_files.py               # Integrity checker verifying all files and modules
├── server.py                     # Convenience Python 3 HTTP server (auto-opens browser)
└── README.md                     # Documentation, presentation guide, and deployment instructions
```

---

## 🚀 Running Locally

Because QueueFlex is built with modern standard web technologies (HTML5, Tailwind CSS via CDN, ES6+ modules, Web Audio API, Canvas QR), **no Node.js installation or build steps are required.**

### Option 1: Using the Python helper script (Recommended)
From the `queueflex` directory, run:
```bash
python server.py
```
This starts the local development server at `http://localhost:3000` and automatically opens your default browser.

### Option 2: Using Python's built-in HTTP server
```bash
python -m http.server 3000
```
Then open `http://localhost:3000` in your web browser.

### Option 3: Double-Click / Direct File Opening
You can even open `index.html` directly in any modern browser (Chrome, Edge, Firefox, Safari) or via VS Code Live Server.

---

## 🌐 Free Deployment Instructions

QueueFlex is 100% static and zero-dependency, making it free and trivial to deploy anywhere in seconds:

### Deploy to GitHub Pages (100% Free)
1. Initialize git and commit:
   ```bash
   git init
   git add .
   git commit -m "Initial QueueFlex Release"
   ```
2. Create a public repository on GitHub.
3. Push your code:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/queueflex.git
   git branch -M main
   git push -u origin main
   ```
4. In your GitHub repository, go to **Settings $\rightarrow$ Pages**.
5. Under **Build and deployment $\rightarrow$ Branch**, select `main` and `/ (root)`.
6. Click **Save**. Your site will be live at `https://YOUR_USERNAME.github.io/queueflex/`!

### Deploy to Netlify (100% Free, Drag & Drop)
1. Go to [Netlify Drop](https://app.netlify.com/drop).
2. Drag and drop the `queueflex` folder directly into the browser window.
3. Netlify will instantly provide a public HTTPS shareable URL (e.g., `https://queueflex.netlify.app`).

### Deploy to Vercel (100% Free)
1. Install Vercel CLI (`npm i -g vercel`) or import your GitHub repository at [vercel.com](https://vercel.com).
2. Because it's a static site, select **Other / Static HTML** as framework preset and deploy!

---

## 🧪 Presentation & Evaluator Demo Guide

To demonstrate QueueFlex effectively for your Design Thinking evaluation:

1. **Step 1: The Problem (Screen 1)**
   - Open the homepage and show the **Design Thinking Context** card. Explain the pain point: physical waiting lines waste human potential and cause crowding.
2. **Step 2: Host Creates Queue (Screen 3 & 4)**
   - Click **Host / Admin Dashboard** $\rightarrow$ Show the **QR & Flyer** page.
   - Show how a clinic, college office, or bank can print this poster for customers to scan.
3. **Step 3: Multi-Tab Live Demonstration (The "Magic" Moment)**
   - In the bottom demo bar, click **Test Multi-Tab ↗**. This opens the **Customer Ticket** in a second window side-by-side.
   - Point out that **Ticket #50** is at **Position 10**.
4. **Step 4: The Postpone Feature (The Core Innovation)**
   - In the customer window, click **"Delay My Turn"**.
   - Show the fairness rules in action: only later positions are available, and a live preview shows who will be shifted.
   - Select a later spot (e.g. Move to Position 8). Click **Confirm**.
   - Watch the **Host Dashboard in the other window immediately update in real time**: intermediate customers move forward by 1 spot, while Ticket #50 moves to its new position!
5. **Step 5: "I'm Almost There" Signal**
   - Click **"I'm Almost There"** on the customer ticket.
   - The host table immediately flashes a green **"Returning"** badge, signaling the receptionist not to skip them.
6. **Step 6: Public Display (Screen 8)**
   - Open the **TV Display** view.
   - Click **"Call Next"** in the demo bar. Hear the pleasant call chime and watch the giant **NOW SERVING** board illuminate.

---

## ⚖️ License & Academic Attribution
Created for College Design Thinking & Innovation Project. Open-source prototype for modern civic and campus digital services.

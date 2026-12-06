# QueueFlex — Digital Flexible Queue Management System

> **"Join the queue. Leave the line. Keep your place."**

**Student:** Arman S. Momin | **Roll No.:** 52 | **Class:** TYBSc Data Science  
**Subject:** Design Thinking | **Institution:** R.A. Podar College of Commerce & Economics (Autonomous), Mumbai

QueueFlex is a complete, working web application prototype built for a college **Design Thinking** project. It solves the real-world problem of people having to stand physically near a queue while waiting for service (college offices, clinics, banks, salons, photocopy shops, railway counters, and government desks).

Users can scan a QR code to join digitally, leave the physical waiting area, monitor their live position and estimated waiting time remotely, and **postpone their turn** when they need more time without losing their ticket number or compromising queue fairness.

---

## 💡 Design Thinking Context

* **Problem Statement:**  
  *"People often waste significant time physically waiting in service queues even when their turn is still far away. They cannot easily leave the queue without risking losing their place."*
* **Proposed Solution:**  
  *"A flexible digital queue that allows users to join remotely via QR code, monitor their live position, receive estimated waiting times, and postpone their service position when necessary while other customers automatically step forward."*
* **How Might We (HMW):**  
  *"How might we allow people to move freely while waiting for a service without compromising queue fairness?"*

---

## 🌟 Key Features

### 1. Host / Admin Dashboard
- Create and configure queues (queue name, counter name, average service time, max capacity) or pick from preset templates.
- Live Queue Order table displaying **Position**, immutable **Ticket #**, customer details, status, and estimated wait time.
- One-click **Call Next Customer**, **Mark Served** (tracks actual service duration), **Skip**, **Mark Missed**, and **Remove**.
- **Pause / Resume** queue controls and dynamic service time adjustment.
- Instant scannable **QR Code Poster** with one-click print flyer mode and shareable join link.

### 2. Customer Smartphone Dashboard
- Mobile-friendly perforated digital ticket card showing **Ticket #50** (immutable) separately from **Current Position** (dynamic).
- Live **People Ahead**, **People Behind**, and **Estimated Waiting Time** (e.g., `~24 min`).
- **"Delay My Turn"** button with smart later-position options (`+2`, `+5`, `+8`, or end of line) and live before/after preview.
- **"I'm Almost There"** button to alert the host that you are returning to the counter.
- **"Leave Queue"** option to cancel cleanly.

### 3. The Postponement Algorithm & Fairness Rules
- **Rule 1 (Only Later):** Customers can only postpone forward/later in the queue, never move ahead.
- **Rule 2 (Limited Delays):** Maximum of **2 postponements** per ticket.
- **Rule 3 (Host Control):** Postponement is blocked once a ticket is called or finalized; host can mark absent users as Skipped or Missed.
- **Rule 4 (Boundary):** Cannot postpone past the last waiting position.
- **Rule 5 (Approaching Alerts):** Automatically highlights approaching turns when position $\le 3$.

#### Reordering Example
Suppose the waiting line is:
```
[#49 (Pos 8), #50 (Pos 9), #51 (Pos 10), #52 (Pos 11), #53 (Pos 12), #54 (Pos 13), #55 (Pos 14)]
```
If **Ticket #50** postpones to **Position 14**:
- Ticket `#50` keeps its exact ticket number `#50`, while moving to Position 14.
- Tickets `#51` through `#55` automatically move **forward by 1 spot** (Pos 9 through Pos 13).

### 4. Public TV / Kiosk Display & Multi-Tab Live Sync
- High-contrast **NOW SERVING** & **NEXT IN LINE** display board with Web Audio API call chime.
- Real-time cross-tab synchronization via HTML5 `BroadcastChannel` and `localStorage` events — open Host Dashboard in Tab 1, Customer Ticket in Tab 2, and TV Display in Tab 3 to see instant updates.

---

## 📁 Repository Structure

```
QueueFlex-GitHub/
├── index.html                                  # Main SPA entry point & Demo Controller
├── .nojekyll                                   # Ensures clean static serving on GitHub Pages
├── README.md                                   # Project documentation & setup guide
├── QueueFlex_Design_Thinking_Presentation.pptx # 8-slide Design Thinking presentation deck
├── server.py                                   # Local Python HTTP server for offline/Wi-Fi testing
├── css/
│   └── custom.css                              # Ticket card stub styling, animations, print rules
└── js/
    ├── app.js                                  # Hash router, toasts, notifications, demo controls
    ├── state.js                                # LocalStorage state store & BroadcastChannel sync
    ├── algorithm.js                            # Queue ordering, delay math & fairness validation
    ├── sound.js                                # Web Audio API counter chime synthesizer
    ├── qr.js                                   # Standalone ISO/IEC 18004 QR code generator
    ├── demoData.js                             # Sample queue (#41–#56) & preset templates
    └── views/
        ├── landingView.js                      # Screen 1: Welcome & Design Thinking context
        ├── hostView.js                         # Screen 2: Host / Admin Dashboard
        ├── createQueueView.js                  # Screen 3: Create Queue Wizard
        ├── qrJoinView.js                       # Screen 4: QR Code Poster & Join Page
        ├── customerView.js                     # Screen 5 & 7: Customer Ticket & Live Position
        ├── delayModal.js                       # Screen 6: "Delay My Turn" Postponement Modal
        ├── publicDisplayView.js                # Screen 8: Public TV / Kiosk Display
        └── completedView.js                    # Screen 9: Service Completed & Feedback Screen
```

---

## 🚀 How to Host on GitHub Pages (Free Live URL)

1. Create a new public repository on GitHub (e.g. `queueflex`).
2. Upload **all files and folders** inside this `QueueFlex-GitHub` folder (making sure `index.html`, `css/`, `js/`, `.nojekyll`, `README.md`, and `QueueFlex_Design_Thinking_Presentation.pptx` are in the repository root).
   - *Tip:* On GitHub's web upload page ("Add file → Upload files"), drag and drop all items inside `QueueFlex-GitHub` together so folders `css/` and `js/` keep their structure!
3. Go to your repository **Settings → Pages**.
4. Under **Build and deployment → Source**, select **Deploy from a branch**.
5. Select **Branch: `main`** and folder **`/ (root)`**, then click **Save**.
6. Wait ~1 minute and refresh. Your live website will be available at:
   `https://<your-github-username>.github.io/<repo-name>/`

---

## 💻 How to Run Locally

Because QueueFlex uses ES6 modules (`<script type="module">`), serve it over HTTP rather than double-clicking `index.html` as a `file://` URL.

```bash
python server.py
```
*(Or `python -m http.server 3000`)*  
Then open `http://localhost:3000` in Chrome, Edge, or Firefox.

---

## 🧪 Quick Presentation Demo Flow

1. Open the app — demo queue **College Administrative Office** (`#41`–`#56`) loads automatically.
2. Click **Customer Ticket (#50 Demo)** — you are Ticket `#50` at Position `9`.
3. Click **Test Multi-Tab ↗** (or open **Host Dashboard** in one tab and **My Ticket** in another).
4. On Ticket `#50`, click **Delay My Turn (Postpone)** and pick a later position (e.g. Position `14`). Watch the Host Dashboard update immediately while your ticket stays `#50`!
5. Click **Call Next** from the Host Dashboard or bottom Demo Controller to hear the chime and see live status updates across Host, Customer, and TV Display views.

what to paste to load the website 
https://blunt-arman.github.io/queueflex/QueueFlex-GitHub/

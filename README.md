# GearTrack — Department Equipment Loan Manager

GearTrack is an internal web application used by college department staff to manage the loaning of shared equipment (cameras, laptops, tripods, and tools) to students and faculty.

This project was developed from an existing starter codebase provided for the Level 6 Advanced Web assignment. The aim is to extend the application's functionality, improve security and maintain the established architecture and coding standards by implementing features from the project backlog.

## Repository Structure

```text
geartrack/
├── index.html          # Application entry point & HTML skeleton
├── css/
│   ├── main.css        # Global CSS reset, variables, & responsive dashboard layout
│   └── components.css  # Component-specific styles (cards, badges, buttons)
├── js/
│   ├── app.js          # Main UI controller & DOM rendering logic
│   └── dataService.js  # Data abstraction layer (localStorage engine)
├── docs/               # Architectural Decision Records (ADRs)
├── README.md           # Project documentation & onboarding guide
└── backlog.md          # Prioritised task backlog

```

## Architecture & Style Guide

### 1. Data Access Architectural Rule

**All data retrieval and persistence must go through `js/dataService.js`.**
UI components and controller files (`app.js`) must **never** access `localStorage` directly. All data access functions return Promises/async responses to emulate a real asynchronous backend API.

```javascript
// Correct usage in components/controllers:
import { dataService } from './dataService.js';

const equipment = await dataService.getEquipment();
```

### 2. JavaScript Style Standards

* **ES Modules:** Use native ES6 module imports/exports (`type="module"` in HTML).
* **Variable Declaration:** Default to `const`. Use `let` only when reassignment is required. Do not use `var`.
* **Naming Conventions:**
* `camelCase` for variable, property, and function names (e.g., `getActiveLoans`).
* `PascalCase` for constructor functions or component files (e.g., `EquipmentList.js`).
* `kebab-case` for CSS class names and IDs (e.g., `.equipment-card`, `#active-loans-list`).


* **DOM & Security:** Dynamic equipment and borrower information
  is rendered using `document.createElement()` and `textContent`
  instead of `innerHTML`. This reduces the risk of DOM-based XSS
  attacks by displaying user input as plain text.

## Getting Started

- Clone or download the repository.
- Run `index.html` using Live Server.
- Sample data is automatically loaded into localStorage.
- Clear the application's localStorage data and refresh
  the page to restore the original records.

## Current Features

- **Data Persistence:**
  Automatically loads and stores equipment and loan records using localStorage.

- **Equipment List:**
  Displays equipment names, categories and availability status.

- **Active Loans:** Displays borrowed equipment, borrower details and return dates.

- **Equipment Checkout (GT-101):**
  Allows staff to loan available equipment using a checkout modal.

- **Category Filtering (GT-102):**
  Allows staff to filter equipment by dynamically generated categories without
  reloading the page.

- **Secure DOM Rendering (GT-103):**
  Uses built-in DOM methods to reduce the risk of XSS attacks.

## Feature Backlog Overview

### Core Tickets

- **`GT-101`:**Checkout Form Modal
- **`GT-102`:** Equipment Category Filtering
- **`GT-103`:** DOM-based XSS Mitigation
- **`GT-104`:** Return Gear / Check-In Flow

**Stretch - choose 2:**

* **`GT-105` (Medium-High):** Overdue Loan Awareness
* **`GT-106` (Medium-High):** Live Inventory Search & Debouncing
* **`GT-107` (High):** Department Usage Stats Dashboard
* **`GT-108` (High):** Client-Side CSV Data Export

Refer to `backlog.md` for full acceptance criteria. Core tickets are mandatory; complete 2 of the 4 Stretch tickets.

## Architectural Decision Records (ADRs)

Architectural decisions are documented in the `docs` folder
to explain the technical choices, alternative approaches
and consequences of each decision.

- **ADR-0001:** Using HTML Dialog Element for Checkout Modal.
- **ADR-0002:** DOM-based XSS Mitigation.

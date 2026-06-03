# LeadSphere CRM - Lead Management System

LeadSphere is a premium full-stack Lead Management CRM application designed for small businesses to capture, organize, analyze, and convert sales leads. It provides an overview analytics dashboard and an interactive directory to search, filter, paginate, sort, and edit individual lead profiles.

---

## Technical Stack
* **Frontend**: React.js, Vite, Lucide Icons, Custom CSS Design System
* **Backend**: Node.js, Express.js, Mongoose ODM
* **Database**: MongoDB (Local or Cloud)
* **Testing**: Automated REST API integration suite using native Node.js fetch

---

## Key Features
- **Overview Dashboard**: High-level KPIs (Total Leads, Converted Leads, Qualified Leads, Action Required) along with progress bar breakdowns and an interactive monthly signup trend line.
- **Lead Directory**: Detailed table showcasing names, companies, contact details, notes, creation dates, and statuses.
- **Dynamic Queries**: Search across name/email/company, filter by status, change items-per-page limit, and sort columns dynamically.
- **Inline Operations**: Fast status updates directly inside the table rows and quick lead deletions.
- **Add / Edit Modal**: Responsive double-column modal form featuring robust input validations (e.g. required name, valid email structure, phone, company name).
- **Auto-Notifications**: Slide-in success and error toast banners that self-dismiss after 4 seconds.
- **Seeding Engine**: Database script pre-populated with realistic history over 6 months to showcase dashboard statistics immediately.

---

## Directory Structure
```
crm-app/
├── backend/
│   ├── controllers/      # Route handler controllers (leads, stats)
│   ├── models/           # Mongoose schemas (Lead model)
│   ├── routes/           # Express router endpoints
│   ├── tests/            # API automated integration tests
│   ├── .env              # Environment config (Port, MONGO_URI)
│   ├── seed.js           # Database mock data seeding engine
│   ├── server.js         # Entry point starting the Express application
│   └── package.json      # Dependencies and execution scripts
└── frontend/
    ├── src/
    │   ├── App.jsx       # Single Page Application core logic
    │   ├── index.css     # Premium dark-mode design system & animations
    │   └── main.jsx      # React client entry point
    ├── index.html        # HTML page with Google Fonts pre-loaded
    ├── package.json      # Vite React dependencies
    └── vite.config.js    # Bundler settings
```

---

## Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (v18+) and [MongoDB](https://www.mongodb.com/) installed and running locally.

---

### Step 1: Backend Setup
1. Open a terminal and navigate to the backend folder:
   ```bash
   cd crm-app/backend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. A `.env` file is already created for you with default configurations:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/crm-leads
   ```
4. Run the database seeding engine to load 13 mock leads with varying histories:
   ```bash
   npm run seed # or node seed.js
   ```
5. Start the backend Express server:
   ```bash
   npm run dev # or npm start
   ```
   The backend server will run on `http://localhost:5000`.

---

### Step 2: Frontend Setup
1. Open a new terminal and navigate to the frontend folder:
   ```bash
   cd crm-app/frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
4. Open the URL displayed in the terminal (usually `http://localhost:5173`) in your web browser.

---

## Running Automated Tests
To execute the automated Express API integration tests:
1. Navigate to the backend folder:
   ```bash
   cd crm-app/backend
   ```
2. Run the test script (it runs on port `5001` and connects to MongoDB):
   ```bash
   npm test
   ```

---

## API Endpoints Reference

| Method | Endpoint | Description | Query Parameters / Body |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/leads` | Add a new lead | `{ name, email, phone, company, status, notes }` |
| **GET** | `/api/leads` | Get leads with filters & search | `?search=str&status=New&sortBy=createdAt&sortOrder=desc&page=1&limit=10` |
| **GET** | `/api/leads/stats` | Get analytics metrics & trend | None |
| **GET** | `/api/leads/:id` | Get details of a single lead | None |
| **PUT** | `/api/leads/:id` | Update lead details | `{ name, email, phone, company, status, notes }` |
| **DELETE** | `/api/leads/:id` | Delete a lead | None |

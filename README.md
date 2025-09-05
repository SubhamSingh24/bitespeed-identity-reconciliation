# 🛠 Bitespeed Identity Reconciliation

This project implements the **Identity Reconciliation API** as described in the Bitespeed backend assignment.  
It reconciles customer contacts across multiple identifiers (email and phone number) into a single unified identity.

---

## 🚀 Tech Stack
- **Node.js (Express)** – REST API framework  
- **MySQL** – Relational database  
- **dotenv** – Environment variable management  
- **Nodemon** – Development auto-restart  

---

## 📂 Project Structure
bitespeed-identity-reconciliation/
├── db.js # MySQL connection pool
├── server.js # Express server & /identify API
├── schema.sql # Database schema
├── seed.sql # Optional sample data
├── .env.example # Example env vars
├── package.json
└── README.md


---

## ⚙️ Setup Instructions

### 1. Clone the repository
```bash
git clone https://github.com/SubhamSingh24/bitespeed-identity-reconciliation.git
cd bitespeed-identity-reconciliation

2. Install dependencies
npm install

3. Setup database

Start MySQL server.

Run schema and seed files:

mysql -u root -p < schema.sql
mysql -u root -p < seed.sql  

4. Configure environment

Copy .env.example → .env and update values:

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=bitespeed
PORT=3000


5. Start server
npm run dev  


Server will start at:
👉 http://localhost:3000

📌 API Endpoint
POST /identify
Request Body
{
  "email": "doc@hillvalley.edu",
  "phoneNumber": "999111"
}

Response Body
{
  "contact": {
    "primaryContactId": 1,
    "emails": ["doc@hillvalley.edu"],
    "phoneNumbers": ["999111", "777888"],
    "secondaryContactIds": [2]
  }
}

✅ Test Scenarios in Postman

New user → creates primary

Duplicate user → returns same primary

Same email, new phone → adds secondary

Same phone, new email → adds secondary

Completely new user → creates new primary

Merge groups (bridging case) → earliest contact becomes primary, others secondary

✨ Features

Ensures earliest contact stays primary

Handles secondary contact creation when new identifiers appear

Merges multiple clusters if linked via email/phone

Returns unique list of emails, phone numbers, and secondary IDs

📖 Example Workflow

Create new contact:

{"email": "doc@hillvalley.edu", "phoneNumber": "999111"}


→ Primary created.

Add new phone for same email:

{"email": "doc@hillvalley.edu", "phoneNumber": "777888"}


→ Secondary added.

Add new user bridging groups:

{"email": "marty@future.com", "phoneNumber": "999111"}


→ Marty merged into Doc’s cluster.
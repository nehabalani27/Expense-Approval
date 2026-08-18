# Expense Approval Module

A full-stack Expense Submission and Approval Module built using **FastAPI, Next.js, MySQL, and SQLAlchemy**.

The application provides separate functionality for employees and managers. Employees can submit and view their own expenses, while managers can view, approve, or reject expenses submitted by employees in their team.

The primary focus of the project is backend implementation, API design, authentication, authorization, validation, and business logic. The frontend is intentionally simple and functional in accordance with the assessment requirements.

---

## 1. Features

### Employee

* Login using email and password
* JWT-based authentication
* Submit expenses
* View own submitted expenses
* View expense status
* View rejection reason when applicable
* Automatic approval for expenses up to ₹10,000
* Expenses above ₹10,000 remain pending for manager processing

### Manager

* Login using email and password
* View expenses submitted by team members
* Approve pending expenses
* Reject pending expenses
* Rejection requires a reason
* Managers can only process expenses belonging to their own team

### Business Rules

* Expense amount must be greater than ₹0
* Expense date cannot be in the future
* Expenses of ₹10,000 or less are automatically approved
* Expenses above ₹10,000 remain `PENDING`
* Only `PENDING` expenses can be approved or rejected
* Rejection requires a reason
* Employees can only view their own expenses
* Managers can only view/process expenses belonging to their team
* Monthly expense limit is ₹50,000 and is enforced by the backend

---

## 2. Technology Stack

### Backend

* Python
* FastAPI
* SQLAlchemy
* MySQL
* PyMySQL
* Pydantic
* JWT Authentication

### Frontend

* Next.js
* React
* TypeScript
* CSS

### Tools

* Git
* GitHub
* MySQL
* VS Code

---

## 3. Project Structure

```text
expense-approval/
│
├── backend/
│   ├── auth.py
│   ├── database.py
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   ├── seed.py
│   ├── requirements.txt
│   └── ...
│
├── frontend/
│   ├── app/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── .env.example
├── .gitignore
└── README.md
```

---

## 4. Prerequisites

Install the following before running the application:

* Python 3.10+
* Node.js
* npm
* MySQL Server
* Git

Verify the installations:

```bash
python --version
node --version
npm --version
mysql --version
git --version
```

---

## 5. Database Configuration

The project uses **MySQL with SQLAlchemy**.

Create the database:

```sql
CREATE DATABASE expense_approval;
```

The application connects to the database using SQLAlchemy and PyMySQL.

Database name:

```text
expense_approval
```

Database URL format:

```text
mysql+pymysql://USERNAME:PASSWORD@localhost/expense_approval
```

Replace `USERNAME` and `PASSWORD` with your local MySQL credentials.

---

## 6. Environment Variables

Create a `.env` file for the backend environment.

Example:

```env
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost/expense_approval
SECRET_KEY=your-secret-key
```

### `.env.example`

The repository should contain a `.env.example` file with placeholders only:

```env
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost/expense_approval
SECRET_KEY=your-secret-key
```

**Do not commit the actual `.env` file or real database credentials to GitHub.**

---

## 7. Backend Setup

Open a terminal in the project directory:

```bash
cd expense-approval/backend
```

Create a Python virtual environment:

### Windows

```powershell
python -m venv venv
```

Activate it:

```powershell
venv\Scripts\activate
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

---

## 8. Database Setup

After configuring the `.env` file and creating the MySQL database, start the backend.

The application creates the required SQLAlchemy tables when the FastAPI application starts.

The main database entities are:

### Users

The user model contains information such as:

* ID
* Name
* Email
* Password hash
* Role
* Manager relationship

Roles:

```text
EMPLOYEE
MANAGER
```

### Expenses

The expense model contains:

* ID
* Employee/user ID
* Amount
* Category
* Expense date
* Description
* Status
* Rejection reason
* Timestamps

Expense statuses:

```text
PENDING
APPROVED
REJECTED
```

Passwords are stored as password hashes rather than plain-text passwords.

---

## 9. Running the Backend

From the `backend` directory:

```bash
python -m uvicorn main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

FastAPI Swagger documentation:

```text
http://127.0.0.1:8000/docs
```

The Swagger interface can be used to test the backend APIs.

---

## 10. Frontend Setup

Open a second terminal.

Navigate to the frontend:

```bash
cd expense-approval/frontend
```

Install dependencies:

```bash
npm install
```

Start the Next.js development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:3000
```

---

## 11. Application Flow

### Employee Flow

```text
Employee Login
      ↓
Employee Dashboard
      ↓
Submit Expense
      ↓
Backend Validation
      ↓
Amount ≤ ₹10,000
      ↓
APPROVED

Amount > ₹10,000
      ↓
PENDING
      ↓
Manager Review
      ↓
APPROVED / REJECTED
```

### Manager Flow

```text
Manager Login
      ↓
Manager Dashboard
      ↓
View Team Expenses
      ↓
Select Pending Expense
      ↓
Approve / Reject
      ↓
Expense Status Updated
```

---

## 12. API Endpoints

The application implements the required assessment APIs.

| Method | Endpoint                                 | Purpose                            |
| ------ | ---------------------------------------- | ---------------------------------- |
| POST   | `/login`                                 | Authenticate user and generate JWT |
| POST   | `/expenses`                              | Submit an expense                  |
| GET    | `/expenses`                              | View employee's own expenses       |
| GET    | `/manager/expenses`                      | View team expenses                 |
| POST   | `/manager/expenses/{expense_id}/approve` | Approve an expense                 |
| POST   | `/manager/expenses/{expense_id}/reject`  | Reject an expense                  |

The assessment requires these core APIs with appropriate request/response schemas, HTTP status codes, authentication, authorization, validation, and error handling.

---

## 13. Authentication

The application uses **JWT-based authentication**.

Login:

```http
POST /login
```

Example request:

```json
{
  "email": "employee@example.com",
  "password": "password"
}
```

Successful authentication returns an access token:

```json
{
  "access_token": "JWT_TOKEN",
  "token_type": "bearer",
  "user_id": 2,
  "role": "EMPLOYEE"
}
```

The authenticated user is identified using the JWT token for protected API requests.

---

## 14. Role-Based Authorization

Two roles are implemented:

```text
EMPLOYEE
MANAGER
```

### Employee permissions

Employees can:

* Submit expenses
* View their own expenses

Employees cannot:

* View another employee's expenses
* Approve expenses
* Reject expenses
* Access manager-only endpoints

### Manager permissions

Managers can:

* View their team's expenses
* Approve pending team expenses
* Reject pending team expenses

Managers cannot process expenses belonging to employees outside their team.

---

## 15. Expense Business Rules

### Amount Validation

The expense amount must be greater than ₹0.

### Future Date Validation

An expense date cannot be later than the current date.

### Automatic Approval

Expenses of ₹10,000 or less are automatically approved:

```text
Amount ≤ ₹10,000
        ↓
APPROVED
```

### Manager Approval

Expenses above ₹10,000 remain pending:

```text
Amount > ₹10,000
        ↓
PENDING
        ↓
Manager Review
```

### Rejection

A manager must provide a rejection reason.

Example:

```json
{
  "reason": "Insufficient supporting documents"
}
```

### Repeated Processing

Only `PENDING` expenses can be processed.

An already `APPROVED` or `REJECTED` expense cannot be approved or rejected again.

### Team Authorization

A manager can only process expenses belonging to employees assigned to that manager.

---

## 16. Monthly Expense Limit

Each employee has a maximum monthly approved-expense limit of:

```text
₹50,000
```

The limit is enforced by the backend using database data rather than relying only on frontend validation.

Example:

```text
Existing monthly total: ₹45,000
New expense:            ₹10,000
--------------------------------
Total:                  ₹55,000
```

The request should be rejected because it would exceed the ₹50,000 monthly limit.

This rule is an important part of the assessment and is expected to be enforced by the backend.

---

## 17. Error Handling

The API uses appropriate HTTP status codes for invalid requests and unauthorized operations.

Examples:

### 400 — Bad Request

Used for validation/business-rule failures such as:

* Invalid expense amount
* Future expense date
* Monthly limit exceeded
* Missing rejection reason
* Attempting to process a non-pending expense

### 401 — Unauthorized

Used for invalid authentication credentials or missing/invalid authentication.

### 403 — Forbidden

Used when the authenticated user does not have permission to perform the requested operation.

### 404 — Not Found

Used when the requested expense does not exist.

---

## 18. Frontend

The frontend is implemented using **Next.js** and provides a simple functional interface as required by the assessment.

The assessment specifically states that advanced styling, charts, animations, and complex dashboards are not required; the focus is functionality and usability.

### Login

* Login form
* JWT authentication
* Role-based interface

### Employee Interface

* Expense submission form
* Own expense list
* Expense status
* Rejection information

### Manager Interface

* Team expense list
* Approve expense
* Reject expense
* Required rejection reason

---

## 19. Testing

No automated test suite is currently included.

The application was manually tested through the frontend and FastAPI Swagger interface.

### Tested Scenarios

#### 1. Automatic Approval

```text
Amount: ₹5,000
Expected: APPROVED
```

#### 2. Pending Expense

```text
Amount: ₹15,000
Expected: PENDING
```

#### 3. Manager Approval

```text
Pending expense
      ↓
Manager Approves
      ↓
APPROVED
```

#### 4. Manager Rejection

```text
Pending expense
      ↓
Manager Rejects
      ↓
Rejection reason required
      ↓
REJECTED
```

#### 5. Monthly Limit

```text
Monthly limit exceeded
      ↓
Request rejected
```

#### 6. Access Control

Employee access to manager-only functionality is rejected.

#### 7. Repeated Processing

Already processed expenses cannot be approved or rejected again.

---

## 20. Assumptions and Design Decisions

* MySQL is used as the relational database.
* SQLAlchemy is used as the ORM.
* FastAPI is used for backend API development.
* Next.js is used for the frontend.
* JWT is used for authentication.
* `EMPLOYEE` and `MANAGER` are the supported roles.
* Employees are associated with managers through the user/manager relationship.
* Database tables are created when the FastAPI application starts.
* The frontend is intentionally kept simple because the assessment prioritizes backend implementation and business logic.
* Real credentials are stored in `.env` and excluded from version control.
* `.env.example` contains only placeholder values.
* Expense authorization is enforced by the backend rather than trusting employee or manager IDs supplied by the client.

---

## 21. Demo

The demonstration covers the main assessment workflows:

1. Employee login
2. Employee expense submission
3. Automatic approval for an expense up to ₹10,000
4. Submission of an expense above ₹10,000
5. Pending expense displayed to the manager
6. Manager approval
7. Manager rejection with a required reason
8. Monthly expense limit validation
9. Expense status and history

---

## 22. Quick Start

### Terminal 1 — Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

Backend:

```text
http://127.0.0.1:8000
```

Swagger:

```text
http://127.0.0.1:8000/docs
```

### Terminal 2 — Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend:

```text
http://localhost:3000
```

---

## 23. Repository

GitHub Repository:

```text
[Add GitHub repository URL here]
```

---

## 24. Submission

The repository contains:

* FastAPI backend
* Next.js frontend
* MySQL database integration
* SQLAlchemy models
* JWT authentication
* Role-based authorization
* Expense approval/rejection workflow
* Environment variable example
* Project documentation
* Demonstration video submitted separately

The assessment requests the Git repository URL as the final submission.

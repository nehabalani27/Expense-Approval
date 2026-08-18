"use client";

import { useState } from "react";

const API = "http://127.0.0.1:8000";

export default function Home() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("");

  const [expenses, setExpenses] = useState([]);
  const [teamExpenses, setTeamExpenses] = useState([]);

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("travel");
  const [expenseDate, setExpenseDate] = useState("");
  const [description, setDescription] = useState("");

  async function login() {
    try {
      const response = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.detail || "Invalid email or password");
        return;
      }

      setToken(data.access_token);
      setRole(data.role);
      setMessage("Login successful");

      if (data.role === "EMPLOYEE") {
        loadMyExpenses(data.access_token);
      } else if (data.role === "MANAGER") {
        loadTeamExpenses(data.access_token);
      }
    } catch {
      setMessage("Cannot connect to backend");
    }
  }

  async function loadMyExpenses(authToken = token) {
    try {
      const response = await fetch(`${API}/expenses`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.detail || "Failed to load expenses");
        return;
      }

      setExpenses(data);
    } catch {
      setMessage("Cannot connect to backend");
    }
  }

  async function submitExpense() {
    if (!amount || !expenseDate || !description) {
      setMessage("Please fill all expense fields");
      return;
    }

    try {
      const response = await fetch(`${API}/expenses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: Number(amount),
          category,
          expense_date: expenseDate,
          description,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.detail || "Expense submission failed");
        return;
      }

      setMessage(`Expense submitted — ${data.status}`);

      setAmount("");
      setExpenseDate("");
      setDescription("");

      loadMyExpenses();
    } catch {
      setMessage("Cannot connect to backend");
    }
  }

  async function loadTeamExpenses(authToken = token) {
    try {
      const response = await fetch(`${API}/manager/expenses`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.detail || "Failed to load team expenses");
        return;
      }

      setTeamExpenses(data);
    } catch {
      setMessage("Cannot connect to backend");
    }
  }

  async function approveExpense(id) {
    try {
      const response = await fetch(
        `${API}/manager/expenses/${id}/approve`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.detail || "Approval failed");
        return;
      }

      setMessage("Expense approved successfully");
      loadTeamExpenses();
    } catch {
      setMessage("Cannot connect to backend");
    }
  }

  async function rejectExpense(id) {
    const reason = prompt("Enter rejection reason:");

    if (!reason || !reason.trim()) {
      setMessage("Rejection reason is required");
      return;
    }

    try {
      const response = await fetch(
        `${API}/manager/expenses/${id}/reject`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ reason }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.detail || "Rejection failed");
        return;
      }

      setMessage(`Expense rejected — ${data.rejection_reason}`);
      loadTeamExpenses();
    } catch {
      setMessage("Cannot connect to backend");
    }
  }

  function logout() {
    setToken("");
    setRole("");
    setExpenses([]);
    setTeamExpenses([]);
    setMessage("");
  }

  function statusClass(status) {
    return `status status-${status.toLowerCase()}`;
  }

  if (!token) {
    return (
      <main className="login-page">
        <div className="login-card">
          <div className="brand">
            <div className="brand-icon">₹</div>
            <div>
              <h1>ExpenseFlow</h1>
              <p>Expense Approval Module</p>
            </div>
          </div>

          <div className="login-heading">
            <h2>Welcome back</h2>
            <p>Sign in to manage your expenses</p>
          </div>

          <label>Email</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button className="primary-button full-width" onClick={login}>
            Sign In
          </button>

          {message && <div className="message">{message}</div>}
        </div>
      </main>
    );
  }

  return (
    <main className="app-page">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">₹</div>
          <div>
            <h1>ExpenseFlow</h1>
            <p>Expense Approval Module</p>
          </div>
        </div>

        <div className="user-area">
          <span className="role-badge">{role}</span>
          <button className="logout-button" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <section className="content">
        <div className="page-title">
          <div>
            <h2>{role === "EMPLOYEE" ? "My Expenses" : "Team Expenses"}</h2>
            <p>
              {role === "EMPLOYEE"
                ? "Submit and track your expenses."
                : "Review and manage your team's expense requests."}
            </p>
          </div>

          {role === "EMPLOYEE" && (
            <button
              className="secondary-button"
              onClick={() => loadMyExpenses()}
            >
              Refresh
            </button>
          )}

          {role === "MANAGER" && (
            <button
              className="secondary-button"
              onClick={() => loadTeamExpenses()}
            >
              Refresh
            </button>
          )}
        </div>

        {message && <div className="message">{message}</div>}

        {role === "EMPLOYEE" && (
          <div className="employee-grid">
            <section className="card">
              <div className="card-header">
                <div>
                  <h3>Submit Expense</h3>
                  <p>Add a new expense request</p>
                </div>
              </div>

              <label>Amount</label>
              <div className="amount-input">
                <span>₹</span>
                <input
                  type="number"
                  placeholder="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              <label>Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="travel">Travel</option>
                <option value="food">Food</option>
                <option value="equipment">Equipment</option>
                <option value="other">Other</option>
              </select>

              <label>Expense Date</label>
              <input
                type="date"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
              />

              <label>Description</label>
              <textarea
                placeholder="Describe the expense..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows="4"
              />

              <button
                className="primary-button full-width"
                onClick={submitExpense}
              >
                Submit Expense
              </button>
            </section>

            <section className="card">
              <div className="card-header">
                <div>
                  <h3>Expense History</h3>
                  <p>{expenses.length} expense(s)</p>
                </div>
              </div>

              {expenses.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">₹</div>
                  <p>No expenses found</p>
                </div>
              ) : (
                <div className="expense-list">
                  {expenses.map((expense) => (
                    <div className="expense-item" key={expense.id}>
                      <div className="expense-main">
                        <div>
                          <h4>₹{expense.amount}</h4>
                          <p>
                            {expense.category} • {expense.expense_date}
                          </p>
                        </div>

                        <span className={statusClass(expense.status)}>
                          {expense.status}
                        </span>
                      </div>

                      <p className="description">
                        {expense.description}
                      </p>

                      {expense.rejection_reason && (
                        <div className="reason">
                          <strong>Rejection reason:</strong>{" "}
                          {expense.rejection_reason}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {role === "MANAGER" && (
          <section className="card">
            <div className="card-header">
              <div>
                <h3>Team Expense Requests</h3>
                <p>{teamExpenses.length} request(s)</p>
              </div>
            </div>

            {teamExpenses.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">✓</div>
                <p>No team expenses found</p>
              </div>
            ) : (
              <div className="expense-list">
                {teamExpenses.map((expense) => (
                  <div className="expense-item" key={expense.id}>
                    <div className="expense-main">
                      <div>
                        <h4>₹{expense.amount}</h4>
                        <p>
                          {expense.category} • {expense.expense_date}
                        </p>
                      </div>

                      <span className={statusClass(expense.status)}>
                        {expense.status}
                      </span>
                    </div>

                    <p className="description">
                      {expense.description}
                    </p>

                    {expense.rejection_reason && (
                      <div className="reason">
                        <strong>Rejection reason:</strong>{" "}
                        {expense.rejection_reason}
                      </div>
                    )}

                    {expense.status === "PENDING" && (
                      <div className="actions">
                        <button
                          className="approve-button"
                          onClick={() => approveExpense(expense.id)}
                        >
                          Approve
                        </button>

                        <button
                          className="reject-button"
                          onClick={() => rejectExpense(expense.id)}
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </section>
    </main>
  );
}
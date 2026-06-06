import { useEffect, useState, useCallback } from "react";
import api from "../services/api";


import { useNavigate } from "react-router-dom";
import "../styles/Dashboard.css";
import {
  FaMoneyBillWave,
  FaList,
  FaTags,
  FaSignOutAlt
} from "react-icons/fa";
import {
  PieChart,
  Pie,
  Tooltip,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";

function Dashboard() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [expenseDate, setExpenseDate] = useState("");
  const [expenses, setExpenses] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const token = localStorage.getItem("token");
  const [budget] = useState(10000);

  const fetchExpenses = useCallback(async () => {
    try {
      const response = await api.get("/expenses", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setExpenses(response.data);
    } catch (error) {
      console.error(error);
    }
  }, [token]);

  useEffect(() => {
    console.log(import.meta.env.VITE_API_URL);
    if (!token) {
      navigate("/");
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchExpenses();
  }, [token, navigate, fetchExpenses]);
  const startEdit = (expense) => {

  setEditingId(expense.id);

  setTitle(expense.title);

  setAmount(expense.amount);

  setCategory(expense.category);

  setExpenseDate(expense.expenseDate);

  setIsEditing(true);
};


 const addExpense = async () => {

  if (!title.trim()) {
    alert("Title is required");
    return;
  }

  if (!amount || amount <= 0) {
    alert("Enter a valid amount");
    return;
  }

  if (!category) {
    alert("Please select a category");
    return;
  }

  if (!expenseDate) {
    alert("Please select a date");
    return;
  }

  try {
    await api.post(
      "/expenses",
      {
        title,
        amount: Number(amount),
        category,
        expenseDate,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );


    setTitle("");
    setAmount("");
    setCategory("");
    setExpenseDate("");

    fetchExpenses();

  } catch (error) {
    console.error(error);
  }
};
  const updateExpense = async () => {
    if (!title.trim()) {
    alert("Title is required");
    return;
  }

  if (!amount || amount <= 0) {
    alert("Enter a valid amount");
    return;
  }

  if (!category) {
    alert("Please select a category");
    return;
  }

  if (!expenseDate) {
    alert("Please select a date");
    return;
  }

  try {

    await api.put(
      `/expenses/${editingId}`,
      {
        title,
        amount: Number(amount),
        category,
        expenseDate
      },
      {
        headers: {
          Authorization:
            `Bearer ${token}`
        }
      }
    );

    alert("Expense Updated");

    setTitle("");
    setAmount("");
    setCategory("");
    setExpenseDate("");

    setEditingId(null);

    setIsEditing(false);

    fetchExpenses();

  } catch(error) {

    console.error(error);

    alert("Update Failed");
  }
};

 const deleteExpense = async (id) => {

  const confirmDelete = window.confirm(
    "Are you sure you want to delete this expense?"
  );

  if (!confirmDelete) return;

  try {
    await api.delete(`/expenses/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    fetchExpenses();

  } catch (error) {
    console.error(error);
  }
};

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };
  

  const totalExpense = expenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );
  const totalRecords = expenses.length;

const totalCategories =
  new Set(
    expenses.map(
      expense => expense.category
    )
  ).size;

const filteredExpenses = expenses.filter(expense => {

  const matchesSearch =
    expense.title
      .toLowerCase()
      .includes(search.toLowerCase());

  const matchesCategory =
    filterCategory === "" ||
    expense.category === filterCategory;

  const matchesFromDate =
    fromDate === "" ||
    expense.expenseDate >= fromDate;

  const matchesToDate =
    toDate === "" ||
    expense.expenseDate <= toDate;

  return (
    matchesSearch &&
    matchesCategory &&
    matchesFromDate &&
    matchesToDate
  );
});
const chartData = Object.values(
  expenses.reduce((acc, expense) => {

    if (!acc[expense.category]) {

      acc[expense.category] = {
        name: expense.category,
        value: 0
      };
    }

    acc[expense.category].value += expense.amount;

    return acc;

  }, {})
);
const categorySummary = Object.values(
  expenses.reduce((acc, expense) => {

    if (!acc[expense.category]) {
      acc[expense.category] = {
        category: expense.category,
        total: 0
      };
    }

    acc[expense.category].total += expense.amount;

    return acc;

  }, {})
);
const monthlyData = Object.values(
  expenses.reduce((acc, expense) => {

    const month =
      new Date(expense.expenseDate)
        .toLocaleString("default", {
          month: "short"
        });

    if (!acc[month]) {
      acc[month] = {
        month,
        amount: 0
      };
    }

    acc[month].amount += expense.amount;

    return acc;

  }, {})
);
const highestExpense =
  expenses.length > 0
    ? Math.max(...expenses.map(e => e.amount))
    : 0;

const lowestExpense =
  expenses.length > 0
    ? Math.min(...expenses.map(e => e.amount))
    : 0;

const averageExpense =
  expenses.length > 0
    ? (
        totalExpense / expenses.length
      ).toFixed(2)
    : 0;
const remainingBudget = budget - totalExpense;

const budgetPercentage =
  Math.min(
    (totalExpense / budget) * 100,
    100
  );    

const COLORS = [
  "#00E5FF",
  "#00FFB3",
  "#FF6B6B",
  "#FFD93D",
  "#A66CFF",
  "#FF9F43",
  "#4CAF50"
];
const exportToCSV = () => {

  const headers =
    ["Title", "Amount", "Category", "Date"];

  const rows = expenses.map(expense => [
    expense.title,
    expense.amount,
    expense.category,
    expense.expenseDate
  ]);

  const csvContent = [
    headers,
    ...rows
  ]
    .map(row => row.join(","))
    .join("\n");

  const blob = new Blob(
    [csvContent],
    { type: "text/csv" }
  );

  const url =
    window.URL.createObjectURL(blob);

  const link =
    document.createElement("a");

  link.href = url;

  link.download = "expenses.csv";

  document.body.appendChild(link);

  link.click();

  document.body.removeChild(link);
};
console.log(monthlyData);
  return (
    <div className="dashboard-container">
      <div className="dashboard-header" style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "30px",
        borderBottom: "1px solid rgba(255,255,255,0.1)",
        paddingBottom: "15px"
      }}>
        <h1 style={{ margin: 0, fontSize: "28px", fontWeight: "bold", background: "linear-gradient(to right, #00E5FF, #00FFB3)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          Expense Tracker
        </h1>
        <button onClick={logout} style={{
          background: "rgba(255, 77, 79, 0.2)",
          color: "#ff4d4f",
          border: "1px solid rgba(255, 77, 79, 0.4)",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          padding: "10px 16px"
        }}>
          <FaSignOutAlt /> Logout
        </button>
      </div>

      <div
        style={{
          display: "flex",
          gap: "20px",
          marginBottom: "20px",
          flexWrap: "wrap"
        }}
      >
        <div className="stat-card">
          <div style={{ fontSize: "24px", color: "#00E5FF", marginBottom: "10px" }}>
            <FaMoneyBillWave />
          </div>
          <h3>Total Spending</h3>
          <h2>₹ {totalExpense.toFixed(2)}</h2>
        </div>

        <div className="stat-card">
          <div style={{ fontSize: "24px", color: "#00FFB3", marginBottom: "10px" }}>
            <FaList />
          </div>
          <h3>Total Records</h3>
          <h2>{totalRecords}</h2>
        </div>

        <div className="stat-card">
          <div style={{ fontSize: "24px", color: "#FFD93D", marginBottom: "10px" }}>
            <FaTags />
          </div>
          <h3>Categories</h3>
          <h2>{totalCategories}</h2>
        </div>
      </div>

      <div
        style={{
          padding: "20px",
          border: "1px solid #ddd",
          borderRadius: "10px",
          marginBottom: "20px",
        }}
      >
        <h2>Add Expense</h2>

        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "10px",
          }}
        />

        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "10px",
          }}
        />

        <select
  value={category}
  onChange={(e) => setCategory(e.target.value)}
  style={{
    width: "100%",
    padding: "10px",
    marginBottom: "10px",
  }}
>
  <option value="">Select Category</option>
  <option value="Food">Food</option>
  <option value="Travel">Travel</option>
  <option value="Shopping">Shopping</option>
  <option value="Entertainment">Entertainment</option>
  <option value="Health">Health</option>
  <option value="Education">Education</option>
  <option value="Bills">Bills</option>
</select>

        <input
          type="date"
          value={expenseDate}
          onChange={(e) => setExpenseDate(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "15px",
          }}
        />

        {
  isEditing ? (

    <button onClick={updateExpense}>
      Update Expense
    </button>

  ) : (

    <button onClick={addExpense}>
      Add Expense
    </button>

  )
}
      </div>

      <div
        style={{
          padding: "20px",
          border: "1px solid #ddd",
          borderRadius: "10px",
          marginBottom: "20px",
        }}
      >
        <h2>Total Expenses</h2>
        <h1>₹ {totalExpense.toFixed(2)}</h1>
      </div>

      <div className="glass-card">
  <h2>Expense Distribution</h2>

  <div style={{ height: "350px" }}>
   <ResponsiveContainer width="100%" height="100%">
  <PieChart>
    <Pie
      data={chartData}
      dataKey="value"
      nameKey="name"
      outerRadius={120}
    >
      {chartData.map((entry, index) => (
        <Cell
          key={index}
          fill={COLORS[index % COLORS.length]}
        />
      ))}
    </Pie>

    <Tooltip
      contentStyle={{
        background: "#111827",
        border: "none",
        borderRadius: "10px",
        color: "white"
      }}
    />
  </PieChart>
</ResponsiveContainer>
  </div>
</div>
<div className="glass-card">
  <h2>Monthly Spending</h2>

  <div style={{ height: "350px" }}>
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={monthlyData}>

        <CartesianGrid
          strokeDasharray="3 3"
          stroke="rgba(255,255,255,0.15)"
        />

        <XAxis
          dataKey="month"
          tick={{ fill: "#ffffff" }}
          axisLine={{ stroke: "#ffffff40" }}
        />

        <YAxis
          tick={{ fill: "#ffffff" }}
          axisLine={{ stroke: "#ffffff40" }}
        />

        <Tooltip
          contentStyle={{
            background: "#111827",
            border: "none",
            borderRadius: "10px",
            color: "white"
          }}
        />

        <Bar
          dataKey="amount"
          fill="#00E5FF"
          radius={[10, 10, 0, 0]}
        />

      </BarChart>
    </ResponsiveContainer>
  </div>
</div>
<div className="glass-card">

  <h2>Category Breakdown</h2>

  <table
    style={{
      width: "100%",
      borderCollapse: "collapse"
    }}
  >

    <thead>
      <tr>
        <th>Category</th>
        <th>Total Spent</th>
      </tr>
    </thead>

    <tbody>

      {categorySummary.map((item, index) => (

        <tr key={index}>

          <td>{item.category}</td>

          <td>₹ {item.total}</td>

        </tr>

      ))}

    </tbody>

  </table>

</div>
<div className="glass-card">

  <h2>Monthly Budget Tracker</h2>

  <h3>
    Budget: ₹{budget}
  </h3>

  <h3>
    Spent: ₹{totalExpense}
  </h3>

  <h3>
    Remaining: ₹{remainingBudget}
  </h3>

  <div
    style={{
      width: "100%",
      height: "20px",
      background: "#1f2937",
      borderRadius: "20px",
      overflow: "hidden",
      marginTop: "15px"
    }}
  >
    <div
      style={{
        width: `${budgetPercentage}%`,
        height: "100%",
        background:
          budgetPercentage > 80
            ? "#ff4d4f"
            : "#00E5FF",
        transition: "0.5s"
      }}
    />
  </div>

  <p style={{ marginTop: "10px" }}>
    {budgetPercentage.toFixed(0)}% Used
  </p>

</div>
<div
  style={{
    display: "flex",
    gap: "20px",
    marginTop: "20px",
    flexWrap: "wrap"
  }}
>

  <div className="stat-card">
    <h3>Highest Expense</h3>
    <h2>₹ {highestExpense}</h2>
  </div>

  <div className="stat-card">
    <h3>Lowest Expense</h3>
    <h2>₹ {lowestExpense}</h2>
  </div>

  <div className="stat-card">
    <h3>Average Expense</h3>
    <h2>₹ {averageExpense}</h2>
  </div>

</div>
<div
  style={{
    padding: "20px",
    border: "1px solid #ddd",
    borderRadius: "10px",
  }}
>
        <input
  type="text"
  placeholder="🔍 Search Expenses..."
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  style={{
    width: "100%",
    padding: "12px",
    marginBottom: "20px",
    borderRadius: "10px",
    border: "1px solid #ccc"
  }}
/>
<div
  style={{
    display: "flex",
    gap: "20px",
    marginBottom: "20px",
    flexWrap: "wrap",
    alignItems: "center"
  }}
>
  <select
    value={filterCategory}
    onChange={(e) =>
      setFilterCategory(e.target.value)
    }
    style={{
      padding: "10px",
      borderRadius: "10px"
    }}
  >
    
    <option value="">All Categories</option>
    <option value="Food">Food</option>
    <option value="Travel">Travel</option>
    <option value="Shopping">Shopping</option>
    <option value="Entertainment">Entertainment</option>
    <option value="Health">Health</option>
    <option value="Education">Education</option>
    <option value="Bills">Bills</option>
  </select>

  <div>
    <label
      style={{
        display: "block",
        marginBottom: "5px",
        fontWeight: "bold"
      }}
    >
      From
    </label>

    <input
      type="date"
      value={fromDate}
      onChange={(e) =>
        setFromDate(e.target.value)
      }
    />
  </div>

  <div>
    <label
      style={{
        display: "block",
        marginBottom: "5px",
        fontWeight: "bold"
      }}
    >
      To
    </label>

    <input
      type="date"
      value={toDate}
      onChange={(e) =>
        setToDate(e.target.value)
      }
    />
  </div>
  <button
  onClick={() => {
    setSearch("");
    setFilterCategory("");
    setFromDate("");
    setToDate("");
  }}
  style={{
    padding: "10px 20px",
    borderRadius: "10px",
    cursor: "pointer",
    marginTop: "22px"
  }}
>
  Clear Filters
</button>
</div>
        <h2>Your Expenses</h2>
         <button
  onClick={exportToCSV}
  style={{
    padding: "12px 20px",
    borderRadius: "10px",
    cursor: "pointer",
    marginBottom: "20px"
  }}
>
  📊 Export CSV
</button>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
          }}
        >
          <thead>
            <tr>
              <th style={{ border: "1px solid gray", padding: "10px" }}>
                Title
              </th>

              <th style={{ border: "1px solid gray", padding: "10px" }}>
                Amount
              </th>

              <th style={{ border: "1px solid gray", padding: "10px" }}>
                Category
              </th>

              <th style={{ border: "1px solid gray", padding: "10px" }}>
                Date
              </th>

              <th style={{ border: "1px solid gray", padding: "10px" }}>
                Action
              </th>
            </tr>
          </thead>

          <tbody>
  {filteredExpenses.map((expense) => (
    <tr key={expense.id}>
                <td style={{ border: "1px solid gray", padding: "10px" }}>
                  {expense.title}
                </td>

                <td style={{ border: "1px solid gray", padding: "10px" }}>
                  ₹ {expense.amount}
                </td>

                <td style={{ border: "1px solid gray", padding: "10px" }}>
                  {expense.category}
                </td>

                <td style={{ border: "1px solid gray", padding: "10px" }}>
                  {expense.expenseDate}
                </td>

                <td style={{ border: "1px solid gray", padding: "10px" }}>

  <button
    onClick={() => startEdit(expense)}
    style={{
      marginRight: "10px"
    }}
  >
    Edit
  </button>

  <button
    onClick={() => deleteExpense(expense.id)}
  >
    Delete
  </button>

</td>
              </tr>
            ))}
          </tbody>
        </table>

        {expenses.length === 0 && (
          <p>No expenses found.</p>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
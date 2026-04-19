import React, { useState } from "react";
import { generateId } from "./data";
import "./App.css";

export default function App() {
  const [items, setItems] = useState([
    {
      id: generateId(),
      name: "Pizza",
      owner: "Alex",
      quantity: 25,
      unit: "%",
      status: "available",
      addedAt: Date.now(),
    },
    {
      id: generateId(),
      name: "Ketchup",
      owner: "Alex",
      quantity: 100,
      unit: "%",
      status: "available",
      addedAt: Date.now(),
    },
    {
      id: generateId(),
      name: "Ketchup",
      owner: "Jordan",
      quantity: 100,
      unit: "%",
      status: "available",
      addedAt: Date.now(),
    },
    {
      id: generateId(),
      name: "Orange Juice",
      owner: "Casey",
      quantity: 100,
      unit: "%",
      status: "available",
      addedAt: Date.now(),
    },
    {
      id: generateId(),
      name: "Pasta",
      owner: "Alex",
      quantity: 100,
      unit: "%",
      status: "available",
      addedAt: Date.now(),
    },
  ]);

  const [requests, setRequests] = useState([]);
  const [log, setLog] = useState([]);
  const [newItem, setNewItem] = useState({ name: "", owner: "", quantity: "" });
  const [requestForm, setRequestForm] = useState({
    itemId: "",
    requester: "",
    amount: "",
  });

  const addLog = (msg) =>
    setLog((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev]);

  // ── ADD ITEM ──────────────────────────────────────────────────────────────
  const addItem = () => {
    if (!newItem.name || !newItem.owner || !newItem.quantity)
      return alert("Fill all fields");
    const item = {
      id: generateId(), // Scenario 3 fix: every item gets a unique ID even if name is identical
      name: newItem.name,
      owner: newItem.owner,
      quantity: Number(newItem.quantity),
      unit: "%",
      status: "available",
      addedAt: Date.now(),
    };
    setItems((prev) => [...prev, item]);
    addLog(
      `✅ ${newItem.owner} added "${newItem.name}" (${newItem.quantity}%)`,
    );
    setNewItem({ name: "", owner: "", quantity: "" });
  };

  // ── REQUEST PORTION ───────────────────────────────────────────────────────
  const requestPortion = () => {
    const { itemId, requester, amount } = requestForm;
    if (!itemId || !requester || !amount) return alert("Fill all fields");

    const amt = Number(amount);

    // Scenario 1 fix: lock the item atomically before creating request
    setItems((prev) => {
      const item = prev.find((i) => i.id === itemId);
      if (!item) {
        alert("Item not found");
        return prev;
      }
      if (item.status !== "available") {
        alert("Item is not available right now");
        return prev;
      }
      if (item.quantity < amt) {
        alert(`Only ${item.quantity}% left! Can't request ${amt}%`);
        return prev;
      }

      // Lock the item quantity immediately (atomic reservation)
      const updated = prev.map((i) =>
        i.id === itemId
          ? {
              ...i,
              quantity: i.quantity - amt,
              status: i.quantity - amt === 0 ? "pending" : i.status,
            }
          : i,
      );

      const req = {
        id: generateId(),
        itemId,
        itemName: item.name,
        itemOwnerId: item.owner,
        requester,
        amount: amt,
        status: "pending",
        createdAt: Date.now(),
        expiresAt: Date.now() + 24 * 60 * 60 * 1000, // Scenario 2: expires in 24h
      };
      setRequests((r) => [...r, req]);
      addLog(
        `📋 ${requester} requested ${amt}% of "${item.name}" — awaiting approval`,
      );
      return updated;
    });

    setRequestForm({ itemId: "", requester: "", amount: "" });
  };

  // ── APPROVE REQUEST ────────────────────────────────────────────────────────
  const approveRequest = (reqId) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, status: "approved" } : r)),
    );
    const req = requests.find((r) => r.id === reqId);
    addLog(
      `✅ ${req.itemOwnerId} approved ${req.requester}'s request for ${req.amount}% of "${req.itemName}"`,
    );
  };

  // ── CONSUME (mark as eaten) ────────────────────────────────────────────────
  const consumeRequest = (reqId) => {
    const req = requests.find((r) => r.id === reqId);
    setRequests((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, status: "consumed" } : r)),
    );
    addLog(`🍽️ ${req.requester} consumed ${req.amount}% of "${req.itemName}"`);
  };

  // ── EXPIRE STALE APPROVALS (Scenario 2) ───────────────────────────────────
  const expireStaleRequests = () => {
    const now = Date.now();
    let expired = 0;
    setRequests((prev) =>
      prev.map((r) => {
        if (
          (r.status === "pending" || r.status === "approved") &&
          now > r.expiresAt
        ) {
          expired++;
          addLog(
            `⏰ Request by ${r.requester} for "${r.itemName}" expired — portion returned`,
          );
          // Return quantity to item
          setItems((items) =>
            items.map((i) =>
              i.id === r.itemId ? { ...i, quantity: i.quantity + r.amount } : i,
            ),
          );
          return { ...r, status: "expired" };
        }
        return r;
      }),
    );
    if (expired === 0) addLog("No stale requests found at this time.");
  };

  // ── MARK AS SPOILED (Scenario 2) ──────────────────────────────────────────
  const markSpoiled = (itemId) => {
    setItems((prev) =>
      prev.map((i) =>
        i.id === itemId ? { ...i, status: "spoiled", quantity: 0 } : i,
      ),
    );
    // Cancel all pending/approved requests for this item
    setRequests((prev) =>
      prev.map((r) =>
        r.itemId === itemId &&
        (r.status === "pending" || r.status === "approved")
          ? { ...r, status: "cancelled" }
          : r,
      ),
    );
    const item = items.find((i) => i.id === itemId);
    addLog(
      `🗑️ "${item?.name}" marked as spoiled — all pending requests cancelled`,
    );
  };

  // ── REALITY CORRECTION (Scenario 4) ───────────────────────────────────────
  const markMissing = (itemId) => {
    setItems((prev) =>
      prev.map((i) =>
        i.id === itemId ? { ...i, status: "missing", quantity: 0 } : i,
      ),
    );
    setRequests((prev) =>
      prev.map((r) =>
        r.itemId === itemId &&
        (r.status === "pending" || r.status === "approved")
          ? { ...r, status: "cancelled" }
          : r,
      ),
    );
    const item = items.find((i) => i.id === itemId);
    addLog(
      `👻 "${item?.name}" [ID: ${itemId}] marked as missing — inventory corrected`,
    );
  };

  const activeItems = items.filter(
    (i) => i.status === "available" || i.status === "pending",
  );
  const activeRequests = requests.filter(
    (r) => r.status === "pending" || r.status === "approved",
  );

  return (
    <div
      style={{
        maxWidth: 800,
        margin: "0 auto",
        padding: 24,
        fontFamily: "sans-serif",
      }}
    >
      <h1>🚔 FridgePolice</h1>
      <p style={{ color: "#666" }}>
        Shared fridge tracker — handles concurrency, stale state, identity &
        reality drift
      </p>

      {/* ADD ITEM */}
      <section style={box}>
        <h2>➕ Add Food Item</h2>
        <input
          placeholder="Item name"
          value={newItem.name}
          onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
          style={inp}
        />
        <input
          placeholder="Your name (owner)"
          value={newItem.owner}
          onChange={(e) => setNewItem({ ...newItem, owner: e.target.value })}
          style={inp}
        />
        <input
          placeholder="Quantity (%)"
          type="number"
          value={newItem.quantity}
          onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
          style={inp}
        />
        <button onClick={addItem} style={btn}>
          Add to Fridge
        </button>
      </section>

      {/* FRIDGE INVENTORY */}
      <section style={box}>
        <h2>🧊 Fridge Inventory</h2>
        {items.map((item) => (
          <div
            key={item.id}
            style={{
              ...itemCard,
              opacity: item.status === "available" ? 1 : 0.55,
            }}
          >
            <div>
              <strong>{item.name}</strong>
              <span style={{ fontSize: 11, color: "#888", marginLeft: 8 }}>
                ID: {item.id}
              </span>
              <br />
              <small>
                Owner: {item.owner} | Quantity: {item.quantity}% | Status:{" "}
                <b>{item.status}</b>
              </small>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {item.status === "available" && (
                <>
                  <button
                    onClick={() => markSpoiled(item.id)}
                    style={{ ...btn, background: "#f59e0b" }}
                  >
                    🗑 Spoiled
                  </button>
                  <button
                    onClick={() => markMissing(item.id)}
                    style={{ ...btn, background: "#ef4444" }}
                  >
                    👻 Missing
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </section>

      {/* REQUEST */}
      <section style={box}>
        <h2>🙋 Request a Portion</h2>
        <select
          value={requestForm.itemId}
          onChange={(e) =>
            setRequestForm({ ...requestForm, itemId: e.target.value })
          }
          style={inp}
        >
          <option value="">— Select item —</option>
          {activeItems.map((i) => (
            <option key={i.id} value={i.id}>
              {i.name} (ID: {i.id}) — {i.quantity}% left
            </option>
          ))}
        </select>
        <input
          placeholder="Your name"
          value={requestForm.requester}
          onChange={(e) =>
            setRequestForm({ ...requestForm, requester: e.target.value })
          }
          style={inp}
        />
        <input
          placeholder="Amount (%)"
          type="number"
          value={requestForm.amount}
          onChange={(e) =>
            setRequestForm({ ...requestForm, amount: e.target.value })
          }
          style={inp}
        />
        <button onClick={requestPortion} style={btn}>
          Request Portion
        </button>
      </section>

      {/* ACTIVE REQUESTS */}
      <section style={box}>
        <h2>📋 Pending & Approved Requests</h2>
        <button
          onClick={expireStaleRequests}
          style={{ ...btn, background: "#6c63ff", marginBottom: 12 }}
        >
          ⏰ Run Expiry Check (Scenario 2)
        </button>
        {activeRequests.length === 0 && (
          <p style={{ color: "#888" }}>No active requests.</p>
        )}
        {activeRequests.map((req) => (
          <div key={req.id} style={itemCard}>
            <div>
              <strong>{req.requester}</strong> wants{" "}
              <strong>{req.amount}%</strong> of <strong>{req.itemName}</strong>
              <br />
              <small>
                Status: <b>{req.status}</b> | Expires:{" "}
                {new Date(req.expiresAt).toLocaleString()}
              </small>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {req.status === "pending" && (
                <button
                  onClick={() => approveRequest(req.id)}
                  style={{ ...btn, background: "#10b981" }}
                >
                  ✅ Approve
                </button>
              )}
              {req.status === "approved" && (
                <button
                  onClick={() => consumeRequest(req.id)}
                  style={{ ...btn, background: "#3b82f6" }}
                >
                  🍽️ Mark Eaten
                </button>
              )}
            </div>
          </div>
        ))}
      </section>

      {/* EVENT LOG */}
      <section style={box}>
        <h2>📜 Event Log</h2>
        <div
          style={{
            maxHeight: 180,
            overflowY: "auto",
            fontSize: 13,
            color: "#444",
          }}
        >
          {log.length === 0 && <p style={{ color: "#888" }}>No events yet.</p>}
          {log.map((l, i) => (
            <div
              key={i}
              style={{ padding: "3px 0", borderBottom: "1px solid #f0f0f0" }}
            >
              {l}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

const box = {
  background: "#f9f9ff",
  border: "1px solid #ddd",
  borderRadius: 10,
  padding: 20,
  marginBottom: 20,
};
const inp = {
  display: "block",
  width: "100%",
  marginBottom: 8,
  padding: "8px 10px",
  borderRadius: 6,
  border: "1px solid #ccc",
  boxSizing: "border-box",
};
const btn = {
  background: "#6c63ff",
  color: "white",
  border: "none",
  borderRadius: 6,
  padding: "8px 16px",
  cursor: "pointer",
};
const itemCard = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  background: "white",
  border: "1px solid #eee",
  borderRadius: 8,
  padding: "10px 14px",
  marginBottom: 8,
};

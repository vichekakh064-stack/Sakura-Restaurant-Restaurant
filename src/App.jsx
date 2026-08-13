import React, { useEffect, useState } from "react";
import { db } from "./firebase";
import {
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import { seedDatabase } from "./seedData";

const categories = [
  "All",
  "Bento",
  "Sushi",
  "Sashimi",
  "Cocktails",
  "Beverages",
  "Services",
];

export default function App() {
  const [userRole, setUserRole] = useState(null); // 'customer' | 'admin' | null
  const [adminPass, setAdminPass] = useState("");
  const [activeTab, setActiveTab] = useState("home");

  const [items, setItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("default");

  // Cart & Order State
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [customerInfo, setCustomerInfo] = useState({
    name: "",
    phone: "",
    tableNo: "",
  });
  const [orderStatus, setOrderStatus] = useState("");

  // Admin View Lists
  const [reservationsList, setReservationsList] = useState([]);
  const [ordersList, setOrdersList] = useState([]);
  const [adminSubTab, setAdminSubTab] = useState("menu"); // 'menu' | 'orders' | 'reservations'

  // Reservation Form
  const [booking, setBooking] = useState({
    name: "",
    phone: "",
    date: "",
    time: "",
    guests: 2,
  });
  const [bookingStatus, setBookingStatus] = useState("");

  // Admin CRUD State
  const [editingId, setEditingId] = useState(null);
  const [newItem, setNewItem] = useState({
    name: "",
    category: "Sushi",
    price: "",
    description: "",
    imageUrl:
      "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600",
  });

  // Fetch Data Functions
  const fetchMenu = async () => {
    try {
      const snap = await getDocs(collection(db, "menu_items"));
      setItems(snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    } catch (e) {
      console.error(e);
    }
  };

  const fetchAdminData = async () => {
    try {
      const resSnap = await getDocs(collection(db, "reservations"));
      setReservationsList(
        resSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
      );

      const ordSnap = await getDocs(collection(db, "orders"));
      setOrdersList(ordSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  useEffect(() => {
    if (userRole === "admin") {
      fetchAdminData();
    }
  }, [userRole, adminSubTab]);

  // Handle Admin Login
  const handleAdminLogin = () => {
    if (adminPass === "1234") {
      setUserRole("admin");
      setActiveTab("dashboard");
    } else {
      alert("Invalid Admin Password! (Default: 1234)");
    }
  };

  // Cart Functions
  const addToCart = (item) => {
    const idx = cart.findIndex((i) => i.id === item.id);
    if (idx > -1) {
      const updated = [...cart];
      updated[idx].quantity += 1;
      setCart(updated);
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
    setIsCartOpen(true);
  };

  const updateQuantity = (id, delta) => {
    setCart(
      cart.map((item) => {
        if (item.id === id) {
          const qty = item.quantity + delta;
          return qty > 0 ? { ...item, quantity: qty } : item;
        }
        return item;
      }),
    );
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return alert("Your cart is empty!");
    try {
      await addDoc(collection(db, "orders"), {
        customer: customerInfo,
        items: cart,
        totalAmount: cart.reduce((t, i) => t + Number(i.price) * i.quantity, 0),
        status: "Pending",
        createdAt: new Date(),
      });
      setOrderStatus("Order Placed Successfully!");
      setCart([]);
      setCustomerInfo({ name: "", phone: "", tableNo: "" });
    } catch (e) {
      console.error(e);
    }
  };

  // Reservation Submit
  const handleReservation = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, "reservations"), {
        ...booking,
        createdAt: new Date(),
      });
      setBookingStatus("Reservation Submitted Successfully!");
      setBooking({ name: "", phone: "", date: "", time: "", guests: 2 });
    } catch (e) {
      console.error(e);
    }
  };

  // Menu Admin Actions
  const handleSaveItem = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateDoc(doc(db, "menu_items", editingId), {
          ...newItem,
          price: Number(newItem.price),
        });
        setEditingId(null);
      } else {
        await addDoc(collection(db, "menu_items"), {
          ...newItem,
          price: Number(newItem.price),
        });
      }
      setNewItem({
        name: "",
        category: "Sushi",
        price: "",
        description: "",
        imageUrl:
          "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600",
      });
      fetchMenu();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteItem = async (id) => {
    if (window.confirm("Are you sure you want to delete this menu item?")) {
      await deleteDoc(doc(db, "menu_items", id));
      fetchMenu();
    }
  };

  // Search & Filter Logic
  let processedItems = items.filter((item) => {
    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;
    const matchesSearch = item.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (sortBy === "lowToHigh") processedItems.sort((a, b) => a.price - b.price);
  if (sortBy === "highToLow") processedItems.sort((a, b) => b.price - a.price);

  // LOGIN SCREEN
  if (!userRole) {
    return (
      <div
        style={{
          backgroundColor: "#0d0d0d",
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          color: "#fff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            backgroundColor: "#181818",
            padding: "40px",
            borderRadius: "8px",
            border: "1px solid #333",
            textAlign: "center",
            maxWidth: "400px",
            width: "100%",
          }}
        >
          <h2
            style={{
              fontSize: "28px",
              color: "#e53935",
              marginBottom: "10px",
              fontFamily: "serif",
            }}
          >
            Sakura & Smoke
          </h2>
          <p style={{ color: "#aaa", marginBottom: "25px" }}>
            Select Account Type
          </p>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "15px" }}
          >
            <button
              onClick={() => {
                setUserRole("customer");
                setActiveTab("home");
              }}
              style={{
                backgroundColor: "#e53935",
                color: "#fff",
                border: "none",
                padding: "12px",
                borderRadius: "4px",
                fontSize: "16px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              Continue as Customer
            </button>
            <div
              style={{
                borderTop: "1px solid #333",
                paddingTop: "15px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <input
                type="password"
                placeholder="Admin Password (1234)"
                value={adminPass}
                onChange={(e) => setAdminPass(e.target.value)}
                style={inputStyle}
              />
              <button
                onClick={handleAdminLogin}
                style={{
                  backgroundColor: "#333",
                  color: "#fff",
                  border: "1px solid #555",
                  padding: "10px",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Login as Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundColor: "#0d0d0d",
        minHeight: "100vh",
        fontFamily: "sans-serif",
        color: "#fff",
      }}
    >
      {/* Top Banner Button for Seed Data */}
      <div
        style={{
          backgroundColor: "#1e1e1e",
          padding: "8px",
          textAlign: "center",
          borderBottom: "1px solid #333",
        }}
      >
        <button
          onClick={seedDatabase}
          style={{
            backgroundColor: "#2e7d32",
            color: "#fff",
            border: "none",
            padding: "6px 14px",
            borderRadius: "4px",
            cursor: "pointer",
            fontSize: "13px",
          }}
        ></button>
      </div>

      {/* Navbar */}
      <nav
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "20px 50px",
          borderBottom: "1px solid #222",
          backgroundColor: "#0d0d0d",
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        <div
          style={{
            color: "#fff",
            fontSize: "22px",
            fontWeight: "bold",
            cursor: "pointer",
          }}
          onClick={() => setActiveTab("home")}
        >
          Sakura & Smoke{" "}
          <span style={{ fontSize: "12px", color: "#e53935" }}>
            ({userRole})
          </span>
        </div>
        <div style={{ display: "flex", gap: "20px", alignItems: "center" }}>
          <button
            onClick={() => setActiveTab("home")}
            style={{
              ...navBtnStyle,
              color: activeTab === "home" ? "#e53935" : "#ccc",
            }}
          >
            Home
          </button>
          <button
            onClick={() => setActiveTab("our-story")}
            style={{
              ...navBtnStyle,
              color: activeTab === "our-story" ? "#e53935" : "#ccc",
            }}
          >
            Our Story
          </button>
          <button
            onClick={() => setActiveTab("signature-menu")}
            style={{
              ...navBtnStyle,
              color: activeTab === "signature-menu" ? "#e53935" : "#ccc",
            }}
          >
            Menu
          </button>
          <button
            onClick={() => setActiveTab("reservations")}
            style={{
              ...navBtnStyle,
              color: activeTab === "reservations" ? "#e53935" : "#ccc",
            }}
          >
            Reservations
          </button>

          <button
            onClick={() => setIsCartOpen(!isCartOpen)}
            style={{
              backgroundColor: "#333",
              color: "#fff",
              border: "1px solid #555",
              padding: "6px 12px",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            🛒 Cart ({cart.reduce((a, b) => a + b.quantity, 0)})
          </button>

          {userRole === "admin" && (
            <button
              onClick={() => setActiveTab("dashboard")}
              style={{
                ...navBtnStyle,
                color: activeTab === "dashboard" ? "#e53935" : "#4fc3f7",
                fontWeight: "bold",
              }}
            >
              Admin Dashboard
            </button>
          )}

          <button
            onClick={() => setUserRole(null)}
            style={{
              backgroundColor: "#e53935",
              color: "#fff",
              border: "none",
              padding: "6px 14px",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "14px",
            }}
          >
            Logout
          </button>
        </div>
      </nav>

      {/* TAB: HOME */}
      {activeTab === "home" && (
        <header style={{ padding: "100px 20px", textAlign: "center" }}>
          <p
            style={{
              color: "#e53935",
              fontSize: "14px",
              letterSpacing: "3px",
              fontWeight: "bold",
            }}
          >
            TRADITION MEETS MODERN CULINARY CRAFT
          </p>
          <h1
            style={{
              color: "#fff",
              fontSize: "52px",
              margin: "20px 0",
              fontFamily: "serif",
            }}
          >
            Savor the Art of Japanese Izakaya
          </h1>
          <p
            style={{
              color: "#888",
              maxWidth: "600px",
              margin: "0 auto 40px auto",
              lineHeight: "1.6",
            }}
          >
            Fresh daily catches, house-smoked yakitori, and a curated premium
            sake selection.
          </p>
          <div
            style={{ display: "flex", justifyContent: "center", gap: "15px" }}
          >
            <button
              onClick={() => setActiveTab("signature-menu")}
              style={{
                backgroundColor: "#e53935",
                color: "#fff",
                border: "none",
                padding: "12px 28px",
                borderRadius: "4px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              Explore Menu
            </button>
            <button
              onClick={() => setActiveTab("reservations")}
              style={{
                backgroundColor: "transparent",
                color: "#fff",
                border: "1px solid #fff",
                padding: "12px 28px",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Book a Table
            </button>
          </div>
        </header>
      )}
      {/* TAB: OUR STORY */}
      {activeTab === "our-story" && (
        <section style={{ padding: "60px 20px" }}>
          <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
            <h2
              style={{
                fontSize: "38px",
                color: "#e53935",
                textAlign: "center",
                marginBottom: "40px",
                fontFamily: "serif",
              }}
            >
              Our Culinary Journey
            </h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "40px",
                alignItems: "center",
              }}
            >
              <div>
                <img
                  src="/assets/restaurant-interior.jpg"
                  alt="Sakura & Smoke Interior"
                  style={{
                    width: "100%",
                    borderRadius: "8px",
                    border: "1px solid #333",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
                  }}
                />
              </div>

              <div
                style={{ color: "#ccc", lineHeight: "1.8", fontSize: "15px" }}
              >
                <p style={{ marginBottom: "15px" }}>
                  Founded in the heart of the city,{" "}
                  <strong>Sakura & Smoke</strong> was born out of a shared
                  passion for authentic Japanese flavors and the warm
                  hospitality of traditional Izakayas.
                </p>
                <p style={{ marginBottom: "15px" }}>
                  Our master chefs carefully select fresh daily catches directly
                  from local seafood markets, paired with premium ingredients to
                  create signature sushi rolls, pristine sashimi, and
                  charcoal-grilled dishes cooked to perfection over Japanese
                  Binchotan oak coals.
                </p>
                <p style={{ marginBottom: "15px" }}>
                  Whether you are joining us for an intimate dinner, a
                  celebratory gathering, or a casual evening drink, our
                  dedicated staff is committed to delivering an unforgettable
                  dining experience centered around passion, tradition, and
                  perfection.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}
      {/* TAB: MENU DISPLAY */}
      {activeTab === "signature-menu" && (
        <section style={{ padding: "60px 20px" }}>
          <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
            <h2
              style={{
                textAlign: "center",
                fontSize: "36px",
                marginBottom: "20px",
                fontFamily: "serif",
              }}
            >
              Menu Display
            </h2>

            {/* Search & Sort Controls */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "15px",
                marginBottom: "30px",
                flexWrap: "wrap",
              }}
            >
              <input
                type="text"
                placeholder="🔍 Search menu item..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ ...inputStyle, width: "300px" }}
              />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{ ...inputStyle, width: "200px" }}
              >
                <option value="default">Sort by (Default)</option>
                <option value="lowToHigh">Price: Low to High</option>
                <option value="highToLow">Price: High to Low</option>
              </select>
            </div>

            {/* Category Buttons */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "10px",
                marginBottom: "40px",
                flexWrap: "wrap",
              }}
            >
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  style={{
                    padding: "8px 18px",
                    borderRadius: "4px",
                    border: "1px solid #e53935",
                    backgroundColor:
                      selectedCategory === cat ? "#e53935" : "transparent",
                    color: "#fff",
                    cursor: "pointer",
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Cards Grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                gap: "25px",
              }}
            >
              {processedItems.map((item) => (
                <div
                  key={item.id}
                  style={{
                    backgroundColor: "#1a1a1a",
                    borderRadius: "8px",
                    overflow: "hidden",
                    border: "1px solid #333",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      height: "250px",
                      backgroundColor: "#111",
                      overflow: "hidden",
                    }}
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        objectPosition: "center",
                      }}
                    />
                  </div>

                  <div
                    style={{
                      padding: "15px",
                      flexGrow: 1,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                    }}
                  >
                    <div>
                      <h3
                        style={{
                          margin: "0 0 10px 0",
                          color: "#fff",
                          fontSize: "18px",
                        }}
                      >
                        {item.name}
                      </h3>
                      <p
                        style={{
                          color: "#aaa",
                          fontSize: "13px",
                          height: "40px",
                          overflow: "hidden",
                          lineHeight: "1.4",
                        }}
                      >
                        {item.description}
                      </p>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginTop: "15px",
                        alignItems: "center",
                      }}
                    >
                      <span
                        style={{
                          color: "#e53935",
                          fontWeight: "bold",
                          fontSize: "18px",
                        }}
                      >
                        ${Number(item.price).toFixed(2)}
                      </span>
                      <button
                        onClick={() => addToCart(item)}
                        style={{
                          backgroundColor: "#e53935",
                          color: "#fff",
                          border: "none",
                          padding: "6px 14px",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontWeight: "bold",
                        }}
                      >
                        + Order
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB: RESERVATIONS */}
      {activeTab === "reservations" && (
        <section style={{ padding: "60px 20px" }}>
          <div
            style={{
              maxWidth: "500px",
              margin: "0 auto",
              backgroundColor: "#181818",
              padding: "30px",
              borderRadius: "8px",
              border: "1px solid #333",
            }}
          >
            <h2
              style={{
                fontSize: "28px",
                color: "#e53935",
                textAlign: "center",
                marginBottom: "20px",
                fontFamily: "serif",
              }}
            >
              Book a Table
            </h2>
            {bookingStatus && (
              <p
                style={{
                  color: "#4caf50",
                  textAlign: "center",
                  marginBottom: "15px",
                }}
              >
                {bookingStatus}
              </p>
            )}
            <form
              onSubmit={handleReservation}
              style={{ display: "flex", flexDirection: "column", gap: "15px" }}
            >
              <input
                type="text"
                placeholder="Full Name"
                value={booking.name}
                onChange={(e) =>
                  setBooking({ ...booking, name: e.target.value })
                }
                style={inputStyle}
                required
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={booking.phone}
                onChange={(e) =>
                  setBooking({ ...booking, phone: e.target.value })
                }
                style={inputStyle}
                required
              />
              <div style={{ display: "flex", gap: "10px" }}>
                <input
                  type="date"
                  value={booking.date}
                  onChange={(e) =>
                    setBooking({ ...booking, date: e.target.value })
                  }
                  style={inputStyle}
                  required
                />
                <input
                  type="time"
                  value={booking.time}
                  onChange={(e) =>
                    setBooking({ ...booking, time: e.target.value })
                  }
                  style={inputStyle}
                  required
                />
              </div>
              <input
                type="number"
                min="1"
                max="20"
                placeholder="Number of Guests"
                value={booking.guests}
                onChange={(e) =>
                  setBooking({ ...booking, guests: e.target.value })
                }
                style={inputStyle}
                required
              />
              <button
                type="submit"
                style={{
                  backgroundColor: "#e53935",
                  color: "#fff",
                  border: "none",
                  padding: "12px",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                Submit Reservation
              </button>
            </form>
          </div>
        </section>
      )}

      {/* TAB: ADMIN DASHBOARD */}
      {activeTab === "dashboard" && userRole === "admin" && (
        <section
          style={{ padding: "40px 20px", maxWidth: "1100px", margin: "0 auto" }}
        >
          <h2
            style={{ fontSize: "32px", color: "#4fc3f7", marginBottom: "20px" }}
          >
            Admin Management System
          </h2>

          <div
            style={{
              display: "flex",
              gap: "15px",
              marginBottom: "30px",
              borderBottom: "1px solid #333",
              paddingBottom: "10px",
            }}
          >
            <button
              onClick={() => setAdminSubTab("menu")}
              style={{
                ...subTabStyle,
                color: adminSubTab === "menu" ? "#e53935" : "#ccc",
              }}
            >
              Manage Menu (CRUD)
            </button>
            <button
              onClick={() => setAdminSubTab("orders")}
              style={{
                ...subTabStyle,
                color: adminSubTab === "orders" ? "#e53935" : "#ccc",
              }}
            >
              Customer Orders ({ordersList.length})
            </button>
            <button
              onClick={() => setAdminSubTab("reservations")}
              style={{
                ...subTabStyle,
                color: adminSubTab === "reservations" ? "#e53935" : "#ccc",
              }}
            >
              Table Reservations ({reservationsList.length})
            </button>
          </div>

          {adminSubTab === "menu" && (
            <>
              <div
                style={{
                  backgroundColor: "#181818",
                  padding: "20px",
                  borderRadius: "8px",
                  border: "1px solid #333",
                  marginBottom: "30px",
                }}
              >
                <h3 style={{ marginTop: 0 }}>
                  {editingId ? "Edit Item" : "Add New Item"}
                </h3>
                <form
                  onSubmit={handleSaveItem}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "15px",
                  }}
                >
                  <input
                    type="text"
                    placeholder="Item Name"
                    value={newItem.name}
                    onChange={(e) =>
                      setNewItem({ ...newItem, name: e.target.value })
                    }
                    style={inputStyle}
                    required
                  />
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Price ($)"
                    value={newItem.price}
                    onChange={(e) =>
                      setNewItem({ ...newItem, price: e.target.value })
                    }
                    style={inputStyle}
                    required
                  />
                  <select
                    value={newItem.category}
                    onChange={(e) =>
                      setNewItem({ ...newItem, category: e.target.value })
                    }
                    style={inputStyle}
                  >
                    {categories
                      .filter((c) => c !== "All")
                      .map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Image URL"
                    value={newItem.imageUrl}
                    onChange={(e) =>
                      setNewItem({ ...newItem, imageUrl: e.target.value })
                    }
                    style={inputStyle}
                  />
                  <textarea
                    placeholder="Description"
                    value={newItem.description}
                    onChange={(e) =>
                      setNewItem({ ...newItem, description: e.target.value })
                    }
                    style={{
                      ...inputStyle,
                      gridColumn: "span 2",
                      height: "60px",
                    }}
                  />
                  <button
                    type="submit"
                    style={{
                      gridColumn: "span 2",
                      backgroundColor: "#2e7d32",
                      color: "#fff",
                      border: "none",
                      padding: "10px",
                      borderRadius: "4px",
                      cursor: "pointer",
                      fontWeight: "bold",
                    }}
                  >
                    {editingId ? "Update Item" : "Save Item"}
                  </button>
                </form>
              </div>

              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  backgroundColor: "#181818",
                }}
              >
                <thead>
                  <tr style={{ backgroundColor: "#252525", textAlign: "left" }}>
                    <th style={thStyle}>Image</th>
                    <th style={thStyle}>Name</th>
                    <th style={thStyle}>Category</th>
                    <th style={thStyle}>Price</th>
                    <th style={thStyle}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr
                      key={item.id}
                      style={{ borderBottom: "1px solid #2a2a2a" }}
                    >
                      <td style={tdStyle}>
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          style={{
                            width: "50px",
                            height: "40px",
                            objectFit: "cover",
                          }}
                        />
                      </td>
                      <td style={tdStyle}>{item.name}</td>
                      <td style={tdStyle}>{item.category}</td>
                      <td style={tdStyle}>${Number(item.price).toFixed(2)}</td>
                      <td style={tdStyle}>
                        <button
                          onClick={() => {
                            setEditingId(item.id);
                            setNewItem(item);
                          }}
                          style={{
                            backgroundColor: "#f57c00",
                            color: "#fff",
                            border: "none",
                            padding: "5px 10px",
                            borderRadius: "4px",
                            marginRight: "5px",
                          }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteItem(item.id)}
                          style={{
                            backgroundColor: "#d32f2f",
                            color: "#fff",
                            border: "none",
                            padding: "5px 10px",
                            borderRadius: "4px",
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          {adminSubTab === "orders" && (
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                backgroundColor: "#181818",
              }}
            >
              <thead>
                <tr style={{ backgroundColor: "#252525", textAlign: "left" }}>
                  <th style={thStyle}>Customer Name</th>
                  <th style={thStyle}>Phone Number</th>
                  <th style={thStyle}>Table No</th>
                  <th style={thStyle}>Ordered Items</th>
                  <th style={thStyle}>Total Amount ($)</th>
                </tr>
              </thead>
              <tbody>
                {ordersList.map((ord) => (
                  <tr
                    key={ord.id}
                    style={{ borderBottom: "1px solid #2a2a2a" }}
                  >
                    <td style={tdStyle}>{ord.customer?.name}</td>
                    <td style={tdStyle}>{ord.customer?.phone}</td>
                    <td style={tdStyle}>{ord.customer?.tableNo || "-"}</td>
                    <td style={tdStyle}>
                      {ord.items
                        ?.map((i) => `${i.name} (x${i.quantity})`)
                        .join(", ")}
                    </td>
                    <td style={tdStyle}>
                      ${Number(ord.totalAmount).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {adminSubTab === "reservations" && (
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                backgroundColor: "#181818",
              }}
            >
              <thead>
                <tr style={{ backgroundColor: "#252525", textAlign: "left" }}>
                  <th style={thStyle}>Guest Name</th>
                  <th style={thStyle}>Phone Number</th>
                  <th style={thStyle}>Date</th>
                  <th style={thStyle}>Time</th>
                  <th style={thStyle}>Guests</th>
                </tr>
              </thead>
              <tbody>
                {reservationsList.map((res) => (
                  <tr
                    key={res.id}
                    style={{ borderBottom: "1px solid #2a2a2a" }}
                  >
                    <td style={tdStyle}>{res.name}</td>
                    <td style={tdStyle}>{res.phone}</td>
                    <td style={tdStyle}>{res.date}</td>
                    <td style={tdStyle}>{res.time}</td>
                    <td style={tdStyle}>{res.guests} Guests</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      {/* CART DRAWER */}
      {isCartOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            right: 0,
            width: "350px",
            height: "100vh",
            backgroundColor: "#141414",
            borderLeft: "1px solid #333",
            padding: "20px",
            zIndex: 1000,
            overflowY: "auto",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderBottom: "1px solid #333",
              paddingBottom: "10px",
            }}
          >
            <h3 style={{ margin: 0, color: "#e53935" }}>Shopping Cart</h3>
            <button
              onClick={() => setIsCartOpen(false)}
              style={{
                backgroundColor: "transparent",
                color: "#fff",
                border: "none",
                fontSize: "18px",
              }}
            >
              ✕
            </button>
          </div>
          {orderStatus && (
            <p style={{ color: "#4caf50", marginTop: "10px" }}>{orderStatus}</p>
          )}
          <div style={{ marginTop: "15px" }}>
            {cart.map((i) => (
              <div
                key={i.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "10px",
                  backgroundColor: "#1e1e1e",
                  padding: "8px",
                }}
              >
                <div>
                  <p style={{ margin: 0 }}>{i.name}</p>
                  <span style={{ color: "#e53935" }}>
                    ${Number(i.price).toFixed(2)}
                  </span>
                </div>
                <div
                  style={{ display: "flex", gap: "5px", alignItems: "center" }}
                >
                  <button onClick={() => updateQuantity(i.id, -1)}>-</button>
                  <span>{i.quantity}</span>
                  <button onClick={() => updateQuantity(i.id, 1)}>+</button>
                </div>
              </div>
            ))}
          </div>
          {cart.length > 0 && (
            <form
              onSubmit={handlePlaceOrder}
              style={{
                marginTop: "20px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <input
                type="text"
                placeholder="Your Name"
                value={customerInfo.name}
                onChange={(e) =>
                  setCustomerInfo({ ...customerInfo, name: e.target.value })
                }
                style={inputStyle}
                required
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={customerInfo.phone}
                onChange={(e) =>
                  setCustomerInfo({ ...customerInfo, phone: e.target.value })
                }
                style={inputStyle}
                required
              />
              <input
                type="text"
                placeholder="Table No (Optional)"
                value={customerInfo.tableNo}
                onChange={(e) =>
                  setCustomerInfo({ ...customerInfo, tableNo: e.target.value })
                }
                style={inputStyle}
              />
              <button
                type="submit"
                style={{
                  backgroundColor: "#2e7d32",
                  color: "#fff",
                  border: "none",
                  padding: "10px",
                  fontWeight: "bold",
                }}
              >
                Place Order
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

const navBtnStyle = {
  background: "none",
  border: "none",
  fontSize: "15px",
  cursor: "pointer",
};
const subTabStyle = {
  background: "none",
  border: "none",
  fontSize: "16px",
  cursor: "pointer",
  fontWeight: "bold",
};
const inputStyle = {
  backgroundColor: "#222",
  border: "1px solid #444",
  color: "#fff",
  padding: "10px",
  borderRadius: "4px",
  fontSize: "14px",
  width: "100%",
  boxSizing: "border-box",
};
const thStyle = { padding: "12px 15px", color: "#aaa" };
const tdStyle = { padding: "12px 15px" };

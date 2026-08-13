import { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { signOut } from "firebase/auth";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  writeBatch,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState(""); // ថែម State សម្រាប់រូបភាព
  const [editingId, setEditingId] = useState(null);
  const navigate = useNavigate();

  const menuCollectionRef = collection(db, "menu_items");

  useEffect(() => {
    fetchItems();
  }, []);

  // READ Data
  async function fetchItems() {
    try {
      const data = await getDocs(menuCollectionRef);
      const filteredData = data.docs.map((doc) => ({
        ...doc.data(),
        id: doc.id,
      }));
      setItems(filteredData);
    } catch (err) {
      console.error(err);
    }
  }

  // CREATE / UPDATE Data
  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editingId) {
        // UPDATE
        const itemDoc = doc(db, "menu_items", editingId);
        await updateDoc(itemDoc, {
          name,
          price: parseFloat(price),
          description,
          imageUrl, // អាប់ដេតរូបភាព
        });
        setEditingId(null);
      } else {
        // CREATE
        await addDoc(menuCollectionRef, {
          name,
          price: parseFloat(price),
          description,
          imageUrl, // បញ្ចូលរូបភាព
        });
      }

      setName("");
      setPrice("");
      setDescription("");
      setImageUrl(""); // Clear Field រូបភាព
      fetchItems();
    } catch (err) {
      alert(err.message);
    }
  }

  // EDIT PREPARATION
  function handleEdit(item) {
    setEditingId(item.id);
    setName(item.name);
    setPrice(item.price);
    setDescription(item.description || "");
    setImageUrl(item.imageUrl || ""); // ដាក់រូបភាពចូលក្នុង Form ពេលចុច Edit
  }

  // DELETE Single Data
  async function handleDelete(id) {
    if (window.confirm("តើអ្នកពិតជាចង់លុបទិន្នន័យនេះមែនទេ?")) {
      try {
        const itemDoc = doc(db, "menu_items", id);
        await deleteDoc(itemDoc);
        fetchItems();
      } catch (err) {
        alert(err.message);
      }
    }
  }

  // DELETE All Data
  async function handleDeleteAll() {
    if (items.length === 0) {
      alert("គ្មានទិន្នន័យសម្រាប់លុបទេ!");
      return;
    }

    if (
      window.confirm(
        "តើអ្នកប្រាកដជាចង់លុបទិន្នន័យទាំងអស់នេះមែនទេ? (មិនអាចទាញយកមកវិញបានទេ)",
      )
    ) {
      try {
        const querySnapshot = await getDocs(menuCollectionRef);
        const batch = writeBatch(db);

        querySnapshot.forEach((document) => {
          batch.delete(doc(db, "menu_items", document.id));
        });

        await batch.commit();
        alert("លុបទិន្នន័យទាំងអស់បានជោគជ័យ!");
        fetchItems();
      } catch (err) {
        alert("មានបញ្ហាក្នុងការលុប៖ " + err.message);
      }
    }
  }

  // LOGOUT
  async function handleLogout() {
    await signOut(auth);
    navigate("/login");
  }

  return (
    <main className="content-section">
      <div className="container">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "30px",
          }}
        >
          <h2>Admin Dashboard (Firebase CRUD)</h2>
          <button
            onClick={handleLogout}
            className="btn"
            style={{ backgroundColor: "#333", color: "white" }}
          >
            Logout
          </button>
        </div>

        {/* Form បន្ថែម/កែប្រែទិន្នន័យ */}
        <div className="form-block" style={{ marginBottom: "40px" }}>
          <h3>{editingId ? "Edit Menu Item" : "Add New Menu Item"}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group-row">
              <div className="form-group">
                <label>Item Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* បញ្ចូល Image Field */}
            <div className="form-group">
              <label>Image URL or Path</label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="/assets/sashimi.jpg or https://..."
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                rows="2"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button type="submit" className="btn btn-submit">
                {editingId ? "Update Item" : "Add Item"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setName("");
                    setPrice("");
                    setDescription("");
                    setImageUrl("");
                  }}
                  style={{ padding: "8px 15px", cursor: "pointer" }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* ក្បាលតារាង និងប៊ូតុង Delete All */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "15px",
          }}
        >
          <h3>Menu List ({items.length})</h3>
          <button
            onClick={handleDeleteAll}
            style={{
              padding: "8px 16px",
              backgroundColor: "#bc002d",
              color: "white",
              border: "none",
              borderRadius: "4px",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            Delete All Items
          </button>
        </div>

        {/* តារាងបង្ហាញទិន្នន័យ */}
        <table
          border="1"
          cellPadding="12"
          style={{
            width: "100%",
            borderCollapse: "collapse",
            textAlign: "left",
          }}
        >
          <thead style={{ backgroundColor: "#141414", color: "white" }}>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Price</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      style={{
                        width: "50px",
                        height: "50px",
                        objectFit: "cover",
                        borderRadius: "4px",
                      }}
                    />
                  ) : (
                    <span style={{ color: "#aaa", fontSize: "0.8rem" }}>
                      No Image
                    </span>
                  )}
                </td>
                <td>
                  <strong>{item.name}</strong>
                </td>
                <td>${item.price}</td>
                <td>{item.description}</td>
                <td>
                  <button
                    onClick={() => handleEdit(item)}
                    style={{
                      marginRight: "8px",
                      padding: "5px 10px",
                      cursor: "pointer",
                    }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    style={{
                      padding: "5px 10px",
                      backgroundColor: "#bc002d",
                      color: "white",
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

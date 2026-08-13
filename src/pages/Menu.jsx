import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, getDocs } from "firebase/firestore";

function Menu() {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // រូបភាពជំនួស ករណីមិនបានបញ្ចូលរូបភាព ឬ Link រូបភាពមានបញ្ហា
  const fallbackImage =
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop";

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "menu_items"));
        const items = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setMenuItems(items);
      } catch (error) {
        console.error("Error fetching menu: ", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: "center", marginTop: "100px", color: "#fff" }}>
        <h2>Loading Menu...</h2>
      </div>
    );
  }

  return (
    <div
      style={{
        padding: "40px 20px",
        maxWidth: "1000px",
        margin: "0 auto",
        color: "#fff",
      }}
    >
      <h1
        style={{ textAlign: "center", marginBottom: "40px", color: "#d4af37" }}
      >
        Menu
      </h1>

      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        {menuItems.map((item) => (
          <div
            key={item.id}
            style={{
              backgroundColor: "#1c1c1e",
              borderRadius: "12px",
              padding: "20px",
              border: "1px solid #333",
              display: "flex",
              alignItems: "center",
              gap: "20px",
              boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
            }}
          >
            {/* ផ្នែករូបភាពម្ហូបនៅខាងឆ្វេង */}
            <div
              style={{
                width: "130px",
                height: "130px",
                flexShrink: 0,
                borderRadius: "8px",
                overflow: "hidden",
              }}
            >
              <img
                src={item.imageUrl || fallbackImage}
                alt={item.name}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = fallbackImage;
                }}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            </div>

            {/* ផ្នែកព័ត៌មានលម្អិតនៃម្ហូបនៅខាងស្តាំ */}
            <div style={{ flex: 1 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                }}
              >
                <h2
                  style={{
                    margin: "0 0 10px 0",
                    color: "#fff",
                    fontSize: "20px",
                  }}
                >
                  {item.name}
                </h2>
                <span
                  style={{
                    color: "#d4af37",
                    fontWeight: "bold",
                    fontSize: "18px",
                  }}
                >
                  $
                  {typeof item.price === "number"
                    ? item.price.toFixed(2)
                    : item.price}
                </span>
              </div>

              <p
                style={{
                  color: "#aaa",
                  fontSize: "14px",
                  margin: "0 0 15px 0",
                  lineHeight: "1.5",
                }}
              >
                {item.description}
              </p>

              {item.category && (
                <span
                  style={{
                    fontSize: "12px",
                    backgroundColor: "#333",
                    color: "#d4af37",
                    padding: "4px 10px",
                    borderRadius: "15px",
                  }}
                >
                  {item.category}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Menu;

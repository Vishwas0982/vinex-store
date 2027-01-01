
import { useMemo, useState, useEffect } from "react";
import "./App.css";
import { supabase } from "./supabase";

const ADMIN_UID = "d2d97e17-1854-49f0-ba3a-47d32eebe68d";
const WHATSAPP_NUMBER = "916388729935";
const STORAGE_BUCKET = "product-images";

const initialProducts = [
  {
    id: 1,
    name: "Magnetic Levitation Globe",
    category: "Gadgets",
    price: 2499,
    old: 3299,
    tag: "Trending",
    emoji: "🌍",
    image: "https://gadgetontop.com/cdn/shop/products/HTB1MNEkX3vD8KJjSsplq6yIEFXar_530x%402x.jpg?v=1571709119",
    description: "A floating globe that makes your desk extraordinary.",
    features: ["Magnetic levitation design", "Unique desk decoration", "Eye-catching display"]
  },
  {
    id: 2,
    name: "Galaxy Projector",
    category: "Home",
    price: 1499,
    old: 1999,
    tag: "Popular",
    emoji: "🌌",
    image: "https://i5.walmartimages.com/seo/Star-Projector-Galaxy-Projector-wtih-Timer-4K-13-HD-Film-Discsfor-Bedroom-Night-Light-Projector-for-Kids-Adults-Bedroom-Christmas-Decor_52a0f15e-f97c-4adc-bde3-c677126105f4.f351912e489032db01b52a9da4af4576.jpeg",
    description: "Transform your room into a beautiful galaxy.",
    features: ["Galaxy-style lighting", "Perfect for bedroom ambience", "Decorative night light"]
  },
  {
    id: 3,
    name: "Mini Thermal Printer",
    category: "Gadgets",
    price: 1199,
    old: 1599,
    tag: "Unique find",
    emoji: "🖨️",
    image: "https://images.prom.ua/5440197020_w1280_h640_5440197020.jpg",
    description: "Print notes and memories directly from your phone.",
    features: ["Compact portable design", "Print notes and pictures", "Useful for everyday creativity"]
  },
  {
    id: 4,
    name: "Sunset Projection Lamp",
    category: "Lifestyle",
    price: 899,
    old: 1299,
    tag: "Bestseller",
    emoji: "🌅",
    image: "https://dcdn-us.mitiendanube.com/stores/001/015/069/products/grok-image-5704970e-7068-4037-b9d9-2af648ef47b8-1cc003aec50e380c1e17761931239724-1024-1024.webp",
    description: "Bring a warm sunset glow into your room.",
    features: ["Warm sunset-style lighting", "Decorative room accessory", "Great for photography backgrounds"]
  },
  {
    id: 5,
    name: "Portable Blender",
    category: "Gadgets",
    price: 1699,
    old: 2199,
    tag: "Smart pick",
    emoji: "🥤",
    image: "https://www.geraldgiles.co.uk/app/uploads/2025/07/nutribullet_portable_blender_blog_feat_img01.jpg",
    description: "Blend your favourite drinks on the go.",
    features: ["Portable design", "Convenient for travel", "Make drinks on the go"]
  },
  {
    id: 6,
    name: "Cloud LED Lamp",
    category: "Home",
    price: 1299,
    old: 1799,
    tag: "New arrival",
    emoji: "☁️",
    image: "https://www.china-gadgets.de/app/uploads/2023/03/Wolkenlicht.jpg",
    description: "A dreamy light for your personal space.",
    features: ["Cloud-inspired design", "Decorative lighting", "Unique room ambience"]
  },
  {
    id: 7,
    name: "Digital Pixel Clock",
    category: "Accessories",
    price: 1899,
    old: 2399,
    tag: "Editor's pick",
    emoji: "⏰",
    image: "https://divoom.com/cdn/shop/articles/pixel-display-clock.jpg?v=1777544681",
    description: "Give your desk a futuristic look.",
    features: ["Pixel-inspired display", "Modern desk accessory", "Eye-catching design"]
  },
  {
    id: 8,
    name: "Automatic Water Dispenser",
    category: "Home",
    price: 699,
    old: 999,
    tag: "Useful find",
    emoji: "💧",
    image: "https://images.tcdn.com.br/img/img_prod/635132/bomba_eletrica_recarregavel_para_galao_de_agua_ta04_2193_2_20200305161021.jpg",
    description: "A convenient way to dispense water.",
    features: ["Easy-to-use dispenser", "Convenient water dispensing", "Useful home accessory"]
  }
];

const categories = ["All", "Gadgets", "Home", "Lifestyle", "Accessories"];

function money(amount) {
  return "₹" + Number(amount || 0).toLocaleString("en-IN");
}

function readLocal(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [showCheckout, setShowCheckout] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);

const [showTracking, setShowTracking] = useState(false);
const [trackingCode, setTrackingCode] = useState("");
const [trackingPhone, setTrackingPhone] = useState("");
const [trackingOrder, setTrackingOrder] = useState(null);
const [trackingLoading, setTrackingLoading] = useState(false);
const [trackingError, setTrackingError] = useState("");


  const [products, setProducts] = useState(() =>
    readLocal("vinex_products", initialProducts)
  );
  const [orders, setOrders] = useState(() =>
    readLocal("vinex_orders", [])
  );
  const [reviews, setReviews] = useState(() =>
    readLocal("vinex_reviews", [])
  );

  const [adminSession, setAdminSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [adminForm, setAdminForm] = useState({
    name: "",
    category: "Gadgets",
    price: "",
    old: "",
    tag: "New arrival",
    emoji: "✨",
    image: "",
    description: "",
    features: ""
  });

  const [editingProduct, setEditingProduct] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageUploadError, setImageUploadError] = useState("");

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    pincode: ""
  });

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailQty, setDetailQty] = useState(1);

  const [reviewName, setReviewName] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);

  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // LOCAL STORAGE
  useEffect(() => {
    localStorage.setItem("vinex_orders", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem("vinex_products", JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem("vinex_reviews", JSON.stringify(reviews));
  }, [reviews]);


const handleTrackOrder = async (e) => {
  e.preventDefault();

  setTrackingLoading(true);
  setTrackingError("");
  setTrackingOrder(null);

  try {
    const { data, error } = await supabase.rpc(
      "track_vinex_order",
      {
        p_tracking_code: trackingCode.trim(),
        p_phone: trackingPhone.trim()
      }
    );

    if (error) throw error;

    if (!data || data.length === 0) {
      setTrackingError(
        "Order not found. Please check your tracking code and phone number."
      );
      return;
    }

    setTrackingOrder(data[0]);
  } catch (error) {
    console.error("Tracking error:", error);
    setTrackingError("Unable to track order. Please try again.");
  } finally {
    setTrackingLoading(false);
  }
};


const submitReview = (e) => {
  e.preventDefault();

  if (!selectedProduct) return;

  const newReview = {
    id: Date.now(),
    productId: selectedProduct.id,
    name: reviewName.trim(),
    rating: Number(reviewRating),
    text: reviewText.trim(),
    date: new Date().toLocaleDateString("en-IN")
  };

  if (!newReview.name || !newReview.text) return;

  setReviews(prev => [...prev, newReview]);

  setReviewName("");
  setReviewText("");
  setReviewRating(5);
};


const handleCheckout = async (e) => {
  e.preventDefault();

  if (submittingOrder) return;

  if (!cart.length) {
    alert("Your bag is empty!");
    return;
  }

  if (
    !customer.name.trim() ||
    !customer.phone.trim() ||
    !customer.address.trim() ||
    !customer.city.trim() ||
    !customer.pincode.trim()
  ) {
    alert("Please fill all delivery details.");
    return;
  }

  setSubmittingOrder(true);

  try {
    const orderItems = cart.map(item => ({
      id: item.id,
      name: item.name,
      price: Number(item.price),
      qty: Number(item.qty)
    }));

    const trackingCode = "VINEX" + Date.now().toString().slice(-8);

    const orderData = {
      tracking_code: trackingCode,
      customer_name: customer.name.trim(),
      phone: customer.phone.trim(),
      address: customer.address.trim(),
      city: customer.city.trim(),
      pincode: customer.pincode.trim(),
      items: orderItems,
      total: Number(total),
      status: "Pending"
    };

    const { error } = await supabase
      .from("orders")
      .insert([orderData]);

    if (error) throw error;

    const message = [
      "NEW VINEX ORDER",
      `Tracking Code: ${trackingCode}`,
      "",
      `Name: ${customer.name}`,
      `Phone: ${customer.phone}`,
      `Address: ${customer.address}`,
      `City: ${customer.city}`,
      `Pincode: ${customer.pincode}`,
      "",
      "ORDER ITEMS:",
      ...orderItems.map(
        item => `${item.name} x ${item.qty} = ${money(item.price * item.qty)}`
      ),
      "",
      `TOTAL: ${money(total)}`,
      "",
      "Order Status: Pending"
    ].join("\n");

    alert("Order saved successfully! Opening WhatsApp...");

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      "_blank"
    );

    setCart([]);
    setShowCheckout(false);
    setCustomer({
      name: "",
      phone: "",
      address: "",
      city: "",
      pincode: ""
    });

  } catch (error) {
    console.error("Checkout error:", error);
    alert("Order failed: " + error.message);
  } finally {
    setSubmittingOrder(false);
  }
};


  // RESET ADMIN FORM
  const resetAdminForm = () => {
    setAdminForm({
      name: "",
      category: "Gadgets",
      price: "",
      old: "",
      tag: "New arrival",
      emoji: "✨",
      image: "",
      description: "",
      features: ""
    });
    setEditingProduct(null);
    setImageUploadError("");
  };

  // SUPABASE AUTH SESSION
  useEffect(() => {
    let mounted = true;

    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error) console.error("Session error:", error.message);

      setAdminSession(data?.session || null);
      setAuthLoading(false);
    };

    checkSession();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) setAdminSession(session);
    });


useEffect(() => {
  if (!trackingOrder?.tracking_code) return;

  const refreshTrackingStatus = async () => {
    try {
      const { data, error } = await supabase.rpc(
        "track_vinex_order",
        {
          p_tracking_code: trackingCode.trim(),
          p_phone: trackingPhone.trim()
        }
      );

      if (!error && data?.length > 0) {
        setTrackingOrder(data[0]);
      }
    } catch (error) {
      console.error("Tracking refresh error:", error);
    }
  };

  const interval = setInterval(refreshTrackingStatus, 10000);

  return () => clearInterval(interval);
}, [trackingOrder?.tracking_code, trackingCode, trackingPhone]);


    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // LOAD PRODUCTS
  useEffect(() => {
    if (authLoading) return;

    let cancelled = false;

    const loadProducts = async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("id", { ascending: true });

      if (error) {
        console.error("Products loading error:", error.message);
        return;
      }

      if (!data || data.length === 0) {
        if (adminSession?.user?.id === ADMIN_UID) {
          const seedProducts = initialProducts.map(({ id, ...product }) => ({
            ...product,
            old: product.old || null
          }));

          const { data: inserted, error: insertError } = await supabase
            .from("products")
            .insert(seedProducts)
            .select();

          if (insertError) {
            console.error("Product migration error:", insertError.message);
            return;
          }

          if (!cancelled) setProducts(inserted || []);
        }
        return;
      }

      if (!cancelled) setProducts(data);
    };

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, [authLoading, adminSession]);

  // LOAD ORDERS AFTER ADMIN LOGIN
  useEffect(() => {
    if (authLoading || !adminSession || adminSession.user.id !== ADMIN_UID) {
      return;
    }

    let cancelled = false;

    const loadOrders = async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Orders loading error:", error.message);
        alert("Orders could not load: " + error.message);
        return;
      }

      if (!cancelled) {
        const formattedOrders = (data || []).map(order => ({
          id: order.id,
          customer: {
            name: order.customer_name,
            phone: order.phone,
            address: order.address,
            city: order.city,
            pincode: order.pincode
          },
          items: order.items || [],
          total: Number(order.total),
          status: order.status,
          date: new Date(order.created_at).toLocaleString("en-IN")
        }));

        setOrders(formattedOrders);
      }
    };

    loadOrders();

    return () => {
      cancelled = true;
    };
  }, [authLoading, adminSession]);

  // FILTER PRODUCTS
  const filtered = useMemo(() => {
    return products.filter(product => {
      const matchesCategory =
        category === "All" || product.category === category;

      const matchesSearch = (
        product.name + " " + (product.description || "")
      ).toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [products, category, search]);

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.qty,
    0
  );

  const count = cart.reduce(
    (sum, item) => sum + item.qty,
    0
  );

  // CART
  const addToCart = (product, quantity = 1) => {
    setCart(current => {
      const existing = current.find(item => item.id === product.id);

      return existing
        ? current.map(item =>
            item.id === product.id
              ? { ...item, qty: item.qty + quantity }
              : item
          )
        : [...current, { ...product, qty: quantity }];
    });
  };

  const updateQty = (id, change) => {
    setCart(current =>
      current
        .map(item =>
          item.id === id
            ? { ...item, qty: item.qty + change }
            : item
        )
        .filter(item => item.qty > 0)
    );
  };

  // ADMIN LOGIN
  const handleAdminLogin = async e => {
    e.preventDefault();
    setLoginError("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email: adminEmail.trim(),
      password: adminPassword
    });

    if (error) {
      setLoginError(error.message);
      return;
    }

    if (!data?.session || data.user?.id !== ADMIN_UID) {
      await supabase.auth.signOut();
      setLoginError("This account is not authorized as admin.");
      return;
    }

    setAdminSession(data.session);
    setAdminPassword("");
    setShowAdmin(true);
    alert("Admin login successful!");
  };

  // ADMIN LOGOUT
  const handleAdminLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Logout failed: " + error.message);
      return;
    }

    setAdminSession(null);
    setShowAdmin(false);
  };

  // UPLOAD PRODUCT IMAGE
  const handleImageUpload = async e => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!adminSession || adminSession.user.id !== ADMIN_UID) {
      alert("Please login as admin first.");
      return;
    }

    if (!file.type.startsWith("image/")) {
      setImageUploadError("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageUploadError("Image must be smaller than 5 MB.");
      return;
    }

    setUploadingImage(true);
    setImageUploadError("");

    try {
      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const filePath = `products/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(filePath);

      if (!data?.publicUrl) {
        throw new Error("Could not get public image URL.");
      }

      setAdminForm(current => ({
        ...current,
        image: data.publicUrl
      }));

      alert("Image uploaded successfully!");
    } catch (error) {
      console.error("Image upload error:", error);
      setImageUploadError(error.message);
      alert("Image upload failed: " + error.message);
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  // SAVE PRODUCT
  const saveProduct = async e => {
    e.preventDefault();

    if (!adminSession || adminSession.user.id !== ADMIN_UID) {
      alert("Please login with the authorized admin account.");
      return;
    }

    const productData = {
      name: adminForm.name.trim(),
      category: adminForm.category,
      price: Number(adminForm.price),
      old: adminForm.old ? Number(adminForm.old) : null,
      tag: adminForm.tag,
      emoji: adminForm.emoji,
      image: adminForm.image.trim(),
      description: adminForm.description.trim(),
      features: adminForm.features
        .split(",")
        .map(item => item.trim())
        .filter(Boolean)
    };

    if (
      uploadingImage ||
      !productData.name ||
      !productData.image ||
      !Number.isFinite(productData.price) ||
      productData.price <= 0
    ) {
      alert(
        uploadingImage
          ? "Please wait until image upload finishes."
          : "Please enter a valid product name, image and price."
      );
      return;
    }

    if (editingProduct !== null) {
      const { data, error } = await supabase
        .from("products")
        .update(productData)
        .eq("id", editingProduct)
        .select()
        .single();

      if (error) {
        alert("Product update failed: " + error.message);
        return;
      }

      setProducts(current =>
        current.map(product =>
          String(product.id) === String(editingProduct) ? data : product
        )
      );

      alert("Product updated successfully!");
    } else {
      const { data, error } = await supabase
        .from("products")
        .insert([productData])
        .select()
        .single();

      if (error) {
        alert("Product could not be added: " + error.message);
        return;
      }

      setProducts(current => [...current, data]);
      alert("Product added successfully!");
    }

    resetAdminForm();
  };

  // EDIT PRODUCT
  const editProduct = product => {
    setEditingProduct(product.id);

    setAdminForm({
      name: product.name || "",
      category: product.category || "Gadgets",
      price: String(product.price ?? ""),
      old: product.old == null ? "" : String(product.old),
      tag: product.tag || "New arrival",
      emoji: product.emoji || "✨",
      image: product.image || "",
      description: product.description || "",
      features: Array.isArray(product.features)
        ? product.features.join(", ")
        : ""
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // DELETE PRODUCT
  const deleteProduct = async id => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id);

    if (error) {
      alert("Product deletion failed: " + error.message);
      return;
    }

    setProducts(current =>
      current.filter(product => String(product.id) !== String(id))
    );

    if (String(editingProduct) === String(id)) resetAdminForm();

    alert("Product deleted successfully!");
  };

  // UPDATE ORDER STATUS
 
const updateOrderStatus = async (orderId, newStatus) => {
  const allowedStatuses = [
    "Pending",
    "Confirmed",
    "Shipped",
    "Delivered",
    "Cancelled"
  ];

  if (!allowedStatuses.includes(newStatus)) {
    alert("Invalid order status!");
    return;
  }

  setUpdatingOrderId(orderId);

  try {
    const { data: userData, error: userError } =
      await supabase.auth.getUser();

    if (userError || userData?.user?.id !== ADMIN_UID) {
      throw new Error("Admin login session missing. Please login again.");
    }

    const { data, error } = await supabase
      .from("orders")
      .update({ status: newStatus })
      .eq("id", orderId)
      .select("id, status")
      .single();

    if (error) throw error;

    setOrders(current =>
      current.map(order =>
        String(order.id) === String(data.id)
          ? { ...order, status: data.status }
          : order
      )
    );

  } catch (error) {
    console.error("Status update error:", error);
    alert("Status update failed: " + error.message);
  } finally {
    setUpdatingOrderId(null);
  }
};


  // PRODUCT NAVIGATION
  const openProduct = product => {
    setSelectedProduct(product);
    setDetailQty(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const buyNow = product => {
    addToCart(product, detailQty);
    setSelectedProduct(null);
    setCartOpen(true);
  };

  return (
    <div className="site">
      {showTracking ? (
  <div className="checkout-page">
    <button
      className="detail-back"
      onClick={() => {
        setShowTracking(false);
        setTrackingOrder(null);
        setTrackingError("");
      }}
    >
      ← BACK TO HOME
    </button>

    <h1>TRACK YOUR ORDER</h1>
    <p>Enter your tracking details to check your order status.</p>

    <form onSubmit={handleTrackOrder} className="checkout-form">
      <h2>ORDER DETAILS</h2>

      <input
        required
        placeholder="Tracking Code"
        value={trackingCode}
        onChange={e => setTrackingCode(e.target.value)}
      />

      <input
        required
        type="tel"
        pattern="[0-9]{10}"
        placeholder="10-digit Phone Number"
        value={trackingPhone}
        onChange={e => setTrackingPhone(e.target.value)}
      />

      <button type="submit" className="checkout-button" disabled={trackingLoading}>
        {trackingLoading ? "SEARCHING..." : "TRACK ORDER →"}
      </button>
    </form>

    {trackingError && <p>{trackingError}</p>}

    {trackingOrder && (
      <div className="checkout-summary">
        <h2>ORDER FOUND ✓</h2>
        <p>Tracking Code: {trackingOrder.tracking_code}</p>
        <p>Status: {trackingOrder.status}</p>
        <p>Total: {money(trackingOrder.total)}</p>
        <p>
          Order Date: {new Date(trackingOrder.created_at).toLocaleDateString("en-IN")}
        </p>
      </div>
    )}
  </div>
) : showCheckout ? (
        <div className="checkout-page">
          <button className="detail-back" onClick={() => setShowCheckout(false)}>
            ← BACK TO BAG
          </button>

          <h1>SECURE CHECKOUT</h1>
          <p>Complete your details to place your order.</p>

          <div className="checkout-layout">
            <form onSubmit={handleCheckout} className="checkout-form">
              <h2>DELIVERY DETAILS</h2>

              <input required placeholder="Full Name" value={customer.name}
                onChange={e => setCustomer({ ...customer, name: e.target.value })} />

              <input required type="tel" pattern="[0-9]{10}"
                placeholder="10-digit Phone Number" value={customer.phone}
                onChange={e => setCustomer({ ...customer, phone: e.target.value })} />

              <textarea required placeholder="Full Delivery Address"
                value={customer.address}
                onChange={e => setCustomer({ ...customer, address: e.target.value })} />

              <input required placeholder="City" value={customer.city}
                onChange={e => setCustomer({ ...customer, city: e.target.value })} />

              <input required type="text" pattern="[0-9]{6}"
                placeholder="6-digit Pincode" value={customer.pincode}
                onChange={e => setCustomer({ ...customer, pincode: e.target.value })} />

              <button type="submit" className="checkout-button" disabled={submittingOrder}>
                {submittingOrder ? "PLACING ORDER..." : "SEND ORDER ON WHATSAPP →"}
              </button>
            </form>

            <div className="checkout-summary">
              <h2>YOUR ORDER</h2>
              {cart.map(item => (
                <div className="summary-item" key={item.id}>
                  <span>{item.name} × {item.qty}</span>
                  <strong>{money(item.price * item.qty)}</strong>
                </div>
              ))}
              <div className="summary-total">
                <span>TOTAL</span>
                <strong>{money(total)}</strong>
              </div>
              <p>Shipping charges and availability will be confirmed before order acceptance.</p>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="announcement">
            DISCOVER SOMETHING DIFFERENT · WELCOME TO VINEX
          </div>

          <header className="navbar">
            <a className="logo" href="#" onClick={() => {
              setSelectedProduct(null);
              setShowAdmin(false);
            }}>
              VINEX<span>.</span>
            </a>

            <nav>
              <a href="#" onClick={() => setSelectedProduct(null)}>Home</a>
              <a href="#products" onClick={() => setSelectedProduct(null)}>Discover</a>
              <a href="#about" onClick={() => setSelectedProduct(null)}>About</a>
            </nav>

            <div className="nav-actions">
              <button className="admin-nav-button" onClick={() => {
                setShowAdmin(true);
                setSelectedProduct(null);
                setCartOpen(false);
              }}>
                ADMIN ↗
              </button>


<button
  className="admin-nav-button"
  onClick={() => {
    setShowTracking(true);
    setShowCheckout(false);
    setSelectedProduct(null);
    setCartOpen(false);
    setShowAdmin(false);
  }}
>
  TRACK ORDER ↗
</button>


              <button className="cart-button" onClick={() => setCartOpen(true)}>
                Bag <span>{count}</span>
              </button>
            </div>
          </header>

          <main>
            {showAdmin ? (
              authLoading ? (
                <section className="admin-login-page">
                  <h2>Checking Admin Session...</h2>
                </section>
              ) : !adminSession ? (
                <section className="admin-login-page">
                  <form className="admin-login-form" onSubmit={handleAdminLogin}>
                    <p className="eyebrow">VINEX SECURE ACCESS</p>
                    <h1>Admin <span>Login.</span></h1>
                    <p>Sign in to access your store dashboard.</p>

                    <input type="email" placeholder="Admin Email"
                      value={adminEmail}
                      onChange={e => setAdminEmail(e.target.value)} required />

                    <input type="password" placeholder="Password"
                      value={adminPassword}
                      onChange={e => setAdminPassword(e.target.value)} required />

                    {loginError && <p className="admin-login-error">{loginError}</p>}

                    <button type="submit">LOGIN TO DASHBOARD</button>

                    <button type="button" className="admin-login-back"
                      onClick={() => setShowAdmin(false)}>
                      BACK TO STORE
                    </button>
                  </form>
                </section>
              ) : adminSession.user.id !== ADMIN_UID ? (
                <section className="admin-login-page">
                  <h2>Unauthorized Admin Account</h2>
                  <p>This account does not have admin permission.</p>
                  <button onClick={handleAdminLogout}>LOG OUT</button>
                </section>
              ) : (
                <section className="admin-dashboard">
                  <div className="admin-top">
                    <div>
                      <p className="eyebrow">VINEX CONTROL CENTER</p>
                      <h1>Admin <span>Dashboard.</span></h1>
                      <p>Manage your store and product collection.</p>
                    </div>
                    <button className="admin-exit" onClick={handleAdminLogout}>
                      ← LOG OUT
                    </button>
                  </div>

                  <div className="admin-stats">
                    <div className="admin-stat">
                      <span>TOTAL PRODUCTS</span>
                      <strong>{products.length}</strong>
                    </div>
                    <div className="admin-stat">
                      <span>TOTAL REVIEWS</span>
                      <strong>{reviews.length}</strong>
                    </div>
                  </div>

                  {/* ADD / EDIT PRODUCT */}
                  <div className="admin-panel">
                    <p className="eyebrow">PRODUCT MANAGEMENT</p>
                    <h2>{editingProduct !== null ? "Edit Product" : "Add New Product"}</h2>

                    <form className="admin-form" onSubmit={saveProduct}>
                      <input placeholder="Product Name" value={adminForm.name}
                        onChange={e => setAdminForm({ ...adminForm, name: e.target.value })} required />

                      <select value={adminForm.category}
                        onChange={e => setAdminForm({ ...adminForm, category: e.target.value })}>
                        <option>Gadgets</option>
                        <option>Home</option>
                        <option>Lifestyle</option>
                        <option>Accessories</option>
                      </select>

                      <input type="number" min="1" placeholder="Selling Price"
                        value={adminForm.price}
                        onChange={e => setAdminForm({ ...adminForm, price: e.target.value })} required />

                      <input type="number" min="0" placeholder="Original Price"
                        value={adminForm.old}
                        onChange={e => setAdminForm({ ...adminForm, old: e.target.value })} />

                      <div className="image-upload-area">
                        <label>UPLOAD PRODUCT IMAGE</label>
                        <input type="file" accept="image/*"
                          onChange={handleImageUpload} disabled={uploadingImage} />

                        {uploadingImage && <p>Uploading image... Please wait.</p>}
                        {imageUploadError && <p className="admin-login-error">{imageUploadError}</p>}

                        {adminForm.image && (
                          <div className="image-preview">
                            <img src={adminForm.image} alt="Product preview"
                              style={{ width: "150px", height: "150px", objectFit: "cover", borderRadius: "12px" }} />
                            <p>Image ready!</p>
                          </div>
                        )}

                        <p>OR paste an existing image URL</p>
                        <input placeholder="Product Image URL" value={adminForm.image}
                          onChange={e => setAdminForm({ ...adminForm, image: e.target.value })} required />
                      </div>

                      <input placeholder="Emoji (e.g. ✨)" value={adminForm.emoji}
                        onChange={e => setAdminForm({ ...adminForm, emoji: e.target.value })} />

                      <input placeholder="Product Tag" value={adminForm.tag}
                        onChange={e => setAdminForm({ ...adminForm, tag: e.target.value })} />

                      <textarea placeholder="Product Description" value={adminForm.description}
                        onChange={e => setAdminForm({ ...adminForm, description: e.target.value })} />

                      <textarea placeholder="Features separated by commas" value={adminForm.features}
                        onChange={e => setAdminForm({ ...adminForm, features: e.target.value })} />

                      <button type="submit" disabled={uploadingImage}>
                        {editingProduct !== null ? "UPDATE PRODUCT" : "ADD PRODUCT"}
                      </button>

                      {editingProduct !== null && (
                        <button type="button" onClick={resetAdminForm}>CANCEL EDIT</button>
                      )}
                    </form>
                  </div>

                  {/* ALL PRODUCTS */}
                  <div className="admin-panel">
                    <p className="eyebrow">YOUR COLLECTION</p>
                    <h2>Manage Products</h2>

                    {products.map(product => (
                      <div className="admin-product-row" key={product.id}>
                        <img src={product.image} alt={product.name} />
                        <div>
                          <strong>{product.name}</strong>
                          <p>{money(product.price)} · {product.category}</p>
                        </div>
                        <button onClick={() => editProduct(product)}>EDIT</button>
                        <button onClick={() => deleteProduct(product.id)}>DELETE</button>
                      </div>
                    ))}
                  </div>

                  {/* STORE ANALYTICS */}
                  <div className="admin-panel">
                    <p className="eyebrow">BUSINESS OVERVIEW</p>
                    <h2>Store Analytics</h2>

                    <div className="admin-stats">
                      <div className="admin-stat">
                        <span>ORDER VALUE (NOT PAID REVENUE)</span>
                        <strong>{money(orders.filter(order => order.status !== "Cancelled")
                          .reduce((sum, order) => sum + order.total, 0))}</strong>
                      </div>
                      <div className="admin-stat">
                        <span>DELIVERED ORDERS</span>
                        <strong>{orders.filter(order => order.status === "Delivered").length}</strong>
                      </div>
                      <div className="admin-stat">
                        <span>CONFIRMED ORDERS</span>
                        <strong>{orders.filter(order => order.status === "Confirmed").length}</strong>
                      </div>
                      <div className="admin-stat">
                        <span>TOTAL PRODUCTS</span>
                        <strong>{products.length}</strong>
                      </div>
                    </div>
                  </div>

                  {/* ORDER MANAGEMENT */}
                  <div className="admin-panel">
                    <p className="eyebrow">STORE MANAGEMENT</p>
                    <h2>Customer Orders</h2>

                    <div className="admin-stats">
                      <div className="admin-stat">
                        <span>TOTAL ORDERS</span>
                        <strong>{orders.length}</strong>
                      </div>
                      <div className="admin-stat">
                        <span>PENDING ORDERS</span>
                        <strong>{orders.filter(order => order.status === "Pending").length}</strong>
                      </div>
                    </div>

                    {orders.length === 0 ? (
                      <p>No orders received yet.</p>
                    ) : (
                      orders.map(order => (
                        <div className="admin-order-row" key={order.id}>
                          <div className="admin-order-heading">
                            <strong>ORDER #{order.id}</strong>
                            <span className="admin-order-status">{order.status}</span>
                          </div>

                          <p><strong>Customer:</strong> {order.customer?.name}</p>
                          <p><strong>Phone:</strong> {order.customer?.phone}</p>
                          <p><strong>Address:</strong> {order.customer?.address}, {order.customer?.city} - {order.customer?.pincode}</p>
                          <p><strong>Date:</strong> {order.date}</p>

                          <div className="admin-order-items">
                            {(order.items || []).map((item, index) => (
                              <p key={index}>
                                {item.name} × {item.qty} — {money(item.price * item.qty)}
                              </p>
                            ))}
                          </div>

                          <h3>Order Total: {money(order.total)}</h3>

                          <div className="admin-order-actions">
                            
<select
  value={order.status || "Pending"}
  disabled={updatingOrderId === order.id}
  onChange={(e) =>
    updateOrderStatus(order.id, e.target.value)
  }
>
  <option value="Pending">Pending</option>
  <option value="Confirmed">Confirmed</option>
  <option value="Shipped">Shipped</option>
  <option value="Delivered">Delivered</option>
  <option value="Cancelled">Cancelled</option>
</select>

{updatingOrderId === order.id && (
  <span>Updating...</span>
)}


                            <button onClick={() => deleteOrder(order.id)}>DELETE ORDER</button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* ALL REVIEWS */}
                  <div className="admin-panel">
                    <p className="eyebrow">CUSTOMER FEEDBACK</p>
                    <h2>Manage Reviews</h2>

                    {reviews.length === 0 ? (
                      <p>No reviews yet.</p>
                    ) : (
                      reviews.map(review => (
                        <div className="admin-review-row" key={review.id}>
                          <div>
                            <strong>{review.name}</strong>
                            <p>{review.text}</p>
                            <span>{"⭐".repeat(review.rating)}</span>
                          </div>
                          <button onClick={() => deleteReview(review.id)}>DELETE</button>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              )
            ) : selectedProduct ? (
              <section className="product-detail-page">
                <button className="detail-back" onClick={() => setSelectedProduct(null)}>
                  ← BACK TO DISCOVER
                </button>

                <div className="detail-layout">
                  <div className="detail-image-wrap">
                    <span className="detail-tag">{selectedProduct.tag}</span>
                    <img className="detail-image" src={selectedProduct.image} alt={selectedProduct.name} />
                    <span className="detail-image-index">VX / {String(selectedProduct.id).padStart(3, "0")}</span>
                  </div>

                  <div className="detail-info">
                    <p className="eyebrow">{selectedProduct.category} / VINEX FINDS</p>
                    <h1>{selectedProduct.name}</h1>
                    <p className="detail-description">{selectedProduct.description}</p>

                    <div className="detail-price">
                      <strong>{money(selectedProduct.price)}</strong>
                      {selectedProduct.old && <del>{money(selectedProduct.old)}</del>}
                    </div>

                    <p className="detail-tax-note">Final price and delivery charges will be confirmed before ordering.</p>
                    <div className="detail-divider" />
                    <h3>WHY YOU'LL LOVE IT</h3>

                    <ul className="detail-features">
                      {(Array.isArray(selectedProduct.features) ? selectedProduct.features : []).map((feature, index) => (
                        <li key={index}><span>✦</span> {feature}</li>
                      ))}
                    </ul>

                    <div className="detail-quantity-row">
                      <span>QUANTITY</span>
                      <div className="detail-quantity">
                        <button onClick={() => setDetailQty(q => Math.max(1, q - 1))}>−</button>
                        <strong>{detailQty}</strong>
                        <button onClick={() => setDetailQty(q => q + 1)}>+</button>
                      </div>
                    </div>

                    <button className="detail-add-button"
                      onClick={() => {
                        addToCart(selectedProduct, detailQty);
                        setCartOpen(true);
                      }}>
                      ADD TO BAG — {money(selectedProduct.price * detailQty)}
                    </button>

                    <button className="detail-buy-button" onClick={() => buyNow(selectedProduct)}>
                      BUY NOW ↗
                    </button>

                    <p className="detail-disclaimer">
                      Product availability, specifications and delivery are subject to confirmation.
                    </p>
                  </div>
                </div>

                {/* CUSTOMER REVIEWS */}
                <div className="reviews-section">
                  <p className="eyebrow">CUSTOMER FEEDBACK</p>
                  <h2>What people <span>think.</span></h2>

                  {(() => {
                    const productReviews = reviews.filter(review =>
                      String(review.productId) === String(selectedProduct.id)
                    );

                    const averageRating = productReviews.length
                      ? (productReviews.reduce((sum, review) => sum + review.rating, 0) / productReviews.length).toFixed(1)
                      : "0.0";

                    return (
                      <>
                        <div className="average-rating">
                          <strong>{averageRating}</strong>
                          <span className="review-stars">★★★★★</span>
                          <span>{productReviews.length} reviews</span>
                        </div>

                        <div className="review-list">
                          {productReviews.length === 0 ? (
                            <p className="no-reviews">No reviews yet. Be the first to review this product!</p>
                          ) : (
                            productReviews.map(review => (
                              <div className="review-card" key={review.id}>
                                <div className="review-stars">
                                  {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                                </div>
                                <h4>{review.name}</h4>
                                <p>{review.text}</p>
                                <small>{review.date}</small>
                              </div>
                            ))
                          )}
                        </div>
                      </>
                    );
                  })()}

                  <form className="write-review" onSubmit={submitReview}>
                    <h3>WRITE A REVIEW</h3>
                    <label>Your Name</label>
                    <input type="text" placeholder="Enter your name"
                      value={reviewName} onChange={e => setReviewName(e.target.value)} required />

                    <label>Your Rating</label>
                    <div className="rating-selector">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button type="button" key={star}
                          className={star <= reviewRating ? "star active" : "star"}
                          onClick={() => setReviewRating(star)}
                          aria-label={`${star} star rating`}>★</button>
                      ))}
                    </div>

                    <textarea placeholder="Share your experience with this product..."
                      value={reviewText} onChange={e => setReviewText(e.target.value)} required />

                    <button type="submit" className="review-submit">SUBMIT REVIEW →</button>
                  </form>
                </div>

                {/* MORE TO DISCOVER */}
                <div className="detail-bottom">
                  <p className="eyebrow">MORE TO DISCOVER</p>
                  <h2>You might also <span>like.</span></h2>

                  <div className="detail-related-grid">
                    {products.filter(product => String(product.id) !== String(selectedProduct.id))
                      .slice(0, 3).map(product => (
                        <article className="product-card" key={product.id}
                          onClick={() => openProduct(product)}>
                          <div className="product-visual">
                            <span className="product-tag">{product.tag}</span>
                            <img className="product-image" src={product.image} alt={product.name} loading="lazy" />
                            <span className="product-index">VX / {String(product.id).padStart(3, "0")}</span>
                          </div>

                          <div className="product-info">
                            <p className="product-category">{product.category}</p>
                            <h3>{product.name}</h3>
                            <div className="price-row">
                              <strong>{money(product.price)}</strong>
                              <button className="add-button" onClick={e => {
                                e.stopPropagation();
                                addToCart(product);
                              }}>+ ADD</button>
                            </div>
                          </div>
                        </article>
                      ))}
                  </div>
                </div>
              </section>
            ) : (
              <>
                {/* HERO */}
                <section className="hero" id="home">
                  <div className="hero-copy">
                    <p className="eyebrow">THE UNCOMMON COLLECTION / 001</p>
                    <h1>Find what<br />you didn't<br /><span>know you needed.</span></h1>
                    <p className="hero-description">
                      Unique discoveries, clever gadgets and extraordinary everyday products. Your next favourite thing is waiting.
                    </p>
                    <a className="primary-button" href="#products">EXPLORE THE COLLECTION ↗</a>
                    <div className="hero-note">CURATED FOR THE CURIOUS.</div>
                  </div>

                  <div className="hero-art">
                    <div className="orbit orbit-one" />
                    <div className="orbit orbit-two" />
                    <div className="hero-glow">✳</div>
                    <div className="hero-sticker">NOT<br />ORDINARY.</div>
                    <div className="hero-number">V / 001</div>
                  </div>
                </section>

                <section className="intro-strip">
                  <span>NOT EVERYDAY PRODUCTS.</span>
                  <span>JUST EXTRAORDINARY FINDS.</span>
                  <span>WELCOME TO VINEX.</span>
                </section>

                {/* COLLECTION */}
                <section className="collection" id="products">
                  <div className="section-heading">
                    <div>
                      <p className="eyebrow">HANDPICKED DISCOVERIES</p>
                      <h2>The unusual <span>edit.</span></h2>
                      <p className="muted">Explore products that make everyday life a little more interesting.</p>
                    </div>
                    <div className="product-count">{filtered.length.toString().padStart(2, "0")} PRODUCTS</div>
                  </div>

                  <div className="search-wrap">
                    <span>⌕</span>
                    <input value={search} onChange={e => setSearch(e.target.value)}
                      placeholder="Search your next discovery..." />
                  </div>

                  <div className="categories">
                    {categories.map(item => (
                      <button key={item}
                        className={category === item ? "category active" : "category"}
                        onClick={() => setCategory(item)}>{item}</button>
                    ))}
                  </div>

                  <div className="product-grid">
                    {filtered.map(product => (
                      <article className="product-card clickable-product" key={product.id}
                        onClick={() => openProduct(product)}>
                        <div className="product-visual">
                          <span className="product-tag">{product.tag}</span>
                          <img className="product-image" src={product.image} alt={product.name}
                            loading="lazy"
                            onError={e => { e.currentTarget.style.display = "none"; }} />
                          <span className="product-index">VX / {String(product.id).padStart(3, "0")}</span>
                        </div>

                        <div className="product-info">
                          <p className="product-category">{product.category}</p>
                          <h3>{product.name}</h3>
                          <p className="product-description">{product.description}</p>

                          <div className="price-row">
                            <div>
                              <strong>{money(product.price)}</strong>
                              {product.old && <del>{money(product.old)}</del>}
                            </div>
                            <button className="add-button" onClick={e => {
                              e.stopPropagation();
                              addToCart(product);
                            }}>+ ADD</button>
                          </div>
                          <p className="view-details-hint">VIEW DETAILS ↗</p>
                        </div>
                      </article>
                    ))}
                  </div>

                  {filtered.length === 0 && <p className="empty">No discoveries found. Try another search.</p>}
                </section>

                {/* ABOUT */}
                <section className="about" id="about">
                  <p className="eyebrow">A DIFFERENT KIND OF STORE</p>
                  <h2>Ordinary is easy.<br /><span>Uncommon is VINEX.</span></h2>
                  <p>
                    We believe the best discoveries are the ones you didn't expect.
                    VINEX is being built to bring interesting, useful and unusual products to curious people.
                  </p>
                  <a href="#products" className="primary-button">FIND YOUR NEXT DISCOVERY ↗</a>
                </section>
              </>
            )}
          </main>

          <footer>
            <a className="logo" href="#">VINEX<span>.</span></a>
            <p>DISCOVER THE UNCOMMON.</p>
            <small>
              © {new Date().getFullYear()} VINEX. Product availability and prices must be confirmed before ordering.
            </small>
          </footer>

          {/* CART */}
          {cartOpen && (
            <div className="cart-backdrop" onClick={() => setCartOpen(false)}>
              <aside className="cart-panel" onClick={e => e.stopPropagation()}>
                <div className="cart-heading">
                  <h2>Your bag ({count})</h2>
                  <button onClick={() => setCartOpen(false)}>✕</button>
                </div>

                {cart.length === 0 ? (
                  <p className="empty">Your bag is waiting for a discovery.</p>
                ) : (
                  <>
                    {cart.map(item => (
                      <div className="cart-item" key={item.id}>
                        <span>{item.emoji}</span>
                        <div className="cart-item-info">
                          <strong>{item.name}</strong>
                          <small>{money(item.price)}</small>
                        </div>
                        <div className="quantity">
                          <button onClick={() => updateQty(item.id, -1)}>−</button>
                          {item.qty}
                          <button onClick={() => updateQty(item.id, 1)}>+</button>
                        </div>
                      </div>
                    ))}

                    <div className="cart-total">
                      <span>Subtotal</span>
                      <strong>{money(total)}</strong>
                    </div>

                    <button className="checkout-button" onClick={() => {
                      setCartOpen(false);
                      setShowCheckout(true);
                    }}>
                      PROCEED TO CHECKOUT →
                    </button>

                    <p className="cart-disclaimer">
                      Your enquiry is not a confirmed order. We'll verify stock, delivery and final price with you.
                    </p>
                  </>
                )}
              </aside>
            </div>
          )}
        </>
      )}
    </div>
  );
}

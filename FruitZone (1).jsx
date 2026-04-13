
import { useState, useEffect, useRef } from "react";

// ── helpers ──────────────────────────────────────────────────────────────────
const INR = (n) => `₹${Number(n).toFixed(2)}`;
const WHATSAPP = "919330263642";
const OWNER_EMAIL = "ramizforge@gmail.com";
const MIN_ORDER = 100;
const DELIVERY_CHARGE = 9;
const FREE_DELIVERY_THRESHOLD = 1000;

// ── product data ─────────────────────────────────────────────────────────────
const FRUITS = [
  { id: 1, name: "Apple", emoji: "🍎", price: 120, unit: "kg", category: "fruits", desc: "Fresh Red Apples" },
  { id: 2, name: "Banana", emoji: "🍌", price: 40, unit: "dozen", category: "fruits", desc: "Ripe Yellow Bananas" },
  { id: 3, name: "Pineapple", emoji: "🍍", price: 60, unit: "piece", category: "fruits", desc: "Sweet Tropical Pineapple" },
  { id: 4, name: "Grapes", emoji: "🍇", price: 90, unit: "kg", category: "fruits", desc: "Juicy Black Grapes" },
  { id: 5, name: "Watermelon", emoji: "🍉", price: 35, unit: "kg", category: "fruits", desc: "Chilled Watermelon" },
  { id: 6, name: "Pomegranate", emoji: "🍎", price: 160, unit: "kg", category: "fruits", desc: "Ruby Pomegranate" },
  { id: 7, name: "Papaya", emoji: "🥭", price: 50, unit: "kg", category: "fruits", desc: "Ripe Papaya" },
  { id: 8, name: "Sweet Lemon", emoji: "🍋", price: 70, unit: "kg", category: "fruits", desc: "Sweet Mosambi" },
  { id: 9, name: "Orange", emoji: "🍊", price: 80, unit: "kg", category: "fruits", desc: "Nagpur Oranges" },
  { id: 10, name: "Coconut", emoji: "🥥", price: 45, unit: "piece", category: "fruits", desc: "Fresh Tender Coconut" },
  { id: 11, name: "Indian Plum", emoji: "🫐", price: 100, unit: "kg", category: "fruits", desc: "Ber / Indian Jujube" },
  { id: 12, name: "Strawberry", emoji: "🍓", price: 180, unit: "250g", category: "fruits", desc: "Fresh Strawberries" },
  { id: 13, name: "Guava", emoji: "🍐", price: 55, unit: "kg", category: "fruits", desc: "Sweet Guava" },
  { id: 14, name: "Pear", emoji: "🍐", price: 110, unit: "kg", category: "fruits", desc: "Crisp Green Pear" },
  { id: 15, name: "Dragon Fruit", emoji: "🐉", price: 250, unit: "piece", category: "fruits", desc: "Exotic Dragon Fruit" },
];
const DRY_FRUITS = [
  { id: 101, name: "Cashew", emoji: "🥜", price: 800, unit: "kg", category: "dryfruits", desc: "Premium W320 Cashews" },
  { id: 102, name: "Raisins", emoji: "🍇", price: 300, unit: "kg", category: "dryfruits", desc: "Seedless Golden Raisins" },
  { id: 103, name: "Almond", emoji: "🌰", price: 900, unit: "kg", category: "dryfruits", desc: "California Almonds" },
  { id: 104, name: "Walnut", emoji: "🌰", price: 1100, unit: "kg", category: "dryfruits", desc: "Kashmiri Walnut Kernels" },
  { id: 105, name: "Pista Nut", emoji: "🫘", price: 1400, unit: "kg", category: "dryfruits", desc: "Salted Pistachio" },
  { id: 106, name: "Date Palm", emoji: "🌴", price: 400, unit: "kg", category: "dryfruits", desc: "Medjool Dates" },
];
const ALL_PRODUCTS = [...FRUITS, ...DRY_FRUITS];

const REVIEWS = [
  { name: "Priya S.", stars: 5, text: "Freshest fruits I've ever ordered online! Delivery was super quick. 🌟", avatar: "👩" },
  { name: "Rahul M.", stars: 5, text: "Amazing quality dry fruits. Will definitely order again!", avatar: "👨" },
  { name: "Sunita D.", stars: 4, text: "Great selection and very reasonable prices. Loved the packaging.", avatar: "👩‍🦱" },
  { name: "Amit K.", stars: 5, text: "The dragon fruit was exotic and fresh. Fruit Zone is the best!", avatar: "🧑" },
  { name: "Meena R.", stars: 5, text: "On-time delivery and produce quality is top notch. Highly recommend!", avatar: "👩‍🦳" },
];

// ── Tasa AI assistant ─────────────────────────────────────────────────────────
async function askTasa(messages) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: `You are Tasa, the friendly AI assistant for Fruit Zone — a fresh fruit and dry fruit delivery service in Kolkata, India. 
You help customers with: product info, recommendations, order help, nutrition advice, delivery questions, payment options.
Store info: Owner email: ${OWNER_EMAIL}, WhatsApp: +91 9330263642, Address: K.P Mondol Road, Birlamore, Kolkata-700137, West Bengal, India.
Delivery charge: ₹9 flat. Free delivery over ₹1000. Min order ₹100.
Payment: GPay, PhonePe, Paytm, BHIM UPI, Debit Card, Cash on Delivery.
Always be cheerful, short and helpful. Use emojis occasionally.`,
      messages,
    }),
  });
  const data = await res.json();
  return data.content?.[0]?.text || "Sorry, I couldn't respond right now. Please try again!";
}

// ══════════════════════════════════════════════════════════════════════════════
export default function FruitZone() {
  // ── state ──
  const [screen, setScreen] = useState("splash"); // splash | auth | home | cart | checkout | orders | profile | help | about | product
  const [authMode, setAuthMode] = useState("login");
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [category, setCategory] = useState("fruits");
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [orders, setOrders] = useState([]);
  const [toast, setToast] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([{ role: "assistant", content: "Hi! I'm Tasa 🍊 Your Fruit Zone assistant. How can I help you today?" }]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("gpay");
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [loginForm, setLoginForm] = useState({ email: "", password: "", name: "", phone: "" });
  const [splashDone, setSplashDone] = useState(false);
  const chatEndRef = useRef(null);

  // splash
  useEffect(() => {
    if (screen === "splash") {
      const t = setTimeout(() => { setSplashDone(true); setTimeout(() => setScreen("auth"), 600); }, 2800);
      return () => clearTimeout(t);
    }
  }, [screen]);

  // toast helper
  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2800);
  };

  // cart helpers
  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const deliveryFee = cartTotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
  const grandTotal = cartTotal + deliveryFee;

  const addToCart = (product) => {
    if (!user) { showToast("Please login first!", "error"); return; }
    setCart(prev => {
      const ex = prev.find(i => i.id === product.id);
      if (ex) return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...product, qty: 1 }];
    });
    showToast(`${product.emoji} ${product.name} added to cart!`);
  };
  const removeFromCart = (id) => setCart(prev => prev.filter(i => i.id !== id));
  const updateQty = (id, delta) => setCart(prev => prev.map(i => i.id === id ? { ...i, qty: Math.max(1, i.qty + delta) } : i));

  // auth
  const handleAuth = (e) => {
    e.preventDefault();
    if (!loginForm.email || !loginForm.password) { showToast("Fill all fields", "error"); return; }
    if (authMode === "signup" && !loginForm.name) { showToast("Enter your name", "error"); return; }
    setUser({ name: loginForm.name || loginForm.email.split("@")[0], email: loginForm.email, phone: loginForm.phone });
    setScreen("home");
    showToast(`Welcome to Fruit Zone! 🍎`);
  };

  // checkout
  const placeOrder = () => {
    if (cartTotal < MIN_ORDER) { showToast(`Min order ₹${MIN_ORDER}`, "error"); return; }
    const order = { id: `FZ${Date.now()}`, items: [...cart], total: grandTotal, date: new Date().toLocaleString("en-IN"), status: "Confirmed", payment: paymentMethod };
    setOrders(prev => [order, ...prev]);
    setCart([]);
    setCheckoutStep(1);
    showToast("🎉 Order placed successfully!");
    setScreen("orders");
  };

  // WhatsApp order
  const orderViaWhatsApp = (product) => {
    const text = encodeURIComponent(`Hi! I want to order ${product.name} (${product.emoji}) - ₹${product.price}/${product.unit} from Fruit Zone.`);
    window.open(`https://wa.me/${WHATSAPP}?text=${text}`, "_blank");
  };

  // Tasa chat
  const sendChat = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const userMsg = { role: "user", content: chatInput };
    const newMsgs = [...chatMessages, userMsg];
    setChatMessages(newMsgs);
    setChatInput("");
    setChatLoading(true);
    try {
      const reply = await askTasa(newMsgs.map(m => ({ role: m.role, content: m.content })));
      setChatMessages(prev => [...prev, { role: "assistant", content: reply }]);
    } catch { setChatMessages(prev => [...prev, { role: "assistant", content: "Oops! Something went wrong. Try again 🙏" }]); }
    setChatLoading(false);
  };

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chatMessages]);

  // filter products
  const filtered = ALL_PRODUCTS.filter(p =>
    p.category === category &&
    (search === "" || p.name.toLowerCase().includes(search.toLowerCase()))
  );

  // ── SCREENS ───────────────────────────────────────────────────────────────

  // SPLASH
  if (screen === "splash") return (
    <div style={{ background: "linear-gradient(135deg,#2d6a4f 0%,#52b788 60%,#f8a935 100%)", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Georgia',serif" }}>
      <div style={{ animation: splashDone ? "fadeOut 0.6s forwards" : "bounceIn 0.8s ease-out", fontSize: 90 }}>🍊</div>
      <div style={{ marginTop: 18, animation: "slideUp 1s 0.4s ease-out both" }}>
        <span style={{ fontSize: 48, fontWeight: 900, color: "#fff", letterSpacing: 2, textShadow: "0 4px 24px rgba(0,0,0,.3)" }}>
          <span style={{ color: "#f8a935", fontFamily: "cursive", fontSize: 64 }}>F</span>ruit Zone
        </span>
      </div>
      <div style={{ color: "#ffffffcc", marginTop: 12, fontSize: 16, animation: "slideUp 1s 0.7s ease-out both" }}>Fresh. Fast. Delivered. 🚚</div>
      <div style={{ marginTop: 40, display: "flex", gap: 8, animation: "slideUp 1s 1s ease-out both" }}>
        {[0,1,2].map(i => <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", background: "#fff", opacity: 0.7, animation: `pulse 1.2s ${i*0.2}s infinite` }} />)}
      </div>
      <style>{`
        @keyframes bounceIn{0%{transform:scale(0) rotate(-30deg);opacity:0}60%{transform:scale(1.2) rotate(5deg)}100%{transform:scale(1) rotate(0);opacity:1}}
        @keyframes slideUp{from{transform:translateY(30px);opacity:0}to{transform:translateY(0);opacity:1}}
        @keyframes pulse{0%,100%{transform:scale(1);opacity:.7}50%{transform:scale(1.5);opacity:1}}
        @keyframes fadeOut{to{opacity:0}}
        @keyframes ticker{0%{transform:translateX(100%)}100%{transform:translateX(-100%)}}
        @keyframes fadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
      `}</style>
    </div>
  );

  // AUTH
  if (screen === "auth") return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(160deg,#f0fdf4,#fef9c3)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Georgia,serif" }}>
      <div style={{ background: "#fff", borderRadius: 24, padding: 36, width: "min(400px,92vw)", boxShadow: "0 20px 60px rgba(0,0,0,.1)", animation: "fadeIn .5s ease" }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontSize: 48 }}>🍊</div>
          <div style={{ fontSize: 28, fontWeight: 900, color: "#2d6a4f" }}><span style={{ color: "#f8a935", fontFamily: "cursive", fontSize: 34 }}>F</span>ruit Zone</div>
          <div style={{ color: "#666", fontSize: 13, marginTop: 4 }}>{authMode === "login" ? "Welcome back! Login to continue" : "Create your account"}</div>
        </div>
        <form onSubmit={handleAuth}>
          {authMode === "signup" && <input placeholder="Full Name" value={loginForm.name} onChange={e => setLoginForm(p => ({ ...p, name: e.target.value }))} style={inp} />}
          <input placeholder="Email or Phone" value={loginForm.email} onChange={e => setLoginForm(p => ({ ...p, email: e.target.value }))} style={inp} />
          {authMode === "signup" && <input placeholder="Phone Number" value={loginForm.phone} onChange={e => setLoginForm(p => ({ ...p, phone: e.target.value }))} style={inp} />}
          <input type="password" placeholder="Password" value={loginForm.password} onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))} style={inp} />
          <button type="submit" style={{ width: "100%", padding: "14px", background: "linear-gradient(90deg,#2d6a4f,#52b788)", color: "#fff", border: "none", borderRadius: 12, fontWeight: 700, fontSize: 16, cursor: "pointer", marginTop: 8 }}>
            {authMode === "login" ? "Login 🍎" : "Sign Up 🎉"}
          </button>
        </form>
        <div style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: "#666" }}>
          {authMode === "login" ? <>Don't have an account? <span onClick={() => setAuthMode("signup")} style={{ color: "#2d6a4f", fontWeight: 700, cursor: "pointer" }}>Sign Up</span></> : <>Already have an account? <span onClick={() => setAuthMode("login")} style={{ color: "#2d6a4f", fontWeight: 700, cursor: "pointer" }}>Login</span></>}
        </div>
      </div>
      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </div>
  );

  // PRODUCT DETAIL
  if (screen === "product" && selectedProduct) {
    const p = selectedProduct;
    const cartItem = cart.find(i => i.id === p.id);
    return (
      <AppShell screen={screen} setScreen={setScreen} cartCount={cartCount} menuOpen={menuOpen} setMenuOpen={setMenuOpen} user={user} setUser={setUser} setChatOpen={setChatOpen}>
        <div style={{ padding: 20, maxWidth: 480, margin: "0 auto", animation: "fadeIn .3s" }}>
          <button onClick={() => setScreen("home")} style={backBtn}>← Back</button>
          <div style={{ background: "linear-gradient(135deg,#f0fdf4,#dcfce7)", borderRadius: 20, padding: 32, textAlign: "center", marginBottom: 20 }}>
            <div style={{ fontSize: 96 }}>{p.emoji}</div>
            <div style={{ fontSize: 24, fontWeight: 900, color: "#2d6a4f", marginTop: 8 }}>{p.name}</div>
            <div style={{ color: "#666", marginTop: 4 }}>{p.desc}</div>
            <div style={{ fontSize: 28, fontWeight: 900, color: "#f8a935", marginTop: 12 }}>{INR(p.price)} <span style={{ fontSize: 14, color: "#666", fontWeight: 400 }}>/ {p.unit}</span></div>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <button onClick={() => { addToCart(p); }} style={{ flex: 1, padding: 14, background: "linear-gradient(90deg,#2d6a4f,#52b788)", color: "#fff", border: "none", borderRadius: 12, fontWeight: 700, fontSize: 15, cursor: "pointer" }}>
              🛒 {cartItem ? `In Cart (${cartItem.qty})` : "Add to Cart"}
            </button>
            <button onClick={() => orderViaWhatsApp(p)} style={{ flex: 1, padding: 14, background: "#25d366", color: "#fff", border: "none", borderRadius: 12, fontWeight: 700, fontSize: 15, cursor: "pointer" }}>
              💬 Order via WhatsApp
            </button>
          </div>
          <div style={{ marginTop: 20, background: "#f8fafc", borderRadius: 12, padding: 16, fontSize: 13, color: "#555", lineHeight: 1.8 }}>
            <div>✅ Fresh & naturally grown</div>
            <div>🚚 Delivery charge: ₹9 (Free over ₹1000)</div>
            <div>📦 Min order: ₹100</div>
            <div>🏪 Sourced from local farms, Kolkata</div>
          </div>
        </div>
      </AppShell>
    );
  }

  // CART
  if (screen === "cart") return (
    <AppShell screen={screen} setScreen={setScreen} cartCount={cartCount} menuOpen={menuOpen} setMenuOpen={setMenuOpen} user={user} setUser={setUser} setChatOpen={setChatOpen}>
      <div style={{ padding: 20, maxWidth: 480, margin: "0 auto" }}>
        <h2 style={{ color: "#2d6a4f", marginBottom: 20 }}>🛒 My Cart</h2>
        {cart.length === 0 ? (
          <div style={{ textAlign: "center", padding: 60, color: "#aaa" }}>
            <div style={{ fontSize: 64 }}>🍃</div>
            <div style={{ marginTop: 12, fontSize: 18 }}>Your cart is empty</div>
            <button onClick={() => setScreen("home")} style={{ marginTop: 20, padding: "12px 28px", background: "#2d6a4f", color: "#fff", border: "none", borderRadius: 12, fontWeight: 700, cursor: "pointer" }}>Shop Now</button>
          </div>
        ) : (
          <>
            {cart.map(item => (
              <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 12, background: "#fff", borderRadius: 14, padding: 14, marginBottom: 10, boxShadow: "0 2px 8px rgba(0,0,0,.06)" }}>
                <div style={{ fontSize: 36 }}>{item.emoji}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: "#2d6a4f" }}>{item.name}</div>
                  <div style={{ fontSize: 13, color: "#888" }}>{INR(item.price)}/{item.unit}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <button onClick={() => updateQty(item.id, -1)} style={qtyBtn}>-</button>
                  <span style={{ fontWeight: 700, minWidth: 20, textAlign: "center" }}>{item.qty}</span>
                  <button onClick={() => updateQty(item.id, 1)} style={qtyBtn}>+</button>
                </div>
                <div style={{ fontWeight: 700, color: "#f8a935", minWidth: 60, textAlign: "right" }}>{INR(item.price * item.qty)}</div>
                <button onClick={() => removeFromCart(item.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#f44" }}>✕</button>
              </div>
            ))}
            <div style={{ background: "#f0fdf4", borderRadius: 14, padding: 16, marginTop: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, color: "#555" }}><span>Subtotal</span><span>{INR(cartTotal)}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, color: "#555" }}>
                <span>Delivery</span>
                <span style={{ color: deliveryFee === 0 ? "#22c55e" : undefined }}>{deliveryFee === 0 ? "FREE 🎉" : INR(deliveryFee)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 900, fontSize: 18, color: "#2d6a4f", borderTop: "1px solid #d1fae5", paddingTop: 10, marginTop: 6 }}><span>Total</span><span>{INR(grandTotal)}</span></div>
            </div>
            {cartTotal < MIN_ORDER && <div style={{ color: "#f44", fontSize: 13, marginTop: 8, textAlign: "center" }}>⚠️ Minimum order ₹{MIN_ORDER}. Add ₹{MIN_ORDER - cartTotal} more.</div>}
            {cartTotal >= FREE_DELIVERY_THRESHOLD ? null : <div style={{ color: "#22c55e", fontSize: 12, textAlign: "center", marginTop: 4 }}>Add ₹{FREE_DELIVERY_THRESHOLD - cartTotal} more for FREE delivery!</div>}
            <button onClick={() => { if (cartTotal < MIN_ORDER) { showToast(`Min order ₹${MIN_ORDER}`, "error"); return; } setScreen("checkout"); }} style={{ width: "100%", marginTop: 16, padding: 14, background: "linear-gradient(90deg,#2d6a4f,#52b788)", color: "#fff", border: "none", borderRadius: 12, fontWeight: 700, fontSize: 16, cursor: "pointer" }}>
              Proceed to Checkout →
            </button>
          </>
        )}
      </div>
    </AppShell>
  );

  // CHECKOUT
  if (screen === "checkout") return (
    <AppShell screen={screen} setScreen={setScreen} cartCount={cartCount} menuOpen={menuOpen} setMenuOpen={setMenuOpen} user={user} setUser={setUser} setChatOpen={setChatOpen}>
      <div style={{ padding: 20, maxWidth: 480, margin: "0 auto" }}>
        <button onClick={() => setScreen("cart")} style={backBtn}>← Back to Cart</button>
        <h2 style={{ color: "#2d6a4f" }}>🧾 Checkout</h2>
        {/* Steps */}
        <div style={{ display: "flex", gap: 0, marginBottom: 24 }}>
          {["Address", "Payment", "Confirm"].map((s, i) => (
            <div key={s} style={{ flex: 1, textAlign: "center" }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: checkoutStep > i ? "#2d6a4f" : checkoutStep === i + 1 ? "#52b788" : "#ddd", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto", fontWeight: 700, fontSize: 13 }}>{i + 1}</div>
              <div style={{ fontSize: 11, color: checkoutStep === i + 1 ? "#2d6a4f" : "#aaa", marginTop: 4, fontWeight: checkoutStep === i + 1 ? 700 : 400 }}>{s}</div>
            </div>
          ))}
        </div>

        {checkoutStep === 1 && (
          <div style={{ animation: "fadeIn .3s" }}>
            <div style={{ background: "#fff", borderRadius: 14, padding: 16, boxShadow: "0 2px 8px rgba(0,0,0,.06)", marginBottom: 14 }}>
              <div style={{ fontWeight: 700, color: "#2d6a4f", marginBottom: 8 }}>📍 Delivery Address</div>
              <div style={{ fontSize: 14, color: "#555", lineHeight: 1.8 }}>
                <div>{user?.name}</div>
                <div>K.P Mondol Road, Birlamore</div>
                <div>Kolkata - 700137, West Bengal, India</div>
              </div>
            </div>
            <button onClick={() => setCheckoutStep(2)} style={greenBtn}>Continue to Payment →</button>
          </div>
        )}

        {checkoutStep === 2 && (
          <div style={{ animation: "fadeIn .3s" }}>
            <div style={{ fontWeight: 700, color: "#2d6a4f", marginBottom: 12 }}>💳 Payment Method</div>
            {[
              { id: "gpay", label: "Google Pay", icon: "🟢" },
              { id: "phonepe", label: "PhonePe", icon: "🟣" },
              { id: "paytm", label: "Paytm", icon: "🔵" },
              { id: "bhim", label: "BHIM UPI", icon: "🇮🇳" },
              { id: "debit", label: "Debit Card", icon: "💳" },
              { id: "cod", label: "Cash on Delivery", icon: "💵" },
            ].map(pm => (
              <div key={pm.id} onClick={() => setPaymentMethod(pm.id)} style={{ display: "flex", alignItems: "center", gap: 12, padding: 14, borderRadius: 12, border: `2px solid ${paymentMethod === pm.id ? "#2d6a4f" : "#e5e7eb"}`, marginBottom: 10, cursor: "pointer", background: paymentMethod === pm.id ? "#f0fdf4" : "#fff", transition: "all .2s" }}>
                <span style={{ fontSize: 22 }}>{pm.icon}</span>
                <span style={{ fontWeight: 600, color: "#333" }}>{pm.label}</span>
                {paymentMethod === pm.id && <span style={{ marginLeft: "auto", color: "#2d6a4f", fontWeight: 700 }}>✓</span>}
              </div>
            ))}
            <button onClick={() => setCheckoutStep(3)} style={greenBtn}>Review Order →</button>
          </div>
        )}

        {checkoutStep === 3 && (
          <div style={{ animation: "fadeIn .3s" }}>
            <div style={{ background: "#fff", borderRadius: 14, padding: 16, boxShadow: "0 2px 8px rgba(0,0,0,.06)", marginBottom: 14 }}>
              <div style={{ fontWeight: 700, color: "#2d6a4f", marginBottom: 10 }}>Order Summary</div>
              {cart.map(i => <div key={i.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "#555", marginBottom: 6 }}><span>{i.emoji} {i.name} × {i.qty}</span><span>{INR(i.price * i.qty)}</span></div>)}
              <div style={{ borderTop: "1px solid #e5e7eb", marginTop: 10, paddingTop: 10, display: "flex", justifyContent: "space-between", fontWeight: 900, color: "#2d6a4f", fontSize: 16 }}><span>Total</span><span>{INR(grandTotal)}</span></div>
            </div>
            <div style={{ background: "#fef9c3", borderRadius: 12, padding: 12, fontSize: 13, color: "#854d0e", marginBottom: 14 }}>
              💳 Paying via: <strong>{paymentMethod.toUpperCase()}</strong> | 🚚 Delivery: {deliveryFee === 0 ? "FREE" : INR(deliveryFee)}
            </div>
            <button onClick={placeOrder} style={{ ...greenBtn, background: "linear-gradient(90deg,#f8a935,#fb923c)" }}>🎉 Place Order</button>
          </div>
        )}
      </div>
    </AppShell>
  );

  // ORDERS
  if (screen === "orders") return (
    <AppShell screen={screen} setScreen={setScreen} cartCount={cartCount} menuOpen={menuOpen} setMenuOpen={setMenuOpen} user={user} setUser={setUser} setChatOpen={setChatOpen}>
      <div style={{ padding: 20, maxWidth: 480, margin: "0 auto" }}>
        <h2 style={{ color: "#2d6a4f" }}>📦 My Orders</h2>
        {orders.length === 0 ? (
          <div style={{ textAlign: "center", padding: 60, color: "#aaa" }}>
            <div style={{ fontSize: 64 }}>📭</div>
            <div style={{ marginTop: 12 }}>No orders yet</div>
            <button onClick={() => setScreen("home")} style={{ marginTop: 16, padding: "10px 24px", background: "#2d6a4f", color: "#fff", border: "none", borderRadius: 10, cursor: "pointer", fontWeight: 700 }}>Start Shopping</button>
          </div>
        ) : orders.map(o => (
          <div key={o.id} style={{ background: "#fff", borderRadius: 14, padding: 16, boxShadow: "0 2px 8px rgba(0,0,0,.07)", marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontWeight: 700, color: "#2d6a4f", fontSize: 13 }}>#{o.id}</span>
              <span style={{ background: "#dcfce7", color: "#166534", padding: "2px 10px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>{o.status}</span>
            </div>
            <div style={{ fontSize: 13, color: "#666", marginBottom: 8 }}>{o.date}</div>
            {o.items.map(i => <div key={i.id} style={{ fontSize: 13, color: "#555" }}>{i.emoji} {i.name} × {i.qty}</div>)}
            <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between", fontWeight: 700, color: "#2d6a4f" }}>
              <span>Total: {INR(o.total)}</span>
              <span style={{ fontSize: 12, color: "#888" }}>via {o.payment.toUpperCase()}</span>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );

  // PROFILE
  if (screen === "profile") return (
    <AppShell screen={screen} setScreen={setScreen} cartCount={cartCount} menuOpen={menuOpen} setMenuOpen={setMenuOpen} user={user} setUser={setUser} setChatOpen={setChatOpen}>
      <div style={{ padding: 20, maxWidth: 480, margin: "0 auto" }}>
        <div style={{ textAlign: "center", padding: 32, background: "linear-gradient(135deg,#f0fdf4,#dcfce7)", borderRadius: 20, marginBottom: 20 }}>
          <div style={{ fontSize: 64 }}>👤</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: "#2d6a4f", marginTop: 8 }}>{user?.name}</div>
          <div style={{ color: "#666", fontSize: 14 }}>{user?.email}</div>
          {user?.phone && <div style={{ color: "#666", fontSize: 14 }}>📱 {user.phone}</div>}
        </div>
        <div style={{ background: "#fff", borderRadius: 14, overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,.06)" }}>
          {[["📦", "My Orders", () => setScreen("orders")], ["❓", "Help", () => setScreen("help")], ["ℹ️", "About Us", () => setScreen("about")]].map(([icon, label, action]) => (
            <div key={label} onClick={action} style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 20px", borderBottom: "1px solid #f0f0f0", cursor: "pointer" }}>
              <span style={{ fontSize: 20 }}>{icon}</span>
              <span style={{ fontWeight: 600, color: "#333" }}>{label}</span>
              <span style={{ marginLeft: "auto", color: "#aaa" }}>›</span>
            </div>
          ))}
          <div onClick={() => { setUser(null); setCart([]); setScreen("auth"); }} style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 20px", cursor: "pointer" }}>
            <span style={{ fontSize: 20 }}>🚪</span>
            <span style={{ fontWeight: 600, color: "#ef4444" }}>Logout</span>
          </div>
        </div>
      </div>
    </AppShell>
  );

  // HELP
  if (screen === "help") return (
    <AppShell screen={screen} setScreen={setScreen} cartCount={cartCount} menuOpen={menuOpen} setMenuOpen={setMenuOpen} user={user} setUser={setUser} setChatOpen={setChatOpen}>
      <div style={{ padding: 20, maxWidth: 480, margin: "0 auto" }}>
        <button onClick={() => setScreen("home")} style={backBtn}>← Back</button>
        <h2 style={{ color: "#2d6a4f" }}>❓ Help & Support</h2>
        {[
          ["📦", "How to Order?", "Browse products → Add to cart → Checkout → Select payment → Place order!"],
          ["🚚", "Delivery Info", "Flat ₹9 delivery charge. FREE delivery on orders above ₹1000!"],
          ["💳", "Payment Options", "GPay, PhonePe, Paytm, BHIM UPI, Debit Card, Cash on Delivery"],
          ["🔄", "Returns", "Fresh products are non-returnable. Contact us if quality issues arise."],
          ["📍", "Our Location", "K.P Mondol Road, Birlamore, Kolkata-700137, West Bengal"],
        ].map(([icon, title, text]) => (
          <div key={title} style={{ background: "#fff", borderRadius: 14, padding: 16, marginBottom: 12, boxShadow: "0 2px 8px rgba(0,0,0,.06)" }}>
            <div style={{ fontWeight: 700, color: "#2d6a4f", marginBottom: 6 }}>{icon} {title}</div>
            <div style={{ fontSize: 14, color: "#555" }}>{text}</div>
          </div>
        ))}
        <div style={{ background: "#dcfce7", borderRadius: 14, padding: 16 }}>
          <div style={{ fontWeight: 700, color: "#2d6a4f", marginBottom: 8 }}>📞 Contact Us</div>
          <div style={{ fontSize: 14, color: "#166534" }}>📧 {OWNER_EMAIL}</div>
          <div style={{ fontSize: 14, color: "#166534" }}>📱 +91 9330263642</div>
          <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer" style={{ display: "inline-block", marginTop: 10, padding: "10px 20px", background: "#25d366", color: "#fff", borderRadius: 10, textDecoration: "none", fontWeight: 700, fontSize: 14 }}>💬 Chat on WhatsApp</a>
        </div>
      </div>
    </AppShell>
  );

  // ABOUT
  if (screen === "about") return (
    <AppShell screen={screen} setScreen={setScreen} cartCount={cartCount} menuOpen={menuOpen} setMenuOpen={setMenuOpen} user={user} setUser={setUser} setChatOpen={setChatOpen}>
      <div style={{ padding: 20, maxWidth: 480, margin: "0 auto" }}>
        <button onClick={() => setScreen("home")} style={backBtn}>← Back</button>
        <div style={{ textAlign: "center", padding: 32, background: "linear-gradient(135deg,#f0fdf4,#fef9c3)", borderRadius: 20, marginBottom: 20 }}>
          <div style={{ fontSize: 56 }}>🍊</div>
          <div style={{ fontSize: 28, fontWeight: 900, color: "#2d6a4f", marginTop: 10 }}><span style={{ color: "#f8a935", fontFamily: "cursive", fontSize: 34 }}>F</span>ruit Zone</div>
          <div style={{ color: "#666", marginTop: 8, fontSize: 14, lineHeight: 1.7 }}>
            Bringing the freshest fruits and dry fruits directly from local farms to your doorstep in Kolkata. Quality, freshness and affordability — guaranteed.
          </div>
        </div>
        <div style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 2px 8px rgba(0,0,0,.06)" }}>
          <div style={{ fontWeight: 700, color: "#2d6a4f", marginBottom: 12 }}>📍 Store Address</div>
          <div style={{ fontSize: 14, color: "#555", lineHeight: 2 }}>
            K.P Mondol Road, Birlamore<br />Kolkata - 700137<br />West Bengal, India
          </div>
          <div style={{ marginTop: 16, fontSize: 14, color: "#555" }}>📧 {OWNER_EMAIL}</div>
          <div style={{ fontSize: 14, color: "#555" }}>📱 +91 9330263642</div>
        </div>
      </div>
    </AppShell>
  );

  // HOME (main screen)
  return (
    <AppShell screen={screen} setScreen={setScreen} cartCount={cartCount} menuOpen={menuOpen} setMenuOpen={setMenuOpen} user={user} setUser={setUser} setChatOpen={setChatOpen}>
      {/* Ticker banner */}
      <div style={{ background: "#2d6a4f", color: "#fff", fontSize: 12, padding: "6px 0", overflow: "hidden", whiteSpace: "nowrap" }}>
        <span style={{ display: "inline-block", animation: "ticker 18s linear infinite" }}>
          🚚 Free delivery on orders over ₹1000 &nbsp;|&nbsp; 🍎 Welcome to Fruit Zone! &nbsp;|&nbsp; 🎉 Sitewide Fresh Deals &nbsp;|&nbsp; 🚚 Free delivery on orders over ₹1000 &nbsp;|&nbsp; 🍎 Welcome to Fruit Zone! &nbsp;|&nbsp; 🎉 Sitewide Fresh Deals &nbsp;&nbsp;&nbsp;
        </span>
      </div>

      {/* Search */}
      <div style={{ padding: "16px 16px 8px" }}>
        <div style={{ position: "relative" }}>
          <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 16 }}>🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search fruits, dry fruits..." style={{ width: "100%", padding: "12px 12px 12px 40px", borderRadius: 14, border: "2px solid #e5e7eb", fontSize: 14, background: "#f9fafb", boxSizing: "border-box", outline: "none" }} />
        </div>
      </div>

      {/* Hero banner */}
      <div style={{ margin: "10px 16px", background: "linear-gradient(120deg,#f5f0e8,#fef9c3)", borderRadius: 20, padding: "24px 24px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", overflow: "hidden", position: "relative" }}>
        <div>
          <div style={{ fontSize: 11, color: "#92400e", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>Fresh Daily</div>
          <div style={{ fontSize: 24, fontWeight: 900, color: "#2d6a4f", lineHeight: 1.2 }}>
            <span style={{ color: "#f8a935", fontFamily: "cursive", fontSize: 30 }}>F</span>ruit Zone
          </div>
          <div style={{ fontSize: 13, color: "#78716c", marginTop: 4 }}>Farm fresh to your door 🚚</div>
          <button onClick={() => { setCategory("fruits"); setSearch(""); document.getElementById("products")?.scrollIntoView({ behavior: "smooth" }); }} style={{ marginTop: 12, padding: "8px 20px", background: "#2d6a4f", color: "#fff", border: "none", borderRadius: 20, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
            🛒 Shop Now
          </button>
        </div>
        <div style={{ fontSize: 80, lineHeight: 1 }}>🍊</div>
      </div>

      {/* Category tabs */}
      <div style={{ display: "flex", gap: 10, padding: "12px 16px" }}>
        {[{ id: "fruits", label: "🍎 Fruits" }, { id: "dryfruits", label: "🥜 Dry Fruits" }].map(c => (
          <button key={c.id} onClick={() => setCategory(c.id)} style={{ flex: 1, padding: "10px 0", borderRadius: 14, border: "none", background: category === c.id ? "#2d6a4f" : "#f3f4f6", color: category === c.id ? "#fff" : "#555", fontWeight: 700, fontSize: 14, cursor: "pointer", transition: "all .2s" }}>
            {c.label}
          </button>
        ))}
      </div>

      {/* Discover section title */}
      <div style={{ padding: "4px 16px 12px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 900, color: "#2d6a4f" }}>✨ Discover Your Choice</div>
          <div style={{ fontSize: 12, color: "#888" }}>{filtered.length} products available</div>
        </div>
      </div>

      {/* Product grid */}
      <div id="products" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, padding: "0 16px 100px" }}>
        {filtered.map(p => {
          const inCart = cart.find(i => i.id === p.id);
          return (
            <div key={p.id} onClick={() => { setSelectedProduct(p); setScreen("product"); }} style={{ background: "#fff", borderRadius: 16, overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,.08)", cursor: "pointer", transition: "transform .15s", position: "relative" }}>
              <div style={{ background: "linear-gradient(135deg,#f0fdf4,#dcfce7)", padding: "20px 0 10px", textAlign: "center", fontSize: 52 }}>
                {p.emoji}
              </div>
              <div style={{ padding: "10px 12px 12px" }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: "#1f2937", marginBottom: 2 }}>{p.name}</div>
                <div style={{ fontSize: 11, color: "#888", marginBottom: 8 }}>{p.desc}</div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <span style={{ fontWeight: 900, color: "#2d6a4f", fontSize: 15 }}>{INR(p.price)}</span>
                    <span style={{ fontSize: 11, color: "#aaa" }}>/{p.unit}</span>
                  </div>
                </div>
                <button onClick={e => { e.stopPropagation(); addToCart(p); }} style={{ width: "100%", marginTop: 10, padding: "8px 0", background: inCart ? "#dcfce7" : "linear-gradient(90deg,#2d6a4f,#52b788)", color: inCart ? "#166534" : "#fff", border: inCart ? "2px solid #86efac" : "none", borderRadius: 10, fontWeight: 700, fontSize: 12, cursor: "pointer", transition: "all .2s" }}>
                  {inCart ? `✓ In Cart (${inCart.qty})` : "+ Add to Cart"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Reviews section */}
      <div style={{ padding: "20px 16px 0" }}>
        <div style={{ fontWeight: 900, fontSize: 18, color: "#2d6a4f", marginBottom: 4 }}>💬 What Our Customers Say</div>
        <div style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 16, scrollbarWidth: "none" }}>
          {REVIEWS.map((r, i) => (
            <div key={i} style={{ minWidth: 220, background: "#fff", borderRadius: 16, padding: 16, boxShadow: "0 2px 10px rgba(0,0,0,.07)", flexShrink: 0 }}>
              <div style={{ fontSize: 28 }}>{r.avatar}</div>
              <div style={{ fontWeight: 700, color: "#2d6a4f", fontSize: 14, marginTop: 6 }}>{r.name}</div>
              <div style={{ color: "#f8a935", fontSize: 13, marginBottom: 6 }}>{"★".repeat(r.stars)}</div>
              <div style={{ fontSize: 13, color: "#555", lineHeight: 1.5 }}>{r.text}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div style={{ background: "#2d6a4f", color: "#fff", padding: 24, marginBottom: 70 }}>
        <div style={{ fontSize: 20, fontWeight: 900, marginBottom: 8 }}><span style={{ color: "#f8a935", fontFamily: "cursive", fontSize: 24 }}>F</span>ruit Zone</div>
        <div style={{ fontSize: 13, opacity: 0.8, lineHeight: 1.8 }}>
          📍 K.P Mondol Road, Birlamore, Kolkata-700137<br />
          📧 {OWNER_EMAIL}<br />
          📱 +91 9330263642
        </div>
        <div style={{ marginTop: 16, fontSize: 12, opacity: 0.6 }}>© 2025 Fruit Zone. All rights reserved.</div>
      </div>

      {/* Global styles */}
      <style>{`
        @keyframes ticker{0%{transform:translateX(100%)}100%{transform:translateX(-100%)}}
        @keyframes fadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        @keyframes slideIn{from{transform:translateX(100%)}to{transform:translateX(0)}}
        * { -webkit-tap-highlight-color: transparent; }
        ::-webkit-scrollbar { display: none; }
      `}</style>

      {/* Tasa chat button */}
      <button onClick={() => setChatOpen(o => !o)} style={{ position: "fixed", bottom: 80, right: 20, width: 56, height: 56, borderRadius: "50%", background: "linear-gradient(135deg,#f8a935,#fb923c)", border: "none", fontSize: 26, cursor: "pointer", boxShadow: "0 4px 20px rgba(248,169,53,.5)", zIndex: 200 }}>🤖</button>

      {/* Tasa chat panel */}
      {chatOpen && (
        <div style={{ position: "fixed", bottom: 150, right: 16, width: "min(340px,90vw)", height: 420, background: "#fff", borderRadius: 20, boxShadow: "0 20px 60px rgba(0,0,0,.2)", display: "flex", flexDirection: "column", zIndex: 300, animation: "fadeIn .3s" }}>
          <div style={{ background: "linear-gradient(90deg,#2d6a4f,#52b788)", color: "#fff", padding: "14px 16px", borderRadius: "20px 20px 0 0", display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 24 }}>🤖</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>Tasa</div>
              <div style={{ fontSize: 11, opacity: 0.8 }}>Fruit Zone AI Assistant</div>
            </div>
            <button onClick={() => setChatOpen(false)} style={{ marginLeft: "auto", background: "none", border: "none", color: "#fff", fontSize: 18, cursor: "pointer" }}>✕</button>
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
            {chatMessages.map((m, i) => (
              <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
                <div style={{ maxWidth: "80%", padding: "10px 14px", borderRadius: m.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px", background: m.role === "user" ? "#2d6a4f" : "#f3f4f6", color: m.role === "user" ? "#fff" : "#333", fontSize: 13, lineHeight: 1.5 }}>
                  {m.content}
                </div>
              </div>
            ))}
            {chatLoading && <div style={{ textAlign: "left", color: "#aaa", fontSize: 13 }}>Tasa is typing...</div>}
            <div ref={chatEndRef} />
          </div>
          <div style={{ padding: "10px 12px", borderTop: "1px solid #f0f0f0", display: "flex", gap: 8 }}>
            <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === "Enter" && sendChat()} placeholder="Ask Tasa anything..." style={{ flex: 1, padding: "10px 14px", borderRadius: 20, border: "1.5px solid #e5e7eb", fontSize: 13, outline: "none" }} />
            <button onClick={sendChat} disabled={chatLoading} style={{ padding: "10px 16px", background: "#2d6a4f", color: "#fff", border: "none", borderRadius: 20, cursor: "pointer", fontWeight: 700, fontSize: 13 }}>Send</button>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div style={{ position: "fixed", top: 20, left: "50%", transform: "translateX(-50%)", background: toast.type === "error" ? "#ef4444" : "#2d6a4f", color: "#fff", padding: "12px 24px", borderRadius: 20, fontWeight: 600, fontSize: 14, zIndex: 999, boxShadow: "0 8px 24px rgba(0,0,0,.2)", animation: "fadeIn .3s", whiteSpace: "nowrap" }}>
          {toast.msg}
        </div>
      )}
    </AppShell>
  );
}

// ── Shell with top nav ────────────────────────────────────────────────────────
function AppShell({ children, screen, setScreen, cartCount, menuOpen, setMenuOpen, user, setUser, setChatOpen }) {
  return (
    <div style={{ maxWidth: 480, margin: "0 auto", minHeight: "100vh", background: "#f9fafb", position: "relative", fontFamily: "Georgia, serif" }}>
      {/* Top bar */}
      <div style={{ background: "#fff", padding: "14px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #f0f0f0", position: "sticky", top: 0, zIndex: 100 }}>
        <div onClick={() => setScreen("home")} style={{ cursor: "pointer" }}>
          <span style={{ fontSize: 22, fontWeight: 900, color: "#2d6a4f" }}><span style={{ color: "#f8a935", fontFamily: "cursive", fontSize: 28 }}>F</span>ruit Zone</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div onClick={() => setScreen("cart")} style={{ position: "relative", cursor: "pointer", fontSize: 22 }}>
            🛒
            {cartCount > 0 && <span style={{ position: "absolute", top: -6, right: -6, background: "#f8a935", color: "#fff", borderRadius: "50%", width: 18, height: 18, fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>{cartCount}</span>}
          </div>
          <div style={{ position: "relative" }}>
            <button onClick={() => setMenuOpen(o => !o)} style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", padding: 4 }}>⋮</button>
            {menuOpen && (
              <div style={{ position: "absolute", right: 0, top: 38, background: "#fff", borderRadius: 14, boxShadow: "0 10px 40px rgba(0,0,0,.15)", minWidth: 180, zIndex: 200, overflow: "hidden" }}>
                {[["👤", "Profile", "profile"], ["📦", "Orders", "orders"], ["🛒", "Cart", "cart"], ["❓", "Help", "help"], ["ℹ️", "About Us", "about"]].map(([icon, label, s]) => (
                  <div key={s} onClick={() => { setMenuOpen(false); setScreen(s); }} style={{ padding: "14px 18px", display: "flex", gap: 12, alignItems: "center", cursor: "pointer", borderBottom: "1px solid #f5f5f5", fontSize: 14, fontWeight: 600, color: "#333" }}>
                    <span>{icon}</span>{label}
                  </div>
                ))}
                <div onClick={() => { setMenuOpen(false); setUser(null); setScreen("auth"); }} style={{ padding: "14px 18px", display: "flex", gap: 12, alignItems: "center", cursor: "pointer", fontSize: 14, fontWeight: 600, color: "#ef4444" }}>
                  <span>🚪</span>Logout
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {children}

      {/* Bottom nav */}
      <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "min(480px,100vw)", background: "#fff", borderTop: "1px solid #f0f0f0", display: "flex", zIndex: 100 }}>
        {[["🏠", "Home", "home"], ["🛒", "Cart", "cart"], ["📦", "Orders", "orders"], ["👤", "Profile", "profile"]].map(([icon, label, s]) => (
          <button key={s} onClick={() => setScreen(s)} style={{ flex: 1, padding: "10px 0 8px", background: "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, color: screen === s ? "#2d6a4f" : "#aaa", transition: "color .2s" }}>
            <span style={{ fontSize: 20 }}>{icon}</span>
            <span style={{ fontSize: 10, fontWeight: 700 }}>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ── tiny style tokens ─────────────────────────────────────────────────────────
const inp = { display: "block", width: "100%", padding: "13px 14px", marginBottom: 12, borderRadius: 12, border: "1.5px solid #e5e7eb", fontSize: 15, outline: "none", boxSizing: "border-box", background: "#f9fafb" };
const backBtn = { background: "none", border: "none", color: "#2d6a4f", fontWeight: 700, cursor: "pointer", fontSize: 15, padding: "0 0 12px", display: "block" };
const greenBtn = { width: "100%", padding: 14, background: "linear-gradient(90deg,#2d6a4f,#52b788)", color: "#fff", border: "none", borderRadius: 12, fontWeight: 700, fontSize: 15, cursor: "pointer", marginTop: 10 };
const qtyBtn = { width: 28, height: 28, borderRadius: "50%", border: "1.5px solid #d1d5db", background: "#f9fafb", cursor: "pointer", fontWeight: 700, fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" };

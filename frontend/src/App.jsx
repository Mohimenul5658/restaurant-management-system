import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  ShoppingBag,
  Search,
  Plus,
  Minus,
  Trash2,
  ChefHat,
  Clock3,
  ArrowRight,
  X,
  LayoutDashboard,
  LogOut,
  UtensilsCrossed,
  CircleUserRound,
  ChevronDown,
  Leaf,
  Star,
} from "lucide-react";

const api = axios.create({ baseURL: "http://127.0.0.1:8000/api" });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Token ${token}`;
  return config;
});
const money = (amount) =>
  `৳${Number(amount || 0).toLocaleString("en-BD", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
const fallbackFoods = [
  {
    id: 1,
    name: "Smoky Garden Burger",
    description:
      "Grilled patty, smoked cheddar, caramelized onion and house sauce.",
    price: "480",
    category_name: "Burgers",
    image_url:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: 2,
    name: "Burrata Tomato Toast",
    description: "Whipped burrata, heirloom tomato, basil oil and sourdough.",
    price: "390",
    category_name: "Small plates",
    image_url:
      "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: 3,
    name: "Truffle Mushroom Pasta",
    description: "Wild mushrooms, parmesan cream and a touch of black truffle.",
    price: "620",
    category_name: "Mains",
    image_url:
      "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: 4,
    name: "Crispy Chicken Bowl",
    description:
      "Golden chicken, ginger rice, crunchy greens and sesame dressing.",
    price: "540",
    category_name: "Mains",
    image_url:
      "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: 5,
    name: "Roasted Pumpkin Salad",
    description: "Sweet roasted pumpkin, baby kale, toasted seeds and feta.",
    price: "430",
    category_name: "Salads",
    image_url:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: 6,
    name: "Brown Butter Cheesecake",
    description: "Baked vanilla cheesecake, seasonal berries and oat crumble.",
    price: "320",
    category_name: "Dessert",
    image_url:
      "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=85",
  },
];

export default function App() {
  const [foods, setFoods] = useState([]),
    [categories, setCategories] = useState(["All"]),
    [active, setActive] = useState("All");
  const [cart, setCart] = useState([]),
    [orders, setOrders] = useState([]),
    [search, setSearch] = useState(""),
    [view, setView] = useState("menu");
  const [user, setUser] = useState(() =>
      JSON.parse(localStorage.getItem("user") || "null"),
    ),
    [modal, setModal] = useState(""),
    [busy, setBusy] = useState(false),
    [toast, setToast] = useState("");
  const [login, setLogin] = useState({ username: "", password: "" }),
    [checkoutMethod, setCheckoutMethod] = useState("cash"),
    [dashboard, setDashboard] = useState(null);
  useEffect(() => {
    loadMenu();
    if (user) {
      loadCart();
      loadOrders();
    }
  }, []);
  const loadMenu = async () => {
    try {
      const [f, c] = await Promise.all([
        api.get("/foods/"),
        api.get("/categories/"),
      ]);
      setFoods(f.data);
      setCategories(["All", ...c.data.map((x) => x.name)]);
    } catch {
      setFoods(fallbackFoods);
      setCategories([
        "All",
        "Small plates",
        "Burgers",
        "Mains",
        "Salads",
        "Dessert",
      ]);
    }
  };
  const loadCart = async () => {
    try {
      const { data } = await api.get("/cart/");
      setCart(
        data.items.map((x) => ({
          id: x.food.id,
          name: x.food.name,
          price: Number(x.food.price),
          image_url: x.food.image_url,
          quantity: x.quantity,
        })),
      );
    } catch {}
  };
  const loadOrders = async () => {
    try {
      const { data } = await api.get("/orders/");
      setOrders(data);
    } catch {}
  };
  const notify = (message) => {
    setToast(message);
    setTimeout(() => setToast(""), 2600);
  };
  const visibleFoods = useMemo(
    () =>
      foods.filter(
        (f) =>
          (active === "All" || f.category_name === active) &&
          `${f.name} ${f.description} ${f.category_name}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [foods, active, search],
  );
  const totalQty = cart.reduce((s, x) => s + x.quantity, 0),
    total = cart.reduce((s, x) => s + x.price * x.quantity, 0);
  const add = async (food) => {
    if (!user) {
      setModal("login");
      notify("Log in to add items to your cart");
      return;
    }
    try {
      await api.post(`/cart/${food.id}/`, { quantity: 1 });
      await loadCart();
      notify(`${food.name} added to your bag`);
    } catch (err) {
      notify(
        err.response?.data?.detail ||
          "Backend-এ সংযোগ হয়নি—item cart-এ save হয়নি। Django server চালু আছে কি না দেখো।",
      );
    }
  };
  const changeQty = async (item, quantity) => {
    if (quantity < 1) {
      try {
        await api.delete(`/cart/${item.id}/`);
      } catch {}
      setCart((c) => c.filter((x) => x.id !== item.id));
      return;
    }
    try {
      await api.patch(`/cart/${item.id}/`, { quantity });
    } catch {}
    setCart((c) => c.map((x) => (x.id === item.id ? { ...x, quantity } : x)));
  };
  const authenticate = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post(
        modal === "register" ? "/register/" : "/login/",
        login,
      );
      localStorage.setItem("token", data.token);
      localStorage.setItem(
        "user",
        JSON.stringify({ username: data.username, is_staff: data.is_staff }),
      );
      setUser({ username: data.username, is_staff: data.is_staff });
      setModal("");
      setLogin({ username: "", password: "" });
      await loadCart();
      await loadOrders();
      notify(`Welcome, ${data.username}`);
    } catch (err) {
      notify(
        err.response?.data?.detail ||
          Object.values(err.response?.data || {})
            .flat()
            .join(" ") ||
          "Could not sign in. Check your details.",
      );
    } finally {
      setBusy(false);
    }
  };
  const checkout = async () => {
    if (!cart.length) return;
    setBusy(true);
    try {
      await api.post("/orders/checkout/", { payment_method: checkoutMethod });
      await loadCart();
      await loadOrders();
      setView("orders");
      notify("Order placed successfully!");
    } catch (err) {
      const message =
        err.response?.data?.detail ||
        (err.response?.status === 401
          ? "Session expired—log out and log in again."
          : "Backend-এ order save হয়নি। Django terminal-এর error দেখো, আর server চালু আছে কি না নিশ্চিত করো।");
      notify(message);
    } finally {
      setBusy(false);
    }
  };
  const openDashboard = async () => {
    setView("dashboard");
    try {
      const { data } = await api.get("/dashboard/");
      setDashboard(data);
    } catch {
      setDashboard({
        food_items: foods.length,
        categories: categories.length - 1,
        customers: "—",
        orders: orders.length,
        today_orders: 0,
        sales: 0,
        recent_orders: orders.slice(0, 5),
      });
    }
  };
  const signOut = async () => {
    try {
      await api.post("/logout/");
    } catch {}
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setCart([]);
    setView("menu");
    notify("You have been logged out");
  };

  return (
    <div className="app-shell">
      <div className="topline">
        <span>
          <Leaf size={13} /> Fresh ingredients, made with care
        </span>
        <span>Open today · 11:00 AM – 10:00 PM</span>
      </div>
      <header className="navbar">
        <button className="brand" onClick={() => setView("menu")}>
          <span className="brand-mark">
            <UtensilsCrossed size={19} />
          </span>
          <span>
            gather<span className="amp">&</span>grain
            <small>KITCHEN · DHAKA</small>
          </span>
        </button>
        <nav>
          <button
            className={view === "menu" ? "nav-active" : ""}
            onClick={() => setView("menu")}
          >
            Menu
          </button>
          <button
            className={view === "orders" ? "nav-active" : ""}
            onClick={() => (user ? setView("orders") : setModal("login"))}
          >
            My orders
          </button>
          {user?.is_staff && (
            <button
              onClick={openDashboard}
              className={view === "dashboard" ? "nav-active" : ""}
            >
              Manager
            </button>
          )}
        </nav>
        <div className="nav-actions">
          <button
            className="icon-button account"
            onClick={() => (user ? signOut() : setModal("login"))}
            title={user ? "Log out" : "Log in"}
          >
            {user ? (
              <>
                <CircleUserRound size={18} />
                <span>{user.username}</span>
                <LogOut size={14} />
              </>
            ) : (
              <>
                <CircleUserRound size={18} />
                <span>Log in</span>
              </>
            )}
          </button>
          <button className="bag-button" onClick={() => setView("cart")}>
            <ShoppingBag size={17} />
            <span>Bag</span>
            <b>{totalQty}</b>
          </button>
        </div>
      </header>

      {view === "menu" && (
        <>
          <section className="hero">
            <div className="hero-copy">
              <div className="eyebrow">
                <span></span> GOOD FOOD, GOOD MOOD
              </div>
              <h1>
                A little comfort
                <br />
                in <em>every bite.</em>
              </h1>
              <p>
                Thoughtful plates, familiar flavors, and something lovely for
                every kind of day.
              </p>
              <button
                className="primary-button"
                onClick={() =>
                  document
                    .getElementById("menu-grid")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                Explore the menu <ArrowRight size={16} />
              </button>
              <div className="hero-rating">
                <div className="faces">
                  <span>R</span>
                  <span>M</span>
                  <span>S</span>
                  <span>+</span>
                </div>
                <span>
                  <b>4.9/5</b> from 1,200+ happy guests
                </span>
              </div>
            </div>
            <div className="hero-visual">
              <img src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1300&q=90" />
              <div className="image-note">
                <span className="note-icon">
                  <Star size={15} fill="currentColor" />
                </span>
                <span>
                  <b>Made fresh, daily</b>
                  <small>From our kitchen to you</small>
                </span>
              </div>
              <div className="hero-stamp">
                A GOOD
                <br />
                PLACE TO
                <br />
                <i>gather</i>
              </div>
            </div>
          </section>
          <section className="menu-section" id="menu-grid">
            <div className="section-heading">
              <div>
                <div className="eyebrow">OUR KITCHEN, YOUR TABLE</div>
                <h2>
                  Made for <em>cravings.</em>
                </h2>
                <p>A few favorites, all made fresh when you order.</p>
              </div>
              <div className="search-box">
                <Search size={16} />
                <input
                  placeholder="Find something delicious..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <kbd>⌘ K</kbd>
              </div>
            </div>
            <div className="menu-toolbar">
              <div className="tabs">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    className={active === cat ? "tab-active" : ""}
                    onClick={() => setActive(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <button className="filter-btn">
                Popular <ChevronDown size={15} />
              </button>
            </div>
            <div className="food-grid">
              {visibleFoods.map((food, i) => (
                <article className="food-card" key={food.id}>
                  <div className="food-image">
                    <img
                      src={
                        food.image_url ||
                        fallbackFoods[i % fallbackFoods.length].image_url
                      }
                      onError={(e) =>
                        (e.currentTarget.src =
                          fallbackFoods[i % fallbackFoods.length].image_url)
                      }
                    />
                    {i === 0 && (
                      <span className="popular-tag">
                        <Star size={11} fill="currentColor" /> Guest favorite
                      </span>
                    )}
                    <button
                      className="quick-add"
                      onClick={() => add(food)}
                      aria-label={`Add ${food.name}`}
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                  <div className="food-info">
                    <div className="food-meta">
                      <span>{food.category_name || "Kitchen favorite"}</span>
                      <span className="food-rating">
                        <Star size={12} fill="currentColor" /> 4.9
                      </span>
                    </div>
                    <div className="food-title-row">
                      <h3>{food.name}</h3>
                      <b>{money(food.price)}</b>
                    </div>
                    <p>{food.description}</p>
                    <button className="add-line" onClick={() => add(food)}>
                      <Plus size={14} /> Add to order
                    </button>
                  </div>
                </article>
              ))}
            </div>
            {!visibleFoods.length && (
              <div className="empty-state">
                <ChefHat size={30} />
                <h3>Nothing on the menu yet</h3>
                <p>Try another category or search.</p>
              </div>
            )}
          </section>
          <section className="promise">
            <span>
              <Clock3 size={18} /> Made fresh after you order
            </span>
            <span>
              <Leaf size={18} /> Good ingredients, always
            </span>
            <span>
              <ChefHat size={18} /> A kitchen full of heart
            </span>
          </section>
        </>
      )}

      {view === "cart" && (
        <main className="page-wrap">
          <button className="back-link" onClick={() => setView("menu")}>
            ← Back to menu
          </button>
          <div className="page-title">
            <div className="eyebrow">YOUR LITTLE FEAST</div>
            <h1>
              Your <em>bag.</em>
            </h1>
          </div>
          <div className="cart-layout">
            <section className="cart-list">
              {cart.length ? (
                cart.map((item) => (
                  <div className="cart-row" key={item.id}>
                    <img src={item.image_url || fallbackFoods[0].image_url} />
                    <div className="cart-desc">
                      <h3>{item.name}</h3>
                      <span>{money(item.price)} each</span>
                    </div>
                    <div className="quantity">
                      <button
                        onClick={() => changeQty(item, item.quantity - 1)}
                      >
                        <Minus size={14} />
                      </button>
                      <b>{item.quantity}</b>
                      <button
                        onClick={() => changeQty(item, item.quantity + 1)}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <strong>{money(item.price * item.quantity)}</strong>
                    <button
                      className="remove"
                      onClick={() => changeQty(item, 0)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <ShoppingBag size={30} />
                  <h3>Your bag is taking a breather</h3>
                  <p>Find something lovely from our menu.</p>
                  <button
                    className="primary-button"
                    onClick={() => setView("menu")}
                  >
                    Browse menu <ArrowRight size={15} />
                  </button>
                </div>
              )}
            </section>
            {cart.length > 0 && (
              <aside className="summary-card">
                <h3>Order summary</h3>
                <div>
                  <span>Subtotal</span>
                  <b>{money(total)}</b>
                </div>
                <div>
                  <span>Delivery</span>
                  <b>Free</b>
                </div>
                <div className="summary-total">
                  <span>Total</span>
                  <b>{money(total)}</b>
                </div>
                <label className="select-label">
                  Payment method
                  <select
                    value={checkoutMethod}
                    onChange={(e) => setCheckoutMethod(e.target.value)}
                  >
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="mobile_banking">Mobile Banking</option>
                  </select>
                </label>
                <button
                  className="primary-button full"
                  disabled={busy}
                  onClick={checkout}
                >
                  {busy ? "Placing order..." : "Place order"}{" "}
                  <ArrowRight size={16} />
                </button>
                <small className="secure-note">
                  Your total is confirmed securely at checkout.
                </small>
              </aside>
            )}
          </div>
        </main>
      )}

      {view === "orders" && (
        <main className="page-wrap">
          <button className="back-link" onClick={() => setView("menu")}>
            ← Back to menu
          </button>
          <div className="page-title">
            <div className="eyebrow">FRESH FROM THE KITCHEN</div>
            <h1>
              Your <em>orders.</em>
            </h1>
          </div>
          {orders.length ? (
            <div className="orders-list">
              {orders.map((o) => (
                <article className="order-card" key={o.id}>
                  <div className="order-top">
                    <div>
                      <span className="order-number">{o.number}</span>
                      <small>{new Date(o.created_at).toLocaleString()}</small>
                    </div>
                    <span className={`status status-${o.status}`}>
                      {o.status}
                    </span>
                  </div>
                  <div className="order-items">
                    {o.items?.map((item, i) => (
                      <span key={i}>
                        {item.quantity} × {item.food_name}
                      </span>
                    ))}
                  </div>
                  <div className="order-bottom">
                    <span>
                      {o.payment_method?.replace("_", " ")} ·{" "}
                      {o.is_paid ? "Paid" : "Payment pending"}
                    </span>
                    <b>{money(o.total)}</b>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Clock3 size={30} />
              <h3>No orders just yet</h3>
              <p>Your next favorite meal is waiting.</p>
              <button
                className="primary-button"
                onClick={() => setView("menu")}
              >
                Explore menu <ArrowRight size={15} />
              </button>
            </div>
          )}
        </main>
      )}

      {view === "dashboard" && (
        <main className="page-wrap">
          <div className="page-title">
            <div className="eyebrow">YOUR RESTAURANT AT A GLANCE</div>
            <h1>
              Manager <em>dashboard.</em>
            </h1>
          </div>
          <div className="stats-grid">
            {[
              ["Menu items", dashboard?.food_items ?? "—"],
              ["Categories", dashboard?.categories ?? "—"],
              ["Customers", dashboard?.customers ?? "—"],
              ["All orders", dashboard?.orders ?? "—"],
              ["Today's orders", dashboard?.today_orders ?? "—"],
              ["Completed sales", money(dashboard?.sales)],
            ].map(([label, value]) => (
              <div className="stat-card" key={label}>
                <span>{label}</span>
                <b>{value}</b>
              </div>
            ))}
          </div>
          <div className="manager-panel">
            <div className="manager-heading">
              <h2>Recent orders</h2>
              <button className="text-link" onClick={loadOrders}>
                Refresh <ArrowRight size={14} />
              </button>
            </div>
            {(dashboard?.recent_orders || orders).length ? (
              (dashboard?.recent_orders || orders).map((o) => (
                <div className="manager-row" key={o.id}>
                  <span>
                    <b>{o.number}</b>
                    <small>{o.customer}</small>
                  </span>
                  <span className={`status status-${o.status}`}>
                    {o.status}
                  </span>
                  <b>{money(o.total)}</b>
                  <select
                    value={o.status}
                    onChange={async (e) => {
                      try {
                        await api.patch(`/orders/${o.id}/status/`, {
                          status: e.target.value,
                        });
                        await openDashboard();
                        notify("Order status updated");
                      } catch {
                        notify("Could not update order");
                      }
                    }}
                  >
                    {[
                      "pending",
                      "confirmed",
                      "preparing",
                      "ready",
                      "completed",
                      "cancelled",
                    ].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
              ))
            ) : (
              <p className="muted">No orders yet.</p>
            )}
          </div>
        </main>
      )}

      <footer>
        <div className="footer-brand">
          <span className="brand-mark">
            <UtensilsCrossed size={17} />
          </span>
          <b>
            gather<span className="amp">&</span>grain
          </b>
        </div>
        <span>Good food tastes better together.</span>
        <span>© 2026 Gather & Grain Kitchen</span>
      </footer>
      {toast && (
        <div className="toast">
          {toast}
          <button onClick={() => setToast("")}>
            <X size={14} />
          </button>
        </div>
      )}
      {modal && (
        <div className="modal-backdrop" onClick={() => setModal("")}>
          <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setModal("")}>
              <X size={18} />
            </button>
            <div className="brand-mark large">
              <UtensilsCrossed size={21} />
            </div>
            <div className="eyebrow">PULL UP A CHAIR</div>
            <h2>
              {modal === "register" ? "Join our table." : "Welcome back."}
            </h2>
            <p>
              {modal === "register"
                ? "Create an account to order your favorites."
                : "Log in to continue your order."}
            </p>
            <form onSubmit={authenticate}>
              <label>
                Username
                <input
                  autoFocus
                  value={login.username}
                  onChange={(e) =>
                    setLogin({ ...login, username: e.target.value })
                  }
                  required
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  minLength={8}
                  value={login.password}
                  onChange={(e) =>
                    setLogin({ ...login, password: e.target.value })
                  }
                  required
                />
              </label>
              <button className="primary-button full" disabled={busy}>
                {busy
                  ? "One moment..."
                  : modal === "register"
                    ? "Create account"
                    : "Log in"}{" "}
                <ArrowRight size={15} />
              </button>
            </form>
            <div className="auth-switch">
              {modal === "register"
                ? "Already at the table?"
                : "New around here?"}{" "}
              <button
                onClick={() =>
                  setModal(modal === "register" ? "login" : "register")
                }
              >
                {modal === "register" ? "Log in" : "Create an account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

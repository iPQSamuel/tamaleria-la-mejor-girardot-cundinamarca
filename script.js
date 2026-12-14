const WHATSAPP_PHONE = "573114221860"; // Reemplaza con tu número real (código de país + número, sin + ni espacios)
const ADMIN_EMAIL = "admin@tamales.com"; // Solo para prueba local; en nube valida el rol desde tu base de datos

const TAMALES = [
  {
    id: "tamal-clasico",
    tag: "Clásico",
    name: "Tamal Clásico",
    description: "Masa de maíz sazonada, cerdo, pollo, papa, zanahoria y arveja en hoja de plátano.",
    price: 15000,
    image: "img/clasico.jpg"
  },
  {
    id: "tamal-suave",
    tag: "Suave",
    name: "Tamal Suave",
    description: "Textura tierna, pollo y condimentos suaves con toque tradicional de la casa.",
    price: 15000,
    image: "img/suave.jpg"
  },
  {
    id: "tamal-vegetariano",
    tag: "Vegetariano",
    name: "Tamal Vegetariano",
    description: "Papa criolla, maíz, zanahoria, habichuela, champiñones y recaudo sin carne.",
    price: 14000,
    image: "img/vegetariano.jpg"
  }
];

const GASEOSAS = [
  {
    id: "cocacola-personal",
    tag: "Personal",
    name: "Coca-Cola Personal",
    description: "Gaseosa Coca-Cola fría en presentación personal.",
    price: 3000,
    image: "img/cocacola-personal.jpg"
  },
  {
    id: "gaseosa-1-5",
    tag: "1.5 Litros",
    name: "Gaseosa 1.5 Litros",
    description: "Gaseosa grande de 1.5 L ideal para compartir en mesa.",
    price: 7500,
    image: "img/gaseosa-1-5.jpg"
  },
  {
    id: "kolasol-personal",
    tag: "Personal",
    name: "Kola Sol Personal",
    description: "Gaseosa Kola Sol bien fría en tamaño personal.",
    price: 2800,
    image: "img/kolasol-personal.jpg"
  },
  {
    id: "kolasol-1l",
    tag: "1 Litro",
    name: "Kola Sol 1 Litro",
    description: "Gaseosa Kola Sol de 1 litro para acompañar tus tamales.",
    price: 5500,
    image: "img/kolasol-1l.jpg"
  },
  {
    id: "kolasol-2l",
    tag: "2 Litros",
    name: "Kola Sol 2 Litros",
    description: "Gaseosa Kola Sol familiar de 2 litros.",
    price: 8500,
    image: "img/kolasol-2l.jpg"
  }
];

const ALL_PRODUCTS = [...TAMALES, ...GASEOSAS];

const STORAGE_KEYS = {
  cart: "tamales_cart_v5",
  orders: "tamales_orders_v5",
  users: "tamales_users_v5",
  session: "tamales_session_v5"
};

let cart = loadJSON(STORAGE_KEYS.cart, []);
let orders = loadJSON(STORAGE_KEYS.orders, []);
let users = loadJSON(STORAGE_KEYS.users, []);
let session = loadJSON(STORAGE_KEYS.session, null);

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function formatCOP(value) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0
  }).format(value);
}

function createProductCardHTML(item) {
  return `
    <article class="card">
      <div>
        <img
          src="${item.image}"
          alt="${item.name}"
          class="card-img"
          onerror="this.style.display='none'"
        />
        <div style="margin-top: 10px;">
          <span class="card-tag">${item.tag}</span>
          <h4>${item.name}</h4>
          <p>${item.description}</p>
        </div>
      </div>
      <div class="card-footer">
        <span class="price">${formatCOP(item.price)}</span>
        <button type="button" class="btn btn-primary" onclick="addToCart('${item.id}')">
          Agregar
        </button>
      </div>
    </article>
  `;
}

function renderCatalog() {
  const tamalesGrid = document.getElementById("catalog-grid");
  const drinksGrid = document.getElementById("drinks-grid");

  if (tamalesGrid) {
    tamalesGrid.innerHTML = TAMALES.map(createProductCardHTML).join("");
  }
  if (drinksGrid) {
    drinksGrid.innerHTML = GASEOSAS.map(createProductCardHTML).join("");
  }
}

function triggerBasketPop() {
  const btn = document.getElementById("floating-basket-btn");
  if (!btn) return;
  btn.classList.remove("pop");
  void btn.offsetWidth; // Reinicia la animación si agregan rápido
  btn.classList.add("pop");
}

function addToCart(productId) {
  const found = cart.find((item) => item.id === productId);
  if (found) {
    found.qty += 1;
  } else {
    const product = ALL_PRODUCTS.find((p) => p.id === productId);
    if (!product) return;
    cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
  }
  saveJSON(STORAGE_KEYS.cart, cart);
  renderCart();
  triggerBasketPop();
}

function changeQty(productId, delta) {
  const idx = cart.findIndex((item) => item.id === productId);
  if (idx === -1) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) {
    cart.splice(idx, 1);
  }
  saveJSON(STORAGE_KEYS.cart, cart);
  renderCart();
}

function renderCart() {
  const drawerList = document.getElementById("basket-drawer-items");
  const checkoutSummary = document.getElementById("checkout-summary");
  const floatingCountEl = document.getElementById("floating-basket-count");
  const totalEl = document.getElementById("checkout-total");
  const drawerTotalEl = document.getElementById("basket-drawer-total");

  const totalUnits = cart.reduce((acc, item) => acc + item.qty, 0);
  const totalAmount = cart.reduce((acc, item) => acc + item.qty * item.price, 0);

  if (floatingCountEl) floatingCountEl.textContent = totalUnits;
  if (totalEl) totalEl.textContent = formatCOP(totalAmount);
  if (drawerTotalEl) drawerTotalEl.textContent = formatCOP(totalAmount);

  if (cart.length === 0) {
    const emptyMsg = `<p style="color: var(--muted);">Tu canasta está vacía. Agrega tamales o gaseosas.</p>`;
    if (drawerList) drawerList.innerHTML = emptyMsg;
    if (checkoutSummary) checkoutSummary.innerHTML = emptyMsg;
    return;
  }

  if (drawerList) {
    drawerList.innerHTML = cart
      .map(
        (item) => `
          <div class="basket-row">
            <div>
              <strong>${item.qty}x ${item.name}</strong>
              <small style="display:block; color:var(--muted);">Valor unitario: ${formatCOP(item.price)}</small>
            </div>
            <div class="basket-row-price">
              <strong>${formatCOP(item.qty * item.price)}</strong>
              <div class="qty-controls" style="justify-content:flex-end; margin-top:4px;">
                <button type="button" class="qty-btn" onclick="changeQty('${item.id}', -1)">-</button>
                <span>${item.qty}</span>
                <button type="button" class="qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
              </div>
            </div>
          </div>
        `
      )
      .join("");
  }

  if (checkoutSummary) {
    checkoutSummary.innerHTML = cart
      .map(
        (item) => `
          <div class="checkout-summary-row">
            <span>${item.qty}x ${item.name} (${formatCOP(item.price)} c/u)</span>
            <strong>${formatCOP(item.qty * item.price)}</strong>
          </div>
        `
      )
      .join("");
  }
}

function openCheckoutSection() {
  const tamalesSection = document.getElementById("tamales-section");
  const drinksSection = document.getElementById("drinks-section");
  const heroSection = document.querySelector(".hero");
  const paySection = document.getElementById("pay-order-section");

  if (heroSection) heroSection.classList.add("hidden");
  if (tamalesSection) tamalesSection.classList.add("hidden");
  if (drinksSection) drinksSection.classList.add("hidden");
  if (paySection) paySection.classList.remove("hidden");

  document.body.classList.add("checkout-dark-mode");
  renderCart();
}

function showCatalogSections() {
  const tamalesSection = document.getElementById("tamales-section");
  const drinksSection = document.getElementById("drinks-section");
  const heroSection = document.querySelector(".hero");
  const paySection = document.getElementById("pay-order-section");

  if (heroSection) heroSection.classList.remove("hidden");
  if (tamalesSection) tamalesSection.classList.remove("hidden");
  if (drinksSection) drinksSection.classList.remove("hidden");
  if (paySection) paySection.classList.add("hidden");

  document.body.classList.remove("checkout-dark-mode");
}

function handleCheckoutSubmit(event) {
  event.preventDefault();
  if (cart.length === 0) {
    alert("Agrega al menos un producto antes de enviar el pedido.");
    return;
  }

  const customerName = document.getElementById("customer-name").value.trim();
  const customerPhone = document.getElementById("customer-phone").value.trim();
  const customerAddress = document.getElementById("customer-address").value.trim();
  const customerNotes = document.getElementById("customer-notes").value.trim();
  const totalAmount = cart.reduce((acc, item) => acc + item.qty * item.price, 0);

  const order = {
    id: "PED-" + Date.now().toString().slice(-5),
    date: new Date().toLocaleString("es-CO"),
    customerName,
    customerPhone,
    customerAddress,
    customerNotes,
    items: cart.map((i) => ({ ...i })),
    total: totalAmount,
    status: "Enviado por WhatsApp"
  };

  orders.unshift(order);
  saveJSON(STORAGE_KEYS.orders, orders);

  const lines = [
    `Hola, quiero hacer un pedido (${order.id}):`,
    ...cart.map((i) => `- ${i.qty}x ${i.name} (${formatCOP(i.qty * i.price)})`),
    `Total: ${formatCOP(totalAmount)}`,
    `Cliente: ${customerName}`,
    `Tel: ${customerPhone}`,
    `Entrega: ${customerAddress}`
  ];
  if (customerNotes) {
    lines.push(`Notas: ${customerNotes}`);
  }

  const waUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(lines.join("\n"))}`;

  cart = [];
  saveJSON(STORAGE_KEYS.cart, cart);
  renderCart();
  renderAdmin();
  showCatalogSections();
  event.target.reset();

  window.open(waUrl, "_blank", "noopener,noreferrer");
}

function updateSessionUI() {
  const adminLabel = document.getElementById("admin-user-label");
  if (adminLabel && session && session.role === "admin") {
    adminLabel.textContent = `Sesión iniciada como ${session.email}`;
  }
}

function renderAdmin() {
  const countEl = document.getElementById("stat-orders-count");
  const unitsEl = document.getElementById("stat-units-sold");
  const revenueEl = document.getElementById("stat-revenue");
  const tbody = document.getElementById("admin-orders-body");

  const totalUnits = orders.reduce(
    (sum, ord) => sum + ord.items.reduce((s, i) => s + i.qty, 0),
    0
  );
  const totalRevenue = orders.reduce((sum, ord) => sum + ord.total, 0);

  countEl.textContent = orders.length;
  unitsEl.textContent = totalUnits;
  revenueEl.textContent = formatCOP(totalRevenue);

  if (orders.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5">Todavía no hay pedidos registrados.</td></tr>`;
    return;
  }

  tbody.innerHTML = orders
    .map((ord, index) => {
      const detail = ord.items.map((i) => `${i.qty}x ${i.name}`).join(", ");
      return `
        <tr>
          <td>${ord.date}</td>
          <td><strong>${ord.customerName}</strong><br /><small>${ord.customerPhone}</small></td>
          <td>${detail}</td>
          <td>${formatCOP(ord.total)}</td>
          <td>
            <select onchange="updateOrderStatus(${index}, this.value)">
              <option value="Enviado por WhatsApp" ${ord.status === "Enviado por WhatsApp" ? "selected" : ""}>Enviado por WhatsApp</option>
              <option value="En preparación" ${ord.status === "En preparación" ? "selected" : ""}>En preparación</option>
              <option value="Entregado" ${ord.status === "Entregado" ? "selected" : ""}>Entregado</option>
            </select>
          </td>
        </tr>
      `;
    })
    .join("");
}

function updateOrderStatus(index, newStatus) {
  if (!orders[index]) return;
  orders[index].status = newStatus;
  saveJSON(STORAGE_KEYS.orders, orders);
}

function switchView(viewName) {
  const storeView = document.getElementById("store-view");
  const adminView = document.getElementById("admin-view");

  if (viewName === "admin") {
    if (!session || session.role !== "admin") {
      document.getElementById("auth-dialog").showModal();
      return;
    }
    storeView.classList.add("hidden");
    adminView.classList.remove("hidden");
    renderAdmin();
  } else {
    adminView.classList.add("hidden");
    storeView.classList.remove("hidden");
  }
}

function checkAdminUrlTrigger() {
  const params = new URLSearchParams(window.location.search);
  const isAdminParam = params.get("admin") === "1" || window.location.hash === "#admin";
  if (isAdminParam) {
    switchView("admin");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderCatalog();
  renderCart();
  updateSessionUI();
  renderAdmin();
  checkAdminUrlTrigger();

  window.addEventListener("hashchange", checkAdminUrlTrigger);

  document.getElementById("whatsapp-form").addEventListener("submit", handleCheckoutSubmit);
  document.getElementById("btn-back-catalog").addEventListener("click", showCatalogSections);
  document.getElementById("btn-back-store").addEventListener("click", () => {
    history.replaceState(null, "", window.location.pathname);
    switchView("store");
  });

  const basketDrawer = document.getElementById("basket-drawer");
  const floatingBasketBtn = document.getElementById("floating-basket-btn");
  const closeBasketBtn = document.getElementById("close-basket-btn");
  const payOrderBtn = document.getElementById("btn-pay-order");

  if (floatingBasketBtn && basketDrawer) {
    floatingBasketBtn.addEventListener("click", () => {
      basketDrawer.classList.toggle("hidden");
    });
  }

  if (closeBasketBtn && basketDrawer) {
    closeBasketBtn.addEventListener("click", () => {
      basketDrawer.classList.add("hidden");
    });
  }

  if (payOrderBtn) {
    payOrderBtn.addEventListener("click", () => {
      if (cart.length === 0) {
        alert("Primero selecciona al menos un producto en la canasta.");
        return;
      }
      switchView("store");
      if (basketDrawer) basketDrawer.classList.add("hidden");
      openCheckoutSection();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  const dialog = document.getElementById("auth-dialog");
  document.getElementById("btn-close-modal").addEventListener("click", () => {
    dialog.close();
    history.replaceState(null, "", window.location.pathname);
  });

  document.getElementById("auth-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("auth-name").value.trim() || "Administrador";
    const email = document.getElementById("auth-email").value.trim().toLowerCase();

    if (email !== ADMIN_EMAIL) {
      alert("Este acceso es exclusivo para la cuenta de administrador.");
      return;
    }

    session = { name, email, role: "admin" };
    saveJSON(STORAGE_KEYS.session, session);
    updateSessionUI();
    dialog.close();
    switchView("admin");
  });

  document.getElementById("btn-logout").addEventListener("click", () => {
    session = null;
    localStorage.removeItem(STORAGE_KEYS.session);
    history.replaceState(null, "", window.location.pathname);
    updateSessionUI();
    switchView("store");
  });
});
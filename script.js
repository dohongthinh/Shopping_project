// ====== DATA ======
const products = [
  { id: 1, name: "Áo thun", price: 99000 },
  { id: 2, name: "Quần jeans", price: 299000 },
  { id: 3, name: "Giày sneaker", price: 499000 },
  { id: 4, name: "Balo", price: 199000 },
];

// cart: { [id]: {id, name, price, qty} }
const cart = {};

// ====== HELPERS ======
const fmt = (n) => n.toLocaleString("vi-VN") + "₫";

function calcSubtotal() {
  let s = 0;
  for (const id in cart) s += cart[id].price * cart[id].qty;
  return s;
}

function calcDiscount(subtotal) {
  const code = document.getElementById("coupon").value.trim().toUpperCase();
  let discount = 0;

  // SALE10 = 10% (max 50k)
  if (code === "SALE10") discount = Math.min(subtotal * 0.1, 50000);

  return discount;
}

function getShipping() {
  const code = document.getElementById("coupon").value.trim().toUpperCase();
  const shipSelect = Number(document.getElementById("ship").value);
  if (code === "FREESHIP") return 0;
  return shipSelect;
}

// ====== UI RENDER ======
function renderProducts() {
  document.getElementById("countProducts").textContent = products.length + " món";
  const wrap = document.getElementById("productList");
  wrap.innerHTML = "";

  products.forEach((p) => {
    const div = document.createElement("div");
    div.className = "item";
    div.innerHTML = `
      <div class="row">
        <div>
          <div><b>${p.name}</b></div>
          <div class="muted">${fmt(p.price)}</div>
        </div>
        <button data-add="${p.id}">Thêm</button>
      </div>
    `;
    wrap.appendChild(div);
  });

  // event delegation for add buttons
  wrap.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-add]");
    if (!btn) return;
    addToCart(Number(btn.dataset.add));
  });
}

function renderCart() {
  const list = document.getElementById("cartList");
  const ids = Object.keys(cart);

  if (ids.length === 0) {
    list.className = "muted";
    list.innerHTML = "Chưa có sản phẩm.";
  } else {
    list.className = "";
    list.innerHTML = "";
    ids.forEach((id) => {
      const it = cart[id];
      const div = document.createElement("div");
      div.className = "cart-item";
      div.innerHTML = `
        <div class="row">
          <div>
            <div><b>${it.name}</b></div>
            <div class="muted">${fmt(it.price)} / món</div>
          </div>
          <button data-remove="${it.id}">Xoá</button>
        </div>
        <div class="row" style="margin-top:8px;">
          <div class="qty">
            <button data-qty="${it.id}" data-delta="-1">-</button>
            <b>${it.qty}</b>
            <button data-qty="${it.id}" data-delta="1">+</button>
          </div>
          <div class="right"><b>${fmt(it.price * it.qty)}</b></div>
        </div>
      `;
      list.appendChild(div);
    });
  }

  // totals
  const subtotal = calcSubtotal();
  const vat = subtotal * 0.1;
  const discount = calcDiscount(subtotal);
  const shipping = getShipping();
  const grand = Math.max(0, subtotal + vat + shipping - discount);

  document.getElementById("subtotal").textContent = fmt(subtotal);
  document.getElementById("vat").textContent = fmt(vat);
  document.getElementById("discount").textContent = "-" + fmt(discount);
  document.getElementById("shipping").textContent = fmt(shipping);
  document.getElementById("grandTotal").textContent = fmt(grand);

  // message
  const code = document.getElementById("coupon").value.trim().toUpperCase();
  const msg = document.getElementById("msg");
  if (code === "") msg.textContent = "";
  else if (code === "SALE10") msg.textContent = "Áp dụng SALE10: giảm 10% (tối đa 50k).";
  else if (code === "FREESHIP") msg.textContent = "Áp dụng FREESHIP: miễn phí ship.";
  else msg.textContent = "Mã giảm giá không hợp lệ.";
}

// ====== ACTIONS ======
function addToCart(id) {
  const p = products.find((x) => x.id === id);
  if (!p) return;
  if (!cart[id]) cart[id] = { ...p, qty: 1 };
  else cart[id].qty += 1;
  renderCart();
}

function changeQty(id, delta) {
  if (!cart[id]) return;
  cart[id].qty += delta;
  if (cart[id].qty <= 0) delete cart[id];
  renderCart();
}

function removeItem(id) {
  delete cart[id];
  renderCart();
}

function clearCart() {
  for (const id in cart) delete cart[id];
  renderCart();
}

function checkout() {
  const ids = Object.keys(cart);
  if (ids.length === 0) {
    alert("Giỏ hàng đang trống!");
    return;
  }
  alert("Thanh toán thành công (demo)!\nTổng: " + document.getElementById("grandTotal").textContent);
  clearCart();
  document.getElementById("coupon").value = "";
  document.getElementById("ship").value = "0";
  renderCart();
}

// ====== EVENTS ======
document.getElementById("btnClear").addEventListener("click", clearCart);
document.getElementById("btnCheckout").addEventListener("click", checkout);

document.getElementById("ship").addEventListener("change", renderCart);
document.getElementById("coupon").addEventListener("input", renderCart);

// event delegation for cart buttons (remove / +/-)
document.getElementById("cartList").addEventListener("click", (e) => {
  const removeBtn = e.target.closest("button[data-remove]");
  if (removeBtn) {
    removeItem(Number(removeBtn.dataset.remove));
    return;
  }

  const qtyBtn = e.target.closest("button[data-qty]");
  if (qtyBtn) {
    const id = Number(qtyBtn.dataset.qty);
    const delta = Number(qtyBtn.dataset.delta);
    changeQty(id, delta);
  }
});

// init
renderProducts();
renderCart();

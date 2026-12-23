const STATUSES = [
  ["awaiting_payment", "Awaiting payment"],
  ["payment_received", "Payment received"],
  ["processing", "Processing"],
  ["shipped", "Shipped"],
  ["cancelled", "Cancelled"],
];

export function statusLabel(status) {
  return STATUSES.find(([value]) => value === status)?.[1] ?? status;
}

export function money(amount) {
  const formatted = Math.round(Number(amount) || 0)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `PKR ${formatted}`;
}

export function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function when(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function page({ title, active, body }) {
  const link = (href, label, key) =>
    `<a href="${href}" class="${active === key ? "is-active" : ""}">${label}</a>`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta http-equiv="Cache-Control" content="no-store" />
  <title>${esc(title)} · RAHZAR</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Outfit:wght@300;400;500&display=swap" rel="stylesheet" />
  <style>
    :root { color-scheme: dark; }
    * { box-sizing: border-box; }
    body { margin: 0; background: #080808; color: #f5f0e6; font-family: Outfit, sans-serif; }
    a { color: inherit; text-decoration: none; }
    header { display: flex; align-items: center; justify-content: space-between; gap: 24px; border-bottom: 1px solid rgba(200,169,106,.2); padding: 18px 28px; }
    .mark { font-family: "Cormorant Garamond", serif; letter-spacing: .32em; color: #c8a96a; font-size: 22px; }
    nav { display: flex; flex-wrap: wrap; gap: 18px; font-size: 12px; letter-spacing: .16em; text-transform: uppercase; color: rgba(245,240,230,.7); }
    nav a.is-active, nav a:hover { color: #c8a96a; }
    main { width: min(1280px, calc(100% - 32px)); margin: 0 auto; padding: 32px 0 64px; }
    h1 { font-family: "Cormorant Garamond", serif; font-weight: 500; font-size: 48px; margin: 0; }
    h2 { font-family: "Cormorant Garamond", serif; font-weight: 500; font-size: 32px; margin: 0; }
    .eyebrow { color: #c8a96a; letter-spacing: .28em; text-transform: uppercase; font-size: 11px; }
    .grid { display: grid; gap: 14px; grid-template-columns: repeat(4, 1fr); margin-top: 24px; }
    .card, .panel { border: 1px solid rgba(200,169,106,.2); background: #111; }
    .card { padding: 18px; }
    .card span { display: block; color: rgba(245,240,230,.55); font-size: 12px; letter-spacing: .14em; text-transform: uppercase; }
    .card strong { display: block; margin-top: 8px; font-family: "Cormorant Garamond", serif; font-size: 36px; font-weight: 500; }
    form.filters, form.stack { display: flex; flex-wrap: wrap; gap: 10px; margin: 22px 0; }
    input, select, textarea { background: #080808; color: #f5f0e6; border: 1px solid rgba(200,169,106,.25); padding: 12px 14px; font: inherit; }
    .catalogue input { width: 88px; padding: 8px; }
    .catalogue label { display: block; margin-bottom: 4px; color: rgba(245,240,230,.45); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; }
    .fields { display: grid; gap: 14px; margin-top: 22px; }
    .fields label { display: block; margin-bottom: 6px; color: rgba(245,240,230,.6); font-size: 11px; letter-spacing: .14em; text-transform: uppercase; }
    .fields input { width: min(520px, 100%); }
    .fields label.check { display: flex; align-items: center; gap: 10px; text-transform: none; letter-spacing: 0; font-size: 14px; color: #f5f0e6; }
    .fields label.check input { width: auto; }
    .saved { color: #c8a96a; }
    textarea { width: 100%; min-height: 90px; }
    button, .button { background: #c8a96a; color: #080808; border: 0; padding: 12px 18px; letter-spacing: .14em; text-transform: uppercase; font-size: 11px; cursor: pointer; display: inline-block; }
    button.danger { background: transparent; color: #e8a4a4; border: 1px solid rgba(232,164,164,.45); }
    button.danger:hover { border-color: #e8a4a4; color: #fff; }
    .toolbar { display: flex; flex-wrap: wrap; gap: 10px; margin: 18px 0 8px; }
    .line-grid { display: grid; gap: 10px; margin-top: 12px; }
    .line-row { display: grid; grid-template-columns: 1.4fr .7fr .5fr .6fr 1fr; gap: 8px; align-items: end; }
    .line-row input, .line-row select { width: 100%; }
    @media (max-width: 900px) { .line-row { grid-template-columns: 1fr 1fr; } }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: 14px 12px; border-bottom: 1px solid rgba(200,169,106,.15); vertical-align: top; font-size: 14px; }
    th { color: rgba(245,240,230,.5); font-size: 11px; letter-spacing: .16em; text-transform: uppercase; font-weight: 500; }
    tr:hover td { background: rgba(200,169,106,.04); }
    .pill { display: inline-block; border: 1px solid rgba(200,169,106,.4); color: #c8a96a; padding: 4px 8px; font-size: 11px; letter-spacing: .12em; text-transform: uppercase; }
    .split { display: grid; grid-template-columns: 1.2fr .8fr; gap: 18px; margin-top: 22px; }
    .panel { padding: 20px; }
    .muted { color: rgba(245,240,230,.65); line-height: 1.7; }
    .error { color: #ff8f8f; }
    .login { width: min(420px, calc(100% - 32px)); margin: 12vh auto; }
    @media (max-width: 800px) {
      .grid, .split { grid-template-columns: 1fr; }
      header { align-items: flex-start; flex-direction: column; }
      h1 { font-size: 38px; }
      table { display: block; overflow-x: auto; }
    }
  </style>
</head>
<body>
  <header>
    <a class="mark" href="/admin">RAHZAR</a>
    <nav>
      ${link("/admin", "Overview", "overview")}
      ${link("/admin/orders", "Orders", "orders")}
      ${link("/admin/customers", "Customers", "customers")}
      ${link("/admin/products", "Catalogue", "products")}
      ${link("/admin/website", "Website", "website")}
      <form method="post" action="/admin/logout" style="display:inline"><button type="submit">Sign out</button></form>
    </nav>
  </header>
  <main>${body}</main>
</body>
</html>`;
}

export function loginPage(error) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Sign in · RAHZAR</title>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500&family=Outfit:wght@400&display=swap" rel="stylesheet" />
  <style>
    body { margin: 0; background: #080808; color: #f5f0e6; font-family: Outfit, sans-serif; }
    .login { width: min(420px, calc(100% - 32px)); margin: 14vh auto; border: 1px solid rgba(200,169,106,.25); padding: 32px; background: #111; }
    .mark { font-family: "Cormorant Garamond", serif; letter-spacing: .32em; color: #c8a96a; }
    h1 { font-family: "Cormorant Garamond", serif; font-weight: 500; font-size: 42px; }
    input { width: 100%; background: #080808; color: #f5f0e6; border: 1px solid rgba(200,169,106,.25); padding: 12px 14px; font: inherit; }
    button { margin-top: 14px; width: 100%; background: #c8a96a; color: #080808; border: 0; padding: 12px; letter-spacing: .14em; text-transform: uppercase; }
    .error { color: #ff8f8f; }
  </style>
</head>
<body>
  <form class="login" method="post" action="/admin/login">
    <p class="mark">RAHZAR</p>
    <h1>Admin</h1>
    <p>Sign in to see orders and customers.</p>
    ${error ? `<p class="error">${esc(error)}</p>` : ""}
    <input type="password" name="password" placeholder="Password" autofocus required />
    <button type="submit">Enter</button>
  </form>
</body>
</html>`;
}

export function overviewPage(stats, recent) {
  const cards = [
    ["Orders", stats.orders],
    ["Awaiting payment", stats.awaiting],
    ["Payment received", stats.paid],
    ["Shipped", stats.shipped],
  ]
    .map(([label, value]) => `<article class="card"><span>${label}</span><strong>${value}</strong></article>`)
    .join("");
  return page({
    title: "Overview",
    active: "overview",
    body: `
      <p class="eyebrow">House desk</p>
      <h1>Orders</h1>
      <div class="grid">${cards}</div>
      <h2 style="margin-top:36px">Latest</h2>
      ${orderTable(recent)}
    `,
  });
}

export function ordersPage(orders, query, status) {
  const options = [["", "All statuses"], ...STATUSES]
    .map(
      ([value, label]) =>
        `<option value="${value}" ${value === status ? "selected" : ""}>${label}</option>`,
    )
    .join("");
  return page({
    title: "Orders",
    active: "orders",
    body: `
      <p class="eyebrow">Find a customer</p>
      <h1>Orders</h1>
      <div class="toolbar"><a class="button" href="/admin/orders/new">Add order</a></div>
      <form class="filters" method="get" action="/admin/orders">
        <input name="q" value="${esc(query)}" placeholder="Name, phone, city, or order number" />
        <select name="status">${options}</select>
        <button type="submit">Search</button>
      </form>
      ${orderTable(orders)}
    `,
  });
}

function orderTable(orders) {
  if (orders.length === 0) {
    return `<p class="muted">No orders match.</p>`;
  }
  const rows = orders
    .map(
      (order) => `<tr>
        <td><a href="/admin/orders/${esc(order.reference)}">${esc(order.reference)}</a></td>
        <td>${esc(order.full_name)}<br><span class="muted">${esc(order.mobile)}</span></td>
        <td>${esc(order.city)}</td>
        <td>${money(order.total)}</td>
        <td><span class="pill">${esc(statusLabel(order.status))}</span></td>
        <td>${esc(when(order.created_at))}</td>
      </tr>`,
    )
    .join("");
  return `<table>
    <thead><tr><th>Order</th><th>Customer</th><th>City</th><th>Total</th><th>Status</th><th>Received</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
}

export function orderPage(order, items) {
  const options = STATUSES.map(
    ([value, label]) =>
      `<option value="${value}" ${value === order.status ? "selected" : ""}>${label}</option>`,
  ).join("");
  const lines = items
    .map(
      (item) => `<tr>
        <td>${esc(item.name)}<br><span class="muted">${esc(item.brand)} · ${esc(item.size)} × ${item.quantity}</span></td>
        <td>${money(item.line_total)}</td>
      </tr>`,
    )
    .join("");
  return page({
    title: order.reference,
    active: "orders",
    body: `
      <p class="eyebrow">${esc(when(order.created_at))}</p>
      <h1>${esc(order.reference)}</h1>
      <div class="split">
        <section class="panel">
          <h2>Customer</h2>
          <p class="muted">
            ${esc(order.full_name)}<br>
            Mobile ${esc(order.mobile)}<br>
            WhatsApp ${esc(order.whatsapp)}<br>
            ${esc(order.address)}<br>
            ${esc(order.city)}
            ${order.notes ? `<br>Note: ${esc(order.notes)}` : ""}
          </p>
          <table>
            <tbody>${lines}</tbody>
          </table>
          <p class="muted">Subtotal ${money(order.subtotal)} · Delivery ${money(order.delivery)}</p>
          <p>Total ${money(order.total)}</p>
        </section>
        <section class="panel">
          <h2>Desk</h2>
          <form class="stack" method="post" action="/admin/orders/${esc(order.reference)}">
            <select name="status">${options}</select>
            <textarea name="admin_note" placeholder="Internal note">${esc(order.admin_note)}</textarea>
            <button type="submit">Save</button>
          </form>
        </section>
      </div>
    `,
  });
}

export function customersPage(customers) {
  const rows =
    customers.length === 0
      ? `<p class="muted">No customers yet.</p>`
      : `<table>
          <thead><tr><th>Name</th><th>Mobile</th><th>WhatsApp</th><th>City</th><th>Orders</th><th>Last order</th><th></th></tr></thead>
          <tbody>
            ${customers
              .map(
                (customer) => `<tr>
                  <td><a href="/admin/orders?q=${encodeURIComponent(customer.mobile)}">${esc(customer.full_name)}</a></td>
                  <td>${esc(customer.mobile)}</td>
                  <td>${esc(customer.whatsapp)}</td>
                  <td>${esc(customer.city)}</td>
                  <td>${customer.orders}</td>
                  <td>${esc(when(customer.last_order))}</td>
                  <td>${customer.desk && customer.customer_id ? `<a href="/admin/orders/new?customer_id=${customer.customer_id}">New order</a>` : ""}</td>
                </tr>`,
              )
              .join("")}
          </tbody>
        </table>`;
  return page({
    title: "Customers",
    active: "customers",
    body: `
      <p class="eyebrow">People who ordered</p>
      <h1>Customers</h1>
      <div class="toolbar"><a class="button" href="/admin/customers/new">Add customer</a></div>
      ${rows}`,
  });
}

export function newCustomerPage(error) {
  return page({
    title: "Add customer",
    active: "customers",
    body: `
      <p class="eyebrow">Desk</p>
      <h1>Add customer</h1>
      <p class="muted">Save someone you may place an order for later (WhatsApp orders, walk-ins).</p>
      ${error ? `<p class="error">${esc(error)}</p>` : ""}
      <form class="fields" method="post" action="/admin/customers/new">
        <label>Full name<input name="full_name" required /></label>
        <label>Mobile<input name="mobile" required /></label>
        <label>WhatsApp<input name="whatsapp" placeholder="Same as mobile if empty" /></label>
        <label>Address<input name="address" /></label>
        <label>City<input name="city" /></label>
        <label>Notes<textarea name="notes"></textarea></label>
        <button type="submit">Save customer</button>
      </form>
    `,
  });
}

function productOptions(products) {
  const items = products
    .map(
      (product) =>
        `<option value="${esc(product.id)}">${esc(product.brand)} · ${esc(product.name)}</option>`,
    )
    .join("");
  return `<option value="">—</option>${items}<option value="custom">Custom line</option>`;
}

function orderLineRow(index, products) {
  const sizes = ["5ml", "10ml", "15ml", "100ml"]
    .map((size) => `<option value="${size}">${size}</option>`)
    .join("");
  return `<div class="line-row">
    <label>Decant<select name="line_${index}_product">${productOptions(products)}</select></label>
    <label>Size<select name="line_${index}_size">${sizes}</select></label>
    <label>Qty<input name="line_${index}_qty" inputmode="numeric" placeholder="0" /></label>
    <label>Custom PKR<input name="line_${index}_price" inputmode="numeric" placeholder="If custom" /></label>
    <label>Custom name<input name="line_${index}_name" placeholder="If custom" /><input name="line_${index}_brand" placeholder="Brand" style="margin-top:6px;width:100%" /></label>
  </div>`;
}

export function newOrderPage(products, customers, deliveryCharge, error) {
  const statusOptions = STATUSES.map(
    ([value, label]) => `<option value="${value}">${label}</option>`,
  ).join("");
  const customerOptions = [
    `<option value="">Type customer below</option>`,
    ...customers.map(
      (customer) =>
        `<option value="${customer.id}">${esc(customer.full_name)} · ${esc(customer.mobile)}</option>`,
    ),
  ].join("");
  const lines = Array.from({ length: 6 }, (_, index) => orderLineRow(index, products)).join("");
  return page({
    title: "Add order",
    active: "orders",
    body: `
      <p class="eyebrow">Desk</p>
      <h1>Add order</h1>
      <p class="muted">Manual orders from WhatsApp or the counter. Catalogue lines use current admin prices.</p>
      ${error ? `<p class="error">${esc(error)}</p>` : ""}
      <form class="fields" method="post" action="/admin/orders/new">
        <h2>Customer</h2>
        <label>Saved customer<select name="customer_id">${customerOptions}</select></label>
        <label>Full name<input name="full_name" /></label>
        <label>Mobile<input name="mobile" /></label>
        <label>WhatsApp<input name="whatsapp" /></label>
        <label>Address<input name="address" /></label>
        <label>City<input name="city" /></label>
        <label>Customer note<textarea name="notes"></textarea></label>
        <h2>Decants</h2>
        <div class="line-grid">${lines}</div>
        <h2>Desk</h2>
        <label>Status<select name="status">${statusOptions}</select></label>
        <label>Delivery (PKR)<input name="delivery" value="${esc(deliveryCharge)}" inputmode="numeric" /></label>
        <label>Internal note<textarea name="admin_note"></textarea></label>
        <button type="submit">Create order</button>
      </form>
    `,
  });
}

function decantFields(product, { title, action, method = "post" }) {
  const audience = product?.category ?? "Unisex";
  const field = (name, label, value = "") =>
    `<label>${label}<input name="${name}" value="${esc(value)}" /></label>`;
  return `
    <form class="fields" method="${method}" action="${action}">
      ${field("brand", "Brand", product?.brand)}
      ${field("name", "Decant name", product?.name)}
      ${product?.id ? `<input type="hidden" name="id" value="${esc(product.id)}" />` : field("id", "URL id (optional)", "")}
      <label>Collection
        <select name="category">
          <option value="Men" ${audience === "Men" ? "selected" : ""}>Men</option>
          <option value="Women" ${audience === "Women" ? "selected" : ""}>Women</option>
          <option value="Unisex" ${audience === "Unisex" ? "selected" : ""}>Unisex</option>
        </select>
      </label>
      ${field("description", "Description", product?.description)}
      <h2>Sizes</h2>
      <div class="grid" style="grid-template-columns:repeat(4,1fr)">
        ${field("price_5", "5 ml price", product?.price_5 ?? 0)}
        ${field("stock_5", "5 ml stock", product?.stock_5 ?? 0)}
        ${field("price_10", "10 ml price", product?.price_10 ?? 0)}
        ${field("stock_10", "10 ml stock", product?.stock_10 ?? 0)}
        ${field("price_15", "15 ml price", product?.price_15 ?? 0)}
        ${field("stock_15", "15 ml stock", product?.stock_15 ?? 0)}
        ${field("price_100", "100 ml price", product?.price_100 ?? 0)}
        ${field("stock_100", "100 ml stock", product?.stock_100 ?? 0)}
      </div>
      <label>Shop
        <select name="active">
          <option value="1" ${product?.active !== 0 ? "selected" : ""}>Shown</option>
          <option value="0" ${product?.active === 0 ? "selected" : ""}>Hidden</option>
        </select>
      </label>
      <button type="submit">${product?.id ? "Save decant" : "Add decant"}</button>
    </form>`;
}

export function newProductPage(error) {
  return page({
    title: "Add decant",
    active: "products",
    body: `
      <p class="eyebrow">Catalogue</p>
      <h1>Add decant</h1>
      <p class="muted">New fragrances appear on the shop after save (visitors refresh the page).</p>
      ${error ? `<p class="error">${esc(error)}</p>` : ""}
      ${decantFields(null, { action: "/admin/products/new" })}
    `,
  });
}

function sizeCell(product, ml) {
  return `<td>
    <label for="${product.id}-price-${ml}">${ml} ml price</label>
    <input id="${product.id}-price-${ml}" name="price_${ml}" value="${product[`price_${ml}`]}" inputmode="numeric" />
    <label for="${product.id}-stock-${ml}">${ml} ml stock</label>
    <input id="${product.id}-stock-${ml}" name="stock_${ml}" value="${product[`stock_${ml}`]}" inputmode="numeric" />
  </td>`;
}

export function productsPage(
  products,
  saved,
  deliveryCharge = 300,
  freeDeliveryMinSubtotal = 5000,
  error = "",
  freeDeliveryReturning = false,
) {
  const rows = products
    .filter((product) => product?.id)
    .map(
      (product) => `<tr>
        <td>${esc(product.name)}<br><span class="muted">${esc(product.brand)} · ${esc(product.category)}</span></td>
        <td colspan="5">
          <form method="post" action="/admin/catalogue/${encodeURIComponent(product.id)}">
            <input type="hidden" name="brand" value="${esc(product.brand)}" />
            <input type="hidden" name="name" value="${esc(product.name)}" />
            <input type="hidden" name="category" value="${esc(product.category)}" />
            <table>
              <thead>
                <tr>
                  <th>5 ml</th>
                  <th>10 ml</th>
                  <th>15 ml</th>
                  <th>100 ml</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  ${sizeCell(product, 5)}
                  ${sizeCell(product, 10)}
                  ${sizeCell(product, 15)}
                  ${sizeCell(product, 100)}
                  <td>
                    <label for="${product.id}-active">Shop</label>
                    <select id="${product.id}-active" name="active">
                      <option value="1" ${product.active ? "selected" : ""}>Shown</option>
                      <option value="0" ${product.active ? "" : "selected"}>Hidden</option>
                    </select>
                    <button type="submit" name="save_catalogue" value="1">Save prices</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </form>
          <form
            method="post"
            action="/admin/catalogue/${encodeURIComponent(product.id)}/delete"
            style="margin-top:10px"
            onsubmit="return confirm('Remove this decant from the catalogue? This cannot be undone.');"
          >
            <button type="submit" class="danger">Delete decant</button>
          </form>
        </td>
      </tr>`,
    )
    .join("");
  return page({
    title: "Catalogue",
    active: "products",
    body: `
      <p class="eyebrow">Office catalogue</p>
      <h1>Decants</h1>
      <div class="toolbar"><a class="button" href="/admin/products/new">Add decant</a></div>
      <form class="fields" method="post" action="/admin/delivery" style="max-width:480px;margin:16px 0 20px">
        <label>Delivery per order (PKR)
          <input name="deliveryCharge" value="${esc(deliveryCharge)}" inputmode="numeric" required />
        </label>
        <label>Free delivery from subtotal (PKR) — and above
          <input name="freeDeliveryMinSubtotal" value="${esc(freeDeliveryMinSubtotal)}" inputmode="numeric" required />
        </label>
        <label class="check">
          <input type="checkbox" name="freeDeliveryReturningCustomers" value="1" ${
            freeDeliveryReturning ? "checked" : ""
          } />
          Free delivery for returning customers (matched by mobile / WhatsApp from past orders)
        </label>
        <p class="muted" style="margin:8px 0 12px">At subtotal or above, delivery is free. Returning rule applies on their next order after the first.</p>
        <button type="submit">Save delivery rules</button>
      </form>
      <p class="muted">Each size shows its price and how many decants are left. Save updates the live shop immediately (no rebuild needed).</p>
      ${error ? `<p class="error">${esc(error)}</p>` : ""}
      ${saved ? `<p class="saved">Catalogue saved. Shoppers see new prices after they refresh the site.</p>` : ""}
      <table class="catalogue"><tbody>${rows}</tbody></table>
    `,
  });
}

export function websitePage(business, saved) {
  const field = (name, label, value) => `
    <label>
      ${label}
      <input name="${name}" value="${esc(value)}" />
    </label>`;
  return page({
    title: "Website",
    active: "website",
    body: `
      <p class="eyebrow">Public site</p>
      <h1>Website details</h1>
      <p class="muted">Bank account, delivery fee, WhatsApp, and social links used on the public shop.</p>
      ${saved ? `<p class="saved">Website details saved.</p>` : ""}
      <form class="fields" method="post" action="/admin/website">
        <h2>Orders</h2>
        <label>Delivery per order (PKR)
          <input name="deliveryCharge" value="${esc(business.deliveryCharge ?? 300)}" inputmode="numeric" required />
        </label>
        <label>Free delivery from subtotal (PKR) — and above
          <input name="freeDeliveryMinSubtotal" value="${esc(business.freeDeliveryMinSubtotal ?? 5000)}" inputmode="numeric" required />
        </label>
        <p class="muted">Flat fee per order unless the perfume subtotal reaches this amount or more.</p>
        <label class="check">
          <input type="checkbox" name="freeDeliveryReturningCustomers" value="1" ${
            business.freeDeliveryReturningCustomers ? "checked" : ""
          } />
          Free delivery for returning customers (mobile / WhatsApp from past orders)
        </label>
        <h2>Maintenance banner</h2>
        <label class="check">
          <input type="checkbox" name="showMaintenanceBanner" value="1" ${
            business.showMaintenanceBanner !== false ? "checked" : ""
          } />
          Show maintenance message on the public website
        </label>
        <label>Maintenance message
          <textarea name="maintenanceNotice" rows="3">${esc(business.maintenanceNotice || "")}</textarea>
        </label>
        <p class="muted">Uncheck to hide the banner without deleting the text. Shoppers see changes after refresh (no rebuild).</p>
        <h2>Checkout</h2>
        <label class="check">
          <input type="checkbox" name="acceptingOrders" value="1" ${
            business.acceptingOrders ? "checked" : ""
          } />
          Allow customers to place orders (checkout enabled)
        </label>
        <h2>Contact</h2>
        ${field("whatsappNumber", "WhatsApp number", business.whatsappNumber)}
        <h2>Social links</h2>
        ${field("instagram", "Instagram", business.instagram)}
        ${field("facebook", "Facebook", business.facebook)}
        ${field("tiktok", "TikTok", business.tiktok)}
        <h2>Bank</h2>
        ${field("bankName", "Bank name", business.bank?.name)}
        ${field("accountTitle", "Account title", business.bank?.accountTitle)}
        ${field("accountNumber", "Account number", business.bank?.accountNumber)}
        ${field("iban", "IBAN", business.bank?.iban)}
        <button type="submit">Save to website</button>
      </form>
    `,
  });
}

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
    .saved { color: #c8a96a; }
    textarea { width: 100%; min-height: 90px; }
    button, .button { background: #c8a96a; color: #080808; border: 0; padding: 12px 18px; letter-spacing: .14em; text-transform: uppercase; font-size: 11px; cursor: pointer; }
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
          <thead><tr><th>Name</th><th>Mobile</th><th>WhatsApp</th><th>City</th><th>Orders</th><th>Last order</th></tr></thead>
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
                </tr>`,
              )
              .join("")}
          </tbody>
        </table>`;
  return page({
    title: "Customers",
    active: "customers",
    body: `<p class="eyebrow">People who ordered</p><h1>Customers</h1>${rows}`,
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

export function productsPage(products, saved) {
  const rows = products
    .map(
      (product) => `<tr>
        <td>${esc(product.name)}<br><span class="muted">${esc(product.brand)} · ${esc(product.category)}</span></td>
        <td colspan="5">
          <form method="post" action="/admin/products/${esc(product.id)}">
            <table>
              <thead>
                <tr>
                  <th>2 ml</th>
                  <th>5 ml</th>
                  <th>10 ml</th>
                  <th>15 ml</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  ${sizeCell(product, 2)}
                  ${sizeCell(product, 5)}
                  ${sizeCell(product, 10)}
                  ${sizeCell(product, 15)}
                  <td>
                    <label for="${product.id}-active">Shop</label>
                    <select id="${product.id}-active" name="active">
                      <option value="1" ${product.active ? "selected" : ""}>Shown</option>
                      <option value="0" ${product.active ? "" : "selected"}>Hidden</option>
                    </select>
                    <button type="submit">Save</button>
                  </td>
                </tr>
              </tbody>
            </table>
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
      <p class="muted">Each size shows its price and how many decants are left. Save updates the live shop immediately (no rebuild needed).</p>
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
      <p class="muted">These fields are the bank account, WhatsApp number, and social links used on the website.</p>
      ${saved ? `<p class="saved">Website details saved.</p>` : ""}
      <form class="fields" method="post" action="/admin/website">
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

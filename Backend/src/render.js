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
  const navItem = (href, label, key, icon = "") =>
    `<a href="${href}" class="nav-item ${active === key ? "is-active" : ""}">
      <span class="nav-icon" aria-hidden="true">${icon}</span>
      <span>${label}</span>
    </a>`;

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
    :root { color-scheme: dark; --sidebar: 248px; --gold: #c8a96a; --bg: #080808; --panel: #111; }
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--bg); color: #f5f0e6; font-family: Outfit, sans-serif; min-height: 100vh; }
    a { color: inherit; text-decoration: none; }
    .admin-shell { display: flex; min-height: 100vh; }
    .sidebar {
      width: var(--sidebar); flex-shrink: 0; background: #0c0c0c;
      border-right: 1px solid rgba(200,169,106,.18); padding: 22px 16px 20px;
      display: flex; flex-direction: column; gap: 8px; position: sticky; top: 0; height: 100vh;
    }
    .sidebar .mark {
      font-family: "Cormorant Garamond", serif; letter-spacing: .28em; color: var(--gold);
      font-size: 20px; padding: 4px 10px 2px; display: block;
    }
    .sidebar-label {
      margin: 0 10px 12px; font-size: 10px; letter-spacing: .22em; text-transform: uppercase;
      color: rgba(245,240,230,.4);
    }
    .sidebar-nav { display: flex; flex-direction: column; gap: 4px; flex: 1; }
    .nav-item {
      display: flex; align-items: center; gap: 10px; padding: 11px 12px; border-radius: 8px;
      font-size: 13px; letter-spacing: .06em; color: rgba(245,240,230,.72);
      border: 1px solid transparent; transition: background .15s, border-color .15s, color .15s;
    }
    .nav-item:hover { background: rgba(200,169,106,.06); color: #f5f0e6; }
    .nav-item.is-active {
      background: rgba(200,169,106,.1); border-color: rgba(200,169,106,.28); color: var(--gold);
    }
    .nav-icon { width: 18px; text-align: center; opacity: .75; font-size: 14px; }
    .sidebar-footer { margin-top: auto; padding-top: 12px; border-top: 1px solid rgba(200,169,106,.12); }
    .sidebar-footer button {
      width: 100%; background: transparent; color: rgba(245,240,230,.55);
      border: 1px solid rgba(200,169,106,.2); padding: 10px 12px;
    }
    .sidebar-footer button:hover { color: #f5f0e6; border-color: rgba(200,169,106,.4); }
    .admin-main { flex: 1; min-width: 0; padding: 28px 28px 64px 32px; max-width: 1200px; }
    .page-head { margin-bottom: 28px; padding-bottom: 18px; border-bottom: 1px solid rgba(200,169,106,.12); }
    .page-head h1 { margin-top: 8px; }
    @media (max-width: 900px) {
      .admin-shell { flex-direction: column; }
      .sidebar {
        width: 100%; height: auto; position: relative; flex-direction: row; flex-wrap: wrap;
        align-items: center; gap: 10px; padding: 14px 16px;
      }
      .sidebar-label { display: none; }
      .sidebar-nav { flex-direction: row; flex-wrap: wrap; flex: 1; }
      .nav-item { padding: 8px 10px; font-size: 11px; }
      .sidebar-footer { width: 100%; margin-top: 0; border-top: 0; padding-top: 0; }
      .sidebar-footer button { width: auto; }
      .admin-main { padding: 20px 16px 48px; }
    }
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
    button.danger, a.button.danger { background: transparent; color: #e8a4a4; border: 1px solid rgba(232,164,164,.45); }
    button.danger:hover, a.button.danger:hover { border-color: #e8a4a4; color: #fff; }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .actions form { margin: 0; }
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
    .img-compare { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 12px 0 18px; max-width: 520px; }
    .img-compare figure { margin: 0; border: 1px solid rgba(200,169,106,.2); background: #080808; }
    .img-compare img { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; }
    .img-compare figcaption { padding: 8px 10px; font-size: 11px; letter-spacing: .12em; text-transform: uppercase; color: rgba(245,240,230,.5); }
    .link-banner { border: 1px solid rgba(200,169,106,.35); background: rgba(200,169,106,.08); padding: 14px 16px; margin: 16px 0; word-break: break-all; font-size: 13px; }
    .stars { letter-spacing: .2em; color: #c8a96a; }
    @media (max-width: 800px) {
      .grid, .split, .img-compare { grid-template-columns: 1fr; }
      h1 { font-size: 38px; }
      table { display: block; overflow-x: auto; }
    }
  </style>
</head>
<body>
  <div class="admin-shell">
    <aside class="sidebar">
      <a class="mark" href="/admin">RAHZAR</a>
      <p class="sidebar-label">Back office</p>
      <nav class="sidebar-nav" aria-label="Admin">
        ${navItem("/admin", "Overview", "overview", "◆")}
        ${navItem("/admin/analytics", "Analytics", "analytics", "▦")}
        ${navItem("/admin/orders", "Orders", "orders", "☰")}
        ${navItem("/admin/customers", "Customers", "customers", "◎")}
        ${navItem("/admin/products", "Catalogue", "products", "◇")}
        ${navItem("/admin/feedback", "Feedback", "feedback", "✦")}
        ${navItem("/admin/website", "Website & shop", "website", "◈")}
      </nav>
      <div class="sidebar-footer">
        <form method="post" action="/admin/logout"><button type="submit">Sign out</button></form>
      </div>
    </aside>
    <div class="admin-main" role="main">${body}</div>
  </div>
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
    .muted { color: rgba(245,240,230,.65); font-size: 14px; line-height: 1.6; }
  </style>
</head>
<body>
  <form class="login" method="post" action="/admin/login">
    <p class="mark">RAHZAR</p>
    <h1>Admin</h1>
    <p class="muted">Step 1 — password. We email you a one-time code to finish signing in.</p>
    ${error ? `<p class="error">${esc(error)}</p>` : ""}
    <input type="password" name="password" placeholder="Password" autofocus required />
    <button type="submit">Continue</button>
  </form>
</body>
</html>`;
}

export function adminOtpPage(error) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Verify code · RAHZAR</title>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500&family=Outfit:wght@400&display=swap" rel="stylesheet" />
  <style>
    body { margin: 0; background: #080808; color: #f5f0e6; font-family: Outfit, sans-serif; }
    .login { width: min(420px, calc(100% - 32px)); margin: 14vh auto; border: 1px solid rgba(200,169,106,.25); padding: 32px; background: #111; }
    .mark { font-family: "Cormorant Garamond", serif; letter-spacing: .32em; color: #c8a96a; }
    h1 { font-family: "Cormorant Garamond", serif; font-weight: 500; font-size: 42px; }
    input { width: 100%; background: #080808; color: #f5f0e6; border: 1px solid rgba(200,169,106,.25); padding: 12px 14px; font: inherit; letter-spacing: .32em; font-size: 20px; text-align: center; }
    button { margin-top: 14px; width: 100%; background: #c8a96a; color: #080808; border: 0; padding: 12px; letter-spacing: .14em; text-transform: uppercase; }
    .error { color: #ff8f8f; }
    .muted { color: rgba(245,240,230,.65); font-size: 14px; line-height: 1.6; }
    a { color: #c8a96a; }
  </style>
</head>
<body>
  <form class="login" method="post" action="/admin/login/verify">
    <p class="mark">RAHZAR</p>
    <h1>Check email</h1>
    <p class="muted">Enter the 6-digit code we sent. It expires in 10 minutes.</p>
    ${error ? `<p class="error">${esc(error)}</p>` : ""}
    <input type="text" name="otp" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="000000" autofocus required />
    <button type="submit">Verify &amp; enter</button>
    <p class="muted" style="margin-top:16px"><a href="/admin/login">← Start over</a></p>
  </form>
</body>
</html>`;
}

export function overviewPage(stats, recent) {
  const cards = [
    ["Orders (active)", stats.orders],
    ["Revenue (PKR)", money(stats.revenue).replace("PKR ", "")],
    ["Decants sold", stats.unitsSold],
    ["Awaiting payment", stats.awaiting],
  ]
    .map(([label, value]) => `<article class="card"><span>${label}</span><strong>${value}</strong></article>`)
    .join("");
  return page({
    title: "Overview",
    active: "overview",
    body: `
      <p class="eyebrow">House desk</p>
      <h1>Orders</h1>
      <p class="muted">Revenue is perfume only (no delivery). Stock drops when you mark <strong>Payment received</strong>. <a href="/admin/analytics">Analytics →</a></p>
      <div class="grid">${cards}</div>
      <h2 style="margin-top:36px">Latest</h2>
      ${orderTable(recent)}
    `,
  });
}

export function analyticsPage(data) {
  const statusRows = data.byStatus
    .map(
      (row) => `<tr>
        <td>${esc(statusLabel(row.status))}</td>
        <td>${row.orders}</td>
        <td>${money(row.revenue)}</td>
      </tr>`,
    )
    .join("");
  const topProductRows = data.topProducts
    .map(
      (row) => `<tr>
        <td>${esc(row.brand)} ${esc(row.name)}</td>
        <td>${row.units_sold}</td>
        <td>${money(row.line_revenue)}</td>
      </tr>`,
    )
    .join("");
  const topSizeRows = data.topDecants
    .map(
      (row) => `<tr>
        <td>${esc(row.brand)} ${esc(row.name)} · ${esc(row.size)}</td>
        <td>${row.units_sold}</td>
        <td>${money(row.line_revenue)}</td>
      </tr>`,
    )
    .join("");
  const inventoryRows = data.inventory
    .map((row) => {
      const sizes = ["5ml", "10ml", "15ml", "100ml"]
        .map((size) => {
          const listed = row.bySizeListed[size] ?? row.bySize[size] ?? 0;
          const left = row.bySize[size] ?? 0;
          return `${size} ${listed}→${left}`;
        })
        .join(" · ");
      return `<tr>
        <td>${esc(row.brand)} ${esc(row.name)}${row.active ? "" : " (hidden)"}</td>
        <td>${sizes}</td>
        <td><strong>${row.listed}</strong></td>
        <td><strong>${row.remaining}</strong></td>
        <td>${row.unitsSold}</td>
      </tr>`;
    })
    .join("");
  return page({
    title: "Analytics",
    active: "analytics",
    body: `
      <p class="eyebrow">Performance</p>
      <h1>Analytics</h1>
      <p class="muted">Revenue excludes delivery. Shelf stock decreases when payment is confirmed; cancelling a paid order returns decants.</p>
      <div class="grid">
        <article class="card"><span>Revenue (perfume)</span><strong>${money(data.revenueTotal)}</strong></article>
        <article class="card"><span>Delivery collected</span><strong>${money(data.deliveryCollected)}</strong></article>
        <article class="card"><span>Orders</span><strong>${data.orderCount}</strong></article>
        <article class="card"><span>Decants sold</span><strong>${data.unitsSold}</strong></article>
      </div>
      <h2 style="margin-top:32px">By status</h2>
      <table><thead><tr><th>Status</th><th>Orders</th><th>Revenue</th></tr></thead><tbody>${statusRows}</tbody></table>
      <h2 style="margin-top:32px">Best-selling perfumes</h2>
      <table><thead><tr><th>Decant</th><th>Units sold</th><th>Revenue</th></tr></thead><tbody>${topProductRows || "<tr><td colspan=3>No sales yet</td></tr>"}</tbody></table>
      <h2 style="margin-top:32px">Best-selling sizes</h2>
      <table><thead><tr><th>Line</th><th>Units</th><th>Revenue</th></tr></thead><tbody>${topSizeRows || "<tr><td colspan=3>No sales yet</td></tr>"}</tbody></table>
      <h2 style="margin-top:32px">Inventory (listed → remaining)</h2>
      <table>
        <thead><tr><th>Perfume</th><th>By size (listed→left)</th><th>Listed total</th><th>Left</th><th>Sold (paid)</th></tr></thead>
        <tbody>${inventoryRows}</tbody>
      </table>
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
        <td class="actions">
          <a class="button" href="/admin/orders/${esc(order.reference)}/edit">Edit</a>
          <form method="post" action="/admin/orders/${esc(order.reference)}/delete" onsubmit="return confirm('Delete this order permanently?');">
            <button type="submit" class="danger">Delete</button>
          </form>
        </td>
      </tr>`,
    )
    .join("");
  return `<table>
    <thead><tr><th>Order</th><th>Customer</th><th>City</th><th>Total</th><th>Status</th><th>Received</th><th></th></tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
}

function orderFeedbackBlock(order, items, invites, flashUrl) {
  const distinct = [];
  const seen = new Set();
  for (const item of items) {
    if (item.product_id === "custom" || seen.has(item.product_id)) continue;
    seen.add(item.product_id);
    distinct.push(item);
  }
  const generators =
    distinct.length === 0
      ? `<p class="muted">No catalogue decants on this order.</p>`
      : distinct
          .map(
            (item) => `<form method="post" action="/admin/orders/${esc(order.reference)}/feedback-invite" class="actions" style="margin:10px 0">
              <input type="hidden" name="product_id" value="${esc(item.product_id)}" />
              <button type="submit">Create link · ${esc(item.brand)} ${esc(item.name)}</button>
            </form>`,
          )
          .join("");

  const inviteRows = invites
    .map((inv) => {
      const open = !inv.used_at;
      return `<tr>
        <td>${esc(inv.product_id)}</td>
        <td>${open ? "Open" : "Used"}</td>
        <td>${esc(when(inv.created_at))}</td>
        <td>${inv.used_at ? esc(when(inv.used_at)) : "—"}</td>
        <td class="actions">${
          open
            ? `<form method="post" action="/admin/feedback/invites/${esc(inv.token)}/delete">
                <input type="hidden" name="order_reference" value="${esc(order.reference)}" />
                <button type="submit" class="danger">Revoke</button>
              </form>`
            : ""
        }</td>
      </tr>`;
    })
    .join("");

  return `
    ${flashUrl ? `<div class="link-banner"><strong>One-time review link</strong> (send to customer):<br>${esc(flashUrl)}</div>` : ""}
    <h2 style="margin-top:28px">Feedback links</h2>
    <p class="muted">Each link works once, for one perfume. After they submit a review, the link stops working.</p>
    ${generators}
    ${
      invites.length
        ? `<table style="margin-top:16px"><thead><tr><th>Product</th><th>Status</th><th>Created</th><th>Used</th><th></th></tr></thead><tbody>${inviteRows}</tbody></table>`
        : ""
    }`;
}

export function orderPage(order, items, feedback = {}) {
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
      <div class="toolbar actions">
        <a class="button" href="/admin/orders/${esc(order.reference)}/edit">Edit order</a>
        <form method="post" action="/admin/orders/${esc(order.reference)}/delete" onsubmit="return confirm('Delete this order permanently?');">
          <button type="submit" class="danger">Delete order</button>
        </form>
        <a href="/admin/orders">← All orders</a>
      </div>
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
          ${orderFeedbackBlock(order, items, feedback.invites || [], feedback.flashUrl || "")}
        </section>
      </div>
    `,
  });
}

function starLabel(rating) {
  const n = Math.min(5, Math.max(0, Math.round(Number(rating) || 0)));
  return `${"★".repeat(n)}${"☆".repeat(5 - n)}`;
}

function productFilterOptions(products, selected) {
  return [
    `<option value="">All decants</option>`,
    ...products.map(
      (p) =>
        `<option value="${esc(p.id)}"${String(p.id) === String(selected) ? " selected" : ""}>${esc(p.brand)} · ${esc(p.name)}</option>`,
    ),
  ].join("");
}

export function feedbackListPage(feedbackRows, products, { productId = "", saved = false, flashUrl = "" } = {}) {
  const rows =
    feedbackRows.length === 0
      ? `<p class="muted">No reviews yet. Create a one-time link from an order, or add a review manually.</p>`
      : `<table>
          <thead><tr><th>Decant</th><th>Author</th><th>Rating</th><th>Review</th><th>Home</th><th>Order</th><th>When</th><th></th></tr></thead>
          <tbody>${feedbackRows
            .map(
              (row) => `<tr>
                <td>${esc(row.product_brand || "")} ${esc(row.product_name || row.product_id)}</td>
                <td>${esc(row.author_name)}${row.author_city ? `<br><span class="muted">${esc(row.author_city)}</span>` : ""}</td>
                <td class="stars" title="${row.rating}/5">${starLabel(row.rating)}</td>
                <td>${esc(row.body.length > 80 ? `${row.body.slice(0, 80)}…` : row.body)}</td>
                <td>${row.is_public ? "Home" : "Hidden"}</td>
                <td>${row.order_reference ? esc(row.order_reference) : "—"}</td>
                <td>${esc(when(row.created_at))}</td>
                <td class="actions">
                  <a class="button" href="/admin/feedback/${row.id}/edit">Edit</a>
                  <form method="post" action="/admin/feedback/${row.id}/delete" onsubmit="return confirm('Delete this review?');">
                    <button type="submit" class="danger">Delete</button>
                  </form>
                </td>
              </tr>`,
            )
            .join("")}</tbody>
        </table>`;

  return page({
    title: "Feedback",
    active: "feedback",
    body: `
      <p class="eyebrow">Customer voices</p>
      <h1>Reviews</h1>
      ${saved ? `<p class="saved">Saved.</p>` : ""}
      ${flashUrl ? `<div class="link-banner"><strong>One-time review link</strong> — send once, then it expires:<br>${esc(flashUrl)}</div>` : ""}
      <div class="toolbar actions">
        <a class="button" href="/admin/feedback/new">Add review manually</a>
        <a href="/admin/orders">Links tied to an order →</a>
      </div>
      <form class="filters" method="post" action="/admin/feedback/invites">
        <select name="product_id" required>
          <option value="">Choose decant</option>
          ${products.map((p) => `<option value="${esc(p.id)}">${esc(p.brand)} · ${esc(p.name)}</option>`).join("")}
        </select>
        <button type="submit">Create one-time link</button>
      </form>
      <form class="filters" method="get" action="/admin/feedback">
        <select name="product_id">${productFilterOptions(products, productId)}</select>
        <button type="submit">Filter</button>
      </form>
      ${rows}
    `,
  });
}

export function feedbackFormPage({ mode, feedback, products, error }) {
  const isEdit = mode === "edit";
  const productOptions = products
    .map(
      (p) =>
        `<option value="${esc(p.id)}"${pickSelected(p.id, feedback?.product_id)}>${esc(p.brand)} · ${esc(p.name)}</option>`,
    )
    .join("");
  const ratings = [5, 4, 3, 2, 1]
    .map(
      (n) =>
        `<option value="${n}"${pickSelected(n, feedback?.rating ?? 5)}>${n} star${n === 1 ? "" : "s"}</option>`,
    )
    .join("");

  return page({
    title: isEdit ? "Edit review" : "Add review",
    active: "feedback",
    body: `
      <p class="eyebrow">Desk</p>
      <h1>${isEdit ? "Edit review" : "Add review"}</h1>
      <p class="muted">Manual entries are for testimonials you type yourself. One-time customer links create reviews automatically.</p>
      ${error ? `<p class="error">${esc(error)}</p>` : ""}
      <form class="fields" method="post" action="${isEdit ? `/admin/feedback/${feedback.id}/edit` : "/admin/feedback/new"}">
        <label>Decant<select name="product_id" required>${productOptions}</select></label>
        <label>Author name<input name="author_name" value="${esc(feedback?.author_name || "")}" required /></label>
        <label>City (shown on homepage)<input name="author_city" value="${esc(feedback?.author_city || "")}" placeholder="Lahore" /></label>
        <label>Order reference (optional)<input name="order_reference" value="${esc(feedback?.order_reference || "")}" placeholder="RZ-…" /></label>
        <label>Rating<select name="rating">${ratings}</select></label>
        <label>Review<textarea name="body" rows="5" required>${esc(feedback?.body || "")}</textarea></label>
        <label class="check">
          <input type="checkbox" name="is_public" value="1" ${feedback?.is_public !== 0 ? "checked" : ""} />
          Show on homepage &ldquo;What wearers say&rdquo; section
        </label>
        <div class="actions">
          <button type="submit">Save review</button>
          <a href="/admin/feedback">Cancel</a>
        </div>
      </form>
      ${
        isEdit
          ? `<form method="post" action="/admin/feedback/${feedback.id}/delete" style="margin-top:28px" onsubmit="return confirm('Delete this review?');">
              <button type="submit" class="danger">Delete review</button>
            </form>`
          : ""
      }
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
                  <td>${
                    customer.customer_id
                      ? `<a href="/admin/customers/${customer.customer_id}/edit">${esc(customer.full_name)}</a>`
                      : esc(customer.full_name)
                  }</td>
                  <td><a href="/admin/orders?q=${encodeURIComponent(customer.mobile)}">${esc(customer.mobile)}</a></td>
                  <td>${esc(customer.whatsapp)}</td>
                  <td>${esc(customer.city)}</td>
                  <td>${customer.orders}</td>
                  <td>${esc(when(customer.last_order))}</td>
                  <td class="actions">
                    ${customer.customer_id ? `<a class="button" href="/admin/customers/${customer.customer_id}/edit">Edit</a>` : ""}
                    <a href="/admin/orders?q=${encodeURIComponent(customer.mobile)}">Orders</a>
                    ${
                      customer.desk && customer.customer_id
                        ? `<a href="/admin/orders/new?customer_id=${customer.customer_id}">New order</a>`
                        : ""
                    }
                  </td>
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

function pickSelected(value, current) {
  return String(value) === String(current) ? " selected" : "";
}

function productOptions(products, selectedId) {
  const catalog = products
    .map(
      (product) =>
        `<option value="${esc(product.id)}"${pickSelected(product.id, selectedId)}>${esc(product.brand)} · ${esc(product.name)}</option>`,
    )
    .join("");
  const custom = selectedId === "custom" ? " selected" : "";
  return `<option value=""${pickSelected("", selectedId)}>—</option>${catalog}<option value="custom"${custom}>Custom line</option>`;
}

function orderLineRow(index, products, line) {
  const productId = line?.product_id || "";
  const known = products.some((product) => product.id === productId);
  const selectValue = productId === "custom" || (productId && !known) ? "custom" : productId;
  const sizes = ["5ml", "10ml", "15ml", "100ml"]
    .map(
      (size) =>
        `<option value="${size}"${pickSelected(size, line?.size || "")}>${size}</option>`,
    )
    .join("");
  return `<div class="line-row">
    <label>Decant<select name="line_${index}_product">${productOptions(products, selectValue)}</select></label>
    <label>Size<select name="line_${index}_size">${sizes}</select></label>
    <label>Qty<input name="line_${index}_qty" inputmode="numeric" placeholder="0" value="${line?.quantity ?? ""}" /></label>
    <label>Custom PKR<input name="line_${index}_price" inputmode="numeric" placeholder="If custom" value="${line?.unit_price ?? ""}" /></label>
    <label>Custom name<input name="line_${index}_name" placeholder="If custom" value="${esc(line?.name || "")}" /><input name="line_${index}_brand" placeholder="Brand" style="margin-top:6px;width:100%" value="${esc(line?.brand || "")}" /></label>
  </div>`;
}

function orderFormFields({ products, customers, deliveryCharge, order, items, customerId }) {
  const statusOptions = STATUSES.map(
    ([value, label]) =>
      `<option value="${value}"${pickSelected(value, order?.status || "awaiting_payment")}>${label}</option>`,
  ).join("");
  const customerOptions = [
    `<option value=""${pickSelected("", customerId || "")}>Type customer below</option>`,
    ...customers.map(
      (customer) =>
        `<option value="${customer.id}"${pickSelected(customer.id, customerId || "")}>${esc(customer.full_name)} · ${esc(customer.mobile)}</option>`,
    ),
  ].join("");
  const lineSource = items?.length ? items : [];
  const padded = [...lineSource];
  while (padded.length < 6) padded.push(null);
  const lines = padded
    .slice(0, 6)
    .map((line, index) => orderLineRow(index, products, line))
    .join("");
  return `
    <h2>Customer</h2>
    <label>Saved customer<select name="customer_id">${customerOptions}</select></label>
    <label>Full name<input name="full_name" value="${esc(order?.full_name || "")}" /></label>
    <label>Mobile<input name="mobile" value="${esc(order?.mobile || "")}" /></label>
    <label>WhatsApp<input name="whatsapp" value="${esc(order?.whatsapp || "")}" /></label>
    <label>Address<input name="address" value="${esc(order?.address || "")}" /></label>
    <label>City<input name="city" value="${esc(order?.city || "")}" /></label>
    <label>Customer note<textarea name="notes">${esc(order?.notes || "")}</textarea></label>
    <h2>Decants</h2>
    <div class="line-grid">${lines}</div>
    <h2>Desk</h2>
    <label>Status<select name="status">${statusOptions}</select></label>
    <label>Delivery (PKR)<input name="delivery" value="${esc(order?.delivery ?? deliveryCharge)}" inputmode="numeric" /></label>
    <label>Internal note<textarea name="admin_note">${esc(order?.admin_note || "")}</textarea></label>`;
}

export function newOrderPage(products, customers, deliveryCharge, error, prefill = {}) {
  const customerId = prefill.customerId || "";
  return page({
    title: "Add order",
    active: "orders",
    body: `
      <p class="eyebrow">Desk</p>
      <h1>Add order</h1>
      <p class="muted">Manual orders from WhatsApp or the counter. Catalogue lines use current admin prices.</p>
      ${error ? `<p class="error">${esc(error)}</p>` : ""}
      <form class="fields" method="post" action="/admin/orders/new">
        ${orderFormFields({
          products,
          customers,
          deliveryCharge,
          order: prefill.order,
          items: prefill.items,
          customerId,
        })}
        <button type="submit">Create order</button>
      </form>
    `,
  });
}

export function editOrderPage(order, items, products, customers, deliveryCharge, error) {
  return page({
    title: `Edit ${order.reference}`,
    active: "orders",
    body: `
      <p class="eyebrow">Desk</p>
      <h1>Edit ${esc(order.reference)}</h1>
      <p class="muted">Change customer details, decant lines, delivery, or status. Totals are recalculated when you save.</p>
      ${error ? `<p class="error">${esc(error)}</p>` : ""}
      <form class="fields" method="post" action="/admin/orders/${esc(order.reference)}/edit">
        ${orderFormFields({ products, customers, deliveryCharge, order, items })}
        <div class="actions">
          <button type="submit">Save order</button>
          <a href="/admin/orders/${esc(order.reference)}">Cancel</a>
        </div>
      </form>
      <form class="fields" method="post" action="/admin/orders/${esc(order.reference)}/delete" style="margin-top:28px" onsubmit="return confirm('Delete this order permanently?');">
        <button type="submit" class="danger">Delete order</button>
      </form>
    `,
  });
}

export function editCustomerPage(customer, error) {
  return page({
    title: "Edit customer",
    active: "customers",
    body: `
      <p class="eyebrow">Desk</p>
      <h1>Edit customer</h1>
      <p class="muted">Saved customers are for quick manual orders. Past website orders keep their snapshot on each order.</p>
      ${error ? `<p class="error">${esc(error)}</p>` : ""}
      <form class="fields" method="post" action="/admin/customers/${customer.id}/edit">
        <label>Full name<input name="full_name" value="${esc(customer.full_name)}" required /></label>
        <label>Mobile<input name="mobile" value="${esc(customer.mobile)}" required /></label>
        <label>WhatsApp<input name="whatsapp" value="${esc(customer.whatsapp)}" placeholder="Same as mobile if empty" /></label>
        <label>Address<input name="address" value="${esc(customer.address || "")}" /></label>
        <label>City<input name="city" value="${esc(customer.city || "")}" /></label>
        <label>Notes<textarea name="notes">${esc(customer.notes || "")}</textarea></label>
        <div class="actions">
          <button type="submit">Save customer</button>
          <a href="/admin/customers">Cancel</a>
          <a class="button" href="/admin/orders/new?customer_id=${customer.id}">New order</a>
        </div>
      </form>
      <form method="post" action="/admin/customers/${customer.id}/delete" style="margin-top:28px" onsubmit="return confirm('Remove this saved customer? Their past orders are not deleted.');">
        <button type="submit" class="danger">Delete customer</button>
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
        <h2>Product images</h2>
        <p class="muted">Boutique SVG art is the default shop look. Turn on original photos to show real bottle images from your uploads (updates live — no rebuild).</p>
        <div class="img-compare">
          <figure>
            <img src="/images/products/sample-01.svg" alt="" />
            <figcaption>Boutique theme</figcaption>
          </figure>
          <figure>
            <img src="/images/products/original/lattafa-yara.jpg" alt="" style="object-fit:contain;background:#1a1a1a" />
            <figcaption>Original bottle (example)</figcaption>
          </figure>
        </div>
        <label class="check">
          <input type="checkbox" name="useOriginalProductImages" value="1" ${
            business.useOriginalProductImages ? "checked" : ""
          } />
          Show original bottle photos on the shop (instead of theme artwork)
        </label>
        <h2>Email alerts</h2>
        <p class="muted">Gmail sending is configured in <code>Backend/.env</code> (<code>GMAIL_USER</code> + <code>GMAIL_APP_PASSWORD</code>). Choose where messages arrive below.</p>
        ${field("orderNotificationEmail", "New order notifications", business.orderNotificationEmail || "")}
        ${field("adminOtpEmail", "Admin login codes (OTP)", business.adminOtpEmail || "")}
        <p class="muted">Leave OTP mailbox empty to use the same address as order alerts.</p>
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

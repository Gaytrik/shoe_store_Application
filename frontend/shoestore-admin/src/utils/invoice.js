const inr = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

export function printInvoice(o) {
  const a = o.shippingAddress;
  const rows = o.items
    .map(
      (i) => `<tr>
        <td>${i.name}<br><small>${i.color} · ${i.size} · ${i.sku}</small></td>
        <td style="text-align:center">${i.quantity}</td>
        <td style="text-align:right">${inr(i.unitPrice)}</td>
        <td style="text-align:right">${inr(i.lineTotal)}</td></tr>`
    )
    .join("");

  const html = `<!doctype html><html><head><title>Invoice ${o.orderNumber}</title>
  <style>
    body{font-family:Arial,sans-serif;max-width:720px;margin:24px auto;color:#111}
    h1{margin:0}table{width:100%;border-collapse:collapse;margin-top:16px}
    th,td{border-bottom:1px solid #ddd;padding:8px;text-align:left;font-size:14px}
    .r{text-align:right}.tot td{font-weight:bold;border-top:2px solid #111}
  </style></head><body>
    <h1>ShoeStore</h1><p>Invoice / Order #${o.orderNumber}<br>
    Date: ${new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}<br>
    Payment: ${o.paymentMethod} (${o.paymentStatus})</p>
    <p><b>Ship to</b><br>${a.fullName} · ${a.phone}<br>${a.line1}${a.line2 ? ", " + a.line2 : ""}, ${a.city}, ${a.state} - ${a.pincode}</p>
    <table><tr><th>Item</th><th style="text-align:center">Qty</th><th class="r">Price</th><th class="r">Total</th></tr>
    ${rows}
    <tr><td colspan="3" class="r">Subtotal</td><td class="r">${inr(o.subtotal)}</td></tr>
    ${o.discount > 0 ? `<tr><td colspan="3" class="r">Discount (${o.couponCode})</td><td class="r">-${inr(o.discount)}</td></tr>` : ""}
    <tr><td colspan="3" class="r">Delivery</td><td class="r">${o.deliveryCharge === 0 ? "Free" : inr(o.deliveryCharge)}</td></tr>
    <tr class="tot"><td colspan="3" class="r">Total</td><td class="r">${inr(o.total)}</td></tr></table>
    <p style="margin-top:24px;font-size:12px;color:#666">Ye computer generated invoice hai.</p>
    <script>window.onload=()=>window.print()</script>
  </body></html>`;

  const w = window.open("", "_blank");
  if (!w) return alert("Popup block ho gaya. Browser me popup allow karo.");
  w.document.write(html);
  w.document.close();
}
export const buildInvoiceHTML = ({ invoiceNo, date, client, items, taxes, totals, bank, signature, dueDate }) => {
  const rows = items.map((it, idx) => `
    <tr>
      <td>${idx+1}</td>
      <td>${escapeHTML(it.name || '')}</td>
      <td class="num">${Number(it.qty||0)}</td>
      <td class="num">${Number(it.price||0).toFixed(2)}</td>
      <td class="num">${(Number(it.qty||0)*Number(it.price||0)).toFixed(2)}</td>
    </tr>
  `).join('');

  const payNotes = `
    <div class="pay">
      <div><b>Paid so far:</b> ₹ ${Number(totals.paid||0).toFixed(2)}</div>
      <div><b>Due:</b> ₹ ${Number(totals.due||0).toFixed(2)}</div>
      ${dueDate ? `<div><b>Due Date:</b> ${dueDate}</div>`: ''}
      <div style="margin-top:6px; font-size:11px; color:#4b5563">Partial payments are tracked on the invoice.</div>
    </div>
  `;

  const signBlock = signature ? `<img src="${signature}" style="height:70px;" />` : '<div style="height:70px;border:1px dashed #9ca3af;border-radius:6px;display:flex;align-items:center;justify-content:center;color:#6b7280">No signature</div>';

  return `
  <html>
    <head>
      <meta charset="utf-8" />
      <style>
        *{ box-sizing: border-box; }
        body{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial; padding:16px; color:#111827; }
        .card{ border:1px solid #e5e7eb; border-radius:12px; padding:14px; margin-bottom:14px; }
        .row{ display:flex; gap:10px; }
        h1{ margin:0 0 8px 0; font-size:20px; }
        table{ width:100%; border-collapse: collapse; }
        th,td{ border:1px solid #e5e7eb; padding:8px; font-size:12px; }
        th{ background:#f3f4f6; text-align:left }
        .num{ text-align:right }
        .right{ margin-left:auto; }
        .muted{ color:#6b7280; }
        .totals td{ border:none; }
        .badge{ display:inline-block; padding:4px 8px; background:#eef2ff; color:#3730a3; border-radius:999px; font-weight:700; font-size:11px; }
        .pay b{ color:#111827 }
      </style>
    </head>
    <body>
      <div class="row" style="align-items:center; margin-bottom:8px;">
        <h1>Tax Invoice</h1>
        <span class="badge right">${invoiceNo}</span>
      </div>
      <div class="card">
        <div class="row" style="justify-content:space-between">
          <div>
            <div><b>Company:</b> ${escapeHTML(bank.companyName)}</div>
            <div class="muted">GSTIN: 24AYHPK2631EZU</div>
            <div class="muted">Date: ${date}</div>
          </div>
          <div>
            <div><b>Client:</b> ${escapeHTML(client.name||'')}</div>
            <div class="muted">${escapeMultiLine(client.address||'')}</div>
            <div class="muted">GST: ${escapeHTML(client.gst||'-')}</div>
            <div class="muted">Vehicle: ${escapeHTML(client.vehicleNo||'-')}</div>
          </div>
        </div>
      </div>

      <div class="card">
        <table>
          <thead>
            <tr>
              <th>#</th><th>Item</th><th>Qty</th><th>Price</th><th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </div>

      <div class="row">
        <div class="card" style="flex:1">
          <div><b>Bank Details</b></div>
          <div>Company name: ${escapeHTML(bank.companyName)}</div>
          <div>Account number: ${escapeHTML(bank.accountNumber)}</div>
          <div>IFSC: ${escapeHTML(bank.ifsc)}</div>
          <div>SWIFT code: ${escapeHTML(bank.swift)}</div>
          <div>Bank name: ${escapeHTML(bank.bankName)}</div>
          <div>Branch: ${escapeHTML(bank.branch)}</div>
          ${payNotes}
        </div>
        <div class="card" style="width:280px">
          <table class="totals" style="width:100%">
            <tr><td>Subtotal</td><td class="num">₹ ${Number(totals.subTotal||0).toFixed(2)}</td></tr>
            <tr><td>SGST (${taxes.sgst||0}%)</td><td class="num">₹ ${Number(totals.sgstAmt||0).toFixed(2)}</td></tr>
            <tr><td>CGST (${taxes.cgst||0}%)</td><td class="num">₹ ${Number(totals.cgstAmt||0).toFixed(2)}</td></tr>
            <tr><td><b>Grand Total</b></td><td class="num"><b>₹ ${Number(totals.grand||0).toFixed(2)}</b></td></tr>
          </table>
        </div>
      </div>

      <div class="card" style="display:flex; justify-content:space-between; align-items:flex-end">
        <div>
          <div class="muted" style="margin-bottom:6px">Authorized Signatory</div>
          ${signBlock}
        </div>
        <div class="muted">Thank you for your business.</div>
      </div>
    </body>
  </html>`;
};

const escapeHTML = (s) => 
  String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  }[c]));

const escapeMultiLine = (s) => 
  escapeHTML(s).replace(/\r?\n/g, '<br/>');

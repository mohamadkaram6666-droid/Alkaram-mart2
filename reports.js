let __adminPrintLockTimer=null,__adminIsPrintingNow=!1;function printOnceCleanly(r){const d=document.getElementById("print-invoice-area");if(!d||__adminIsPrintingNow)return;__adminIsPrintingNow=!0,d.classList.remove("hidden"),d.innerHTML=`<div class="print-single-sheet">${r}</div>`,__adminPrintLockTimer&&clearTimeout(__adminPrintLockTimer);const n=()=>{__adminPrintLockTimer=setTimeout(()=>{d.classList.add("hidden"),__adminIsPrintingNow=!1},500)};window.addEventListener("afterprint",n,{once:!0}),requestAnimationFrame(()=>{setTimeout(()=>{try{window.print()}finally{setTimeout(n,1200)}},120)})}window.printSingleOrderInvoice=function(r){const d=[...adminState.orders||[],...adminState.ordersArchive||[]],n=new Set,t=d.filter(o=>{const e=String(o&&o.id||"");return!e||n.has(e)?!1:(n.add(e),!0)}).find(o=>String(o.id)===String(r));if(!t)return;const a=adminState.settings&&adminState.settings.storeName||DEFAULT_SETTINGS.storeName,l=(t.items||[]).map(o=>`
        <tr>
          <td style="border:1px solid #cbd5e1;padding:6px;">${esc(o.name||"")}</td>
          <td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">${Number(o.qty||0)}</td>
          <td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">${Number(o.price||0)} ج.م</td>
          <td style="border:1px solid #cbd5e1;padding:6px;text-align:center;font-weight:bold;">${Number(o.price||0)*Number(o.qty||0)} ج.م</td>
        </tr>
      `).join("");printOnceCleanly(`
        <div style="font-family:Cairo,sans-serif;direction:rtl;color:#0f172a;">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f172a;padding-bottom:8px;margin-bottom:10px;">
            <div>
              <h2 style="font-size:19px;font-weight:900;margin:0;">${esc(a)} • فاتورة طلب #${esc(t.id)}</h2>
              <div style="font-size:11px;color:#475569;margin-top:2px;">التاريخ: ${esc(t.createdAt||"")} • الحالة: ${esc(t.status||"")}</div>
            </div>
            <div style="font-size:12px;font-weight:800;background:#f1f5f9;padding:5px 10px;border-radius:8px;">نسخة واحدة معتمدة</div>
          </div>
          <div style="font-size:12px;font-weight:700;margin-bottom:10px;line-height:1.7;">
            العميل: ${esc(t.customerName||"")} | الجوال: ${esc(t.customerPhone||"")}<br>
            العنوان: ${esc(t.customerAddress||"")}
          </div>
          <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:12px;">
            <thead>
              <tr style="background:#f1f5f9;">
                <th style="border:1px solid #cbd5e1;padding:6px;text-align:right;">المنتج</th>
                <th style="border:1px solid #cbd5e1;padding:6px;text-align:center;">الكمية</th>
                <th style="border:1px solid #cbd5e1;padding:6px;text-align:center;">السعر</th>
                <th style="border:1px solid #cbd5e1;padding:6px;text-align:center;">الإجمالي</th>
              </tr>
            </thead>
            <tbody>${l}</tbody>
          </table>
          <div style="font-size:15px;font-weight:900;text-align:left;">الإجمالي النهائي: ${Number(t.grandTotal||0)} ج.م</div>
        </div>
      `)};function parseReportDateBound(r,d=!1){if(!r)return null;const n=String(r).split("-").map(Number);return n.length!==3||n.some(isNaN)?null:new Date(n[0],n[1]-1,n[2],d?23:0,d?59:0,d?59:0,d?999:0).getTime()}function extractOrderTimestampMs(r){if(!r)return null;if(r.createdAtMs&&!isNaN(Number(r.createdAtMs)))return Number(r.createdAtMs);if(r.timestamp&&!isNaN(Number(r.timestamp)))return Number(r.timestamp);const d=String(r.createdAt||r.date||"").trim();if(!d)return null;const n=Date.parse(d);if(!isNaN(n))return n;const i=d.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);if(i){const t=new Date(Number(i[3]),Number(i[2])-1,Number(i[1]));if(!isNaN(t.getTime()))return t.getTime()}return null}function getFilteredOrdersByDateRange(r){const d=document.getElementById("report-date-from")?.value||"",n=document.getElementById("report-date-to")?.value||"",i=parseReportDateBound(d,!1),t=parseReportDateBound(n,!0),a=new Set,l=(r||[]).filter(o=>{const e=String(o&&o.id||"");return!e||a.has(e)?!1:(a.add(e),!0)});return{fromVal:d,toVal:n,rows:l.filter(o=>{const e=extractOrderTimestampMs(o);return!(i!==null&&e!==null&&e<i||t!==null&&e!==null&&e>t)})}}function renderReportToPrintArea(r,d){const{fromVal:n,toVal:i,rows:t}=getFilteredOrdersByDateRange(d),a=adminState.settings&&adminState.settings.storeName||DEFAULT_SETTINGS.storeName,l=t.reduce((e,s)=>e+Number(s.grandTotal||0),0),o=n||i?`الفترة: من (${n||"البداية"}) إلى (${i||"النهاية"})`:"الفترة: جميع الفترات المسجلة";printOnceCleanly(`
        <div style="font-family:Cairo,sans-serif;direction:rtl;color:#0f172a;">
          <div style="border-bottom:2px solid #0f172a;padding-bottom:8px;margin-bottom:10px;">
            <h2 style="font-size:19px;font-weight:900;margin:0;">${esc(a)} • ${esc(r)}</h2>
            <div style="font-size:11px;color:#475569;margin-top:3px;">${esc(o)} • عدد الطلبات: ${esc(t.length)} • إجمالي المبيعات: ${esc(l)} ج.م</div>
          </div>
          <table style="width:100%;border-collapse:collapse;font-size:11px;">
            <thead>
              <tr style="background:#f1f5f9;">
                <th style="border:1px solid #cbd5e1;padding:6px;text-align:center;">رقم الطلب</th>
                <th style="border:1px solid #cbd5e1;padding:6px;text-align:right;">التاريخ</th>
                <th style="border:1px solid #cbd5e1;padding:6px;text-align:right;">العميل</th>
                <th style="border:1px solid #cbd5e1;padding:6px;text-align:center;">الحالة</th>
                <th style="border:1px solid #cbd5e1;padding:6px;text-align:center;">الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              ${t.map(e=>`
                <tr>
                  <td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">#${esc(e.id)}</td>
                  <td style="border:1px solid #cbd5e1;padding:6px;">${esc(e.createdAt||"")}</td>
                  <td style="border:1px solid #cbd5e1;padding:6px;">${esc(e.customerName||"")}</td>
                  <td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">${esc(e.status||"")}</td>
                  <td style="border:1px solid #cbd5e1;padding:6px;text-align:center;font-weight:bold;">${Number(e.grandTotal||0)} ج.م</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `)}window.exportFormattedSalesReport=function(){const r=[...adminState.orders||[],...adminState.ordersArchive||[]];renderReportToPrintArea("تقرير المبيعات المنسق",r)},window.exportFormattedInventoryReport=function(){const r=document.getElementById("report-date-from")?.value||"",d=document.getElementById("report-date-to")?.value||"",n=adminState.settings&&adminState.settings.storeName||DEFAULT_SETTINGS.storeName,i=new Set,t=(adminState.products||[]).filter(e=>{const s=String(e&&e.id||"");return!s||i.has(s)?!1:(i.add(s),!0)}),a=t.reduce((e,s)=>e+Number(s.stock||0),0),l=t.reduce((e,s)=>e+Number(s.stock||0)*Number(s.price||0),0),o=r||d?`الفترة المحددة: من (${r||"البداية"}) إلى (${d||"النهاية"})`:"حالة المخزون الحالية (بدون تكرار)";printOnceCleanly(`
        <div style="font-family:Cairo,sans-serif;direction:rtl;color:#0f172a;">
          <div style="border-bottom:2px solid #0f172a;padding-bottom:8px;margin-bottom:10px;">
            <h2 style="font-size:19px;font-weight:900;margin:0;">${esc(n)} • تقرير المخزون المنسق</h2>
            <div style="font-size:11px;color:#475569;margin-top:3px;">${esc(o)} • عدد الأصناف: ${esc(t.length)} • إجمالي الوحدات: ${esc(a)} • القيمة التقديرية: ${esc(l)} ج.م</div>
          </div>
          <table style="width:100%;border-collapse:collapse;font-size:11px;">
            <thead>
              <tr style="background:#f1f5f9;">
                <th style="border:1px solid #cbd5e1;padding:6px;text-align:right;">المنتج</th>
                <th style="border:1px solid #cbd5e1;padding:6px;text-align:center;">القسم</th>
                <th style="border:1px solid #cbd5e1;padding:6px;text-align:center;">السعر</th>
                <th style="border:1px solid #cbd5e1;padding:6px;text-align:center;">المخزون</th>
                <th style="border:1px solid #cbd5e1;padding:6px;text-align:center;">قيمة المخزون</th>
              </tr>
            </thead>
            <tbody>
              ${t.map(e=>{const s=Number(e.stock||0),c=Number(e.price||0);return`
                  <tr>
                    <td style="border:1px solid #cbd5e1;padding:6px;">${esc(e.name||"")}</td>
                    <td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">${esc(e.category||"")}</td>
                    <td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">${esc(c)} ج.م</td>
                    <td style="border:1px solid #cbd5e1;padding:6px;text-align:center;font-weight:bold;">${esc(s)}</td>
                    <td style="border:1px solid #cbd5e1;padding:6px;text-align:center;font-weight:bold;">${s*c} ج.م</td>
                  </tr>
                `}).join("")}
            </tbody>
          </table>
        </div>
      `)},window.exportPdfReport=function(){renderReportToPrintArea("تقرير الطلبات والمبيعات الحالي",adminState.orders)},window.exportArchivedPdfReport=function(){renderReportToPrintArea("تقرير أرشيف الطلبات السابقة",adminState.ordersArchive)},window.exportMetaCatalogCsv=function(){const r=[["id","title","description","availability","condition","price","link","image_link","brand"]],d=adminState.settings&&adminState.settings.storeName||DEFAULT_SETTINGS.storeName;adminState.products.forEach(t=>{const a=Number(t.stock||0)>0?"in stock":"out of stock",l=t.img&&t.img.startsWith("http")?t.img:"";r.push([String(t.id),String(t.name||""),String(t.name||""),a,"new",`${Number(t.price||0)} EGP`,`https://mansoura-store.netlify.app/?product=${encodeURIComponent(String(t.id))}`,l,d])});const n=buildCsvBlobUrl(r),i=document.createElement("a");i.href=n,i.download=`meta-catalog-${new Date().toISOString().slice(0,10)}.csv`,i.click(),URL.revokeObjectURL(n),showAdminToast("تم تصدير ملف كتالوج Meta CSV بنجاح")};

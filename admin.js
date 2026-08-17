async function login(){
 const email=document.getElementById("email").value,password=document.getElementById("password").value;
 const {error}=await sb.auth.signInWithPassword({email,password});
 if(error){document.getElementById("loginMsg").textContent=error.message;return}
 showDash();
}
async function logout(){await sb.auth.signOut();location.reload()}
async function showDash(){document.getElementById("loginPanel").style.display="none";document.getElementById("dashboard").style.display="block";loadProducts();loadOrders();loadOffers()}
async function loadProducts(){const {data}=await sb.from("products").select("*").order("sort_order");let rows=(data||[]).map(p=>`<tr><td>${esc(p.name)}</td><td>₹${p.price}</td><td>${esc(p.unit||"")}</td><td>${p.active?"Active":"Hidden"}</td><td><button onclick="editProduct(${p.id},${JSON.stringify(p.name)},${p.price},${JSON.stringify(p.unit||"")})">Edit</button> <button onclick="toggleProduct(${p.id},${p.active})">${p.active?"Hide":"Show"}</button> <button onclick="deleteProduct(${p.id})">Delete</button></td></tr>`).join("");document.getElementById("productTable").innerHTML=`<table><tr><th>Name</th><th>Price</th><th>Unit</th><th>Status</th><th>Actions</th></tr>${rows}</table>`}
function esc(s){return String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]))}
async function addProduct(){let name=document.getElementById("pname").value.trim(),price=Number(document.getElementById("pprice").value),unit=document.getElementById("punit").value.trim();if(!name||!price)return alert("Enter product and price.");let {data}=await sb.from("products").select("sort_order").order("sort_order",{ascending:false}).limit(1);let sort=(data?.[0]?.sort_order||0)+1;await sb.from("products").insert({name,price,unit,sort_order:sort,active:true});document.getElementById("pname").value="";document.getElementById("pprice").value="";document.getElementById("punit").value="";loadProducts()}
async function editProduct(id,name,price,unit){let n=prompt("Product name",name);if(n===null)return;let p=prompt("Price",price);if(p===null)return;let u=prompt("Unit",unit);if(u===null)return;await sb.from("products").update({name:n,price:Number(p),unit:u}).eq("id",id);loadProducts()}
async function toggleProduct(id,active){await sb.from("products").update({active:!active}).eq("id",id);loadProducts()}
async function deleteProduct(id){if(confirm("Delete this product?")){await sb.from("products").delete().eq("id",id);loadProducts()}}
async function loadOrders(){
 let {data}=await sb.from("orders").select("*").order("created_at",{ascending:false}).limit(200);
 let today=new Date().toISOString().slice(0,10),todayRows=(data||[]).filter(o=>o.created_at?.slice(0,10)===today);
 document.getElementById("todayOrders").textContent=todayRows.length;document.getElementById("todaySales").textContent=todayRows.reduce((a,o)=>a+Number(o.total_amount||0),0);
 document.getElementById("customerCount").textContent=new Set((data||[]).map(o=>o.phone)).size;
 document.getElementById("ordersTable").innerHTML=`<table><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Action</th></tr>`+(data||[]).map(o=>`<tr><td>${o.id}<br><small>${new Date(o.created_at).toLocaleString()}</small></td><td>${esc(o.customer_name)}<br>${esc(o.phone)}<br>${esc(o.address)}</td><td>${(o.items||[]).map(i=>esc(i.name)+" × "+i.qty).join("<br>")}</td><td>₹${o.total_amount}</td><td>${esc(o.status)}</td><td><select onchange="updateStatus(${o.id},this.value)"><option ${o.status==="new"?"selected":""}>new</option><option ${o.status==="confirmed"?"selected":""}>confirmed</option><option ${o.status==="preparing"?"selected":""}>preparing</option><option ${o.status==="out_for_delivery"?"selected":""}>out_for_delivery</option><option ${o.status==="delivered"?"selected":""}>delivered</option><option ${o.status==="cancelled"?"selected":""}>cancelled</option></select></td></tr>`).join("")+"</table>"
}
async function updateStatus(id,status){await sb.from("orders").update({status}).eq("id",id);loadOrders()}
(async()=>{let {data:{session}}=await sb.auth.getSession();if(session)showDash()})();
async function addOffer(){
 const title=document.getElementById("offerTitle").value.trim();
 if(!title)return alert("Enter an offer title.");
 await sb.from("offers").insert({title,description:document.getElementById("offerDesc").value.trim(),start_date:document.getElementById("offerStart").value||null,end_date:document.getElementById("offerEnd").value||null,active:document.getElementById("offerActive").checked});
 document.getElementById("offerTitle").value=""; document.getElementById("offerDesc").value=""; document.getElementById("offerStart").value=""; document.getElementById("offerEnd").value="";
 loadOffers();
}
async function loadOffers(){
 const {data}=await sb.from("offers").select("*").order("created_at",{ascending:false});
 document.getElementById("offersTable").innerHTML="<table><tr><th>Offer</th><th>Dates</th><th>Status</th><th>Action</th></tr>"+(data||[]).map(o=>`<tr><td><b>${esc(o.title)}</b><br>${esc(o.description||"")}</td><td>${o.start_date||""} → ${o.end_date||""}</td><td>${o.active?"Shown":"Hidden"}</td><td><button onclick="editOffer(${o.id},${JSON.stringify(o.title)},${JSON.stringify(o.description||"")})">Edit</button> <button onclick="toggleOffer(${o.id},${o.active})">${o.active?"Hide":"Show"}</button> <button onclick="deleteOffer(${o.id})">Delete</button></td></tr>`).join("")+"</table>";
}
async function editOffer(id,title,description){
 const t=prompt("Offer title",title); if(t===null)return;
 const d=prompt("Offer description",description); if(d===null)return;
 await sb.from("offers").update({title:t,description:d}).eq("id",id); loadOffers();
}
async function toggleOffer(id,active){await sb.from("offers").update({active:!active}).eq("id",id);loadOffers();}
async function deleteOffer(id){if(confirm("Delete this offer?")){await sb.from("offers").delete().eq("id",id);loadOffers();}}

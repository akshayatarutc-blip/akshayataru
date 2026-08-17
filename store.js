let products=[], cart={}, locationValue="";
async function loadOffers(){const {data}=await sb.from("offers").select("*").eq("active",true).order("created_at",{ascending:false});const box=document.getElementById("offersGrid");if(box)box.innerHTML=(data&&data.length)?data.map(o=>`<div class="card"><h3>🔥 ${o.title}</h3><p>${o.description||""}</p><small>Limited-time offer</small></div>`).join(""):"<div class='panel'>No active offers today. Check back soon.</div>"}
async function loadProducts(){
 const {data,error}=await sb.from("products").select("*").eq("active",true).order("sort_order");
 if(error){document.getElementById("productsGrid").innerHTML="<p>Products are temporarily unavailable.</p>";return}
 products=data||[]; renderProducts();loadOffers();
}
function esc(s){return String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]))}
function renderProducts(){document.getElementById("productsGrid").innerHTML=products.map(p=>`<article class="card"><h3>🥛 ${esc(p.name)}</h3><div class="price">₹${Number(p.price).toFixed(0)}</div><p>${esc(p.unit||"")}</p><button class="btn" onclick="add(${p.id})">ADD TO CART</button></article>`).join("")}
function add(id){cart[id]=(cart[id]||0)+1;renderCart();document.getElementById("cart").scrollIntoView({behavior:"smooth"})}
function change(id,d){cart[id]=(cart[id]||0)+d;if(cart[id]<=0)delete cart[id];renderCart()}
function renderCart(){let ids=Object.keys(cart),total=0,box=document.getElementById("cartItems");if(!ids.length){box.innerHTML="Your cart is empty.";document.getElementById("total").textContent="0";return}box.innerHTML=ids.map(id=>{let p=products.find(x=>x.id==id),q=cart[id];total+=p.price*q;return `<div class="cartrow"><div><b>${esc(p.name)}</b><br>Quantity: ${q}</div><div><button onclick="change(${p.id},-1)">−</button> ${q} <button onclick="change(${p.id},1)">+</button></div></div>`}).join("");document.getElementById("total").textContent=total.toFixed(0)}
function getLocation(){if(!navigator.geolocation)return alert("Location is not supported.");document.getElementById("locationText").textContent="Getting location…";navigator.geolocation.getCurrentPosition(p=>{locationValue=`${p.coords.latitude.toFixed(6)}, ${p.coords.longitude.toFixed(6)}`;document.getElementById("locationText").textContent=locationValue},()=>document.getElementById("locationText").textContent="Location unavailable. Use address.")}
async function sendOrder(){
 let ids=Object.keys(cart);if(!ids.length)return alert("Add products to cart.");
 let name=document.getElementById("name").value.trim(),phone=document.getElementById("phone").value.trim(),address=document.getElementById("address").value.trim(),delivery=document.getElementById("delivery").value;
 if(!name||!phone||!address)return alert("Please enter name, mobile and address.");
 let total=0, lines=ids.map(id=>{let p=products.find(x=>x.id==id),q=cart[id];total+=p.price*q;return `• ${p.name} × ${q}`}).join("\n");
 const {data,error}=await sb.from("orders").insert({customer_name:name,phone,address,location:locationValue,delivery_type:delivery,total_amount:total,status:"new",items:ids.map(id=>{let p=products.find(x=>x.id==id);return {product_id:p.id,name:p.name,qty:cart[id],price:p.price}})}).select().single();
 if(error)return alert("Could not record order. Please try again.");
 const msg=`🥛 AKSHAYATARU ORDER\nOrder ID: ${data.id}\n\nCustomer: ${name}\nMobile: ${phone}\n\n${lines}\n\nDelivery: ${delivery}\nAddress: ${address}\nLocation: ${locationValue||"Not shared"}\n\nPlease confirm my order.`;
 window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,"_blank");
 cart={};renderCart();alert("Order recorded and WhatsApp opened.");
}
loadProducts();
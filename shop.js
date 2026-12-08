/* Sancta Maria shopping interactions */
(() => {
 const PRODUCTS = typeof products !== "undefined" ? products : [
  {id:1,name:"The Classic Edit",category:"Signature Collection",price:2499,description:"A timeless addition to your wardrobe, designed for effortless elegance.",image:"https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85",tag:"NEW ARRIVAL"},
  {id:2,name:"The Evening Look",category:"Evening Collection",price:3299,description:"A sophisticated look that brings confidence and contemporary elegance.",image:"https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85",tag:"BESTSELLER"},
  {id:3,name:"The Modern Muse",category:"Women's Collection",price:2799,description:"A carefully selected style for those who love understated luxury.",image:"https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85",tag:"NEW ARRIVAL"},
  {id:4,name:"The Signature Style",category:"Premium Collection",price:3599,description:"An expressive statement piece for your everyday fashion wardrobe.",image:"https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85",tag:"EXCLUSIVE"}
 ];
 const keys={wishlist:"sm_wishlist",favorites:"sm_favorites",cart:"sm_cart"};
 const read=k=>{try{return JSON.parse(localStorage.getItem(k)||"[]")}catch{return []}};
 const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
 const product=id=>PRODUCTS.find(p=>Number(p.id)===Number(id));
 const money=n=>"₹"+Number(n).toLocaleString("en-IN");
 const cartCount=()=>read(keys.cart).reduce((n,x)=>n+Number(x.qty||1),0);
 function counts(){document.querySelectorAll("[data-cart-count]").forEach(el=>el.textContent=cartCount())}
 function toast(msg){let el=document.getElementById("smToast");if(!el){el=document.createElement("div");el.id="smToast";el.style.cssText="position:fixed;z-index:9999;bottom:24px;left:50%;transform:translateX(-50%);background:#c7a879;color:#17130e;padding:13px 20px;font:11px Arial;letter-spacing:1px;box-shadow:0 8px 30px #0008;transition:opacity .2s";document.body.append(el)}el.textContent=msg;el.style.opacity="1";clearTimeout(window.smToastTimer);window.smToastTimer=setTimeout(()=>el.style.opacity="0",1800)}
 function addTo(kind,id){const p=product(id);if(!p)return;const a=read(keys[kind]);if(!a.includes(Number(p.id)))a.push(Number(p.id));save(keys[kind],a);toast(kind==="favorites"?"Added to favourites": "Added to wishlist")}
 function sizeDialog(id){
  const p=product(id);if(!p)return;
  let box=document.getElementById("smSizeDialog");
  if(!box){box=document.createElement("div");box.id="smSizeDialog";box.className="sm-size-backdrop";box.innerHTML='<section class="sm-size-panel" role="dialog" aria-modal="true" aria-labelledby="smSizeTitle"><button type="button" class="sm-size-close" aria-label="Close">×</button><span class="section-label">SANCTA MARIA COLLECTION</span><h2 id="smSizeTitle">Choose your <i>size</i></h2><p class="sm-size-product"></p><label for="smSizeSelect">SELECT YOUR SIZE</label><select id="smSizeSelect"><option value="">Choose size</option><option>XS</option><option>S</option><option>M</option><option>L</option><option>XL</option><option>XXL</option></select><button type="button" class="shop-primary" id="smConfirmAdd">ADD TO BAG</button></section>';document.body.append(box);
   box.addEventListener("click",e=>{if(e.target===box||e.target.closest(".sm-size-close"))box.classList.remove("active")});
  }
  box.dataset.productId=String(p.id);box.querySelector(".sm-size-product").textContent=p.name+" · "+money(p.price);box.querySelector("#smSizeSelect").value="";box.classList.add("active");
 }
 function addCart(id,size){const p=product(id);if(!p)return;const a=read(keys.cart);const old=a.find(x=>Number(x.id)===Number(p.id)&&x.size===size);if(old)old.qty++;else a.push({id:Number(p.id),size,qty:1});save(keys.cart,a);counts();toast("Added to your bag")}
 document.addEventListener("click",e=>{
  const f=e.target.closest("[data-favorite-id]");if(f){e.preventDefault();addTo("favorites",f.dataset.favoriteId);return}
  const w=e.target.closest("[data-wishlist-id]");if(w){e.preventDefault();addTo("wishlist",w.dataset.wishlistId);return}
  const c=e.target.closest("[data-cart-id]");if(c){e.preventDefault();sizeDialog(c.dataset.cartId);return}
  if(e.target.closest("#smConfirmAdd")){const box=document.getElementById("smSizeDialog"),size=box.querySelector("#smSizeSelect").value;if(!size){toast("Please select a size");return}addCart(box.dataset.productId,size);box.classList.remove("active");return}
  const a=e.target.closest("[data-remove-kind]");if(a){const k=keys[a.dataset.removeKind];save(k,read(k).filter(x=>{const id=typeof x==="number"?x:x.id;return id!==Number(a.dataset.id)||(a.dataset.size&&x.size!==a.dataset.size)}));renderPage();counts();return}
  const q=e.target.closest("[data-qty]");if(q){const a=read(keys.cart),item=a.find(x=>Number(x.id)===Number(q.dataset.id)&&x.size===q.dataset.size);if(item){item.qty=Math.max(1,item.qty+Number(q.dataset.qty));save(keys.cart,a);renderPage();counts()}return}
  const move=e.target.closest("[data-move-cart]");if(move){sizeDialog(move.dataset.moveCart);return}
 });
 function itemCard(p,kind,qty,size){return '<article class="shop-item"><img src="'+p.image+'" alt="'+p.name+'"><div><h3>'+p.name+'</h3><p>'+p.category+(size?' · Size '+size:'')+'</p><div class="shop-item-price">'+money(p.price)+(qty?' · Qty '+qty:'')+'</div></div><div class="shop-item-actions">'+(kind==="cart"?'<button data-qty="-1" data-id="'+p.id+'" data-size="'+(size||'')+'">−</button><button data-qty="1" data-id="'+p.id+'" data-size="'+(size||'')+'">+</button><button data-remove-kind="cart" data-id="'+p.id+'" data-size="'+(size||'')+'">Remove</button>':'<button data-move-cart="'+p.id+'">Add to bag</button><button data-remove-kind="'+kind+'" data-id="'+p.id+'">Remove</button>')+'</div></article>'}
 function empty(title,desc){return '<div class="shop-empty"><h2>'+title+'</h2><p>'+desc+'</p><a href="index.html#new-arrivals">EXPLORE COLLECTION</a></div>'}
 function renderPage(){
  const root=document.querySelector("[data-shop-page]");if(!root)return;
  const kind=root.dataset.shopPage,list=root.querySelector("[data-shop-list]");let html="",total=0;
  if(kind==="cart"){const rows=read(keys.cart);rows.forEach(x=>{const p=product(x.id);if(p){total+=p.price*x.qty;html+=itemCard(p,"cart",x.qty,x.size)}});list.innerHTML=html||empty("Your bag is waiting","Add something beautiful to your bag.");const sum=root.querySelector("[data-shop-total]");if(sum)sum.textContent=money(total);const checkout=root.querySelector("[data-checkout-link]");if(checkout)checkout.hidden=!rows.length}
  else if(kind==="checkout"){const rows=read(keys.cart);rows.forEach(x=>{const p=product(x.id);if(p){total+=p.price*x.qty;html+='<div class="shop-item"><img src="'+p.image+'" alt="'+p.name+'"><div><h3>'+p.name+'</h3><p>'+p.category+' · Size '+(x.size||'—')+' · Qty '+x.qty+'</p></div><strong class="shop-item-price">'+money(p.price*x.qty)+'</strong></div>'}});list.innerHTML=html||empty("Your bag is empty","Add products before checkout.");const sum=root.querySelector("[data-shop-total]");if(sum)sum.textContent=money(total);const form=root.querySelector("form");if(form)form.hidden=!rows.length}
  else{const ids=read(keys[kind]);ids.forEach(id=>{const p=product(id);if(p)html+=itemCard(p,kind)});list.innerHTML=html||empty(kind==="wishlist"?"Your wishlist is empty":"No favourites yet","Save the styles you love and find them here.")}
 }
 const form=document.querySelector("[data-checkout-form]");
 if(form)form.addEventListener("submit",e=>{e.preventDefault();const rows=read(keys.cart);if(!rows.length)return;const data=new FormData(form);const lines=rows.map(x=>{const p=product(x.id);return p?p.name+" · Size "+(x.size||"—")+" × "+x.qty+" — "+money(p.price*x.qty):""}).filter(Boolean).join("\n");const total=rows.reduce((n,x)=>{const p=product(x.id);return n+(p?p.price*x.qty:0)},0);const msg="Hello Sancta Maria! I would like to place an order.\n\n"+lines+"\n\nTotal: "+money(total)+"\nName: "+data.get("name")+"\nPhone: "+data.get("phone")+"\nAddress: "+data.get("address")+"\nPayment preference: "+data.get("payment")+"\n\nPlease confirm availability and payment instructions.";window.open("https://wa.me/917827053755?text="+encodeURIComponent(msg),"_blank","noopener,noreferrer")});
 document.querySelectorAll('a[href$=".html"],a[href*=".html#"]').forEach(a=>a.addEventListener("click",e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const u=new URL(a.href,location.href);if(u.origin!==location.origin)return;e.preventDefault();document.body.classList.add("page-leaving");setTimeout(()=>location.href=u.href,180)}));
 counts();renderPage();
})();
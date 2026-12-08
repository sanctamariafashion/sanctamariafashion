/* Sancta Maria shopping: browser-local wishlist, favorites and cart */
(() => {
 const PRODUCTS = [
  {id:1,name:"The Classic Edit",category:"Signature Collection",price:2499,image:"https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85"},
  {id:2,name:"The Evening Look",category:"Evening Collection",price:3299,image:"https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85"},
  {id:3,name:"The Modern Muse",category:"Women's Collection",price:2799,image:"https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85"},
  {id:4,name:"The Signature Style",category:"Premium Collection",price:3599,image:"https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85"}
 ];
 const keys={wishlist:"sm_wishlist",favorites:"sm_favorites",cart:"sm_cart"};
 const read=k=>{try{return JSON.parse(localStorage.getItem(k)||"[]")}catch{return []}};
 const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
 const product=id=>PRODUCTS.find(p=>p.id===Number(id));
 const money=n=>"₹"+Number(n).toLocaleString("en-IN");
 const cartCount=()=>read(keys.cart).reduce((n,x)=>n+Number(x.qty||1),0);
 function counts(){document.querySelectorAll("[data-cart-count]").forEach(el=>el.textContent=cartCount())}
 function addTo(k,id){const p=product(id);if(!p)return;const a=read(keys[k]);if(!a.includes(p.id))a.push(p.id);save(keys[k],a);counts();toast(k==="favorites"?"Added to favorites":k==="wishlist"?"Added to wishlist":"Added to bag")}
 function addCart(id){const p=product(id);if(!p)return;const a=read(keys.cart);const old=a.find(x=>x.id===p.id);if(old)old.qty++;else a.push({id:p.id,qty:1});save(keys.cart,a);counts();toast("Added to your bag")}
 function toast(msg){let el=document.get.getElementById?.("smToast");if(!el){el=document.createElement("div");el.id="smToast";el.style.cssText="position:fixed;z-index:9999;bottom:24px;left:50%;transform:translateX(-50%);background:#c7a879;color:#17130e;padding:13px 20px;font:11px Arial;letter-spacing:1px;box-shadow:0 8px 30px #0008";document.body.append(el)}el.textContent=msg;el.style.opacity="1";clearTimeout(window.smToastTimer);window.smToastTimer=setTimeout(()=>el.style.opacity="0",1800)}
 document.addEventListener("click",e=>{
  const f=e.target.closest("[data-favorite-id]");if(f){e.preventDefault();addTo("favorites",f.dataset.favoriteId);return}
  const w=e.target.closest("[data-wishlist-id]");if(w){e.preventDefault();addTo("wishlist",w.dataset.wishlistId);return}
  const c=e.target.closest("[data-cart-id]");if(c){e.preventDefault();addCart(c.dataset.cartId);return}
  const a=e.target.closest("[data-remove-kind]");if(a){const k=keys[a.dataset.removeKind];save(k,read(k).filter(x=>(typeof x==="number"?x:x.id)!==Number(a.dataset.id)));renderPage();counts();return}
  const q=e.target.closest("[data-qty]");if(q){const a=read(keys.cart),item=a.find(x=>x.id===Number(q.dataset.id));if(item){item.qty=Math.max(1,item.qty+Number(q.dataset.qty));save(keys.cart,a);renderPage();counts()}return}
  const move=e.target.closest("[data-move-cart]");if(move){addCart(move.dataset.moveCart);return}
 });
 function itemCard(p,kind,qty){return '<article class="shop-item"><img src="'+p.image+'" alt="'+p.name+'"><div><h3>'+p.name+'</h3><p>'+p.category+'</p><div class="shop-item-price">'+money(p.price)+(qty?' · Qty '+qty:'')+'</div></div><div class="shop-item-actions">'+(kind==="cart"?'<button data-qty="-1" data-id="'+p.id+'">−</button><button data-qty="1" data-id="'+p.id+'">+</button><button data-remove-kind="cart" data-id="'+p.id+'">Remove</button>':'<button data-move-cart="'+p.id+'">Add to bag</button><button data-remove-kind="'+kind+'" data-id="'+p.id+'">Remove</button>')+'</div></article>'}
 function empty(title,desc){return '<div class="shop-empty"><h2>'+title+'</h2><p>'+desc+'</p><a href="index.html#new-arrivals">EXPLORE COLLECTION</a></div>'}
 function renderPage(){
  const root=document.querySelector("[data-shop-page]");if(!root)return;
  const kind=root.dataset.shopPage,list=root.querySelector("[data-shop-list]");let html="",total=0;
  if(kind==="cart"){const rows=read(keys.cart);rows.forEach(x=>{const p=product(x.id);if(p){total+=p.price*x.qty;html+=itemCard(p,"cart",x.qty)}});list.innerHTML=html||empty("Your bag is waiting","Add something beautiful to your bag.");const sum=root.querySelector("[data-shop-total]");if(sum)sum.textContent=money(total);const checkout=root.querySelector("[data-checkout-link]");if(checkout)checkout.hidden=!rows.length}
  else if(kind==="checkout"){const rows=read(keys.cart);rows.forEach(x=>{const p=product(x.id);if(p){total+=p.price*x.qty;html+='<div class="shop-item"><img src="'+p.image+'" alt="'+p.name+'"><div><h3>'+p.name+'</h3><p>'+p.category+' · Qty '+x.qty+'</p></div><strong class="shop-item-price">'+money(p.price*x.qty)+'</strong></div>'}});list.innerHTML=html||empty("Your bag is empty","Add products before checkout.");const sum=root.querySelector("[data-shop-total]");if(sum)sum.textContent=money(total);const form=root.querySelector("form");if(form)form.hidden=!rows.length}
  else{const ids=read(keys[kind]);ids.forEach(id=>{const p=product(id);if(p)html+=itemCard(p,kind)});list.innerHTML=html||empty(kind==="wishlist"?"Your wishlist is empty":"No favorites yet", "Save the styles you love and find them here.")}
 }
 const form=document.querySelector("[data-checkout-form]");
 if(form)form.addEventListener("submit",e=>{e.preventDefault();const rows=read(keys.cart);if(!rows.length)return;const data=new FormData(form);const lines=rows.map(x=>{const p=product(x.id);return p?p.name+" × "+x.qty+" — "+money(p.price*x.qty):""}).filter(Boolean).join("\n");const total=rows.reduce((n,x)=>{const p=product(x.id);return n+(p?p.price*x.qty:0)},0);const msg="Hello Sancta Maria! I would like to place an order.\n\n"+lines+"\n\nTotal: "+money(total)+"\nName: "+data.get("name")+"\nPhone: "+data.get("phone")+"\nAddress: "+data.get("address")+"\nPayment preference: "+data.get("payment")+"\n\nPlease confirm availability and payment instructions.";window.open("https://wa.me/917827053755?text="+encodeURIComponent(msg),"_blank","noopener,noreferrer");});
 document.querySelectorAll('a[href$=".html"],a[href*=".html#"]').forEach(a=>a.addEventListener("click",e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const u=new URL(a.href,location.href);if(u.origin!==location.origin)return;e.preventDefault();document.body.classList.add("page-leaving");setTimeout(()=>location.href=u.href,180)}));
 counts();renderPage();
})();
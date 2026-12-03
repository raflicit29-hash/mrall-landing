(() => {
  const SUPABASE_URL = "https://sjwmeoqctebgilpvfzmd.supabase.co";
  const SUPABASE_KEY = "sb_publishable_0r10zRJ4HOI9bfOFZJeliw_QIqN-q4T";
  const STORE_URL = "https://raflicit29-hash.github.io/mrallstore/";
  const WA_NUMBER = "6287713538205";
  const host = document.getElementById("landingProducts");
  if (!host) return;
  const db = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
  const status = document.getElementById("landingProductStatus");
  const search = document.getElementById("landingSearch");
  let products = [];
  let filter = "all";
  const rupiah = n => new Intl.NumberFormat("id-ID", {style:"currency",currency:"IDR",maximumFractionDigits:0}).format(Number(n)||0);
  const esc = value => String(value ?? "").replace(/[&<>'"]/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[ch]));
  const isPromo = p => !!p.flash_sale && !!p.promo_start && !!p.promo_end && new Date(p.promo_start) <= new Date() && new Date(p.promo_end) > new Date() && Number(p.old_price) > Number(p.price);
  function render(){
    const q = (search.value || "").trim().toLowerCase();
    const shown = products.filter(p => {
      const text = (String(p.name||"")+" "+String(p.category||"")).toLowerCase();
      const available = Number(p.stock||0)>0 && (p.product_status||"ready")==="ready";
      return (!q || text.includes(q)) && (filter==="all" || (filter==="promo" && isPromo(p)) || (filter==="available" && available));
    }).slice(0,9);
    if(!shown.length){host.innerHTML='<div class="live-empty">Produk tidak ditemukan. <a href="https://wa.me/'+WA_NUMBER+'?text='+encodeURIComponent('Halo MR ALL, saya ingin dibantu mencari produk.')+'" style="color:#8fc2ff">Minta bantuan MR ALL via WhatsApp ↗</a></div>';return;}
    host.innerHTML=shown.map(p=>{
      const promo=isPromo(p),available=Number(p.stock||0)>0 && (p.product_status||"ready")==="ready";
      const image=p.image_url ? '<img loading="lazy" src="'+esc(p.image_url)+'" alt="'+esc(p.name)+'" onerror="this.outerHTML=\'<div class=&quot;live-product-art&quot;>▦</div>\'">' : '<div class="live-product-art">▦</div>';
      const price=Number(p.price)||0,shownPrice=promo?Number(p.price):price;
      const message='Halo MR ALL, saya tertarik dengan '+p.name+'. Harga '+rupiah(shownPrice)+'. Mohon info stok dan detail produk.';
      return '<article class="live-product">'+image+'<div class="live-product-body"><div class="live-product-category">'+esc(p.category||"Hardware")+(promo?' · PROMO AKTIF':'')+'</div><h3>'+esc(p.name)+'</h3><div class="live-price">'+rupiah(shownPrice)+(promo?'<span class="live-old">'+rupiah(p.old_price)+'</span>':'')+'</div><div class="live-stock">'+(available?'● Ready stock · '+Number(p.stock)+' unit':'● Stok perlu dikonfirmasi')+'</div><div class="live-actions"><a href="'+STORE_URL+'">Beli di Store ↗</a><a href="https://wa.me/'+WA_NUMBER+'?text='+encodeURIComponent(message)+'" target="_blank" rel="noopener">Tanya WA</a></div></div></article>';
    }).join("");
  }
  document.querySelectorAll(".live-tab").forEach(button=>button.addEventListener("click",()=>{
    filter=button.dataset.filter;
    document.querySelectorAll(".live-tab").forEach(b=>b.classList.toggle("active",b===button));
    render();
  }));
  search.addEventListener("input",render);
  (async()=>{
    try{
      if(!db) throw new Error("Koneksi katalog tidak tersedia");
      const {data,error}=await db.from("products").select("*,categories(name)").eq("active",true).order("created_at",{ascending:false}).limit(100);
      if(error) throw error;
      products=(data||[]).map(p=>{const legacy=Number(p.old_price)>0&&Number(p.old_price)<Number(p.price);return {...p,...(legacy?{price:p.old_price,old_price:p.price}:{}),category:p.categories?.name||"Hardware"};});
      status.textContent=products.length+" produk dari katalog MR ALL Store";
      render();
    }catch(error){
      status.textContent="Katalog gagal dimuat: "+(error?.message||"periksa koneksi");
      host.innerHTML='<div class="live-empty">Katalog sedang tidak tersedia. Silakan buka <a href="'+STORE_URL+'" style="color:#8fc2ff">MR ALL Store</a> atau <a href="https://wa.me/'+WA_NUMBER+'" style="color:#8fc2ff">hubungi admin</a>.</div>';
    }
  })();
  const campaignHost=document.getElementById("campaignCards");
  if(campaignHost){
    if(!db){campaignHost.innerHTML='<div class="live-empty">Promo belum dapat dimuat. Hubungi admin MR ALL untuk info terbaru.</div>';}
    else db.from("mr_all_campaigns").select("id,title,subtitle,description,campaign_type,badge,image_url,cta_label,whatsapp_message,starts_at,ends_at").eq("active",true).order("sort_order").then(({data,error})=>{
      if(error){campaignHost.innerHTML='<div class="live-empty">Promo terbaru bisa ditanyakan melalui <a href="https://wa.me/'+WA_NUMBER+'">WhatsApp MR ALL</a>.</div>';return;}
      const now=Date.now();
      const live=(data||[]).filter(x=>(!x.starts_at||new Date(x.starts_at).getTime()<=now)&&(!x.ends_at||new Date(x.ends_at).getTime()>now));
      campaignHost.innerHTML=live.length?live.map(x=>{
        const msg=x.whatsapp_message||("Halo MR ALL, saya ingin info promo: "+x.title);
        return '<article class="campaign-card">'+(x.image_url?'<img loading="lazy" src="'+esc(x.image_url)+'" alt="'+esc(x.title)+'">':'')+'<div class="campaign-meta">'+esc(x.badge||x.campaign_type||"PROMO")+'</div><h3>'+esc(x.title)+'</h3><p>'+esc(x.subtitle||x.description||"Hubungi admin untuk detail penawaran.")+'</p><a class="btn primary" target="_blank" rel="noopener" href="https://wa.me/'+WA_NUMBER+'?text='+encodeURIComponent(msg)+'">'+esc(x.cta_label||"Tanya via WhatsApp")+' ↗</a></article>';
      }).join(""):'<div class="live-empty">Belum ada campaign aktif. Pantau promo melalui WhatsApp MR ALL.</div>';
    });
  }
  const upgradeForm=document.getElementById("upgradeForm");
  if(upgradeForm) upgradeForm.addEventListener("submit",event=>{
    event.preventDefault();
    const fields=[
      ["Jenis perangkat",document.getElementById("deviceType").value],
      ["Storage saat ini",document.getElementById("storageNow").value],
      ["RAM saat ini",document.getElementById("ramNow").value],
      ["Kebutuhan",document.getElementById("upgradeGoal").value],
      ["Anggaran",document.getElementById("budget").value],
      ["Catatan",document.getElementById("deviceNote").value||"-"]
    ];
    const message="Halo MR ALL, saya ingin konsultasi upgrade perangkat.\\n\\n"+fields.map(([k,v])=>k+": "+v).join("\\n")+"\\n\\nMohon bantu cek opsi dan kompatibilitasnya.";
    window.open("https://wa.me/"+WA_NUMBER+"?text="+encodeURIComponent(message),"_blank","noopener");
  });
})();
/* ============================================================
   Vansh Diora — site app (view mode).
   Reads data/*.json, renders hash routes. edit.js adds edit mode
   when the local editor server (serve.py) is running.
   ============================================================ */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const FILES=["site","about","experiences","writing","trips","library","projects","quotes","photos","gadgets"];
const DEFAULTS={site:{},about:{sections:[]},experiences:[],writing:[],trips:{states:[],trips:[]},library:[],projects:{projects:[],milestones:[]},quotes:[],photos:[],gadgets:[]};
const S={data:{},edit:false,canEdit:false,f:{},maps:[],cleanup:[]};
const D=k=>S.data[k]??DEFAULTS[k];
const vis=x=>x&&(S.edit||!x.draft);
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- small helpers */
const hash=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))|0;return Math.abs(h)};
const hue=s=>hash(s)%360;
const pd=v=>{const m=String(v||"").match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/);return m?new Date(+m[1],(+m[2]||1)-1,+m[3]||1):null};
const hasDay=v=>/^\d{4}-\d{2}-\d{2}/.test(String(v||""));
const MON=["January","February","March","April","May","June","July","August","September","October","November","December"];
const fmt=(v,style)=>{const d=pd(v);if(!d)return esc(v||"");if(style==="short"){if(!hasDay(v))return /^\d{4}-\d{2}/.test(v)?MON[d.getMonth()].slice(0,3)+" "+d.getFullYear():String(d.getFullYear());return MON[d.getMonth()].slice(0,3)+" "+d.getDate()}
  if(!hasDay(v))return /^\d{4}-\d{2}/.test(v)?MON[d.getMonth()]+" "+d.getFullYear():String(d.getFullYear());return MON[d.getMonth()]+" "+d.getDate()+", "+d.getFullYear()};
const byDate=(a,b)=>(pd(b.date||b.start)||0)-(pd(a.date||a.start)||0);
const NUMW=["Zero","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Eleven","Twelve","Thirteen","Fourteen","Fifteen","Sixteen","Seventeen","Eighteen","Nineteen","Twenty"];
const dayWord=i=>NUMW[i]||String(i);
const words=s=>String(s||"").trim().split(/\s+/).filter(Boolean).length;
const md=s=>{s=String(s||"");if(window.marked&&window.DOMPurify)return DOMPurify.sanitize(marked.parse(s,{breaks:false}));return s.split(/\n{2,}/).map(p=>"<p>"+esc(p)+"</p>").join("")};
const plain=s=>String(s||"").replace(/[#*_>`\[\]()!-]/g,"").replace(/\s+/g," ").trim();
const excerpt=(s,n=170)=>{const p=plain(s);return p.length>n?p.slice(0,n).replace(/\s\S*$/,"")+"…":p};
function toast(t){const el=$("#toast");el.textContent=t;el.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove("show"),2200)}

/* ---------- icons */
const IC={
  home:'<path d="M4 11.2 12 4l8 7.2V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>',
  about:'<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20c1.4-3.7 4.3-5.6 7.5-5.6s6.1 1.9 7.5 5.6"/>',
  experiences:'<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M9 8h6M9 12h6M9 16h3.5"/>',
  writing:'<path d="M4 20l4.2-1L19.5 7.7a2.1 2.1 0 0 0-3-3L5.2 16z"/><path d="M14.5 6.5l3 3"/>',
  trips:'<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6z"/><path d="M9 4v14M15 6v14"/>',
  library:'<rect x="4" y="4" width="4.2" height="16" rx="1"/><rect x="10" y="4" width="4.2" height="16" rx="1"/><path d="m16.6 5.4 3.2.9-3.6 13.6-3.1-.8"/>',
  projects:'<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
  quotes:'<path d="M9.5 7.5C6.8 8.3 5 10.4 5 13.4V17h4.5v-4.4H7.4c0-1.6.9-2.8 2.5-3.5zM18.5 7.5c-2.7.8-4.5 2.9-4.5 5.9V17h4.5v-4.4h-2.1c0-1.6.9-2.8 2.5-3.5z"/>',
  photos:'<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8.5 7 10 4.5h4L15.5 7"/><circle cx="12" cy="13.5" r="3.4"/>',
  search:'<circle cx="11" cy="11" r="6.2"/><path d="m20 20-4.6-4.6"/>',
  pencil:'<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  arrow:'<path d="M7 17 17 7M8.5 7H17v8.5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  left:'<path d="M15 5l-7 7 7 7"/>',
  gadgets:'<rect x="4" y="5" width="16" height="11" rx="1.8"/><path d="M2.5 19h19"/>',
  pin:'<path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
};
const ico=(k,cls)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"'+(cls?' class="'+cls+'"':"")+">"+IC[k]+"</svg>";
const themeIco='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><g class="ti-sun" style="transform-origin:12px 12px"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></g><path class="ti-moon" style="transform-origin:12px 12px" d="M19.5 14.2A7.8 7.8 0 0 1 9.8 4.5a7.8 7.8 0 1 0 9.7 9.7z"/></svg>';

/* ---------- sections (nav) */
const NAV=[
  ["","Home","home","var(--accent)"],
  ["about","About","about","var(--sky)"],
  ["experiences","Experiences","experiences","var(--green)"],
  ["trips","Trips","trips","var(--clay)"],
  ["library","Library","library","var(--rose)"],
  ["projects","Projects","projects","var(--accent)"],
  ["quotes","Quotes","quotes","var(--green)"],
  ["photos","Photos","photos","var(--sky)"],
  ["gadgets","Gadgets","gadgets","var(--plum)"],
];
function renderRail(){
  let cur=route()[0]||"";if(cur==="writing")cur="experiences";
  $("#rail").innerHTML=NAV.map(([r,l,i])=>'<a href="#/'+r+'" class="'+(cur===r?"on":"")+'" aria-label="'+l+'"'+(cur===r?' aria-current="page"':"")+">"+ico(i)+'<span class="tip">'+l+"</span></a>").join("")+
    '<span class="sep"></span><button id="searchBtn" aria-label="Search">'+ico("search")+'<span class="tip">Search<kbd>⌘K</kbd></span></button>'+
    '<button id="palBtn" aria-label="Colours" aria-haspopup="true"><span class="palico"></span><span class="tip">Colours</span></button>'+
    '<button id="themeBtn" aria-label="Switch light or dark">'+themeIco+'<span class="tip">Light / dark</span></button>'+
    (S.canEdit?'<button id="editBtn" class="'+(S.edit?"on":"")+'" aria-label="Edit mode" aria-pressed="'+S.edit+'">'+ico("pencil")+'<span class="tip">'+(S.edit?"Done editing":"Edit my site")+"<kbd>E</kbd></span></button>":"");
}

/* ---------- theme */
const isDark=()=>{const t=document.documentElement.dataset.theme;return t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches};
function toggleTheme(){const next=isDark()?"light":"dark";const apply=()=>{document.documentElement.dataset.theme=next;try{localStorage.setItem("vd-theme",next)}catch(e){}syncThemeColor();S.maps.forEach(m=>m._vdTiles&&m._vdTiles())};
  if(document.startViewTransition&&!reduce)document.startViewTransition(apply);else apply()}

/* ---------- colour palettes (tokens live in palettes.css; "paper" is the original in site.css) */
const PALS=[["porcelain","Porcelain","#F7F7F4","#2F45C8","#0E0F12","#93A3FF"],["sage","Sage","#EDF0E9","#2E6A52","#0F1411","#8ED0AE"],["sky","Sky","#EEF2F8","#2753C4","#0C111D","#8DAFFF"],["blush","Blush","#F8F0EE","#A53B56","#151012","#F29AB0"],["graphite","Graphite","#FFFFFF","#111113","#000000","#F2F2F3"],["paper","Paper","#F4EFE7","#3646B0","#0F121B","#97A4FF"]];
const curPal=()=>document.documentElement.dataset.palette||"porcelain";
function syncThemeColor(){const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=getComputedStyle(document.documentElement).getPropertyValue("--bg").trim()}
function applyPalette(p){const apply=()=>{document.documentElement.dataset.palette=p;syncThemeColor()};if(document.startViewTransition&&!reduce)document.startViewTransition(apply);else apply()}
function setPalette(p){applyPalette(p);
  if(S.edit&&window.VDEdit&&VDEdit.setSitePalette){try{localStorage.removeItem("vd-palette");localStorage.setItem("vd-site-palette",p)}catch(e){}VDEdit.setSitePalette(p)}
  else{try{localStorage.setItem("vd-palette",p)}catch(e){}}
  $$("#palpop [data-pal]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.pal===p))}
function togglePalPop(){let pop=$("#palpop");if(pop){pop.remove();return}const dk=isDark();
  pop=document.createElement("div");pop.id="palpop";pop.className="palpop";pop.setAttribute("role","dialog");pop.setAttribute("aria-label","Colours");
  pop.innerHTML='<b>Colours</b><div class="palgrid">'+PALS.map(([k,n,lb,la,db,da])=>'<button type="button" data-pal="'+k+'" aria-pressed="'+(k===curPal())+'"><span class="sw" style="background:'+(dk?db:lb)+'"><i style="background:'+(dk?da:la)+'"></i></span>'+n+"</button>").join("")+"</div>"+
   '<small>'+(S.edit?"Editing: your pick becomes the colours everyone sees.":"Just for you, on this browser.")+"</small>";
  document.body.appendChild(pop);$("[aria-pressed=true]",pop)?.focus()}
document.addEventListener("click",e=>{const pop=$("#palpop");if(!pop)return;const b=e.target.closest("[data-pal]");if(b){setPalette(b.dataset.pal);return}if(!e.target.closest("#palpop")&&!e.target.closest("#palBtn"))pop.remove()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")$("#palpop")?.remove()});

/* ---------- edit helpers used by views (no-ops unless editing) */
const PAGEDEF={};
// A page's title + intro line. Text comes from site.json "pages" if set; in edit mode clicking it opens the editor.
function aboutTitle(){PAGEDEF.about={title:"About me",lede:""};const t=(((D("site").pages)||{}).about||{}).title||"About me";const w=t.trim().split(/\s+/);return w.length>1?esc(w.slice(0,-1).join(" "))+" <em>"+esc(w[w.length-1])+"</em>":esc(t)}
function PH(key,title,lede){PAGEDEF[key]={title,lede};const o=((D("site").pages)||{})[key]||{};const t=o.title||title,l=o.lede!=null&&o.lede!==""?o.lede:lede;
  return '<div'+ce("page:"+key)+'><h1 class="ptitle">'+esc(t)+'</h1><p class="lede">'+esc(l)+"</p></div>"}
// click-to-edit wrapper attributes (only in edit mode)
const ce=k=>S.edit?' class="clickedit" data-edit="'+esc(k)+'" title="Click to edit"':"";
const ed=(kind,id,float)=>S.edit?'<button class="edit-chip'+(float?" float":"")+'" data-edit="'+esc(kind)+":"+esc(id||"")+'" type="button">'+ico("pencil")+"Edit</button>":"";
const addCard=(kind,label,extra)=>S.edit?'<button class="addcard" data-new="'+esc(kind)+'"'+(extra?' data-preset="'+esc(extra)+'"':"")+' type="button">'+ico("plus")+'<span>'+esc(label)+"</span></button>":"";
const draftTag=x=>x&&x.draft?' <span class="tag draft">Draft</span>':"";

/* ---------- covers */
function cover(it,kind){kind=kind||it.kind||"book";
  if(it.cover)return '<div class="cv '+kind+'"><img src="'+esc(it.cover)+'" alt="" loading="lazy"></div>';
  return '<div class="cv '+kind+'"><div class="cvgen '+kind+'" style="--h:'+hue(it.title)+'"><small>'+esc(it.creator||(kind==="book"?"A book":""))+"</small><b>"+esc(it.title)+"</b>"+(kind==="show"?"<i>SERIES</i>":kind==="movie"?"<i>FILM</i>":"")+"</div></div>"}
const MOUNT='<svg viewBox="0 0 400 120" preserveAspectRatio="none"><path fill="rgba(0,0,0,.55)" d="M0 120 L0 80 L60 40 L110 75 L170 20 L240 85 L300 45 L360 80 L400 60 L400 120Z"/></svg>';
const genBg=seed=>'<div class="gen" style="--h:'+hue(seed)+'">'+MOUNT+"</div>";
const img=(src,alt,cls)=>src?'<img src="'+esc(src)+'" alt="'+esc(alt||"")+'" loading="lazy"'+(cls?' class="'+cls+'"':"")+">":"";

/* ---------- chips with sliding pill */
function chips(key,opts,def){const cur=S.f[key]??def;S.f[key]=cur;
  return '<div class="chips" data-chips="'+key+'"><span class="pill"></span>'+opts.map(([v,l,n])=>'<button type="button" data-v="'+esc(v)+'" class="'+(v===cur?"on":"")+'">'+esc(l)+(n!=null?'<span class="n">'+n+"</span>":"")+"</button>").join("")+"</div>"}
function placePills(root=document){$$(".chips",root).forEach(c=>{const on=$("button.on",c),p=$(".pill",c);if(!on||!p)return;p.style.width=on.offsetWidth+"px";p.style.height=on.offsetHeight+"px";p.style.top=on.offsetTop+"px";p.style.transform="translateX("+on.offsetLeft+"px)"})}
const refreshers={};

/* ---------- maps */
// OpenStreetMap tiles; colour is tuned per theme in CSS (.mapbox filters), so no API key is needed.
function mkMap(el,opts){if(!window.L||!el)return null;
  const m=L.map(el,Object.assign({zoomControl:true,scrollWheelZoom:false,attributionControl:true},opts||{}));
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',maxZoom:19}).addTo(m);
  m._vdTiles=()=>{};S.maps.push(m);return m}

/* ---------- lightbox */
function lightbox(list,i){if(!list.length)return;let k=i||0;const ov=$("#overlay");
  const draw=()=>{ov.innerHTML='<div class="lb" role="dialog" aria-label="Photo"><img src="'+esc(list[k].src)+'" alt="'+esc(list[k].caption||"")+'"><p>'+esc(list[k].caption||"")+(list.length>1?' <span style="opacity:.5">· '+(k+1)+"/"+list.length+"</span>":"")+"</p>"+
    (list.length>1?'<button class="pv" aria-label="Previous">‹</button><button class="nx" aria-label="Next">›</button>':"")+'<button class="cl" aria-label="Close">✕</button></div>'};
  const close=()=>{ov.innerHTML="";document.removeEventListener("keydown",key)};
  const key=e=>{if(e.key==="Escape")close();if(e.key==="ArrowRight"){k=(k+1)%list.length;draw()}if(e.key==="ArrowLeft"){k=(k-1+list.length)%list.length;draw()}};
  draw();document.addEventListener("keydown",key);
  ov.onclick=e=>{if(e.target.closest(".pv")){k=(k-1+list.length)%list.length;draw()}else if(e.target.closest(".nx")){k=(k+1)%list.length;draw()}else if(e.target.closest(".cl")||e.target.classList.contains("lb"))close()}}
function modal(html,onClose){const ov=$("#overlay");ov.innerHTML='<div class="scrim"></div><div class="modal" role="dialog" aria-modal="true"><button class="x" aria-label="Close">✕</button>'+html+"</div>";
  const close=()=>{ov.innerHTML="";document.removeEventListener("keydown",k);onClose&&onClose()};const k=e=>{if(e.key==="Escape")close()};document.addEventListener("keydown",k);
  $(".scrim",ov).onclick=close;$(".x",ov).onclick=close;return close}

/* ---------- command palette */
function searchIndex(){const I=[];NAV.forEach(([r,l])=>I.push({k:"Page",t:l,h:"#/"+r}));
  D("experiences").filter(vis).forEach(x=>I.push({k:x.type||"Entry",t:x.title,s:fmt(x.date),h:"#/experiences/"+x.id}));
  D("writing").filter(vis).forEach(x=>I.push({k:"Writing",t:x.title,s:x.subtitle,h:"#/writing/"+x.id}));
  D("trips").trips.filter(vis).forEach(x=>I.push({k:"Trip",t:x.title,s:x.place,h:"#/trips/"+x.slug}));
  D("library").filter(vis).forEach(x=>I.push({k:x.kind,t:x.title,s:x.creator,h:"#/library/"+x.id}));
  D("projects").projects.filter(vis).forEach(x=>I.push({k:"Project",t:x.name,s:x.desc,h:"#/projects/"+x.id}));
  D("quotes").filter(vis).forEach(x=>I.push({k:"Quote",t:x.text,s:x.who,h:"#/quotes"}));return I}
function openSearch(){const ov=$("#overlay");const I=searchIndex();let sel=0,res=I.slice(0,9);
  ov.innerHTML='<div class="scrim"></div><div class="cmdk" role="dialog" aria-label="Search"><input placeholder="Search trips, books, writing…" aria-label="Search"><ul></ul><div class="foot">↑↓ to move · Enter to open · Esc to close</div></div>';
  const inp=$("input",ov),ul=$("ul",ov);
  const draw=()=>{ul.innerHTML=res.length?res.map((r,i)=>'<li><a href="'+esc(r.h)+'" class="'+(i===sel?"sel":"")+'"><small>'+esc(r.k)+"</small><span><b>"+esc(excerpt(r.t,70))+"</b>"+(r.s?' <span class="sub small">'+esc(excerpt(r.s,50))+"</span>":"")+"</span></a></li>").join(""):'<li class="sub" style="padding:14px">Nothing found.</li>'};
  const close=()=>{ov.innerHTML="";document.removeEventListener("keydown",key)};
  const key=e=>{if(e.key==="Escape")close();else if(e.key==="ArrowDown"){sel=Math.min(sel+1,res.length-1);draw();e.preventDefault()}else if(e.key==="ArrowUp"){sel=Math.max(sel-1,0);draw();e.preventDefault()}else if(e.key==="Enter"&&res[sel]){location.hash=res[sel].h.slice(1);close()}};
  inp.oninput=()=>{const q=inp.value.toLowerCase().trim();sel=0;res=(q?I.filter(r=>(r.t+" "+(r.s||"")+" "+r.k).toLowerCase().includes(q)):I).slice(0,12);draw()};
  draw();document.addEventListener("keydown",key);$(".scrim",ov).onclick=close;ul.onclick=e=>{if(e.target.closest("a"))close()};setTimeout(()=>inp.focus(),30)}

/* ---------- footer */
function foot(){const s=D("site");const links=(s.links||[]).filter(l=>l.url);
  return '<footer class="foot"><span>© '+new Date().getFullYear()+" "+esc(s.name||"Vansh Diora")+" · "+esc(s.location||"")+'</span><span style="display:flex;gap:16px;flex-wrap:wrap">'+links.map(l=>'<a href="'+esc(l.url)+'" target="_blank" rel="noopener">'+esc(l.label)+"</a>").join("")+'<a href="#" data-search>Search ⌘K</a></span></footer>'}

/* ============================================================ VIEWS */
const V={};

/* ---------- HOME */
V[""]=()=>{const s=D("site"),photos=D("photos"),pmap=Object.fromEntries(photos.map(p=>[p.id,p]));
  const reading=D("library").filter(vis).find(x=>x.kind==="book"&&x.status==="doing")||D("library").filter(vis).find(x=>x.kind==="book"&&x.status==="want");
  const watching=D("library").filter(vis).find(x=>x.kind!=="book"&&x.status==="doing");
  const building=D("projects").projects.filter(vis).find(x=>x.status==="building");
  const lastTrip=[...D("trips").trips.filter(vis)].sort(byDate)[0];
  const now=[reading&&["Reading "+reading.title,"#/library/"+reading.id,"var(--rose)"],watching&&["Watching "+watching.title,"#/library/"+watching.id,"var(--clay)"],building&&["Building "+building.name,"#/projects/"+building.id,"var(--accent)"],["Based in "+(s.location||"Charlotte"),"#/about","var(--green)"]].filter(Boolean);
  const feedItems=homeFeed();const nm=(()=>{const w=String(s.name||"Vansh Diora").trim().split(/\s+/);return[w[0],w.slice(1).join(" ")]})();
  return '<div class="wide page-in">'+
  '<section class="hero"><div><div'+ce("site:")+'><h1><span class="ln"><span>'+esc(nm[0])+'</span></span>'+(nm[1]?'<span class="ln"><span>'+esc(nm[1])+"</span></span>":"")+"</h1>"+
    '<p class="lede">'+esc(s.intro||"")+"</p>"+'<span class="sign" aria-hidden="true">'+esc(s.signature||nm[0])+"</span></div>"+
    '<div class="nowline">'+now.map(([t,h,c])=>'<a href="'+h+'" style="--c:'+c+'"><i></i>'+esc(t)+"</a>").join("")+"</div>"+ed("site","",false)+"</div>"+
    '<div class="desk" id="desk" aria-label="A desk of photos you can move around"></div></section>'+
  '<div class="tabs" role="tablist">'+[["all","Everything"],["experiences","Experiences"],["trips","Trips"],["library","Library"]].map(([k,l])=>'<button role="tab" data-ftab="'+k+'" class="'+((S.f.home||"all")===k?"on":"")+'">'+l+"</button>").join("")+"</div>"+
  '<div class="feed" id="homeFeed">'+feedHTML(feedItems)+"</div>"+
  '<div class="sec-row"><h2>Look around</h2></div><div class="rooms">'+NAV.slice(1).map(([r,l,i,c])=>'<a class="room" href="#/'+r+'" style="--c:'+c+'">'+ico(i)+"<b>"+l+'</b><small>'+esc(roomBlurb(r))+'</small><span class="ct">'+roomCount(r)+"</span></a>").join("")+"</div>"+
  foot()+"</div>"};
function roomBlurb(r){return{about:"Who I am, what I'm good at, what I'm working on",experiences:"Days, events, memories, longer stories, and what I thought of what I read and watched",gadgets:"The things I use every day, and what I want next",writing:"Money stories, stories I've heard, memories",trips:"Every trip, day by day, on a map",library:"Books, films and shows, with what I thought",projects:"Things I've built and milestones",quotes:"Lines that stopped me, and where I found them",photos:"Moments worth keeping"}[r]||""}
function roomCount(r){const n={gadgets:D("gadgets").filter(vis).length,experiences:D("experiences").filter(vis).length+D("writing").filter(vis).length,writing:D("writing").filter(vis).length,trips:D("trips").trips.filter(vis).length,library:D("library").filter(vis).length,projects:D("projects").projects.filter(vis).length,quotes:D("quotes").filter(vis).length,photos:D("photos").length}[r];return n==null?"":n}
function homeFeed(){const I=[];
  D("writing").filter(vis).forEach(x=>I.push({g:"experiences",k:"Writing",t:x.title,s:x.subtitle,d:x.date,h:"#/writing/"+x.id,dr:x.draft}));
  D("experiences").filter(vis).forEach(x=>I.push({g:"experiences",k:x.type||"Entry",t:x.title,s:excerpt(x.body,90),d:x.date,h:"#/experiences/"+x.id,dr:x.draft}));
  D("trips").trips.filter(vis).forEach(x=>I.push({g:"trips",k:"Trip",t:x.title,s:x.subtitle||x.place,d:x.start,h:"#/trips/"+x.slug,dr:x.draft}));
  D("library").filter(vis).forEach(x=>I.push({g:"library",k:{book:"Book",movie:"Film",show:"Show"}[x.kind]||"Library",t:x.title,s:x.review?excerpt(x.review,90):[x.creator,{want:"On the list",doing:"In progress",done:"Finished"}[x.status]].filter(Boolean).join(" · "),d:x.date,h:"#/library/"+x.id,dr:x.draft}));
  return I.sort((a,b)=>(pd(b.d)||0)-(pd(a.d)||0))}
function feedHTML(items){const g=S.f.home||"all";const l=items.filter(x=>g==="all"||x.g===g).slice(0,9);
  return l.length?l.map(x=>'<a href="'+esc(x.h)+'"><span class="k">'+esc(x.k)+"</span><span><b>"+esc(x.t)+(x.dr?' <span class="tag draft">Draft</span>':"")+"</b>"+(x.s?"<small>"+esc(x.s)+"</small>":"")+"</span><time>"+(x.d?fmt(x.d,"short")+(pd(x.d)?" "+pd(x.d).getFullYear():""):"")+"</time></a>").join(""):'<div class="empty"><b>Nothing here yet</b>Soon.</div>'}

/* the desk */
function setupDesk(){const el=$("#desk");if(!el)return;const s=D("site"),P=D("photos"),pm=Object.fromEntries(P.map(p=>[p.id,p]));
  const objs=[];(s.deskPhotos||P.slice(0,5).map(p=>p.id)).map(id=>pm[id]).filter(Boolean).slice(0,5).forEach(p=>objs.push({k:"photo",p,html:'<div class="polaroid"><img src="'+esc(p.src)+'" alt="'+esc(p.caption)+'" draggable="false"><span>'+esc(p.caption||p.year||"")+"</span></div>"}));
  const q=D("quotes").filter(x=>!x.draft);const qq=q.length?q[hash(new Date().toDateString())%q.length]:null;
  objs.push({k:"note",html:'<div class="stickynote">'+(qq?"“"+esc(excerpt(qq.text,90))+"”<small>— "+esc(qq.who||"")+"</small>":"Hey! I'm Vansh.<small>Drag things around. Click a photo.</small>")+"</div>",go:qq?"#/quotes":null});
  const t=[...D("trips").trips.filter(x=>!x.draft)].sort(byDate)[0];
  if(t)objs.push({k:"ticket",html:'<div class="ticket"><div class="a"><span class="label">Boarding pass</span><b>'+esc(t.title)+'</b><span class="label">'+esc(t.place||"")+(t.start?" · "+fmt(t.start,"short"):"")+'</span></div><div class="b">Trip</div></div>',go:"#/trips/"+t.slug});
  const bk=D("library").find(x=>!x.draft&&x.kind==="book"&&x.status!=="done");
  if(bk)objs.push({k:"book",html:'<div class="bookobj">'+cover(bk,"book")+"</div>",go:"#/library/"+bk.id});
  el.innerHTML=objs.map((o,i)=>'<div class="obj" data-i="'+i+'" tabindex="0" role="button" aria-label="'+esc(o.k==="photo"?o.p.caption||"Photo":o.k)+'">'+o.html+"</div>").join("")+'<div class="hint">drag me · <button type="button" id="toss">toss again</button></div>';
  const SPOTS=[[.03,.05,-7],[.33,.0,4],[.62,.07,-3],[.08,.5,5],[.40,.44,-5],[.70,.54,7],[.80,.0,4],[.0,.78,-3],[.52,.78,3]];
  let z=10;const W=()=>el.clientWidth,H=()=>el.clientHeight;
  const place=(o,i,rand)=>{const n=$('[data-i="'+i+'"]',el);const sp=SPOTS[i%SPOTS.length];const w=n.offsetWidth,h=n.offsetHeight;
    const x=rand?Math.random()*(W()-w):sp[0]*(W()-w),y=rand?Math.random()*(H()-h-20):Math.min(sp[1]*(H()-h),H()-h-20),r=rand?(Math.random()*16-8):sp[2];
    o.x=x;o.y=y;o.r=r;n.style.transform="translate("+x+"px,"+y+"px) rotate("+r+"deg)";n.style.zIndex=++z};
  const layout=rand=>objs.forEach((o,i)=>place(o,i,rand));
  requestAnimationFrame(()=>layout(false));
  $$("img",el).forEach(im=>im.complete||im.addEventListener("load",()=>{if(!objs.some(o=>o.moved))layout(false)},{once:true}));
  $("#toss").onclick=()=>layout(true);
  el.addEventListener("pointerdown",e=>{const n=e.target.closest(".obj");if(!n||e.button>0)return;const i=+n.dataset.i,o=objs[i];
    const sx=e.clientX,sy=e.clientY,ox=o.x,oy=o.y;let moved=false;n.setPointerCapture(e.pointerId);n.classList.add("dragging","lift");n.style.zIndex=++z;
    const mv=ev=>{const dx=ev.clientX-sx,dy=ev.clientY-sy;if(Math.abs(dx)+Math.abs(dy)>4)moved=true;
      o.x=Math.max(-30,Math.min(W()-n.offsetWidth+30,ox+dx));o.y=Math.max(-20,Math.min(H()-n.offsetHeight+10,oy+dy));
      n.style.transform="translate("+o.x+"px,"+o.y+"px) rotate("+(o.r+dx*.04)+"deg) scale(1.04)"};
    const up=()=>{n.removeEventListener("pointermove",mv);n.classList.remove("dragging","lift");o.moved=o.moved||moved;
      if(moved){o.r=o.r+(Math.random()*6-3);n.style.transform="translate("+o.x+"px,"+o.y+"px) rotate("+o.r+"deg)"}else openObj(o)};
    n.addEventListener("pointermove",mv);n.addEventListener("pointerup",up,{once:true});n.addEventListener("pointercancel",up,{once:true})});
  el.addEventListener("keydown",e=>{const n=e.target.closest(".obj");if(n&&(e.key==="Enter"||e.key===" ")){e.preventDefault();openObj(objs[+n.dataset.i])}});
  function openObj(o){if(o.k==="photo"){const ps=objs.filter(x=>x.k==="photo").map(x=>({src:x.p.src,caption:[x.p.caption,x.p.year].filter(Boolean).join(", ")}));lightbox(ps,objs.filter(x=>x.k==="photo").indexOf(o))}else if(o.go)location.hash=o.go.slice(1)}
  let rt;const onR=()=>{clearTimeout(rt);rt=setTimeout(()=>{if(!objs.some(o=>o.moved))layout(false)},150)};addEventListener("resize",onR);S.cleanup.push(()=>removeEventListener("resize",onR));
}

/* ---------- ABOUT */
V.about=()=>{const a=D("about");const secs=(a.sections||[]).filter(x=>S.edit||!x.hidden);
  const body=x=>{const it=x.items||[];
    if(x.kind==="text")return '<div class="prose">'+md(x.text)+"</div>";
    if(x.kind==="chips")return '<div class="cloud">'+it.map(i=>"<span>"+esc(i)+"</span>").join("")+"</div>";
    if(x.kind==="timeline")return '<ol class="timeline">'+it.map(i=>'<li><span class="w">'+esc(i.when)+"</span><div><b>"+esc(i.title)+"</b>"+(i.body?"<p>"+esc(i.body)+"</p>":"")+"</div></li>").join("")+"</ol>";
    if(x.kind==="people")return '<div class="people">'+(x.groups||[]).filter(g=>g.text).map(g=>"<article><h3>"+esc(g.title)+"</h3><p>"+esc(g.text)+"</p></article>").join("")+"</div>";
    return '<ul class="alist">'+it.map((i,n)=>'<li data-n="'+String(n+1).padStart(2,"0")+'">'+esc(i)+"</li>").join("")+"</ul>"};
  // strengths and weaknesses sit side by side
  const out=[];for(let i=0;i<secs.length;i++){const x=secs[i],y=secs[i+1];
    const one=z=>'<section class="asec has-edit" id="s-'+esc(z.id)+'"><h2'+ce("about-section:"+z.id)+'>'+esc(z.title)+(z.hidden?' <span class="tag draft">Hidden</span>':"")+"</h2>"+(z.note&&S.edit?'<p class="note">'+esc(z.note)+"</p>":"")+body(z)+ed("about-section",z.id,true)+"</section>";
    if(x.id==="strengths"&&y&&y.id==="weaknesses"){out.push('<div class="pairs">'+one(x)+one(y)+"</div>");i++}else out.push(one(x))}
  return '<div class="wrap page-in" style="max-width:860px">'+
   '<div class="about-top"><div><div'+ce("page:about")+'><h1 class="ptitle">'+aboutTitle()+'</h1></div><div'+ce("about-intro:")+'><div class="lede prose" style="margin-top:22px">'+md(a.intro)+"</div></div>"+ed("about-intro","",false)+'</div><div class="portrait">'+img(a.portrait,"Vansh")+"</div></div>"+
   '<div class="facts">'+(a.facts||[]).map(f=>"<div><small>"+esc(f.k)+"</small><b>"+esc(f.v)+"</b></div>").join("")+"</div>"+
   '<nav class="toc" aria-label="On this page">'+secs.map(x=>'<a href="#/about" data-jump="s-'+esc(x.id)+'">'+esc(x.title)+"</a>").join("")+(S.edit?'<a href="#/about" data-new="about-section">+ Section</a>':"")+"</nav>"+
   out.join("")+foot()+"</div>"};
function setupAbout(){const toc=$(".toc");if(!toc)return;
  toc.addEventListener("click",e=>{const a=e.target.closest("[data-jump]");if(!a)return;e.preventDefault();document.getElementById(a.dataset.jump)?.scrollIntoView({behavior:reduce?"auto":"smooth"})});
  const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){$$(".toc a").forEach(a=>a.classList.toggle("on",a.dataset.jump===en.target.id));const on=$(".toc a.on");if(on&&toc.scrollWidth>toc.clientWidth){const dx=on.getBoundingClientRect().left-toc.getBoundingClientRect().left-(toc.clientWidth-on.offsetWidth)/2;toc.scrollBy({left:dx,behavior:reduce?"auto":"smooth"})}}}),{rootMargin:"-30% 0px -60% 0px"});
  $$(".asec").forEach(s=>io.observe(s));S.cleanup.push(()=>io.disconnect())}

/* ---------- EXPERIENCES */
const XT={money:["Money story","green"],heard:["Story I heard","plum"],essay:["Essay","blue"],reflection:["Reflection","blue"],event:["Event","clay"],memory:["Memory","plum"],book:["Book","rose"],movie:["Film","sky"],show:["Show","sky"]};
function xItems(){const L=D("experiences").filter(vis).map(x=>({...x,_k:"x",href:"#/experiences/"+x.id}));
  D("writing").filter(vis).forEach(x=>L.push({...x,type:x.category||"essay",photos:x.cover?[x.cover]:[],_k:"w",href:"#/writing/"+x.id,mins:Math.max(1,Math.round(words(x.body)/220))}));
  D("library").filter(x=>vis(x)&&x.review&&x.date).forEach(x=>L.push({id:x.id,type:x.kind,title:x.title,date:x.date,body:x.review,photos:[],cover:x.cover,creator:x.creator,_k:"lib",_it:x,href:"#/library/"+x.id,draft:x.draft}));
  return L.sort(byDate)}
V.experiences=id=>{if(id)return entryView(id);const L=xItems();const cnt=t=>L.filter(x=>t==="all"||x.type===t||(t==="watch"&&(x.type==="movie"||x.type==="show"))).length;
  return '<div class="wide page-in" style="max-width:980px"><header class="head">'+PH("experiences","Experiences","Days, events, memories and reflections, longer stories I want to think through, and what I thought of what I read and watched. Newest first.")+'</header>'+
   '<div class="filters">'+chips("x",[["all","All",cnt("all")],["reflection","Reflections",cnt("reflection")],["event","Events",cnt("event")],["memory","Memories",cnt("memory")],["money","Money stories",cnt("money")],["heard","Stories I've heard",cnt("heard")],["essay","Essays",cnt("essay")],["book","Books",cnt("book")],["watch","Films & TV",cnt("watch")]].filter(c=>c[0]==="all"||c[2]>0||["reflection","event","memory"].includes(c[0])),"all")+(S.edit?' <button class="btn primary sm" data-new="experience">'+ico("plus")+'New entry</button> <button class="btn sm" data-new="post">'+ico("plus")+"New long post</button>":"")+"</div>"+
   '<div id="xlist"></div>'+foot()+"</div>"};
refreshers.x=()=>{const el=$("#xlist");if(!el)return;const f=S.f.x||"all";
  const L=xItems().filter(x=>f==="all"||x.type===f||(f==="watch"&&(x.type==="movie"||x.type==="show")));
  if(!L.length){el.innerHTML='<div class="empty"><b>Nothing here yet</b>'+(S.edit?"Click New entry to write one.":"Soon.")+"</div>";return}
  const groups=[];L.forEach(x=>{const d=pd(x.date);const k=d?d.getFullYear()+"-"+d.getMonth():"undated";let g=groups.find(g=>g.k===k);if(!g)groups.push(g={k,d,items:[]});g.items.push(x)});
  el.innerHTML='<div class="months">'+groups.map(g=>'<section class="month"><h3>'+(g.d?"<b>"+MON[g.d.getMonth()]+"</b>"+g.d.getFullYear():"<b>Undated</b>")+'</h3><div class="list">'+g.items.map(x=>{const d=pd(x.date),t=XT[x.type]||[x.type,""];
    const thumbs=x._k==="lib"?'<div class="th" style="width:50px">'+cover(x._it)+"</div>":(x.photos||[]).length?'<div class="th">'+x.photos.slice(0,3).map(p=>img(p.src||p,"")).join("")+"</div>":"";
    return '<a class="xcard" href="'+esc(x.href)+'"><div class="d"><b>'+(d&&hasDay(x.date)?d.getDate():"·")+"</b><small>"+(d?MON[d.getMonth()].slice(0,3):"")+'</small></div><div><span class="tag '+t[1]+'">'+esc(t[0])+"</span>"+draftTag(x)+(x.place?' <span class="sub small">'+esc(x.place)+"</span>":"")+(x.creator?' <span class="sub small">'+esc(x.creator)+"</span>":"")+(x.mins?' <span class="sub small">'+x.mins+" min read</span>":"")+"<h4>"+esc(x.title)+"</h4><p>"+esc(excerpt(x.body,200))+"</p></div>"+thumbs+"</a>"}).join("")+"</div></section>").join("")+"</div>"};
function entryView(id){const L=xItems().filter(x=>x._k==="x"),i=L.findIndex(x=>x.id===id),x=L[i];if(!x)return notFound();const t=XT[x.type]||[x.type,""];
  const ph=(x.photos||[]).map(p=>typeof p==="string"?{src:p,caption:""}:p);
  return '<div class="wrap page-in"><a class="back" href="#/experiences">'+ico("left")+'Experiences</a><header class="article-head"><div class="meta"><span class="tag '+t[1]+'">'+esc(t[0])+"</span>"+draftTag(x)+"<span>"+fmt(x.date)+"</span>"+(x.place?"<span>"+ico("pin").replace("<svg",'<svg style="width:14px;height:14px;vertical-align:-2px"')+" "+esc(x.place)+"</span>":"")+ed("experience",x.id)+"</div><h1>"+esc(x.title)+"</h1></header>"+
   '<div class="prose">'+md(x.body)+"</div>"+(ph.length?'<div class="gallery" data-gallery>'+ph.map((p,k)=>'<img src="'+esc(p.src)+'" alt="'+esc(p.caption||"")+'" data-k="'+k+'" loading="lazy">').join("")+"</div>":"")+
   prevNext(L[i+1]&&{t:L[i+1].title,h:L[i+1].href},L[i-1]&&{t:L[i-1].title,h:L[i-1].href})+foot()+"</div>"}
function prevNext(older,newer){if(!older&&!newer)return"";return '<nav class="prevnext">'+(older?'<a href="'+esc(older.h)+'"><small>← Older</small><b>'+esc(older.t)+"</b></a>":"<span></span>")+(newer?'<a href="'+esc(newer.h)+'"><small>Newer →</small><b>'+esc(newer.t)+"</b></a>":"<span></span>")+"</nav>"}

/* ---------- WRITING */
const CAT={money:["Money stories","green"],heard:["Stories I've heard","plum"],memory:["Memories","clay"],essay:["Essays","blue"]};
V.writing=id=>{if(id)return postView(id);return V.experiences();const L=D("writing").filter(vis);const c=k=>L.filter(x=>k==="all"||x.category===k).length;
  return '<div class="wrap page-in"><header class="head">'+PH("writing","Writing","Money stories, stories I hear from other people, and memories. Longer things I want to think through properly.")+'</header>'+
   '<div class="filters">'+chips("w",[["all","All",c("all")]].concat(Object.entries(CAT).map(([k,[l]])=>[k,l,c(k)])),"all")+(S.edit?' <button class="btn primary sm" data-new="post">'+ico("plus")+"New post</button>":"")+'</div><div id="wlist"></div>'+foot()+"</div>"};
refreshers.w=()=>{const el=$("#wlist");if(!el)return;const f=S.f.w||"all";const L=D("writing").filter(vis).filter(x=>f==="all"||x.category===f).sort(byDate);
  if(!L.length){el.innerHTML='<div class="empty"><b>Nothing here yet</b>'+(S.edit?"Click New post to start one.":"The first story is coming.")+"</div>";return}
  const ys={};L.forEach(x=>{const y=pd(x.date)?.getFullYear()||"—";(ys[y]=ys[y]||[]).push(x)});
  el.innerHTML='<div class="posts">'+Object.keys(ys).sort((a,b)=>b-a).map(y=>'<div class="year"><span>'+y+"</span><div>"+ys[y].map(x=>'<a class="post" href="#/writing/'+esc(x.id)+'"><b>'+esc(x.title)+draftTag(x)+"</b>"+(x.subtitle?"<small>"+esc(x.subtitle)+"</small>":"")+'<span class="m">'+(CAT[x.category]?'<span class="tag '+CAT[x.category][1]+'">'+CAT[x.category][0]+"</span>":"")+"<span>"+fmt(x.date,"short")+"</span><span>"+Math.max(1,Math.round(words(x.body)/220))+" min read</span></span></a>").join("")+"</div></div>").join("")+"</div>"};
function postView(id){const L=D("writing").filter(vis).sort(byDate),i=L.findIndex(x=>x.id===id),x=L[i];if(!x)return notFound();
  return '<div class="progress" id="progress"></div><article class="wrap page-in"><a class="back" href="#/experiences">'+ico("left")+'Experiences</a><header class="article-head"><div class="meta">'+(CAT[x.category]?'<span class="tag '+CAT[x.category][1]+'">'+CAT[x.category][0]+"</span>":"")+draftTag(x)+"<span>"+fmt(x.date)+"</span><span>"+Math.max(1,Math.round(words(x.body)/220))+" min read</span>"+ed("post",x.id)+"</div><h1>"+esc(x.title)+"</h1>"+(x.subtitle?'<p class="dek">'+esc(x.subtitle)+"</p>":"")+"</header>"+
   (x.cover?'<img src="'+esc(x.cover)+'" alt="" style="border-radius:18px;margin:0 0 34px;box-shadow:var(--shadow-hi)">':"")+'<div class="prose">'+md(x.body)+'</div><div class="endmark">✦</div>'+prevNext(L[i+1]&&{t:L[i+1].title,h:"#/writing/"+L[i+1].id},L[i-1]&&{t:L[i-1].title,h:"#/writing/"+L[i-1].id})+foot()+"</article>"}
function setupProgress(){const p=$("#progress");if(!p)return;const on=()=>{const h=document.documentElement;p.style.width=Math.min(100,h.scrollTop/((h.scrollHeight-h.clientHeight)||1)*100)+"%"};addEventListener("scroll",on,{passive:true});on();S.cleanup.push(()=>removeEventListener("scroll",on))}

/* ---------- TRIPS */
const tripCover=t=>t.cover||(t.days||[]).flatMap(d=>d.photos||[]).concat(t.photos||[]).map(p=>p.src||p)[0]||"";
const tripDays=t=>(t.days||[]).length;
const tripPhotos=t=>(t.days||[]).reduce((n,d)=>n+(d.photos||[]).length,0)+(t.photos||[]).length;
function dateRange(a,b){if(!a)return"";const A=pd(a),B=pd(b);if(!B||a===b)return fmt(a);if(A.getFullYear()===B.getFullYear()&&A.getMonth()===B.getMonth())return MON[A.getMonth()].slice(0,3)+" "+A.getDate()+"–"+B.getDate()+", "+A.getFullYear();return fmt(a,"short")+" – "+fmt(b,"short")+", "+B.getFullYear()}
V.trips=slug=>{if(slug)return tripView(slug);const T=D("trips"),L=T.trips.filter(vis).sort(byDate),st=T.states||[];
  return '<div class="wide page-in"><header class="head">'+PH("trips","Trips","Everywhere I\'ve been, day by day, with photos and what I thought.")+''+
   '<div class="states"><span><b>'+st.length+'</b><span class="sub">of 50 states</span></span><span class="bar"><i style="width:'+(st.length/50*100)+'%"></i></span>'+ed("states","",false)+'</div><div class="statechips">'+st.map(s=>"<span>"+esc(s)+"</span>").join("")+"</div></header>"+
   '<div class="mapbox"><div id="tripmap" style="height:100%"></div></div>'+
   '<div class="tripgrid">'+L.map(t=>'<a class="tripcard" href="#/trips/'+esc(t.slug)+'" data-slug="'+esc(t.slug)+'"><div class="ph">'+(tripCover(t)?img(tripCover(t),t.title):genBg(t.title))+'<div class="tt"><small>'+esc(t.place||"Trip")+"</small><b>"+esc(t.title)+"</b></div></div>"+
     '<div class="st"><span>'+(t.start?"<b>"+dateRange(t.start,t.end)+"</b>":"Dates to add")+"</span>"+(tripDays(t)?"<span><b>"+tripDays(t)+"</b> day"+(tripDays(t)===1?"":"s")+"</span>":"")+(tripPhotos(t)?"<span><b>"+tripPhotos(t)+"</b> photos</span>":"")+(t.draft?'<span class="tag draft">Draft</span>':"")+"</div></a>").join("")+addCard("trip","New trip")+"</div>"+foot()+"</div>"};
function setupTrips(){const el=$("#tripmap");if(!el)return;const TL=D("trips").trips.filter(vis).filter(t=>t.lat!=null&&t.lng!=null);const m=mkMap(el,{worldCopyJump:true});if(!m)return;
  const mk={};TL.forEach(t=>{const c=tripCover(t);const icon=L.divIcon({className:"",html:'<div class="vpin">'+(c?'<img src="'+esc(c)+'" alt="">':esc(t.title[0]))+"</div>",iconSize:[38,38],iconAnchor:[19,19]});
    mk[t.slug]=L.marker([t.lat,t.lng],{icon}).addTo(m).bindTooltip(t.title,{className:"vtip",direction:"top",offset:[0,-20]}).on("click",()=>location.hash="/trips/"+t.slug)
      .on("mouseover",()=>$('.tripcard[data-slug="'+CSS.escape(t.slug)+'"]')?.classList.add("hot")).on("mouseout",()=>$('.tripcard[data-slug="'+CSS.escape(t.slug)+'"]')?.classList.remove("hot"))});
  if(TL.length)m.fitBounds(TL.map(t=>[t.lat,t.lng]),{padding:[50,50],maxZoom:6});else m.setView([39,-96],4);
  $$(".tripcard").forEach(c=>{c.addEventListener("mouseenter",()=>{const k=mk[c.dataset.slug];k&&k.getElement()?.firstChild?.classList.add("hot")});c.addEventListener("mouseleave",()=>{const k=mk[c.dataset.slug];k&&k.getElement()?.firstChild?.classList.remove("hot")})})}
function tripView(slug){const t=D("trips").trips.find(x=>x.slug===slug&&vis(x));if(!t)return notFound();const days=t.days||[];const places=days.reduce((n,d)=>n+(d.places||[]).length,0);
  return '<div class="wide page-in"><a class="back" href="#/trips">'+ico("left")+'Trips</a><section class="triphero"><div class="ph">'+(tripCover(t)?'<img src="'+esc(tripCover(t))+'" alt="">':genBg(t.title))+(S.edit?'<button type="button" class="btn sm coverbtn" data-tcover="'+esc(t.slug)+'">'+ico("photos")+(t.cover?"Change cover photo":"Add a cover photo")+"</button>":"")+'<div class="tt"><span class="tag">'+esc(t.place||"Trip")+"</span><h1>"+esc(t.title)+"</h1></div></div>"+
   '<div class="tripstats">'+(t.start?"<span><b>"+dateRange(t.start,t.end)+"</b></span>":"")+(days.length?"<span><b>"+days.length+"</b> day"+(days.length===1?"":"s")+"</span>":"")+(tripPhotos(t)?"<span><b>"+tripPhotos(t)+"</b> photos</span>":"")+(places?"<span><b>"+places+"</b> places</span>":"")+(!t.start&&!days.length?"<span>Still writing this one</span>":"")+ed("trip",t.slug)+"</div></section>"+
   (S.edit?'<div class="tripedit"><button type="button" class="btn sm primary" data-tday="'+esc(t.slug)+'">'+ico("plus")+(days.length?"Add Day "+dayWord(days.length+1):"Add Day One")+'</button><button type="button" class="btn sm" data-edit="trip:'+esc(t.slug)+'">Edit dates, pin and summary</button><span class="sub">Each day is an entry: what you did, places for the map, and photos.</span></div>':"")+
   '<div class="tripbody"><div>'+(t.summary?'<div class="prose" style="margin-bottom:30px">'+md(t.summary)+"</div>":"")+
   (days.length?days.map((d,i)=>{const ph=(d.photos||[]).map(p=>typeof p==="string"?{src:p,caption:""}:p);
     return '<section class="dayblock" data-day="'+i+'"><button class="daycard" type="button" aria-expanded="false"><div class="ph">'+(ph[0]?'<img src="'+esc(ph[0].src)+'" alt="">':genBg(t.title+i))+'<div class="tt"><b>Day '+dayWord(i+1)+"</b><small>"+esc(d.title||(d.places||[]).map(p=>p.name).join(", "))+"</small><time>"+(d.date?fmt(d.date,"short"):"")+"</time></div></div></button>"+
       '<div class="daymore"><div>'+(S.edit?'<div class="dayedit"><button type="button" class="btn sm" data-tdayedit="'+esc(t.slug)+":"+i+'">Edit Day '+dayWord(i+1)+'</button><button type="button" class="btn sm" data-tphotos="'+esc(t.slug)+":"+i+'">'+ico("photos")+"Add photos</button></div>":"")+((d.places||[]).length?'<div class="dayplaces">'+d.places.map((p,k)=>'<button type="button" data-fly="'+i+":"+k+'">'+esc(p.name)+"</button>").join("")+"</div>":"")+'<div class="prose">'+md(d.body||"")+"</div>"+(ph.length?'<div class="gallery" data-gallery>'+ph.map((p,k)=>'<img src="'+esc(p.src)+'" alt="'+esc(p.caption||"")+'" data-k="'+k+'" loading="lazy">').join("")+"</div>":"")+"</div></div></section>"}).join("")
     :'<div class="empty"><b>Days coming soon</b>'+(S.edit?"Use Add Day One above to write your first entry.":"I'm still writing this trip up.")+"</div>")+
   '</div><div class="stick"><div class="mapbox"><div id="daymap" style="height:100%"></div></div></div></div>'+dumpHTML(t)+foot()+"</div>"}
function dumpHTML(t){const ph=(t.photos||[]).map(p=>typeof p==="string"?{src:p,caption:""}:p);if(!ph.length&&!S.edit)return"";
  return '<section class="dump"><div class="sec-row"><h2>Photo dump</h2>'+(ph.length?'<span class="sub">'+ph.length+" photo"+(ph.length===1?"":"s")+"</span>":"")+(S.edit?'<button type="button" class="btn sm" data-tdump="'+esc(t.slug)+'">'+ico("photos")+"Add photos</button>":"")+"</div>"+
   (S.edit?'<p class="dumphint">Drag photos from your computer anywhere onto this page. Drop them on a day to add them to that day, or anywhere else to put them here.</p>':"")+
   (ph.length?'<div class="masonry" data-gallery>'+ph.map((p,k)=>'<figure>'+'<img src="'+esc(p.src)+'" alt="'+esc(p.caption||"")+'" data-k="'+k+'" loading="lazy">'+(p.caption?"<figcaption>"+esc(p.caption)+"</figcaption>":"")+"</figure>").join("")+"</div>":"")+"</section>"}
function setupTrip(slug){const t=D("trips").trips.find(x=>x.slug===slug);const el=$("#daymap");if(!t||!el)return;const m=mkMap(el);if(!m)return;
  const days=t.days||[];const groups=days.map((d,i)=>(d.places||[]).filter(p=>p.lat!=null).map(p=>{const mk=L.marker([p.lat,p.lng],{icon:L.divIcon({className:"",html:'<div class="vdot"></div>',iconSize:[14,14],iconAnchor:[7,7]})}).addTo(m).bindTooltip("Day "+(i+1)+" · "+p.name,{className:"vtip",direction:"top",offset:[0,-8]});mk.on("click",()=>openDay(i,true));return{mk,p}}));
  const all=groups.flat().map(g=>[g.p.lat,g.p.lng]);
  if(all.length>1){L.polyline(all,{color:getComputedStyle(document.documentElement).getPropertyValue("--accent").trim()||"#3646B0",weight:2.5,opacity:.65,dashArray:"6 8"}).addTo(m);m.fitBounds(all,{padding:[40,40]})}else if(all.length)m.setView(all[0],11);else if(t.lat!=null)m.setView([t.lat,t.lng],9);else m.setView([39,-96],4);
  const hot=i=>{groups.forEach((g,k)=>g.forEach(x=>x.mk.getElement()?.firstChild?.classList.toggle("hot",k===i)));const pts=(groups[i]||[]).map(x=>[x.p.lat,x.p.lng]);if(pts.length>1)m.flyToBounds(pts,{padding:[50,50],duration:.9,maxZoom:14});else if(pts.length)m.flyTo(pts[0],12,{duration:.9})};
  function openDay(i,scroll){const b=$('.dayblock[data-day="'+i+'"]');if(!b)return;b.classList.add("open");$(".daycard",b).setAttribute("aria-expanded","true");if(scroll)b.scrollIntoView({behavior:"smooth",block:"start"})}
  $$(".daycard").forEach(c=>c.addEventListener("click",()=>{const b=c.closest(".dayblock");const o=b.classList.toggle("open");c.setAttribute("aria-expanded",o);if(o)hot(+b.dataset.day)}));
  $$("[data-fly]").forEach(b=>b.addEventListener("click",()=>{const[i,k]=b.dataset.fly.split(":").map(Number);const g=groups[i]&&groups[i].find(x=>x.p===days[i].places[k]);if(g){m.flyTo([g.p.lat,g.p.lng],14,{duration:.8});g.mk.openTooltip()}}));
  const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){const i=+en.target.dataset.day;$$(".dayblock").forEach(b=>b.classList.toggle("active",b===en.target));hot(i)}}),{rootMargin:"-40% 0px -50% 0px"});
  $$(".dayblock").forEach(b=>io.observe(b));S.cleanup.push(()=>io.disconnect());if(days.length===1||S.edit)days.forEach((_,i)=>openDay(i))}

/* ---------- GADGETS */
const GK={tech:"Tech",desk:"Desk setup",carry:"Everyday carry",apps:"Apps",wish:"Wishlist"};
V.gadgets=()=>{const L=D("gadgets").filter(vis);const c=k=>L.filter(x=>k==="all"||x.category===k).length;
  return '<div class="wide page-in"><header class="head">'+PH("gadgets","Gadgets","The things I use every day, why I like them, and what I want next.")+"</header>"+
   '<div class="filters">'+chips("g",[["all","All",c("all")]].concat(Object.entries(GK).map(([k,l])=>[k,l,c(k)])).filter(x=>x[0]==="all"||x[2]>0),"all")+(S.edit?' <button class="btn primary sm" data-new="gadget">'+ico("plus")+"New gadget</button>":"")+'</div><div id="glist"></div>'+foot()+"</div>"};
refreshers.g=()=>{const el=$("#glist");if(!el)return;const f=S.f.g||"all";const L=D("gadgets").filter(vis).filter(x=>f==="all"||x.category===f);
  if(!L.length){el.innerHTML='<div class="empty"><b>Nothing here yet</b>'+(S.edit?"Click New gadget to add one.":"Coming soon.")+"</div>";return}
  el.innerHTML='<div class="ggrid">'+L.map(x=>'<article class="gcard has-edit">'+ed("gadget",x.id,true)+'<div class="gph">'+(x.image?img(x.image,x.name):genBg(x.name)+'<span class="gl">'+esc((x.name||"?")[0])+"</span>")+"</div>"+
    '<div class="gtx"><small>'+esc(GK[x.category]||x.category||"")+(x.since?" · since "+esc(x.since):"")+"</small>"+draftTag(x)+"<b>"+esc(x.name)+"</b>"+(x.note?'<div class="prose">'+md(x.note)+"</div>":"")+(x.link?'<a class="glink" href="'+esc(x.link)+'" target="_blank" rel="noopener">Have a look</a>':"")+"</div></article>").join("")+"</div>"};

/* ---------- LIBRARY */
const ST={want:{book:"TO READ",movie:"TO WATCH",show:"TO WATCH"},doing:{book:"READING",movie:"WATCHING",show:"WATCHING"},done:{book:"READ",movie:"WATCHED",show:"WATCHED"}};
const KN={book:"Books",movie:"Films",show:"Shows"};
V.library=id=>{const L=D("library").filter(vis);const c=(k,v)=>L.filter(x=>v==="all"||x[k]===v).length;
  if(id)setTimeout(()=>libDetail(id),60);
  return '<div class="wide page-in"><header class="head">'+PH("library","Library","What I\'m reading and watching, what I\'ve finished, and what\'s next. Click any of them for what I thought.")+'</header>'+
   '<div class="filters">'+chips("lk",[["all","Everything",c("kind","all")],["book","Books",c("kind","book")],["movie","Films",c("kind","movie")],["show","Shows",c("kind","show")]],"all")+chips("ls",[["all","Any"],["doing","In progress"],["done","Finished"],["want","Up next"]],"all")+(S.edit?' <button class="btn primary sm" data-new="library">'+ico("plus")+"Add</button>":"")+'</div><div id="llist"></div>'+foot()+"</div>"};
refreshers.lk=refreshers.ls=()=>{const el=$("#llist");if(!el)return;const k=S.f.lk||"all",s=S.f.ls||"all";const ord={doing:0,want:1,done:2};
  const L=D("library").filter(vis).filter(x=>(k==="all"||x.kind===k)&&(s==="all"||x.status===s)).sort((a,b)=>(ord[a.status]-ord[b.status])||((pd(b.date)||0)-(pd(a.date)||0)));
  el.innerHTML=L.length?'<div class="shelf">'+L.map(x=>'<button class="lcard" type="button" data-lib="'+esc(x.id)+'"><div class="top"><span>Library · '+(KN[x.kind]||"")+"</span>"+ico("arrow")+'</div><div class="body">'+cover(x)+'<div><span class="status '+esc(x.status)+'">'+((ST[x.status]||{})[x.kind]||"")+"</span>"+draftTag(x)+"<h4>"+esc(x.title)+"</h4>"+(x.creator?'<div class="by">'+esc(x.creator)+"</div>":"")+(x.rating?'<div class="stars">'+"★".repeat(Math.round(x.rating/2))+'<span style="opacity:.25">'+"★".repeat(5-Math.round(x.rating/2))+"</span></div>":"")+"</div></div></button>").join("")+"</div>"
    :'<div class="empty"><b>Nothing on this shelf</b>Try another filter.</div>'};
function libDetail(id){const x=D("library").find(y=>y.id===id&&vis(y));if(!x)return;
  modal('<div class="lib-detail">'+cover(x)+'<div><span class="status '+esc(x.status)+'">'+((ST[x.status]||{})[x.kind]||"")+"</span>"+draftTag(x)+'<h2 style="margin-top:12px">'+esc(x.title)+'</h2><div class="by">'+esc([x.creator,x.year].filter(Boolean).join(" · "))+(x.rating?" · "+x.rating+"/10":"")+(x.date?" · "+fmt(x.date):"")+"</div>"+
    (x.quote?'<blockquote class="prose" style="margin:0 0 16px;border-left:3px solid var(--accent);padding-left:14px;font-style:italic">'+esc(x.quote)+"</blockquote>":"")+
    (x.review?'<div class="prose">'+md(x.review)+"</div>":'<p class="sub" style="font-family:var(--prose);font-size:18px">No thoughts written yet.</p>')+(S.edit?'<p style="margin-top:16px">'+ed("library",x.id)+"</p>":"")+"</div></div>",()=>{if(location.hash.startsWith("#/library/"))history.replaceState(null,"","#/library")})}

/* ---------- PROJECTS */
const PS={live:["Live","green"],building:["Building","clay"],done:["Done","blue"],planned:["Planned","plum"]};
V.projects=id=>{if(id)return projectView(id);const P=D("projects"),L=P.projects.filter(vis),M=(P.milestones||[]);
  return '<div class="wrap page-in" style="max-width:860px"><header class="head">'+PH("projects","Projects","Things I\'ve built, am building, and want to build, plus the milestones I\'m proud of.")+'</header>'+
   '<div class="plist" id="plist">'+L.map(p=>'<a class="prow" href="#/projects/'+esc(p.id)+'" data-prev="'+esc(p.cover||"")+'" data-name="'+esc(p.name)+'"><span class="ic" style="--h:'+hue(p.name)+'">'+(p.icon?'<img src="'+esc(p.icon)+'" alt="">':esc(p.name[0]))+"</span><span><b>"+esc(p.name)+draftTag(p)+"</b><small>"+esc(p.desc)+'</small></span><span class="tag '+(PS[p.status]||["",""])[1]+'">'+(PS[p.status]||[p.status])[0]+'</span><span class="yr">'+esc(p.year||"")+"</span></a>").join("")+"</div>"+
   (S.edit?'<div style="margin-top:12px">'+addCard("project","New project")+"</div>":"")+
   '<div class="sec-row"><h2>Milestones</h2>'+(S.edit?'<button class="btn sm" data-new="milestone">'+ico("plus")+"Add</button>":"")+'</div><ol class="miles">'+M.map((m,i)=>'<li class="has-edit"><small>'+esc(/^\d{4}-\d{2}/.test(m.date)?fmt(m.date):m.date)+"</small><b>"+esc(m.title)+"</b>"+(m.body?"<p>"+esc(m.body)+"</p>":"")+ed("milestone",String(i),true)+"</li>").join("")+"</ol>"+
   foot()+'</div><div class="floatprev" id="fprev"></div>'};
function setupProjects(){const list=$("#plist"),fp=$("#fprev");if(!list||!fp)return;let tx=0,ty=0,x=0,y=0,raf;
  const loop=()=>{x+=(tx-x)*.18;y+=(ty-y)*.18;fp.style.left=x+"px";fp.style.top=y+"px";raf=requestAnimationFrame(loop)};
  list.addEventListener("mousemove",e=>{tx=e.clientX+24;ty=e.clientY-90;const r=e.target.closest(".prow");if(r&&fp.dataset.for!==r.dataset.name){fp.dataset.for=r.dataset.name;fp.innerHTML=r.dataset.prev?'<img src="'+esc(r.dataset.prev)+'" alt="">':'<div class="gen" style="--h:'+hue(r.dataset.name)+'">'+esc(r.dataset.name)+"</div>"}fp.classList.toggle("show",!!r)});
  list.addEventListener("mouseenter",e=>{x=tx=e.clientX+24;y=ty=e.clientY-90;raf=requestAnimationFrame(loop)});
  list.addEventListener("mouseleave",()=>{fp.classList.remove("show");cancelAnimationFrame(raf)});S.cleanup.push(()=>cancelAnimationFrame(raf))}
function projectView(id){const p=D("projects").projects.find(x=>x.id===id&&vis(x));if(!p)return notFound();
  return '<div class="wrap page-in"><a class="back" href="#/projects">'+ico("left")+'Projects</a><header class="article-head"><div class="meta"><span class="tag '+(PS[p.status]||["",""])[1]+'">'+(PS[p.status]||[p.status])[0]+"</span>"+draftTag(p)+"<span>"+esc(p.year||"")+"</span>"+(p.link?'<a href="'+esc(p.link)+'" target="_blank" rel="noopener">Visit ↗</a>':"")+ed("project",p.id)+"</div><h1>"+esc(p.name)+'</h1><p class="dek">'+esc(p.desc)+"</p></header>"+
   (p.cover?'<img src="'+esc(p.cover)+'" alt="" style="border-radius:18px;margin:0 0 30px;box-shadow:var(--shadow-hi)">':"")+'<div class="prose">'+(p.body?md(p.body):'<p class="sub">The story behind this one is coming.</p>')+"</div>"+foot()+"</div>"}

/* ---------- QUOTES */
V.quotes=()=>{const L=D("quotes").filter(vis);const cols=["var(--note1)","var(--note2)","var(--note3)","var(--note4)","var(--note5)"],pins=["var(--rose)","var(--accent)","var(--green)","var(--clay)","var(--plum)"];
  return '<div class="wide page-in"><header class="head">'+PH("quotes","Quotes","Lines that stopped me: who said them, and where I found them.")+''+(S.edit?'<p style="margin-top:16px"><button class="btn primary sm" data-new="quote">'+ico("plus")+"Pin a quote</button></p>":L.length>2?'<p style="margin-top:16px"><button class="btn sm" id="shuffle">Shuffle the board</button></p>':"")+"</header>"+
   (L.length?'<div class="board" id="board">'+L.map(q=>{const h=hash(q.id);return '<figure class="qnote has-edit" data-id="'+esc(q.id)+'" style="--c:'+cols[h%5]+";--pin:"+pins[(h>>3)%5]+";--r:"+((h%7)-3)*.8+'deg"><q>'+esc(q.text)+"</q>"+draftTag(q)+'<figcaption><div class="who">— '+esc(q.who||"")+"</div>"+(q.source?'<div class="src">'+esc(q.source)+(q.date?", "+fmt(q.date,"short"):"")+"</div>":"")+"</figcaption>"+ed("quote",q.id,true)+"</figure>"}).join("")+"</div>":'<div class="empty"><b>The board is empty</b>'+(S.edit?"Pin your first quote.":"Quotes coming soon.")+"</div>")+foot()+"</div>"};
function setupQuotes(){const b=$("#shuffle"),board=$("#board");if(!b||!board)return;b.onclick=()=>{const ns=$$(".qnote",board);const first=new Map(ns.map(n=>[n,n.getBoundingClientRect()]));
  ns.sort(()=>Math.random()-.5).forEach(n=>{n.style.setProperty("--r",(Math.random()*6-3).toFixed(1)+"deg");board.appendChild(n)});
  ns.forEach(n=>{const a=first.get(n),z=n.getBoundingClientRect();n.animate([{transform:"translate("+(a.left-z.left)+"px,"+(a.top-z.top)+"px)"},{transform:"translate(0,0) rotate("+getComputedStyle(n).getPropertyValue("--r")+")"}],{duration:reduce?0:650,easing:"cubic-bezier(.34,1.56,.64,1)"})})}}

/* ---------- PHOTOS */
function allPhotos(){const L=D("photos").map(p=>({src:p.src,caption:[p.caption,p.place,p.year].filter(Boolean).join(", "),year:p.year,id:p.id}));
  D("trips").trips.filter(x=>!x.draft||S.edit).forEach(t=>(t.days||[]).forEach(d=>(d.photos||[]).forEach(p=>L.push({src:p.src||p,caption:[p.caption,t.title].filter(Boolean).join(", "),year:(d.date||t.start||"").slice(0,4)}))));return L}
V.photos=()=>{const L=allPhotos();
  return '<div class="wide page-in"><header class="head">'+PH("photos","Photos","Moments worth keeping. Click any photo to see it bigger.")+''+(S.edit?'<p style="margin-top:16px"><button class="btn primary sm" data-new="photo">'+ico("plus")+"Add photos</button></p>":"")+"</header>"+
   '<div class="masonry" id="masonry">'+L.map((p,i)=>'<figure class="has-edit" data-k="'+i+'">'+img(p.src,p.caption)+(p.caption?"<figcaption>"+esc(p.caption)+"</figcaption>":"")+(p.id?ed("photo",p.id,true):"")+"</figure>").join("")+"</div>"+foot()+"</div>"};
function setupPhotos(){const m=$("#masonry");if(!m)return;const L=allPhotos();m.addEventListener("click",e=>{if(e.target.closest(".edit-chip"))return;const f=e.target.closest("figure");if(f)lightbox(L,+f.dataset.k)})}

function notFound(){return '<div class="wrap page-in"><h1 class="ptitle">Lost?</h1><p class="lede">That page isn\'t here. <a href="#/">Go home</a>.</p></div>'}

/* ============================================================ ROUTER */
function route(){return location.hash.replace(/^#\/?/,"").split("/").map(s=>{try{return decodeURIComponent(s)}catch(e){return s}})}
let lastPath="";
function render(keepScroll){S.cleanup.forEach(f=>{try{f()}catch(e){}});S.cleanup=[];S.maps.forEach(m=>{try{m.remove()}catch(e){}});S.maps=[];
  const [p="",id]=route();const fn=V[p];const main=$("#main");
  main.innerHTML=(S.edit&&window.VDEdit?VDEdit.bar():"")+(fn?fn(id):notFound());
  document.title=(p?(NAV.find(n=>n[0]===p)||[,"Vansh Diora"])[1]+" · ":"")+"Vansh Diora";
  renderRail();placePills(main);Object.keys(S.f).forEach(k=>refreshers[k]&&$('[data-chips="'+k+'"]')&&refreshers[k]());
  const path=p+"/"+(id||"");if(!keepScroll&&path!==lastPath)window.scrollTo(0,0);lastPath=path;
  if(p==="")setupDesk();if(p==="about")setupAbout();if(p==="trips")id?setupTrip(id):setupTrips();if(p==="projects"&&!id)setupProjects();if(p==="quotes")setupQuotes();if(p==="photos")setupPhotos();if(p==="writing"&&id)setupProgress();
  if(S.edit&&window.VDEdit)VDEdit.after&&VDEdit.after(p,id)}
function go(keep){if(document.startViewTransition&&!reduce&&!keep)document.startViewTransition(()=>render(keep));else render(keep)}

/* ---------- global events */
document.addEventListener("click",e=>{
  const c=e.target.closest(".chips button");if(c){const box=c.closest(".chips"),k=box.dataset.chips;S.f[k]=c.dataset.v;$$("button",box).forEach(b=>b.classList.toggle("on",b===c));placePills(box.parentElement);refreshers[k]&&refreshers[k]();return}
  const ft=e.target.closest("[data-ftab]");if(ft){S.f.home=ft.dataset.ftab;$$("[data-ftab]").forEach(b=>b.classList.toggle("on",b===ft));$("#homeFeed").innerHTML=feedHTML(homeFeed());return}
  const lb=e.target.closest(".lcard");if(lb&&!e.target.closest(".edit-chip")){history.replaceState(null,"","#/library/"+lb.dataset.lib);libDetail(lb.dataset.lib);return}
  const g=e.target.closest("[data-gallery] img");if(g){const box=g.closest("[data-gallery]");lightbox($$("img",box).map(i=>({src:i.getAttribute("src"),caption:i.alt})),+g.dataset.k);return}
  const pi=e.target.closest(".prose img");if(pi){lightbox([{src:pi.getAttribute("src"),caption:pi.alt}],0);return}
  if(e.target.closest("#themeBtn"))return toggleTheme();
  if(e.target.closest("#palBtn"))return togglePalPop();
  if(e.target.closest("#searchBtn")||e.target.closest("[data-search]")){e.preventDefault();return openSearch()}
  if(e.target.closest("#editBtn"))return toggleEdit();
  const edc=e.target.closest("[data-edit]");if(edc&&window.VDEdit){e.preventDefault();e.stopPropagation();const[k,...rest]=edc.dataset.edit.split(":");return VDEdit.open(k,rest.join(":"))}
  const nw=e.target.closest("[data-new]");if(nw&&window.VDEdit){e.preventDefault();return VDEdit.open(nw.dataset.new,null,nw.dataset.preset)}
});
document.addEventListener("keydown",e=>{const typing=/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)||document.activeElement?.isContentEditable;
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();openSearch();return}
  if(typing||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==="/"){e.preventDefault();openSearch()}
  if(e.key.toLowerCase()==="e"&&S.canEdit&&!$("#overlay").children.length)toggleEdit()});
addEventListener("hashchange",()=>go());
addEventListener("resize",()=>placePills());

function toggleEdit(){S.edit=!S.edit;try{localStorage.setItem("vd-edit",S.edit?"1":"0")}catch(e){}toast(S.edit?"Edit mode: click Edit on anything, or + to add":"Viewing as a visitor");go(true)}

/* ---------- boot */
async function load(){await Promise.all(FILES.map(async f=>{try{const r=await fetch("data/"+f+".json",{cache:"no-store"});S.data[f]=r.ok?await r.json():DEFAULTS[f]}catch(e){S.data[f]=DEFAULTS[f]}}))}
async function detectEditor(){try{const r=await fetch("api/ping",{cache:"no-store"});if(!r.ok)return;const j=await r.json();if(!j.ok)return;
  await new Promise((res,rej)=>{const s=document.createElement("script");s.src="assets/js/edit.js?v="+Date.now();s.onload=res;s.onerror=rej;document.body.appendChild(s)});
  S.canEdit=true;try{S.edit=localStorage.getItem("vd-edit")==="1"}catch(e){}}catch(e){}}
window.VD={PAGEDEF,S,D,esc,md,fmt,pd,ico,toast,render:()=>render(true),modal,mkMap,lightbox,hue,cover,FILES,excerpt};
(async()=>{renderRail();await Promise.all([load(),detectEditor()]);
  let own=null;try{own=localStorage.getItem("vd-palette")}catch(e){}const sp=(S.data.site&&S.data.site.palette)||"porcelain";try{localStorage.setItem("vd-site-palette",sp)}catch(e){}if(!own&&curPal()!==sp)document.documentElement.dataset.palette=sp;syncThemeColor();
  render(true)})();
})();

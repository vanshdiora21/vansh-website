/* ============================================================
   Vansh Diora — edit mode. Only loaded when serve.py is running
   (it answers /api/ping). Saves to data/*.json, uploads to media/.
   ============================================================ */
(function(){
"use strict";
const {S,D,esc,md,ico,toast,fmt,mkMap}=window.VD;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const slug=s=>String(s||"").toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g,"").trim().replace(/[\s_]+/g,"-").replace(/-+/g,"-").slice(0,60)||"item";
const uid=(base,list,key="id")=>{let s=slug(base),n=2,t=s;while(list.some(x=>x[key]===t))t=s+"-"+n++;return t};
const clone=o=>JSON.parse(JSON.stringify(o));

/* ---------- styles for the editor (kept out of the public stylesheet) */
const css=`
.sheet{position:fixed;top:0;right:0;bottom:0;width:min(620px,100vw);background:var(--paper);box-shadow:-30px 0 80px rgba(0,0,0,.25);pointer-events:auto;display:grid;grid-template-rows:auto 1fr auto;animation:slidein .45s var(--spring) both;z-index:2}
@keyframes slidein{from{transform:translateX(40px);opacity:0}to{transform:none;opacity:1}}
.sheet header{display:flex;align-items:center;gap:10px;padding:18px 22px;border-bottom:1px solid var(--line)}
.sheet header h2{font-size:24px;flex:1}
.sheet .scroll{overflow:auto;padding:20px 22px 30px;display:grid;gap:18px;align-content:start}
.sheet footer{display:flex;gap:8px;align-items:center;padding:14px 22px;border-top:1px solid var(--line);background:var(--bg)}
.sheet footer .sp{flex:1}
.fld{display:grid;gap:6px;min-width:0}
.fld>label,.fld>.lab{font-size:13px;font-weight:600;color:var(--ink2)}
.fld .hint{font-size:12.5px;color:var(--muted);font-weight:400}
.fld input[type=text],.fld input[type=date],.fld input[type=number],.fld input[type=url],.fld textarea,.fld select{width:100%;font:inherit;font-size:15px;padding:10px 12px;border:1px solid var(--line2);border-radius:10px;background:var(--bg);color:var(--ink);transition:border-color .2s,box-shadow .2s}
.fld input:focus,.fld textarea:focus,.fld select:focus{outline:none;border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}
.fld textarea{min-height:90px;resize:vertical;line-height:1.55}
.fld .big{font:400 26px/1.2 var(--display)!important;letter-spacing:-.02em}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.row3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px}
@media (max-width:560px){.row2,.row3{grid-template-columns:1fr}}
.seg{display:flex;flex-wrap:wrap;gap:4px;padding:4px;background:var(--bg2);border-radius:12px}
.seg button{border:0;background:none;padding:7px 12px;border-radius:9px;font-size:13.5px;font-weight:500;color:var(--muted);cursor:pointer}
.seg button.on{background:var(--paper);color:var(--ink);box-shadow:var(--shadow)}
.switch{display:flex;align-items:center;gap:10px;font-size:14px;cursor:pointer}
.switch input{width:18px;height:18px;accent-color:var(--accent)}
.mdbox{border:1px solid var(--line2);border-radius:12px;overflow:hidden;background:var(--bg)}
.mdbox .tb{display:flex;gap:2px;flex-wrap:wrap;padding:6px;border-bottom:1px solid var(--line);background:var(--bg2)}
.mdbox .tb button{border:0;background:none;min-width:32px;height:30px;border-radius:7px;cursor:pointer;font-size:13.5px;color:var(--ink2)}
.mdbox .tb button:hover{background:var(--paper)}
.mdbox .tb .sp{flex:1}
.mdbox textarea{border:0!important;border-radius:0!important;min-height:260px;font-family:var(--prose)!important;font-size:18px!important;line-height:1.65!important;box-shadow:none!important}
.mdbox .pv{padding:16px 18px;min-height:260px}
.mdbox .wc{font-size:12px;color:var(--muted);padding:6px 10px;border-top:1px solid var(--line)}
.drop{border:1.5px dashed var(--line2);border-radius:12px;padding:16px;text-align:center;color:var(--muted);font-size:14px;cursor:pointer;transition:border-color .2s,background-color .2s}
.drop.over,.drop:hover{border-color:var(--accent);background:var(--accent-soft);color:var(--accent)}
.thumbs{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;margin-top:8px}
.thumbs figure{margin:0;position:relative;border-radius:10px;overflow:hidden;background:var(--bg2);cursor:grab}
.thumbs figure.dragging{opacity:.4}
.thumbs img{width:100%;aspect-ratio:1;object-fit:cover}
.thumbs input{width:100%;border:0;border-top:1px solid var(--line);background:var(--paper);font-size:12px;padding:6px 8px;color:var(--ink)}
.thumbs .rm{position:absolute;right:5px;top:5px;width:24px;height:24px;border-radius:50%;border:0;background:rgba(0,0,0,.6);color:#fff;cursor:pointer;font-size:12px}
.thumbs .cov{position:absolute;left:5px;top:5px;border:0;border-radius:6px;background:rgba(0,0,0,.6);color:#fff;font-size:10.5px;padding:3px 6px;cursor:pointer}
.thumbs .cov.on{background:var(--accent)}
.rowlist{display:grid;gap:8px}
.rowlist .r{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:start;padding:10px;border:1px solid var(--line);border-radius:12px;background:var(--bg)}
.rowlist .r .ctl{display:flex;flex-direction:column;gap:4px}
.mini{border:1px solid var(--line2);background:var(--paper);border-radius:8px;min-width:28px;height:28px;cursor:pointer;font-size:12px;color:var(--ink2);padding:0 8px}
.mini:hover{border-color:var(--accent);color:var(--accent)}
.daybox{border:1px solid var(--line2);border-radius:16px;background:var(--bg);overflow:hidden}
.daybox>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:10px;padding:12px 14px;font-weight:600}
.daybox>summary::-webkit-details-marker{display:none}
.daybox>summary small{font-weight:400;color:var(--muted)}
.daybox>summary .sp{flex:1}
.daybox .in{display:grid;gap:14px;padding:4px 14px 16px}
.place{display:grid;grid-template-columns:1fr 96px 96px auto;gap:6px;align-items:center}
.place input{font-size:13.5px!important;padding:8px 10px!important}
@media (max-width:560px){.place{grid-template-columns:1fr 1fr}}
.confirm{display:flex;gap:8px;align-items:center;font-size:14px;color:var(--rose)}
.pickmap{height:min(60vh,460px);border-radius:14px;overflow:hidden;margin:0 22px}
.pubout{white-space:pre-wrap;font:12.5px/1.5 ui-monospace,Menlo,monospace;background:var(--bg2);padding:14px;border-radius:12px;max-height:50vh;overflow:auto;margin:0 24px 24px}
`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

/* ---------- server calls */
async function saveFile(file){const r=await fetch("api/save/"+file,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(S.data[file],null,2)});
  if(!r.ok)throw new Error((await r.text())||"Save failed");return true}
async function shrink(file,max=2200){if(!/^image\/(jpeg|png|webp|heic)/.test(file.type)||file.type==="image/gif")return file;
  try{const bmp=await createImageBitmap(file);const k=Math.min(1,max/Math.max(bmp.width,bmp.height));const c=document.createElement("canvas");c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext("2d").drawImage(bmp,0,0,c.width,c.height);
    return await new Promise(res=>c.toBlob(b=>res(b||file),"image/jpeg",.84))}catch(e){return file}}
async function upload(file,dir){const b=await shrink(file);const name=slug(file.name.replace(/\.[^.]+$/,""))+(b.type==="image/jpeg"?".jpg":(file.name.match(/\.[^.]+$/)||[".bin"])[0].toLowerCase());
  const r=await fetch("api/upload?dir="+encodeURIComponent(dir)+"&name="+encodeURIComponent(name),{method:"POST",body:b});if(!r.ok)throw new Error(await r.text());return (await r.json()).path}

/* ---------- what each kind edits */
const K={
  experience:{file:"experiences",title:"Experience",list:()=>D("experiences"),key:"id",
    blank:p=>({id:"",type:p||"reflection",title:"",date:today(),place:"",body:"",photos:[],tags:[],draft:false}),
    fields:[["type","seg","Type",[["reflection","Reflection"],["event","Event"],["memory","Memory"]]],["title","big","Title"],["row",[["date","date","Date"],["place","text","Where"]]],["body","md","What happened, and what I think about it"],["photos","photos","Photos"],["tags","tags","Tags","comma separated"],["draft","bool","Draft (only you can see it)"]],
    after:x=>"#/experiences/"+x.id},
  post:{file:"writing",title:"Post",list:()=>D("writing"),key:"id",
    blank:()=>({id:"",title:"",subtitle:"",category:"essay",date:today(),cover:"",body:"",draft:true}),
    fields:[["title","big","Title"],["subtitle","text","Subtitle"],["category","seg","Category",[["money","Money story"],["heard","Story I heard"],["memory","Memory"],["essay","Essay"]]],["row",[["date","date","Date"],["cover","photo","Cover photo"]]],["body","md","The story"],["draft","bool","Draft (only you can see it)"]],
    after:x=>"#/writing/"+x.id},
  trip:{file:"trips",title:"Trip",list:()=>D("trips").trips,key:"slug",
    blank:()=>({id:"",slug:"",title:"",subtitle:"",place:"",start:"",end:"",cover:"",lat:null,lng:null,summary:"",days:[],draft:false}),
    fields:[["title","big","Trip name"],["row",[["place","text","State or country"],["subtitle","text","One line about it"]]],["row",[["start","date","Start"],["end","date","End"]]],["latlng","latlng","Pin on the trips map"],["cover","photo","Cover photo"],["summary","md","The trip in a few paragraphs"],["days","days","Day by day"],["photos","photos","Photo dump","photos that don't belong to a day"],["draft","bool","Draft (only you can see it)"]],
    after:x=>"#/trips/"+x.slug},
  library:{file:"library",title:"Library",list:()=>D("library"),key:"id",
    blank:p=>({id:"",kind:p||"book",title:"",creator:"",year:"",status:"done",rating:null,date:today(),cover:"",review:"",quote:"",draft:false}),
    fields:[["kind","seg","Kind",[["book","Book"],["movie","Film"],["show","Show"]]],["title","big","Title"],["row",[["creator","text","Author / director"],["year","text","Year"]]],["status","seg","Status",[["want","Up next"],["doing","In progress"],["done","Finished"]]],["row",[["date","date","Date finished (shows in Experiences)"],["rating","number","Rating out of 10"]]],["cover","photo","Cover","or paste an image URL below"],["coverUrl","coverurl",""],["quote","textarea","A line I loved"],["review","md","What I thought"],["draft","bool","Draft (only you can see it)"]],
    after:()=>"#/library"},
  project:{file:"projects",title:"Project",list:()=>D("projects").projects,key:"id",
    blank:()=>({id:"",name:"",desc:"",year:String(new Date().getFullYear()),status:"building",link:"",cover:"",icon:"",body:"",draft:false}),
    fields:[["name","big","Name"],["desc","text","One line"],["status","seg","Status",[["planned","Planned"],["building","Building"],["live","Live"],["done","Done"]]],["row",[["year","text","Year"],["link","url","Link"]]],["row",[["icon","photo","Icon"],["cover","photo","Preview image"]]],["body","md","The story behind it"],["draft","bool","Draft (only you can see it)"]],
    after:x=>"#/projects/"+x.id},
  milestone:{file:"projects",title:"Milestone",list:()=>D("projects").milestones,key:null,
    blank:()=>({date:today(),title:"",body:""}),fields:[["title","big","What happened"],["date","text","When","2026-11-30, or 'College'"],["body","textarea","A line or two"]],after:()=>"#/projects"},
  quote:{file:"quotes",title:"Quote",list:()=>D("quotes"),key:"id",
    blank:()=>({id:"",text:"",who:"",source:"",date:today(),draft:false}),
    fields:[["text","textarea","The quote"],["row",[["who","text","Who said it"],["source","text","Where I read or heard it"]]],["date","date","When"],["draft","bool","Draft (only you can see it)"]],after:()=>"#/quotes"},
  photo:{file:"photos",title:"Photo",list:()=>D("photos"),key:"id",
    blank:()=>({id:"",src:"",caption:"",year:String(new Date().getFullYear()),place:"",trip:""}),
    fields:[["src","photo","Photo"],["caption","text","Caption"],["row",[["place","text","Where"],["year","text","Year"]]]],after:()=>"#/photos"},
  "about-section":{file:"about",title:"About section",list:()=>D("about").sections,key:"id",
    blank:()=>({id:"",title:"",kind:"list",hidden:false,items:[],text:"",note:""}),
    fields:[["title","big","Section title"],["kind","seg","Shape",[["list","Numbered list"],["chips","Tags"],["text","Writing"],["timeline","Timeline"],["people","People"]]],["sectionbody","sectionbody",""],["hidden","bool","Hide from visitors"]],after:()=>"#/about"},
  "about-intro":{file:"about",title:"About: intro",single:()=>D("about"),
    fields:[["portrait","photo","Portrait"],["intro","md","Intro"],["facts","facts","Quick facts","one per line, like: Based in: Charlotte, NC"]],after:()=>"#/about"},
  site:{file:"site",title:"Home page",single:()=>D("site"),
    fields:[["row",[["name","text","Name (first word on line one, the rest in italics)"],["signature","text","Signature"]]],["intro","textarea","Intro on the home page"],["location","text","Location"],["deskPhotos","deskphotos","Photos on the desk","pick up to 5"],["links","links","Links","one per line, like: LinkedIn: https://…"]],after:()=>"#/"},
  page:{file:"site",title:"Page heading",single:()=>{const st=D("site");st.pages=st.pages||{};const d=VD.PAGEDEF[curPage]||{};const o=st.pages[curPage]=st.pages[curPage]||{};if(!o.title)o.title=d.title||"";if(o.lede==null||o.lede==="")o.lede=d.lede||"";return o},
    fields:[["title","big","Title"],["lede","textarea","The line under it"]],after:()=>location.hash||"#/"},
  gadget:{file:"gadgets",title:"Gadget",list:()=>D("gadgets"),key:"id",
    blank:p=>({id:"",name:"",category:p||"tech",since:"",link:"",image:"",note:"",draft:false}),
    fields:[["category","seg","Kind",[["tech","Tech"],["desk","Desk setup"],["carry","Everyday carry"],["apps","Apps"],["wish","Wishlist"]]],["name","big","Name"],["row",[["since","text","Since","e.g. 2024"],["link","text","Link","optional"]]],["image","photo","Photo"],["note","md","Why I like it"],["draft","bool","Draft (only you can see it)"]],
    after:()=>"#/gadgets"},
  states:{file:"trips",title:"States I've been to",single:()=>D("trips"),fields:[["states","lines","States","one per line"]],after:()=>"#/trips"},
};

/* ---------- field renderers */
let draft=null, kind=null, origKey=null, isNew=false;
function F(f){const [k,t,label,hint]=f;
  if(k==="row")return '<div class="'+(t.length===3?"row3":"row2")+'">'+t.map(x=>F(x)).join("")+"</div>";
  const v=draft[k];const L=label?'<label for="f_'+k+'">'+esc(label)+(hint&&t!=="coverurl"?' <span class="hint">'+esc(hint)+"</span>":"")+"</label>":"";
  switch(t){
    case "text":case "url":return '<div class="fld">'+L+'<input type="'+(t==="url"?"url":"text")+'" id="f_'+k+'" data-k="'+k+'" value="'+esc(v??"")+'"'+(hint?' placeholder="'+esc(hint)+'"':"")+"></div>";
    case "big":return '<div class="fld">'+L+'<input type="text" class="big" id="f_'+k+'" data-k="'+k+'" value="'+esc(v??"")+'" autocomplete="off"></div>';
    case "date":return '<div class="fld">'+L+'<input type="date" id="f_'+k+'" data-k="'+k+'" value="'+esc(/^\d{4}-\d{2}-\d{2}$/.test(v||"")?v:"")+'"></div>';
    case "number":return '<div class="fld">'+L+'<input type="number" min="0" max="10" step="0.5" id="f_'+k+'" data-k="'+k+'" data-num="1" value="'+esc(v??"")+'"></div>';
    case "textarea":return '<div class="fld">'+L+'<textarea id="f_'+k+'" data-k="'+k+'">'+esc(v??"")+"</textarea></div>";
    case "lines":return '<div class="fld">'+L+'<textarea id="f_'+k+'" data-k="'+k+'" data-lines="1" style="min-height:180px">'+esc((v||[]).join("\n"))+"</textarea></div>";
    case "tags":return '<div class="fld">'+L+'<input type="text" id="f_'+k+'" data-k="'+k+'" data-tags="1" value="'+esc((v||[]).join(", "))+'"></div>';
    case "bool":return '<label class="switch"><input type="checkbox" data-k="'+k+'" data-bool="1"'+(v?" checked":"")+"> "+esc(label)+"</label>";
    case "seg":return '<div class="fld"><span class="lab">'+esc(label)+'</span><div class="seg" data-seg="'+k+'">'+hint.map(([o,l])=>'<button type="button" data-o="'+esc(o)+'" class="'+(v===o?"on":"")+'">'+esc(l)+"</button>").join("")+"</div></div>";
    case "md":return '<div class="fld"><span class="lab">'+esc(label)+'</span><div class="mdbox" data-md="'+k+'"><div class="tb"><button type="button" data-fx="b" title="Bold"><b>B</b></button><button type="button" data-fx="i" title="Italic"><i>I</i></button><button type="button" data-fx="h" title="Heading">H</button><button type="button" data-fx="q" title="Quote">“”</button><button type="button" data-fx="l" title="List">•</button><button type="button" data-fx="a" title="Link">↗</button><button type="button" data-fx="img" title="Insert a photo">▣</button><button type="button" data-fx="hr" title="Divider">—</button><span class="sp"></span><button type="button" data-fx="pv" style="padding:0 10px">Preview</button></div><textarea id="f_'+k+'" data-k="'+k+'" placeholder="Write freely. Markdown works: **bold**, *italic*, ## heading, > quote">'+esc(v??"")+'</textarea><div class="pv prose" hidden></div><div class="wc"></div></div></div>';
    case "photo":return '<div class="fld"><span class="lab">'+esc(label)+(hint?' <span class="hint">'+esc(hint)+"</span>":"")+'</span><div class="drop" data-photo="'+k+'">'+(v?'<img src="'+esc(v)+'" alt="" style="max-height:120px;margin:0 auto 8px;border-radius:8px">':"")+(v?"Drop or click to replace":"Drop a photo or click to choose")+'</div>'+(v?'<button type="button" class="mini" data-clear="'+k+'" style="justify-self:start">Remove</button>':"")+"</div>";
    case "coverurl":return '<div class="fld"><input type="url" placeholder="Paste a cover image URL (optional)" data-coverurl="1" value="'+esc(/^https?:/.test(draft.cover||"")?draft.cover:"")+'"><button type="button" class="mini" data-findcover style="justify-self:start">Find a book cover automatically</button></div>';
    case "photos":return '<div class="fld"><span class="lab">'+esc(label)+' <span class="hint">drag to reorder</span></span><div class="drop" data-photos="'+k+'">Drop photos here or click to choose (you can pick many)</div><div class="thumbs" data-thumbs="'+k+'">'+thumbs(v||[],k)+"</div></div>";
    case "latlng":return '<div class="fld"><span class="lab">'+esc(label)+'</span><div class="place"><input type="text" placeholder="Search a place" data-geo="trip" value="'+esc(draft.title||"")+'"><input type="text" placeholder="lat" data-k="lat" data-num="1" value="'+esc(draft.lat??"")+'"><input type="text" placeholder="lng" data-k="lng" data-num="1" value="'+esc(draft.lng??"")+'"><span style="display:flex;gap:4px"><button type="button" class="mini" data-find="trip">Find</button><button type="button" class="mini" data-pick="trip">Map</button></span></div></div>';
    case "days":return '<div class="fld"><span class="lab">'+esc(label)+'</span><div class="rowlist" id="days">'+(draft.days||[]).map(dayBox).join("")+'</div><button type="button" class="btn sm" data-addday style="justify-self:start">'+ico("plus")+"Add a day</button></div>";
    case "facts":return '<div class="fld">'+L+'<textarea id="f_'+k+'" data-facts="1">'+esc((v||[]).map(f=>f.k+": "+f.v).join("\n"))+"</textarea></div>";
    case "links":return '<div class="fld">'+L+'<textarea id="f_'+k+'" data-links="1">'+esc((v||[]).map(l=>l.label+": "+l.url).join("\n"))+"</textarea></div>";
    case "deskphotos":return '<div class="fld">'+L+'<div class="thumbs">'+D("photos").map(p=>'<figure style="cursor:pointer;outline:'+((v||[]).includes(p.id)?"3px solid var(--accent)":"none")+'" data-desk="'+esc(p.id)+'"><img src="'+esc(p.src)+'" alt=""></figure>').join("")+"</div></div>";
    case "sectionbody":return sectionBody();
  }return ""}
function thumbs(list,k){return list.map((p,i)=>{const src=p.src||p;return '<figure draggable="true" data-ti="'+i+'" data-tk="'+k+'"><img src="'+esc(src)+'" alt=""><button type="button" class="rm" data-rm="'+k+":"+i+'" aria-label="Remove">✕</button>'+(k==="photos"||k.startsWith("day")?"":"")+'<input type="text" placeholder="Caption" data-cap="'+k+":"+i+'" value="'+esc(p.caption||"")+'"></figure>'}).join("")}
function sectionBody(){const x=draft;
  if(x.kind==="text")return '<div class="fld"><span class="lab">Writing</span>'+mdInline("text",x.text)+"</div>";
  if(x.kind==="timeline")return '<div class="fld"><span class="lab">Timeline <span class="hint">one per line: when | title | details</span></span><textarea data-timeline="1" style="min-height:200px">'+esc((x.items||[]).map(i=>[i.when,i.title,i.body].join(" | ")).join("\n"))+"</textarea></div>";
  if(x.kind==="people")return '<div class="fld"><span class="lab">Groups <span class="hint">start each group with ## Name</span></span><textarea data-people="1" style="min-height:240px">'+esc((x.groups||[]).map(g=>"## "+g.title+"\n"+g.text).join("\n\n"))+"</textarea></div>";
  return '<div class="fld"><span class="lab">Items <span class="hint">one per line</span></span><textarea data-items="1" style="min-height:200px">'+esc((x.items||[]).map(i=>typeof i==="string"?i:i.title||"").join("\n"))+'</textarea></div><div class="fld"><label>Note to self <span class="hint">only shown while editing</span></label><input type="text" data-k="note" value="'+esc(x.note||"")+'"></div>'}
const mdInline=(k,v)=>'<div class="mdbox" data-md="'+k+'"><div class="tb"><button type="button" data-fx="b"><b>B</b></button><button type="button" data-fx="i"><i>I</i></button><button type="button" data-fx="q">“”</button><button type="button" data-fx="l">•</button><span class="sp"></span><button type="button" data-fx="pv" style="padding:0 10px">Preview</button></div><textarea data-k="'+k+'">'+esc(v||"")+'</textarea><div class="pv prose" hidden></div><div class="wc"></div></div>';
function dayBox(d,i){return '<details class="daybox" data-day="'+i+'"'+(d._open?" open":"")+'><summary><span>Day '+(i+1)+'</span><small>'+esc(d.title||"")+(d.date?" · "+fmt(d.date,"short"):"")+'</small><span class="sp"></span><button type="button" class="mini" data-dmove="'+i+':-1" title="Move up">↑</button><button type="button" class="mini" data-dmove="'+i+':1" title="Move down">↓</button><button type="button" class="mini" data-drm="'+i+'" title="Remove day">✕</button></summary><div class="in">'+
  '<div class="row2"><div class="fld"><label>Date</label><input type="date" data-dk="'+i+':date" value="'+esc(d.date||"")+'"></div><div class="fld"><label>Title</label><input type="text" data-dk="'+i+':title" value="'+esc(d.title||"")+'" placeholder="Shibuya, Harajuku and Ginza"></div></div>'+
  '<div class="fld"><span class="lab">Places <span class="hint">they become pins on the map</span></span><div class="rowlist">'+(d.places||[]).map((p,k)=>'<div class="place"><input type="text" data-pk="'+i+":"+k+':name" value="'+esc(p.name||"")+'" placeholder="Place"><input type="text" data-pk="'+i+":"+k+':lat" value="'+esc(p.lat??"")+'" placeholder="lat"><input type="text" data-pk="'+i+":"+k+':lng" value="'+esc(p.lng??"")+'" placeholder="lng"><span style="display:flex;gap:4px"><button type="button" class="mini" data-find="'+i+":"+k+'">Find</button><button type="button" class="mini" data-pick="'+i+":"+k+'">Map</button><button type="button" class="mini" data-prm="'+i+":"+k+'">✕</button></span></div>').join("")+'</div><button type="button" class="mini" data-padd="'+i+'" style="justify-self:start">+ Place</button></div>'+
  '<div class="fld"><span class="lab">The day</span>'+mdInline("day"+i,d.body)+"</div>"+
  '<div class="fld"><span class="lab">Photos</span><div class="drop" data-photos="day'+i+'">Drop photos for Day '+(i+1)+'</div><div class="thumbs" data-thumbs="day'+i+'">'+thumbs(d.photos||[],"day"+i)+"</div></div></div></details>"}

/* ---------- open the editor */
let curPage="";
function open(k,id,preset){const def=K[k];if(!def)return;kind=k;if(k==="page")curPage=id;isNew=!id&&!def.single;
  if(def.single)draft=clone(def.single());
  else if(id!=null&&id!==""){const list=def.list();const it=def.key?list.find(x=>x[def.key]===id):list[+id];if(!it)return toast("Couldn't find that");draft=clone(it);origKey=id}
  else{draft=def.blank(preset);origKey=null}
  draw()}
function draw(){const def=K[kind];const ov=$("#overlay");
  ov.innerHTML='<div class="scrim"></div><aside class="sheet" role="dialog" aria-label="Editor"><header><h2>'+(isNew?"New ":"")+esc(def.title)+'</h2><button class="mini" data-close aria-label="Close">✕</button></header><div class="scroll">'+def.fields.map(F).join("")+'</div><footer>'+(!isNew&&!def.single?'<span id="delwrap"><button class="btn sm danger" data-del>Delete</button></span>':"")+'<span class="sp"></span><button class="btn sm ghost" data-close>Cancel</button><button class="btn sm primary" data-save>'+(isNew?"Add":"Save")+"</button></footer></aside>";
  wire(ov);$$(".mdbox",ov).forEach(updWC);setTimeout(()=>{const f=$(".big,textarea,input[type=text]",ov);f&&f.focus()},60)}
function close(){const ov=$("#overlay");ov.innerHTML="";ov.onclick=ov.oninput=ov.onkeydown=null;draft=null}
function collect(){const ov=$("#overlay");
  $$("[data-k]",ov).forEach(el=>{const k=el.dataset.k;if(el.dataset.bool)draft[k]=el.checked;else if(el.dataset.lines)draft[k]=el.value.split("\n").map(s=>s.trim()).filter(Boolean);
    else if(el.dataset.tags)draft[k]=el.value.split(",").map(s=>s.trim()).filter(Boolean);else if(el.dataset.num)draft[k]=el.value===""?null:parseFloat(el.value);
    else if(k.startsWith("day")&&/^day\d+$/.test(k)){const i=+k.slice(3);if(draft.days&&draft.days[i])draft.days[i].body=el.value}else draft[k]=el.value});
  $$("[data-dk]",ov).forEach(el=>{const[i,f]=el.dataset.dk.split(":");draft.days[+i][f]=el.value});
  $$("[data-pk]",ov).forEach(el=>{const[i,k,f]=el.dataset.pk.split(":");const p=draft.days[+i].places[+k];p[f]=f==="name"?el.value:(el.value===""?null:parseFloat(el.value))});
  $$("[data-cap]",ov).forEach(el=>{const[k,i]=el.dataset.cap.split(":");const arr=photoArr(k);if(arr&&arr[+i]){if(typeof arr[+i]==="string")arr[+i]={src:arr[+i],caption:""};arr[+i].caption=el.value}});
  $$("details.daybox",ov).forEach(d=>{const i=+d.dataset.day;if(draft.days[i])draft.days[i]._open=d.open});
  const fa=$("[data-facts]",ov);if(fa)draft.facts=fa.value.split("\n").map(l=>l.split(/:\s*/)).filter(a=>a[0].trim()).map(([k,...v])=>({k:k.trim(),v:v.join(":").trim()}));
  const li=$("[data-links]",ov);if(li)draft.links=li.value.split("\n").map(l=>l.match(/^([^:]+):\s*(.*)$/)).filter(Boolean).map(m=>({label:m[1].trim(),url:m[2].trim()}));
  const cu=$("[data-coverurl]",ov);if(cu){if(cu.value.trim())draft.cover=cu.value.trim();else if(/^https?:/.test(draft.cover||""))draft.cover=""}
  const it=$("[data-items]",ov);if(it)draft.items=it.value.split("\n").map(s=>s.trim()).filter(Boolean);
  const tl=$("[data-timeline]",ov);if(tl)draft.items=tl.value.split("\n").map(l=>l.split("|").map(s=>s.trim())).filter(a=>a.join("")).map(([when,title,body])=>({when:when||"",title:title||"",body:body||""}));
  const pp=$("[data-people]",ov);if(pp)draft.groups=pp.value.split(/^##\s*/m).map(s=>s.trim()).filter(Boolean).map(b=>{const[t,...r]=b.split("\n");return{title:t.trim(),text:r.join("\n").trim()}})}
function photoArr(k){if(k==="photos")return draft.photos=draft.photos||[];const m=k.match(/^day(\d+)$/);if(m){const d=draft.days[+m[1]];return d.photos=d.photos||[]}return null}

/* ---------- save / delete */
async function save(){if(!draft)return;collect();const def=K[kind];
  if(def.single){Object.assign(def.single(),strip(draft))}
  else{const list=def.list();const titleOf=draft.title||draft.name||draft.text||"item";
    if(def.key){if(!draft[def.key]){draft[def.key]=uid(titleOf.slice(0,50),list,def.key);if(kind==="trip")draft.id=draft.slug}}
    if((kind==="experience"||kind==="post"||kind==="quote"||kind==="project"||kind==="gadget")&&!String(draft.title||draft.name||draft.text||"").trim())return toast("Give it a title first");
    if(kind==="photo"&&!draft.src)return toast("Add a photo first");
    const clean=strip(draft);
    if(isNew){if(kind==="milestone"||kind==="quote"||kind==="photo"||kind==="library")list.unshift(clean);else list.push(clean)}
    else{const i=def.key?list.findIndex(x=>x[def.key]===origKey):+origKey;if(i<0)return toast("Couldn't find it to save");list[i]=clean}}
  const btn=$("[data-save]");btn.disabled=true;btn.textContent="Saving…";
  try{await saveFile(def.file);toast("Saved");const to=def.after(draft);close();if(location.hash!==to&&!(kind==="library"))location.hash=to.slice(1);else VD.render()}
  catch(e){btn.disabled=false;btn.textContent="Save";toast("Couldn't save: "+e.message)}}
function strip(o){const c=clone(o);delete c.coverUrl;delete c.sectionbody;if(c.days)c.days.forEach(d=>delete d._open);return c}
async function del(){const def=K[kind],list=def.list();const i=def.key?list.findIndex(x=>x[def.key]===origKey):+origKey;if(i<0)return;list.splice(i,1);
  try{await saveFile(def.file);toast("Deleted");close();const to=def.after({});if(location.hash.startsWith(to)&&location.hash!==to)location.hash=to.slice(1);else VD.render()}catch(e){toast("Couldn't delete: "+e.message)}}

/* ---------- interactions inside the sheet */
function wire(ov){
  ov.onclick=async e=>{const t=e.target;
    if(t.closest("[data-close]")||t.classList.contains("scrim"))return close();
    if(t.closest("[data-save]"))return save();
    if(t.closest("[data-del]")){$("#delwrap").innerHTML='<span class="confirm">Delete for good? <button class="btn sm danger" data-delyes>Yes, delete</button><button class="btn sm ghost" data-delno>No</button></span>';return}
    if(t.closest("[data-delyes]"))return del();
    if(t.closest("[data-delno]")){$("#delwrap").innerHTML='<button class="btn sm danger" data-del>Delete</button>';return}
    const sg=t.closest(".seg button");if(sg){const box=sg.closest(".seg");collect();draft[box.dataset.seg]=sg.dataset.o;if(box.dataset.seg==="kind"&&kind==="about-section")return draw();$$("button",box).forEach(b=>b.classList.toggle("on",b===sg));return}
    const fx=t.closest("[data-fx]");if(fx)return mdFx(fx);
    const ph=t.closest("[data-photo]");if(ph)return pick(false,files=>setPhoto(ph.dataset.photo,files[0]));
    const phs=t.closest("[data-photos]");if(phs)return pick(true,files=>addPhotos(phs.dataset.photos,files));
    const cl=t.closest("[data-clear]");if(cl){collect();draft[cl.dataset.clear]="";return draw()}
    const rm=t.closest("[data-rm]");if(rm){collect();const[k,i]=rm.dataset.rm.split(":");photoArr(k).splice(+i,1);return draw()}
    const dk=t.closest("[data-desk]");if(dk){collect();const a=draft.deskPhotos=draft.deskPhotos||[];const i=a.indexOf(dk.dataset.desk);if(i>=0)a.splice(i,1);else if(a.length<5)a.push(dk.dataset.desk);else toast("Up to 5 on the desk");return draw()}
    if(t.closest("[data-addday]")){collect();draft.days=draft.days||[];const prev=draft.days[draft.days.length-1];let date="";if(prev&&prev.date){const d=VD.pd(prev.date);d.setDate(d.getDate()+1);date=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}else if(draft.start)date=draft.start;
      draft.days.forEach(d=>d._open=false);draft.days.push({date,title:"",places:[],body:"",photos:[],_open:true});draw();setTimeout(()=>$("#days details:last-child")?.scrollIntoView({behavior:"smooth"}),50);return}
    const drm=t.closest("[data-drm]");if(drm){e.preventDefault();collect();draft.days.splice(+drm.dataset.drm,1);return draw()}
    const dm=t.closest("[data-dmove]");if(dm){e.preventDefault();collect();const[i,d]=dm.dataset.dmove.split(":").map(Number);const j=i+d;if(j<0||j>=draft.days.length)return;[draft.days[i],draft.days[j]]=[draft.days[j],draft.days[i]];return draw()}
    const pa=t.closest("[data-padd]");if(pa){collect();const d=draft.days[+pa.dataset.padd];(d.places=d.places||[]).push({name:"",lat:null,lng:null});d._open=true;return draw()}
    const pr=t.closest("[data-prm]");if(pr){collect();const[i,k]=pr.dataset.prm.split(":").map(Number);draft.days[i].places.splice(k,1);return draw()}
    const fd=t.closest("[data-find]");if(fd){collect();return geocode(fd.dataset.find)}
    const pk=t.closest("[data-pick]");if(pk){collect();return pickOnMap(pk.dataset.pick)}
    if(t.closest("[data-findcover]")){collect();return findCover()}
  };
  ov.oninput=e=>{const box=e.target.closest(".mdbox");if(box)updWC(box)};
  ov.onkeydown=e=>{if((e.metaKey||e.ctrlKey)&&e.key==="s"){e.preventDefault();save()}if(e.key==="Escape"&&!$(".pickwrap"))close()};
  // drag & drop photos
  $$(".drop",ov).forEach(d=>{d.addEventListener("dragover",e=>{e.preventDefault();d.classList.add("over")});d.addEventListener("dragleave",()=>d.classList.remove("over"));
    d.addEventListener("drop",e=>{e.preventDefault();d.classList.remove("over");const fs=[...e.dataTransfer.files].filter(f=>f.type.startsWith("image/"));if(!fs.length)return;if(d.dataset.photo)setPhoto(d.dataset.photo,fs[0]);else addPhotos(d.dataset.photos,fs)})});
  // reorder thumbnails
  let dragI=null,dragK=null;
  $$(".thumbs figure[draggable]",ov).forEach(f=>{f.addEventListener("dragstart",()=>{dragI=+f.dataset.ti;dragK=f.dataset.tk;f.classList.add("dragging")});f.addEventListener("dragend",()=>f.classList.remove("dragging"));
    f.addEventListener("dragover",e=>e.preventDefault());f.addEventListener("drop",e=>{e.preventDefault();if(dragK!==f.dataset.tk||dragI==null)return;collect();const a=photoArr(dragK);const [m]=a.splice(dragI,1);a.splice(+f.dataset.ti,0,m);dragI=null;draw()})});
}
function pick(multi,cb){const i=document.createElement("input");i.type="file";i.accept="image/*";i.multiple=multi;i.onchange=()=>i.files.length&&cb([...i.files]);i.click()}
function dirFor(){if(kind==="trip")return "trips/"+(draft.slug||slug(draft.title)||"trip");if(kind==="experience")return "experiences/"+(draft.id||slug(draft.title)||"entry");if(kind==="post")return "writing/"+(draft.id||slug(draft.title)||"post");if(kind==="library")return "library";if(kind==="project")return "projects";if(kind==="gadget")return "gadgets";return "photos"}
async function setPhoto(k,file){collect();toast("Uploading…");try{draft[k]=await upload(file,dirFor());draw();toast("Photo added")}catch(e){toast("Upload failed: "+e.message)}}
async function addPhotos(k,files){collect();const arr=photoArr(k);let n=0;toast("Uploading "+files.length+"…");
  for(const f of files){try{arr.push({src:await upload(f,dirFor()),caption:""});n++}catch(e){toast("One upload failed: "+e.message)}}
  const m=k.match(/^day(\d+)$/);if(m)draft.days[+m[1]]._open=true;draw();toast(n+" photo"+(n===1?"":"s")+" added")}

/* ---------- markdown helpers */
function updWC(box){const ta=$("textarea",box),wc=$(".wc",box);if(wc)wc.textContent=(ta.value.trim()?ta.value.trim().split(/\s+/).length:0)+" words"}
function mdFx(b){const box=b.closest(".mdbox"),ta=$("textarea",box),pv=$(".pv",box),f=b.dataset.fx;
  if(f==="pv"){const on=pv.hidden;pv.hidden=!on;ta.hidden=on;b.textContent=on?"Write":"Preview";if(on)pv.innerHTML=md(ta.value)||'<p class="sub">Nothing yet.</p>';return}
  if(f==="img")return pick(true,async files=>{for(const file of files){try{const p=await upload(file,dirFor());ins(ta,"\n![","caption","]("+p+")\n")}catch(e){toast("Upload failed")}}updWC(box)});
  const W={b:["**","bold text","**"],i:["*","italic","*"],h:["\n## ","Heading",""],q:["\n> ","A line worth quoting",""],l:["\n- ","item",""],a:["[","link text","](https://)"],hr:["\n\n---\n\n","",""]}[f];ins(ta,...W);updWC(box)}
function ins(ta,pre,def,post){const s=ta.selectionStart,e=ta.selectionEnd,sel=ta.value.slice(s,e)||def;ta.setRangeText(pre+sel+post,s,e,"end");ta.focus();if(!ta.value.slice(s,e))ta.setSelectionRange(s+pre.length,s+pre.length+sel.length)}

/* ---------- places: search + map picker */
async function geocode(which){const q=which==="trip"?($('[data-geo="trip"]').value||draft.title):(draft.days[+which.split(":")[0]].places[+which.split(":")[1]].name);if(!q)return toast("Type a place name first");
  toast("Looking up "+q+"…");try{const r=await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&q="+encodeURIComponent(q),{headers:{"Accept":"application/json"}});const j=await r.json();if(!j[0])return toast("Couldn't find "+q+". Try the map.");
    setLL(which,+(+j[0].lat).toFixed(5),+(+j[0].lon).toFixed(5));draw();toast("Found "+q)}catch(e){toast("Search failed. Try the map.")}}
function setLL(which,lat,lng){if(which==="trip"){draft.lat=lat;draft.lng=lng}else{const[i,k]=which.split(":").map(Number);const p=draft.days[i].places[k];p.lat=lat;p.lng=lng;draft.days[i]._open=true}}
function pickOnMap(which){const ov=$("#overlay");const w=document.createElement("div");w.className="pickwrap";w.innerHTML='<div class="scrim" style="z-index:3"></div><div class="modal" style="z-index:4;padding:20px 0 18px"><h3 style="padding:0 22px 12px;font-size:22px">Click the map to drop the pin</h3><div class="pickmap" id="pickmap"></div><div style="display:flex;gap:8px;justify-content:flex-end;padding:14px 22px 0"><button class="btn sm ghost" data-pc>Cancel</button><button class="btn sm primary" data-pu>Use this spot</button></div></div>';ov.appendChild(w);
  let cur=which==="trip"?(draft.lat!=null?[draft.lat,draft.lng]:null):(()=>{const[i,k]=which.split(":").map(Number);const p=draft.days[i].places[k];return p.lat!=null?[p.lat,p.lng]:(draft.lat!=null?[draft.lat,draft.lng]:null)})();
  const m=mkMap($("#pickmap",w),{scrollWheelZoom:true});m.setView(cur||[39,-96],cur?11:4);let mk=cur?L.marker(cur).addTo(m):null;
  m.on("click",e=>{cur=[+e.latlng.lat.toFixed(5),+e.latlng.lng.toFixed(5)];if(mk)mk.setLatLng(cur);else mk=L.marker(cur).addTo(m)});
  const done=()=>{m.remove();VD.S.maps=VD.S.maps.filter(x=>x!==m);w.remove()};
  w.onclick=e=>{e.stopPropagation();if(e.target.closest("[data-pc]")||e.target.classList.contains("scrim"))done();if(e.target.closest("[data-pu]")){if(!cur)return toast("Click the map first");setLL(which,cur[0],cur[1]);done();draw()}};setTimeout(()=>m.invalidateSize(),100)}
async function findCover(){if(draft.kind!=="book")return toast("Automatic covers work for books. For films, paste a poster URL.");if(!draft.title)return toast("Add the title first");
  toast("Searching Open Library…");try{const r=await fetch("https://openlibrary.org/search.json?limit=1&fields=cover_i,author_name,first_publish_year&title="+encodeURIComponent(draft.title)+(draft.creator?"&author="+encodeURIComponent(draft.creator):""));const j=await r.json();const d=j.docs&&j.docs[0];
    if(!d||!d.cover_i)return toast("No cover found. Paste one instead.");draft.cover="https://covers.openlibrary.org/b/id/"+d.cover_i+"-L.jpg";if(!draft.creator&&d.author_name)draft.creator=d.author_name[0];if(!draft.year&&d.first_publish_year)draft.year=String(d.first_publish_year);draw();toast("Cover found")}catch(e){toast("Couldn't reach Open Library")}}

/* ---------- banner + publish */
function bar(){return '<div class="ebar"><b>Editing</b><span>Click any text, or an Edit button, to change it. Use the + buttons to add. Changes save to your files.</span><span class="sp"></span><button class="btn sm" id="pubBtn" type="button">Publish to the web</button><button class="btn sm" id="viewBtn" type="button">Preview as visitor</button></div>'}
document.addEventListener("click",async e=>{
  if(e.target.closest("#viewBtn")){$("#editBtn")?.click();return}
  if(e.target.closest("#pubBtn")){const close=VD.modal('<div style="padding:26px 24px 8px"><h2 style="font-size:28px">Publish</h2><p class="sub" style="margin:8px 0 16px">This saves a snapshot with git and pushes it to GitHub, so the public site updates in a minute or two.</p><div style="display:flex;gap:8px"><button class="btn primary" id="pubGo">Publish now</button></div></div><div class="pubout" id="pubOut" hidden></div>');
    $("#pubGo").onclick=async()=>{const o=$("#pubOut");o.hidden=false;o.textContent="Publishing…";try{const r=await fetch("api/publish",{method:"POST"});const j=await r.json();o.textContent=j.output||"(no output)";toast(j.ok?"Published":"Publish needs attention")}catch(err){o.textContent="Couldn't reach the editor server."}}}
});
/* ---------- quick actions on a trip page (cover, add a day, day photos) */
const tripBy=sl=>D("trips").trips.find(x=>x.slug===sl);
function pickFiles(multi){return new Promise(res=>{const i=document.createElement("input");i.type="file";i.accept="image/*";i.multiple=!!multi;i.onchange=()=>res([...i.files]);i.click()})}
document.addEventListener("click",async e=>{
  const cv=e.target.closest("[data-tcover]");
  if(cv){e.preventDefault();const t=tripBy(cv.dataset.tcover);if(!t)return;const[f]=await pickFiles(false);if(!f)return;toast("Uploading…");
    try{t.cover=await upload(f,"trips/"+t.slug);await saveFile("trips");toast("Cover photo saved");VD.render()}catch(err){toast("Couldn't upload: "+err.message)}return}
  const ad=e.target.closest("[data-tday]");
  if(ad){e.preventDefault();open("trip",ad.dataset.tday);$("#overlay [data-addday]")?.click();return}
  const de=e.target.closest("[data-tdayedit]");
  if(de){e.preventDefault();const[sl,i]=de.dataset.tdayedit.split(":");open("trip",sl);if(!draft)return;draft.days.forEach((d,k)=>d._open=k===+i);draw();setTimeout(()=>$('#days details[data-day="'+i+'"]')?.scrollIntoView({behavior:"smooth"}),60);return}
  const ph=e.target.closest("[data-tphotos]");
  if(ph){e.preventDefault();const[sl,i]=ph.dataset.tphotos.split(":");const t=tripBy(sl);const d=t&&t.days[+i];if(!d)return;const fs=await pickFiles(true);if(!fs.length)return;
    toast("Uploading "+fs.length+" photo"+(fs.length===1?"":"s")+"…");
    try{d.photos=d.photos||[];for(const f of fs)d.photos.push({src:await upload(f,"trips/"+t.slug),caption:""});await saveFile("trips");toast("Photos added to Day "+(+i+1));VD.render()}catch(err){toast("Couldn't upload: "+err.message)}return}
});
/* ---------- trip photo dump: button + drag photos anywhere onto a trip page */
async function addTripPhotos(sl,files,day){const t=tripBy(sl);if(!t||!files.length)return;const imgs=files.filter(f=>/^image\//.test(f.type));if(!imgs.length)return toast("Those aren't photos");
  const target=day!=null&&t.days&&t.days[day]?(t.days[day].photos=t.days[day].photos||[]):(t.photos=t.photos||[]);
  toast("Uploading "+imgs.length+" photo"+(imgs.length===1?"":"s")+"…");
  try{for(const f of imgs)target.push({src:await upload(f,"trips/"+t.slug),caption:""});await saveFile("trips");toast(imgs.length+" added to "+(day!=null?"Day "+(day+1):"the photo dump"));VD.render()}catch(err){toast("Couldn't upload: "+err.message)}}
document.addEventListener("click",async e=>{const b=e.target.closest("[data-tdump]");if(!b)return;e.preventDefault();addTripPhotos(b.dataset.tdump,await pickFiles(true),null)});
const onTrip=()=>{const m=location.hash.match(/^#\/trips\/([^/]+)/);return S.edit&&m&&!$("#overlay").children.length?decodeURIComponent(m[1]):null};
let dragN=0;const hasFiles=e=>[...(e.dataTransfer?.types||[])].includes("Files");
const dropDay=e=>{const b=e.target.closest&&e.target.closest(".dayblock");return b?+b.dataset.day:null};
document.addEventListener("dragenter",e=>{if(!onTrip()||!hasFiles(e))return;dragN++;document.body.classList.add("dropping")});
document.addEventListener("dragleave",e=>{if(!onTrip()||!hasFiles(e))return;if(--dragN<=0){dragN=0;document.body.classList.remove("dropping")}});
document.addEventListener("dragover",e=>{if(!onTrip()||!hasFiles(e))return;e.preventDefault();const d=dropDay(e);$$(".dayblock").forEach(b=>b.classList.toggle("droptarget",+b.dataset.day===d))});
document.addEventListener("drop",e=>{const sl=onTrip();if(!sl||!hasFiles(e))return;e.preventDefault();dragN=0;document.body.classList.remove("dropping");$$(".dayblock").forEach(b=>b.classList.remove("droptarget"));addTripPhotos(sl,[...e.dataTransfer.files],dropDay(e))});
async function setSitePalette(p){D("site").palette=p;try{await saveFile("site");toast("Colours saved for everyone")}catch(e){toast("Couldn't save colours: "+e.message)}}
window.VDEdit={open,bar,setSitePalette,after(){}};
})();

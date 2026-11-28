const KONTINGEN=["Kota Serang","Kota Cilegon","Kota Tangerang","Kota Tangerang Selatan","Kabupaten Serang","Kabupaten Tangerang","Kabupaten Pandeglang","Kabupaten Lebak"];
const CABANG=[["Atletik","Stadion Benteng Kota Tangerang"],["Boccia","Plaza Puspem Tangsel"],["Bowling","PIK 2"],["Bulutangkis","Libero Hall Badminton Ciater"],["Catur","Gd. Aula Dinkop UKM Lt. 8"],["Panahan","Lapangan Sunburst"],["Renang","Damai Indah Golf BSD"],["Tenis Meja AWAS","Ruang Media Center Disdukcapil Kota Tangerang Selatan"],["Tenis Meja Netra","Gedung DPMPTSP"]];
const MN={g:"Emas",s:"Perak",b:"Perunggu"};
const MCOLOR={g:"gold",s:"silver",b:"bronze"};
const $=id=>document.getElementById(id);
const fmt=t=>new Date(t).toLocaleString("id-ID",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});

async function loadData(){
  const r=await fetch("medali.json?t="+Date.now(),{cache:"no-store"});
  if(!r.ok)throw new Error("HTTP "+r.status);
  const d=await r.json();
  return {log:Array.isArray(d.log)?d.log:[],updated:d.updated||null};
}

function tally(state){
  const t=Object.fromEntries(KONTINGEN.map(k=>[k,{k,g:0,s:0,b:0}]));
  state.log.forEach(e=>{if(t[e.k])t[e.k][e.m]++});
  return Object.values(t).sort((a,b)=>b.g-a.g||b.s-a.s||b.b-a.b||a.k.localeCompare(b.k));
}
function cell(text,cls){const td=document.createElement("td");td.textContent=text;if(cls)td.className=cls;return td}

function renderAll(state,onRemove){
  const rows=tally(state),tb=$("tbody");tb.textContent="";
  let prev=null,rank=0;
  rows.forEach((r,i)=>{
    const key=[r.g,r.s,r.b].join();
    if(key!==prev){rank=i+1;prev=key}
    const tr=document.createElement("tr");
    tr.append(cell(rank,"rank"),cell(r.k),cell(r.g,"g"),cell(r.s,"s"),cell(r.b,"b"),cell(r.g+r.s+r.b));
    tb.append(tr);
  });
  const tot=rows.reduce((a,r)=>({g:a.g+r.g,s:a.s+r.s,b:a.b+r.b}),{g:0,s:0,b:0});
  $("updated").textContent=state.updated?`Diperbarui ${fmt(state.updated)} · ${tot.g} emas, ${tot.s} perak, ${tot.b} perunggu`:"Belum ada perolehan medali";
  const ul=$("log");ul.textContent="";
  if(!state.log.length){const li=document.createElement("li");li.className="empty";li.textContent="Belum ada data.";ul.append(li)}
  state.log.slice().reverse().slice(0,40).forEach(e=>{
    const li=document.createElement("li");
    const d=document.createElement("span");d.className="dot";d.style.background=`var(--${MCOLOR[e.m]})`;
    const info=document.createElement("div");info.className="info";
    info.textContent=`${MN[e.m]} · ${e.k}`;
    const sm=document.createElement("small");
    const det=[e.c,e.n,e.a].filter(Boolean).join(" – ");
    sm.textContent=(det?det+" · ":"")+fmt(e.t);
    info.append(sm);li.append(d,info);
    if(onRemove){const b=document.createElement("button");b.className="link";b.textContent="Hapus";b.onclick=()=>onRemove(e.id);li.append(b)}
    ul.append(li);
  });
}

function renderVenues(){
  CABANG.forEach(([c,v])=>{
    const li=document.createElement("li"),d=document.createElement("div");d.className="info";d.textContent=c;
    const s=document.createElement("small");s.textContent=v;d.append(s);li.append(d);$("venues").append(li);
  });
}

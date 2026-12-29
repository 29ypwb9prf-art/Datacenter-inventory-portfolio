"use strict";
const M=Inventory,$=id=>document.getElementById(id),key="rackledger.demo.v1";
let assets;
try{const stored=JSON.parse(localStorage.getItem(key));if(stored!==null){if(!Array.isArray(stored))throw Error();assets=[];for(const item of stored)assets=M.save(item,assets);}else assets=M.seed.map(a=>({...a}));}
catch{assets=M.seed.map(a=>({...a}));}
let originalId=null,timer;
const form=$("form"),fields=form.elements;
function node(tag,text,className){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(className)el.className=className;return el;}
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("visible");clearTimeout(timer);timer=setTimeout(()=>$("toast").classList.remove("visible"),3000);}
function active(){return M.filter(assets,{query:$("query").value,category:$("category").value,status:$("status").value});}
function render(){
  const m=M.metrics(assets),values=[["Total assets",m.total,"Hardware and backup media"],["Rack hardware",m.hardware,"Tracked compute, storage, network"],["Tape inventory",m.tapes,"All lifecycle stages"],["Maintenance",m.maintenance,"Assets requiring attention"]];
  $("metrics").replaceChildren(...values.map(([label,value,detail])=>{const el=node("article",undefined,"metric");el.append(node("small",label),node("strong",String(value)),node("em",detail));return el;}));
  const result=active();$("count").textContent=result.length+" of "+assets.length+" assets";
  const rows=result.map(a=>{
    const row=node("tr"),asset=node("td");asset.append(node("strong",a.name),node("small",a.id));row.append(asset,node("td",a.category),node("td",a.rack?a.rack+" · U"+a.unit+(a.height>1?"–"+(a.unit+a.height-1):""):"—"));
    const status=node("td");status.append(node("span",a.status,"pill "+a.status.toLowerCase().replaceAll(" ","-")));const action=node("td"),button=node("button","Edit","edit");button.setAttribute("aria-label","Edit "+a.id);button.addEventListener("click",()=>open(a));action.append(button);row.append(status,action);return row;
  });if(!rows.length){const row=node("tr"),cell=node("td","No assets match your filters.");cell.colSpan=5;row.append(cell);rows.push(row);}
  $("rows").replaceChildren(...rows);
  const rack=$("rack").value,slots=M.rackRows(assets,rack),rackBox=node("div",undefined,"rack");slots.forEach(({unit,asset})=>{const row=node("div",undefined,"rack-row");const slot=node("div",asset?(unit===asset.unit+asset.height-1?asset.name:"↳ "+asset.id):"Available","slot"+(asset?" occupied":"")+(asset?.status==="Maintenance"?" maint":""));if(asset)slot.title=asset.id+" — "+asset.name;row.append(node("small",String(unit).padStart(2,"0")),slot);rackBox.append(row);});$("rackview").replaceChildren(rackBox);
  const occupied=slots.filter(s=>s.asset).length,summary=node("div",undefined,"rack-summary");summary.append(node("span",occupied+" / 12U occupied"),node("strong",Math.round(occupied/12*100)+"%"));
  const progress=node("div",undefined,"progress"),bar=node("span");bar.style.width=occupied/12*100+"%";progress.append(bar);$("rackSummary").replaceChildren(summary,progress);
}
function options(){const category=fields.category.value,old=fields.status.value;fields.status.replaceChildren(...M.statusByCategory[category].map(s=>{const o=node("option",s);return o;}));if(M.statusByCategory[category].includes(old))fields.status.value=old;const hidden=category==="Tape";document.querySelectorAll(".hardware").forEach(e=>e.hidden=hidden);[fields.rack,fields.unit,fields.height].forEach(e=>e.disabled=hidden);}
function open(asset){form.reset();originalId=asset?.id??null;$("modalTitle").textContent=asset?"Edit asset":"Add asset";$("error").textContent="";fields.category.value=asset?.category||"Server";options();
 if(asset){for(const k of Object.keys(asset)){if(fields[k])fields[k].value=asset[k]??"";}}$("dialog").showModal();}
fields.category.addEventListener("change",options);
$("add").addEventListener("click",()=>open(null));$("cancel").addEventListener("click",()=>$("dialog").close());
form.addEventListener("submit",e=>{e.preventDefault();try{const raw=Object.fromEntries(new FormData(form));const next=M.save(raw,assets,originalId);localStorage.setItem(key,JSON.stringify(next));assets=next;$("dialog").close();render();toast("Asset saved");}catch(e){$("error").textContent=e.message;}});
["query","category","status","rack"].forEach(id=>$(id).addEventListener(id==="query"?"input":"change",render));
$("export").addEventListener("click",()=>{const blob=new Blob(["\uFEFF",M.csv(active())],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=node("a");a.href=url;a.download="rackledger-inventory.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast("Exported current view");});
render();

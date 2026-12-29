(function(root){
  "use strict";
  const categories=["Server","Storage","Network","Tape"];
  const statusByCategory={Server:["Active","Maintenance","Spare"],Storage:["Active","Maintenance","Spare"],Network:["Active","Maintenance","Spare"],Tape:["New","In use","Archived","Retired"]};
  const seed=[
    {id:"HW-101",name:"Compute node Alpha",category:"Server",status:"Active",rack:"R01",unit:2,height:2},
    {id:"HW-102",name:"Compute node Beta",category:"Server",status:"Maintenance",rack:"R01",unit:5,height:2},
    {id:"HW-103",name:"Storage shelf A",category:"Storage",status:"Active",rack:"R01",unit:8,height:3},
    {id:"HW-104",name:"Fabric switch A",category:"Network",status:"Active",rack:"R01",unit:12,height:1},
    {id:"HW-105",name:"Archive appliance",category:"Storage",status:"Active",rack:"R02",unit:1,height:4},
    {id:"HW-106",name:"Fabric switch B",category:"Network",status:"Active",rack:"R02",unit:12,height:1},
    {id:"HW-107",name:"Spare compute node",category:"Server",status:"Spare",rack:"",unit:null,height:null},
    {id:"DEMO-T01",name:"Backup cartridge A",category:"Tape",status:"In use",rack:"",unit:null,height:null},
    {id:"DEMO-T02",name:"Backup cartridge B",category:"Tape",status:"New",rack:"",unit:null,height:null},
    {id:"DEMO-T03",name:"Backup cartridge C",category:"Tape",status:"Archived",rack:"",unit:null,height:null},
    {id:"DEMO-T04",name:"Backup cartridge D",category:"Tape",status:"Retired",rack:"",unit:null,height:null}
  ];
  function normalize(raw){const category=String(raw.category||"");const rack=category==="Tape"?"":String(raw.rack||"");return {id:String(raw.id||"").trim().toUpperCase(),name:String(raw.name||"").trim(),category,status:String(raw.status||""),rack,unit:rack?Number(raw.unit):null,height:rack?Number(raw.height):null};}
  function validate(raw,assets,originalId){const a=normalize(raw);
    if(!/^[A-Z0-9][A-Z0-9_-]{1,31}$/.test(a.id))return "Use 2–32 letters, numbers, dashes or underscores for the asset ID.";
    if(!a.name||a.name.length>80)return "Name must be 1–80 characters.";
    if(!categories.includes(a.category)||!(statusByCategory[a.category]||[]).includes(a.status))return "Select a valid category and status.";
    if(assets.some(x=>x.id===a.id&&x.id!==originalId))return "Asset ID already exists.";
    if(a.rack){
      if(!["R01","R02"].includes(a.rack)||!Number.isInteger(a.unit)||!Number.isInteger(a.height)||a.unit<1||a.height<1||a.unit+a.height-1>12)return "Rack units must fit within 1–12U.";
      if(assets.some(x=>x.id!==originalId&&x.rack===a.rack&&a.unit<x.unit+x.height&&x.unit<a.unit+a.height))return "These rack units overlap another asset.";
    }return "";
  }
  function save(raw,assets,originalId){const error=validate(raw,assets,originalId);if(error)throw new Error(error);const a=normalize(raw);if(originalId)return assets.map(x=>x.id===originalId?a:x);return [...assets,a];}
  function filter(assets,{query="",category="",status=""}={}){const q=query.trim().toLowerCase();return assets.filter(a=>(!category||a.category===category)&&(!status||a.status===status)&&(!q||[a.id,a.name,a.rack].join(" ").toLowerCase().includes(q)));}
  function rackRows(assets,rack){return Array.from({length:12},(_,i)=>{const unit=12-i;return {unit,asset:assets.find(a=>a.rack===rack&&unit>=a.unit&&unit<a.unit+a.height)||null};});}
  function metrics(assets){return {total:assets.length,hardware:assets.filter(a=>a.category!=="Tape").length,tapes:assets.filter(a=>a.category==="Tape").length,maintenance:assets.filter(a=>a.status==="Maintenance").length,occupied:assets.reduce((n,a)=>n+(a.rack?a.height:0),0)};}
  function csv(assets){const esc=v=>{let s=String(v??"");if(/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};return [["Asset ID","Name","Category","Status","Rack","Start U","Height U"],...assets.map(a=>[a.id,a.name,a.category,a.status,a.rack,a.unit,a.height])].map(r=>r.map(esc).join(",")).join("\r\n");}
  const api={categories,statusByCategory,seed,normalize,validate,save,filter,rackRows,metrics,csv};
  if(typeof module!=="undefined")module.exports=api;else root.Inventory=api;
})(typeof globalThis!=="undefined"?globalThis:this);

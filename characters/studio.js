import { ranks,tendencies,types,storageKey,legacyStorageKey,validate,migrateLegacy,exportSettings } from "./settings.mjs";
import defaults from "./defaults.js";
const $=id=>document.getElementById(id);
const el=(tag,cls,text)=>{const e=document.createElement(tag); if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
let settings=structuredClone(defaults), currentId=null, dirty=false, renderedHash=null;
try{const previous=localStorage.getItem(storageKey);if(previous)settings=validate(JSON.parse(previous),defaults);else{const legacy=localStorage.getItem(legacyStorageKey);if(legacy)settings=migrateLegacy(JSON.parse(legacy),defaults);}}
catch{$("app-status").textContent="保存済みの設定を読み込めませんでした。初期設定を表示しています。";}
function save(next,status){
  try{const valid=validate(next,defaults);localStorage.setItem(storageKey,JSON.stringify(valid));settings=valid;dirty=false;$(status).textContent="保存しました";return true;}
  catch(e){$(status).textContent="保存できませんでした："+e.message;return false;}
}
function portrait(node,id){const image=defaults.illustrations.find(i=>i.id===id);if(!image)return;node.style.backgroundImage='url("'+image.file+'")';if(image.kind==="full-body"){node.style.backgroundPosition="center";node.style.backgroundSize="contain";}else{node.style.backgroundPosition=(image.column*100/(image.columns-1))+"% "+(image.row*100/(image.rows-1))+"%";node.style.backgroundSize="400% 400%";}node.setAttribute("aria-label",image.name+"のイラスト");}
function showList(){
  $("roster").replaceChildren(...settings.characters.map(c=>{
    const a=el("a","character-card");a.href="#character/"+c.id;
    const image=el("div","portrait");image.setAttribute("aria-hidden","true");portrait(image,c.illustrationId);
    const info=el("div");info.append(el("span","char-name",c.name),el("span","char-details",[c.rank||"段位未設定",c.type].join(" ・ ")),el("span","char-details",c.tendency||"傾向未設定"));
    const arrow=el("span","chevron","›");arrow.setAttribute("aria-hidden","true");a.append(image,info,arrow);return a;
  }));
}
function select(id,choices,value,blank=false){const s=$(id);s.replaceChildren(...(blank?[new Option("未設定","")]:[]),...choices.map(x=>new Option(x,x)));s.value=value??"";}
function showCharacter(id){
  const c=settings.characters.find(c=>c.id===id);if(!c){location.hash="#list";return;}
  currentId=id;$("name").value=c.name;$("attribute").value=c.attribute;$("notes").value=c.notes;
  select("rank",ranks,c.rank,true);select("tendency",tendencies,c.tendency,true);select("type",types,c.type);
  $("character-status").textContent="";portrait($("current-portrait"),c.illustrationId);
  $("images").replaceChildren(...defaults.illustrations.map(image=>{
    const label=el("label","image-choice"),input=el("input");
    input.type="radio";input.name="illustration";input.value=image.id;input.checked=c.illustrationId===image.id;input.setAttribute("aria-label",image.name);
    input.onchange=()=>portrait($("current-portrait"),image.id);
    const thumbnail=el("div","portrait");thumbnail.setAttribute("aria-hidden","true");portrait(thumbnail,image.id);
    label.append(thumbnail,input,el("span","",image.name));return label;
  }));
}
function showTypes(){
  $("type-status").textContent="";
  $("type-rows").replaceChildren(...settings.table.map((row,i)=>{
    const tr=el("tr"),state=el("th","",row.state);state.scope="row";tr.append(el("td","category",row.category),state);
    for(const type of types){
      const td=el("td","definition"),label=el("span","mobile-type",type),input=el("textarea");
      input.value=row.definitions[type];input.dataset.row=i;input.dataset.type=type;input.setAttribute("aria-label",row.state+" "+type);input.rows=3;td.append(label,input);tr.append(td);
    }
    return tr;
  }));
}
function route(){
  const hash=location.hash||"#list";
  if(dirty&&renderedHash&&hash!==renderedHash&&!confirm("保存していない変更を破棄しますか？")){
    history.replaceState(null,"",renderedHash);return;
  }
  dirty=false;renderedHash=hash;
  const id=hash.startsWith("#character/")?hash.slice(11):null;
  const page=id?"edit":hash==="#types"?"types":"list";
  for(const v of ["list","edit","types"])$(v+"-view").hidden=v!==page;
  if(page==="edit")showCharacter(id);else if(page==="types")showTypes();else showList();
  window.scrollTo(0,0);
}
addEventListener("hashchange",route);
$("character-form").addEventListener("input",()=>{dirty=true;$("character-status").textContent="未保存の変更があります";});
$("type-form").addEventListener("input",()=>{dirty=true;$("type-status").textContent="未保存の変更があります";});
$("character-form").onsubmit=e=>{
  e.preventDefault();
  const next=structuredClone(settings),c=next.characters.find(c=>c.id===currentId);
  Object.assign(c,{name:$("name").value,attribute:$("attribute").value,notes:$("notes").value,rank:$("rank").value||null,tendency:$("tendency").value||null,type:$("type").value,illustrationId:new FormData(e.target).get("illustration")});
  save(next,"character-status");
};
$("type-form").onsubmit=e=>{
  e.preventDefault();const next=structuredClone(settings);
  for(const input of $("type-rows").querySelectorAll("textarea"))next.table[+input.dataset.row].definitions[input.dataset.type]=input.value;
  save(next,"type-status");
};
addEventListener("beforeunload",e=>{if(dirty){e.preventDefault();e.returnValue="";}});
const dialog=$("export-dialog");
$("export").onclick=()=>{$("export-text").value=exportSettings(settings);$("export-status").textContent="";dialog.showModal();};
$("close-export").onclick=()=>dialog.close();
$("copy").onclick=async()=>{
  const text=$("export-text");try{await navigator.clipboard.writeText(text.value);$("export-status").textContent="コピーしました";}
  catch{text.focus();text.select();if(document.execCommand("copy"))$("export-status").textContent="コピーしました";else $("export-status").textContent="選択した設定をコピーしてください。";}
};
$("download").onclick=()=>{
  const url=URL.createObjectURL(new Blob([$("export-text").value],{type:"application/json"}));const a=el("a");a.href=url;a.download="character-settings.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
route();
if("serviceWorker" in navigator){
  const hadController=!!navigator.serviceWorker.controller;
  let reloaded=false;
  navigator.serviceWorker.addEventListener("controllerchange",()=>{if(hadController&&!reloaded&&!dirty){reloaded=true;location.reload();}});
  navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"}).catch(()=>{$("app-status").textContent="オフライン対応の準備に失敗しました";});
}

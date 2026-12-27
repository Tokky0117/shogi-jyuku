export const ranks = ["初段","二段","三段","四段","五段","六段"];
export const tendencies = ["居飛車・急戦タイプ","居飛車・持久戦タイプ","居飛車・バランスタイプ","振り飛車・急戦タイプ","振り飛車・持久戦タイプ","振り飛車・バランスタイプ","特殊戦法タイプ","オールラウンダータイプ"];
export const types = ["冷静型","活発型","バランス型"];
export const storageKey = "shogi-jyuku.character-studio.v3";
export const legacyStorageKey = "shogi-jyuku.character-studio.v2";
export function parseTable(requirements) {
  const section = requirements.split("### 画面3：型の表の確認・編集")[1];
  if (!section) throw Error("型の表のセクションが見つかりません");
  const rows = section.split("\n").filter(line=>/^\| (性格|継続|一時的) \|/.test(line)).map(line=>line.split("|").slice(1,-1).map(text=>text.trim()));
  if (rows.length !== 10 || rows.some(row=>row.length!==5)) throw Error("型の表は10行・5列が必要です");
  return rows.map(([category,state,...values])=>({category,state,definitions:Object.fromEntries(types.map((type,i)=>[type,values[i]]))}));
}
export function createDefaults(rivals, motionTypes, table, registered=[]) {
  const labels = {"居飛車急戦派":tendencies[0],"居飛車持久戦派":tendencies[1],"居飛車バランス派":tendencies[2],"振り飛車急戦派":tendencies[3],"振り飛車持久戦派":tendencies[4],"振り飛車バランス派":tendencies[5],"奇襲型":tendencies[6],"オールラウンダー":tendencies[7]};
  const typeNames = {calm:types[0],active:types[1],balance:types[2]};
  const illustrations = rivals.map(([name],i)=>({id:"illustration-"+(i+1),name,source:"app/opponents"+(i<4?1:2)+".webp",file:"opponents"+(i<4?1:2)+".webp",column:i%4,row:0,columns:4,rows:4}));
  const characters = rivals.map(([name,tendency],i)=>{
    if (!labels[tendency] || !typeNames[motionTypes[i]]) throw Error("未対応のキャラクター設定: "+name);
    return {id:"character-"+(i+1),name,attribute:"",notes:"",rank:null,tendency:labels[tendency],type:typeNames[motionTypes[i]],illustrationId:illustrations[i].id};
  });
  for (const [key,name,title,rank,gender,race,personality,motif] of registered) {
    const file="illustrations/"+key+".webp", id="illustration-"+key;
    illustrations.push({id,name,source:"characters/"+file,file,kind:"full-body"});
    characters.push({id:"character-"+key,name,attribute:[title,gender,race].join(" / "),notes:"性格："+personality+"\n将棋モチーフ・戦法・特徴："+motif,rank,tendency:null,type:personality+"型",illustrationId:id});
  }
  return {version:3,characters,illustrations,table};
}
export function validate(value, defaults) {
  if (value?.version!==3 || !Array.isArray(value.characters) || !Array.isArray(value.table) || value.characters.length!==defaults.characters.length || value.table.length!==defaults.table.length) throw Error("設定形式が不正です");
  const characters=defaults.characters.map(base=>{
    const c=value.characters.find(item=>item.id===base.id);
    if (!c || typeof c.name!=="string" || !c.name.trim() || typeof c.attribute!=="string" || typeof c.notes!=="string" ||
        !(c.rank===null || ranks.includes(c.rank)) || !(c.tendency===null || tendencies.includes(c.tendency)) || !types.includes(c.type) ||
        !defaults.illustrations.some(image=>image.id===c.illustrationId)) throw Error("キャラクター設定が不正です");
    return {id:c.id,name:c.name.trim(),attribute:c.attribute,notes:c.notes,rank:c.rank,tendency:c.tendency,type:c.type,illustrationId:c.illustrationId};
  });
  const table=defaults.table.map((base,i)=>{
    const row=value.table[i];
    if (!row || row.category!==base.category || row.state!==base.state || !types.every(type=>typeof row.definitions?.[type]==="string")) throw Error("型の表が不正です");
    return {category:base.category,state:base.state,definitions:Object.fromEntries(types.map(type=>[type,row.definitions[type]]))};
  });
  return {version:3,characters,illustrations:defaults.illustrations,table};
}
export function exportSettings(settings) {
  return JSON.stringify({format:"shogi-jyuku-character-settings",version:3,characters:settings.characters,illustrations:settings.illustrations.map(({file,...image})=>image),typeTable:settings.table},null,2);
}

// Preserve all existing v0.2 edits and the type table. New characters come from the registry.
export function migrateLegacy(value, defaults) {
  const old=defaults.characters.filter(c=>/^character-\d+$/.test(c.id));
  if(value?.version!==2 || !Array.isArray(value.characters) || value.characters.length!==old.length || !old.every(c=>value.characters.some(item=>item.id===c.id))) throw Error("旧版設定が不正です");
  return validate({version:3,characters:defaults.characters.map(base=>{
    const saved=value.characters.find(c=>c.id===base.id);
    return saved?{...saved,notes:""}:base;
  }),table:value.table},defaults);
}

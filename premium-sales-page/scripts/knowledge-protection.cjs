'use strict';

const fs=require('node:fs');
const path=require('node:path');

const paidKnowledge=new Set(['ebook','oneday','trend','vod','program','certificate','digital']);
const requiredSurfaces=['copy','contents','images','mockups','infographic','faq','screenshots','alt','preview'];
const normalize=value=>value.normalize('NFKC').toLowerCase().replace(/[\p{P}\p{Z}\s\u200b-\u200f\uFEFF]/gu,'');
const dated=value=>/^\d{4}-\d{2}-\d{2}$/.test(value||'') && Number.isFinite(Date.parse(value)) &&
  new Date(value).toISOString().slice(0,10)===value;
const valid=value=>typeof value==='string'&&Boolean(value.trim());
const publishableKeys=['title','body','kicker','statement','caption','spreadLabel','bundleLabel','coverText','terms','action','price','items','features','groups','microLabel','microLabels'];
const itemKeys=['title','body','value','caption','label','notes'];
function entries(value,prefix,add){
  if(typeof value==='string') add(prefix,value);
  else if(Array.isArray(value)) value.forEach((v,i)=>entries(v,prefix+'.'+i,add));
  else if(value && typeof value==='object') itemKeys.forEach(k=>entries(value[k],prefix+'.'+k,add));
}
function svgCopy(file) {
  const xml=fs.readFileSync(file,'utf8');
  return [...xml.matchAll(/<(text|title|desc|foreignObject)\b[^>]*>([\s\S]*?)<\/\1>/giu)]
    .map(m=>m[2].replace(/<[^>]+>/gu,' ').replace(/&(?:#x([\da-f]+)|#(\d+));/giu,(_,hex,dec)=>{
      const code=hex?parseInt(hex,16):Number(dec);
      return code<=0x10ffff?String.fromCodePoint(code):'';
    })).join('\n');
}
function verifyKnowledge(model,publish) {
  const {product,assetFiles,evidence}=model;
  const policy=product.knowledgeProtection;
  const applies=product.knowledgeProduct===true||policy!==undefined||
    (paidKnowledge.has(product.type)&&product.knowledgeProduct!==false);
  if(!applies) return null;
  if (policy!==undefined&&(!policy||typeof policy!=='object'||Array.isArray(policy))) throw Error('노하우 보호 설정을 확인하세요.');
  const audit=policy?.audit;
  const checked=audit?.status==='checked'&&dated(audit.checkedOn)&&Array.isArray(audit.surfaces)&&
    requiredSurfaces.every(surface=>audit.surfaces.includes(surface));
  if (publish && !checked) {
    throw Error('등록용 출력 전 핵심 노하우 노출 검수를 기록하세요.');
  }
  const phrases=policy?.protectedPhrases??[];
  const approval=policy?.publicApprovals??[];
  if (!Array.isArray(phrases) || phrases.some(text=>!valid(text)||!normalize(text)) || !Array.isArray(approval) ||
      approval.some(item=>!item||!phrases.includes(item.phrase)||!valid(item.scope)||!valid(item.source)||!dated(item.checkedOn))) {
    throw Error('보호 문구 및 사용자 공개 승인 기록을 확인하세요.');
  }
  const rules=phrases.map(phrase=>({phrase,term:normalize(phrase),
    scopes:new Set(approval.filter(record=>record.phrase===phrase).map(record=>record.scope))}));
  const hits=[];
  const hit=(scope,copy)=>{
    const value=normalize(copy);
    if (rules.some(rule=>value.includes(rule.term)&&!rule.scopes.has(scope))) hits.push(scope);
  };
  if (rules.length){
    hit('product.name',product.name);
    product.sections.forEach((section,i)=>{
      for (const key of publishableKeys) entries(section[key],'sections.'+(i+1)+'.'+key,hit);
      for (const id of [section.evidence,...(section.items||[]).map(item=>item.evidence)]) {
        if(evidence[id]?.label) hit('evidence.'+id+'.label',evidence[id].label);
      }
    });
    for (const [id,asset] of assetFiles){
      for (const k of ['alt','caption']) if(valid(asset[k])) hit('assets.'+id+'.'+k,asset[k]);
      for (const [n,file] of [asset.src,...(asset.layers||[]).map(layer=>layer.src)].entries()){
        if (file&&path.extname(file).toLowerCase()==='.svg') hit('assets.'+id+'.svg.'+n,svgCopy(file));
      }
    }
  }
  if (hits.length) throw Error('공개 승인 범위를 확인할 위치: '+[...new Set(hits)].join(', '));
  return {status:checked?'checked':'review-required',scanned:true,
    visualReview:'사람이 이미지 및 화면 속 문구를 확인해야 합니다.'};
}

module.exports={verifyKnowledge,requiredSurfaces};

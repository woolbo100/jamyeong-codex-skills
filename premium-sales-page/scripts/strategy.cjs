'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {readJson}=require('./input.cjs');
const {createPlan}=require('./visual-plan.cjs');
const {variants}=require('./modules.cjs');
const library=require('../assets/strategy-sections.json');

const stages={
  attention:['주목','무엇을 얻을 수 있지?','핵심 가치와 대표 이미지'],
  empathy:['공감','내 상황을 이해하는가?','문제 인식과 현재 방식의 비용'],
  desire:['욕구','이걸로 무엇이 달라질까?','구체적으로 보여 주는 사용 장면'],
  reason:['납득','왜 이 상품인가?','차별점과 작동 원리'],
  trust:['신뢰','어떤 근거가 있지?','실제 미리보기·이력·공개 가능한 검증 자료'],
  reassurance:['안심','나도 쓰고 받을 수 있나?','조건과 지원 범위를 명확히 설명'],
  action:['구매 행동','다음에 무엇을 하면 되지?','가격·구성과 실제 다음 행동'],
};
const profiles={
  ebook:['preview','mechanism','templates','contents','faq'],
  vod:['portfolio','curriculum','schedule','support','faq'],
  oneday:['portfolio','audience','schedule','usage','faq'],
  trend:['mechanism','portfolio','schedule','faq'],
  program:['portfolio','curriculum','maker','support','schedule','faq'],
  certificate:['qualification','credentials','curriculum','schedule','faq'],
  digital:['usage','preview','templates','support','faq'],
  template:['usage','preview','templates','support','faq'],
  report:['preview','usage','audience','support','faq'],
  physical:['usage','benefits','contents','portfolio','support','faq'],
  free:['solution','schedule','audience','faq'],
};
const baseNeeds=['value','audience','pain','surfaceDesire','deepDesire','alternatives','motivation','barriers','difference','deliverables','platform'];
const labels={value:'상품의 가치',audience:'핵심 고객',pain:'고객의 문제',surfaceDesire:'표면적 욕구',deepDesire:'근본적 욕구',alternatives:'기존 대안',motivation:'구매 동기',barriers:'구매 장벽',difference:'차별점',deliverables:'제공 범위',platform:'판매 채널',beginner:'초보자 적합 여부',access:'이용 방법',delivery:'전달 방식',support:'사후 지원',price:'가격',refund:'환불 조건'};
const purchaseNeeds={beginner:'fit',access:'usage',delivery:'deliverables',support:'support',price:'price',refund:'refund'};
const proofRequired=new Set(['preview','portfolio','maker','credentials','reviews','before-after','competition','bonus','qualification']);
const defaultSection={hero:'hook',problem:'empathy',mockup:'solution',gallery:'preview',comparison:'competition',
  process:'mechanism',metrics:'credentials',curriculum:'curriculum',expert:'maker',trust:'reviews',bundle:'contents',offer:'final'};
const variantSection={'open-spread':'preview','asset-gallery':'templates','email-journey':'usage','network-map':'mechanism','value-stairs':'benefits',sources:'credentials','reward-table':'package'};
const has=value=>Array.isArray(value)?value.some(has):typeof value==='string'?Boolean(value.trim()):Boolean(value);
const list=value=>Array.isArray(value)?value:has(value)?[value]:[];
const outranks={preview:true,portfolio:true,qualification:true};
const visualTypes={hero:'cinematic',problem:'lifestyle',mockup:'3d-mockup',gallery:'detail',process:'abstract',bundle:'bundle',offer:'product-shot'};
const copyFields={hook:'value',solution:'value',empathy:'pain',final:'value'};
function approvedProof(product) {
  const facts=Object.entries(product.evidence||{}).filter(([,e])=>e?.approved===true&&e.public===true&&e.label&&e.source&&/^\d{4}-\d{2}-\d{2}$/.test(e.checkedOn||''))
    .map(([id,e])=>({id,label:e.label,source:e.source,checkedOn:e.checkedOn}));
  const images=Object.entries(product.assets||{}).filter(([,a])=>a?.kind==='actual'&&a.approved===true&&a.public===true&&a.source&&a.alt)
    .map(([id,a])=>({id,label:a.alt,source:a.source}));
  return [...facts,...images];
}
function createStrategy(product,brief={},design={}) {
  const type=brief.kind||product.type;
  if(!Object.hasOwn(profiles,type)||!['QUICK','STANDARD','SIGNATURE'].includes(product.mode)||!has(product.name)) throw Error('상품명, 상품 유형과 제작 모드를 확인하세요.');
  const lookup={...library};
  for(const [id,entry] of Object.entries(brief.customSections||{})){
    if(!/^[a-z][a-z0-9-]*$/.test(id)||Object.hasOwn(lookup,id)||!entry||!Object.hasOwn(stages,entry.stage)||!has(entry.title)||!has(entry.purpose)||
       !variants[entry.module]?.includes(entry.variant)) throw Error('사용자 정의 섹션 설정을 확인하세요: '+id);
    lookup[id]=entry;
  }
  const approved=approvedProof(product);
  const approvedIds=new Set(approved.map(item=>item.id));
  const proofFor=id=>list(brief.sectionProof?.[id]).filter(key=>approvedIds.has(key));
  const facts=Object.fromEntries(baseNeeds.map(key=>[key,brief[key]??null]));
  const appeals=list(brief.appeals).filter(a=>a&&has(a.feature)&&has(a.benefit)).sort((a,b)=>(b.priority??0)-(a.priority??0))
    .map(({feature,benefit,proof})=>({feature,benefit,proof:list(proof).filter(key=>approvedIds.has(key))}));
  const ids=new Set(['hook','empathy','solution','difference',...profiles[type],'final']);
  for(const [id,rule] of Object.entries(lookup)){
    if(rule.needs && has(brief[rule.needs])) ids.add(id);
  }
  const priorities=list(brief.prioritySections);
  const custom=list(brief.includeSections);
  const early=list(brief.earlySections);
  for(const id of [...priorities,...custom,...early,...list(brief.skipSections)]) {
    if(!Object.hasOwn(lookup,id)) throw Error('등록되지 않은 섹션: '+id);
  }
  custom.forEach(id=>ids.add(id));
  const skipped=new Set(list(brief.skipSections));
  const readiness=id=>{
    const rule=lookup[id];
    const needsProof=proofRequired.has(id)||rule.requiresProof===true;
    const available=has(brief[rule.needs])||(id==='benefits'&&appeals.length>0);
    if(needsProof&&!proofFor(id).length) return '근거 확인';
    if(rule.needs&&!available) return '상품 정보 확인';
    return '카피 작성 가능';
  };
  const suggested=[...ids].filter(id=>!skipped.has(id)&&
    (product.mode!=='QUICK'||readiness(id)==='카피 작성 가능'||['hook','final','faq'].includes(id)));
  const urgent=brief.trustBarrier===true||brief.priceBand==='high';
  const offerEarly=brief.showBundleEarly===true||brief.salesGoal==='compare-packages';
  const stageRank=Object.keys(stages);
  function placement(id){
    if(id==='hook') return 0;
    if(id==='final') return 9;
    if(early.includes(id)||((urgent||type==='ebook'||type==='report')&&outranks[id])||(offerEarly&&id==='package')) return 2.3;
    return stageRank.indexOf(lookup[id].stage)+1 + (priorities.includes(id)?-.2:0);
  }
  const proposed=suggested.sort((a,b)=>placement(a)-placement(b)).map(id=>{
    const rule=lookup[id];
    const [state,question,principle]=stages[rule.stage];
    const sourceCopy=brief.copy?.[id];
    const text=brief[copyFields[id]||rule.needs];
    const fact=readiness(id)==='카피 작성 가능'&&typeof text==='string'&&has(text)?text:null;
    return {id,...rule,state,question,principle,status:readiness(id),proof:proofFor(id),
      headline:sourceCopy?.headline??(fact?(id==='hook'?fact:rule.title):null),
      body:sourceCopy?.body??(id==='hook'?null:fact),copySource:sourceCopy?'기획 입력':fact?'확인할 상품 설명':'정보 미확정'};
  });
  const sourceSections=product.sections||[];
  const mapping=sourceSections.map((s,i)=>{
    const id=brief.sectionMap?.[i+1]||(s.type==='comparison'&&s.comparisonKind==='workflow'?'difference':variantSection[s.variant]||defaultSection[s.type]);
    if(!Object.hasOwn(lookup,id)) throw Error('섹션 매핑을 확인하세요: '+(i+1));
    const rule=lookup[id];
    const sectionProof=[...new Set([s.evidence,s.image,s.cover,...(s.images||[]),...(s.sheets||[]),...(s.items||[]).map(x=>x.evidence),...proofFor(id)])]
      .filter(key=>approvedIds.has(key));
    return {number:i+1,id,stage:rule.stage,psychology:stages[rule.stage][1],purpose:rule.purpose,
      headline:s.title,body:s.body||null,details:{statement:s.statement,kicker:s.kicker,items:s.items,price:s.price,terms:s.terms,action:s.action},
      proof:sectionProof,needsProof:proofRequired.has(id)||rule.requiresProof===true,
      visual:rule.visual,layout:s.art?.layout||rule.layout,component:s.micro||rule.micro||null};
  });
  const unknowns=baseNeeds.filter(key=>!has(brief[key]));
  for(const field of Object.values(purchaseNeeds)) if(!has(brief[field])) unknowns.push(field);
  const checkIds=new Set([...ids].filter(id=>!skipped.has(id)&&readiness(id)!=='카피 작성 가능'));
  const missingProof=mapping.filter(s=>s.needsProof&&!s.proof.length).map(s=>s.number);
  const coverage=Object.entries(stages).map(([id,[label,question,principle]])=>{
    const sections=mapping.filter(s=>s.stage===id);
    return {id,label,question,principle,sections:sections.map(s=>s.number),
      status:sections.length?(sections.every(s=>!s.needsProof||s.proof.length)?'배치됨':'근거 확인'):'구성 검토'};
  });
  const copyDraft=mapping.length?mapping.map(({headline,body,details})=>({headline,body,...details})):
    proposed.map(({headline,body,id})=>({id,headline,body}));
  const visualProduct=sourceSections.length?product:{...product,assets:{},sections:proposed.filter(s=>visualTypes[s.module])
    .map(s=>({title:s.title,type:s.module,visualPlan:{type:s.id==='preview'?'ebook-preview':visualTypes[s.module],proof:proofRequired.has(s.id),placement:s.visual}}))};
  return {name:product.name,mode:product.mode,type,evidence:approved,analysis:facts,appeals,
    barriers:Object.fromEntries(Object.entries(purchaseNeeds).map(([purpose,key])=>[purpose,brief[key]??null])),
    proposed,mapping,copyDraft,coverage,visualPlan:visualProduct.sections.length?createPlan(visualProduct,design):[],
    checks:{unknowns:[...new Set(unknowns)],missingProof,proposedNeedsReview:[...checkIds],uncovered:coverage.filter(x=>!x.sections.length).map(x=>x.id),
      draftWithoutCopy:copyDraft.filter(s=>!has(s.headline)).length}};
}

function report(plan){
  const lines=['# '+plan.name,'',plan.mode+' · '+plan.type,
    '', '## 상품과 고객', '',...Object.entries(plan.analysis).map(([key,value])=>'- '+labels[key]+' — '+(typeof value==='string'?value:value?JSON.stringify(value):'확인 필요')),
    '', '## 핵심 소구점', '',...plan.appeals.map(a=>'- '+a.feature+' → '+a.benefit+(a.proof.length?' ('+a.proof.join(', ')+')':'')),
    '', '## 구매 심리와 설득 검수', '',...plan.coverage.map(s=>'- '+s.label+' · '+s.status+' · '+(s.sections.join(', ')||'구성 검토')+' · '+s.question),
    '', '## 추천 섹션', '',...plan.proposed.map(s=>'- '+s.title+' · '+s.status+' · '+s.layout+' · '+s.visual),
    '', '## 섹션별 카피 초안', '',...(plan.mapping.length?plan.mapping:plan.proposed).flatMap(s=>['### '+(s.number?s.number+'. ':'')+(s.headline||s.title),'',s.body||'',s.purpose+' · '+(s.psychology||s.question),'비주얼 '+s.visual+' · '+s.layout,'']),
    '## 구매 장벽 및 근거', '',...Object.entries(plan.barriers).map(([k,v])=>'- '+labels[k]+' — '+(typeof v==='string'?v:v?JSON.stringify(v):'확인 필요')),
    '', '- 정보 확인 '+(plan.checks.unknowns.join(', ')||'기록된 항목 없음'),
    '- 실물 근거 확인 섹션 '+(plan.checks.missingProof.join(', ')||'기록된 항목 없음'),
    ...plan.evidence.map(e=>'- '+e.label+' · '+e.source),
    '', '## 이미지 배치', '',...plan.visualPlan.map(s=>'- '+(s.title||s.id)+' · '+(s.label||s.assetPurpose)+' · '+s.placement),
    '', '전체 카피·섹션별 설정·이미지 프롬프트는 같은 폴더의 기획 JSON에 저장했다.'];
  return lines.join('\n')+'\n';
}

if(require.main===module){
  const [productFile,briefFile,destination,designFile]=process.argv.slice(2);
  try {
    if(!productFile||!briefFile||!destination) throw Error('사용법: node strategy.cjs 상품.json 기획입력.json 출력폴더 [디자인.json]');
    const plan=createStrategy(readJson(productFile),readJson(briefFile),designFile?readJson(designFile):{});
    fs.mkdirSync(destination,{recursive:true});
    fs.writeFileSync(path.join(destination,'판매기획.json'),JSON.stringify(plan,null,2)+'\n',{flag:'wx'});
    fs.writeFileSync(path.join(destination,'판매기획.md'),report(plan),{flag:'wx'});
    process.stdout.write(plan.name+' 기획 완료\n');
  } catch(error){process.stderr.write(error.message+'\n');process.exitCode=1;}
}
module.exports={createStrategy,report};

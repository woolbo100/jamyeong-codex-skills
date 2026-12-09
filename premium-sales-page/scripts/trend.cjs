'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {readJson}=require('./input.cjs');

const sources=['크몽','와디즈','텀블벅','클래스101','Behance','Pinterest','디자인 에이전시·브랜드'];
const access=['visual','text-only','blocked','not-found'];
const iso=/^\d{4}-\d{2}-\d{2}$/;
function validDate(value) {
  return typeof value==='string'&&iso.test(value)&&Number.isFinite(Date.parse(value))&&
    new Date(value).toISOString().slice(0,10)===value;
}
function monthsEarlier(date,count) {
  const start=new Date(date);
  start.setUTCDate(1);
  start.setUTCMonth(start.getUTCMonth()-count);
  const end=new Date(start);
  end.setUTCMonth(end.getUTCMonth()+1);
  end.setUTCDate(0);
  start.setUTCDate(Math.min(Number(date.slice(-2)),end.getUTCDate()));
  return start.toISOString().slice(0,10);
}
function reviewReferences(log){
  if(!validDate(log.asOf)||!Array.isArray(log.references)) throw Error('조사 기준일과 출처 목록이 필요합니다.');
  const windowStart=monthsEarlier(log.asOf,6);
  const priorityStart=monthsEarlier(log.asOf,3);
  return log.references.map(record=>{
    if(!sources.includes(record.platform)||!access.includes(record.access)||!record.title||
       (record.sourceDate&&(!validDate(record.sourceDate)||record.sourceDate>log.asOf||
        !['published','opened','asset','capture'].includes(record.dateKind)))) throw Error('출처 상태·확인일·날짜 종류를 확인하세요.');
    if(record.access==='visual'&&(!record.observations||!record.visualEvidence)) throw Error('직접 확인한 이미지와 관찰 내용을 기록하세요.');
    if(record.url&&!/^https?:\/\/[^\s]+$/u.test(record.url)) throw Error('레퍼런스 URL을 확인하세요.');
    const recent=Boolean(record.sourceDate&&record.sourceDate>=windowStart&&['published','opened'].includes(record.dateKind));
    return {...record,recent,priority:recent&&record.sourceDate>=priorityStart,usable:recent&&record.access==='visual'};
  });
}

function proposals(log,brief={}){
  const references=reviewReferences(log);
  const eligible=references.filter(r=>r.usable).sort((a,b)=>b.sourceDate.localeCompare(a.sourceDate));
  const context=brief.brandGuide===true||brief.trustBarrier===true;
  const recommended=context?'B':brief.timely===true&&eligible.length>=2?'A':eligible.length?'C':'B';
  const captions=eligible.map(r=>r.title);
  const signals=[...new Set(eligible.flatMap(r=>Array.isArray(r.signals)?r.signals:[]))];
  return {asOf:log.asOf,mode:'TREND',references,
    missingPlatforms:sources.filter(name=>!references.some(r=>r.platform===name)),
    recommendation:recommended,version:'candidate',signals,
    rationale:recommended==='B'?'브랜드나 검증 근거의 일관성을 우선합니다.':
      recommended==='A'?'시의성과 최근 화면 근거가 모두 있는 상품입니다.':'시각적 주목과 상품 신뢰를 함께 확보합니다.',
    proposals:[
      {id:'A',name:'최신 트렌드 중심',layout:signals.includes('rhythm')?'대표 이미지 뒤에 길이가 다른 정보 영역':'사선 오브젝트와 짧은 화면 전환',type:signals.includes('outline')?'큰 본문 제목과 분리된 아웃라인 그래픽':'크고 조밀한 산세리프',graphic:signals.includes('grid')?'대표 오브젝트와 보조 격자':'그라데이션·기하 오브젝트',image:signals.includes('layers')?'입체 목업과 방향성 있는 조명':'방향성 있는 조명과 비대칭 제품 연출',sources:captions},
      {id:'B',name:'프리미엄 브랜드 중심',layout:'책자형 에디토리얼과 넓은 여백',type:'세리프 제목과 간결한 본문',graphic:'얇은 규칙선·정돈된 격자',image:'재질과 실물 중심의 정면·측면 스튜디오 연출',sources:[]},
      {id:'C',name:'트렌드와 프리미엄의 결합',layout:'크게 시작하고 밝은 본문으로 전환',type:'단단한 디스플레이와 차분한 본문',graphic:signals.includes('accent')?'포인트 컬러를 짧은 강조와 대표 컷에 집중':'한 가지 강조 효과를 대표 컷에 집중',image:'상품 입체 목업·사용 장면과 근거 자산을 교차 배치',sources:captions},
    ]};
}

if(require.main===module) {
  const [references,output,brief]=process.argv.slice(2);
  try {
    if(!references||!output) throw Error('사용법: node trend.cjs 레퍼런스.json 출력.json [기획입력.json]');
    const report=proposals(readJson(references),brief?readJson(brief):{});
    fs.mkdirSync(path.dirname(path.resolve(output)),{recursive:true});
    fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n',{flag:'wx'});
    process.stdout.write(report.references.filter(r=>r.usable).length+'개 최신 화면 근거, QUICK 추천 '+report.recommendation+'\n');
  } catch(error){process.stderr.write(error.message+'\n');process.exitCode=1;}
}
module.exports={proposals};

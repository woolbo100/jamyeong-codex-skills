'use strict';

const fs=require('node:fs');
const path=require('node:path');
const {readJson}=require('./input.cjs');
const {resolveTheme}=require('./theme.cjs');

const types={
  'product-shot':['제품 연출컷','4:5','실물 제품을 앞쪽 3/4 각도로 배치하고 그림자로 깊이를 줍니다.','제품 사선 측면에 큰 부드러운 조명','밝은 구획 또는 메인 이미지'],
  lifestyle:['라이프스타일 설정컷','3:2','고객이 실제로 쓰는 공간을 보여 주고 소품은 기능을 설명하는 것 위주로 배치합니다.','창가나 부드러운 생활광','고객 상황 또는 사용 예시'],
  concept:['상품 콘셉트 이미지','4:5','핵심 가치를 설명하는 소재 하나를 배치하고 카피 자리를 확보합니다.','한 방향의 명확한 조명','가치·차별점 구간'],
  '3d-mockup':['입체 상품 목업','4:5','정면과 측면, 표면 재질이 동시에 보이는 구도로 받침·그림자를 설계합니다.','부드러운 정면 조명과 후면 림라이트','대표 상품 목업'],
  'ebook-preview':['전자책 표지·내지 목업','3:2','붙일 표지와 좌우 내지 면을 비워 두고 펼친 책의 두께와 접힘을 보입니다.','읽는 자리를 고르게 밝히는 조명','실물 표지·원고를 얹을 내지 구간'],
  background:['광고용 배경 이미지','3:2','합성할 제품의 위치에 빈 면을 두고 카피가 올라갈 쪽의 대비를 낮춥니다.','제품의 기존 조명 방향과 일치하는 환경광','제품과 텍스트 아래 배경층'],
  detail:['상품 디테일컷','4:5','가까운 시점으로 기능·재질·실물의 특징이 또렷이 보이게 촬영합니다.','질감을 살리는 얕은 측면광','상세·사용 증빙 구간'],
  bundle:['상품 패키지·번들 이미지','3:2','대표 구성은 앞쪽에, 나머지는 크기와 높이를 달리해 뒤쪽에 배치합니다.','소품 사이 그림자가 자연스러운 스튜디오 조명','제공 구성과 최종 구매 안내'],
  cinematic:['시네마틱 풀폭 이미지','16:9','움직임을 느끼는 비대칭 구도를 만들고 메인 제품과 카피가 만나는 위치를 남깁니다.','명암 층이 분명한 광원과 낮은 주변광','전환 또는 첫 화면 풀폭'],
  abstract:['추상 가치·시스템 이미지','3:2','정보가 이동하거나 연결되는 원리를 추상 소재와 여백으로 표현합니다.','매끈한 입체를 보여 주는 조명','흐름 설명의 보조 이미지'],
};

function asText(value,backup) {
  return typeof value==='string' && value.trim() ? value.trim() : backup;
}

function createPlan(product,design={}) {
  if (!Array.isArray(product.sections)||!product.sections.length) throw Error('이미지 기획에 섹션 목록이 필요합니다.');
  const assets=product.assets||{};
  const palette=Object.values(design.colors||product.design?.colors||{}).filter(value=>typeof value==='string').join(', ');
  const defaults={hero:'cinematic',mockup:product.type==='ebook'?'ebook-preview':'3d-mockup',
    gallery:'detail',bundle:'bundle',process:'abstract'};
  return product.sections.flatMap((section,i)=>{
    if (section.visualPlan===false) return [];
    const guess=defaults[section.type];
    const entries=Array.isArray(section.visualPlan)?section.visualPlan:
      section.visualPlan?[section.visualPlan]:guess?[{type:guess}]:[];
    return entries.map((entry,n)=>{
      const preset=Object.hasOwn(types,entry?.type)?types[entry.type]:null;
      if(!preset) throw Error('지원하지 않는 이미지 유형: '+entry?.type);
      const [label,ratio,composition,lighting,placement]=preset;
      const ids=entry.assets??[section.cover,section.image,section.visual?.asset,...(section.images||[])].filter(Boolean);
      if (!Array.isArray(ids)||ids.some(id=>!Object.hasOwn(assets,id))) throw Error('이미지 참조 목록을 확인하세요.');
      const inputs=[...new Set(ids)].map(id=>({id,kind:assets[id].kind||'unspecified',file:assets[id].file||null}));
      const actual=inputs.filter(item=>item.kind==='actual'||item.kind==='user-provided');
      const needsProof=entry.proof===true || (entry.proof!==false && section.type==='gallery' && ['detail','ebook-preview'].includes(entry.type));
      const work=actual.length?'reuse-user-first':needsProof?'request-real-proof':'generate-if-available';
      const description={
        section:String(i+1).padStart(2,'0'),order:n+1,title:section.title,type:entry.type,label,
        subject:asText(entry.subject,product.name),concept:asText(entry.concept,section.title),
        composition:asText(entry.composition,composition),lighting:asText(entry.lighting,lighting),
        palette:asText(entry.palette,palette||'채택한 팔레트와 상품 실물 색을 유지'),
        aspect:asText(entry.aspect,ratio),background:asText(entry.background,'제품과 카피 주변에 충분한 여백'),
        placement:asText(entry.placement,placement),work,inputs,
        texture:asText(entry.texture,'실물 소재의 표면을 보존하고 과한 광택은 줄입니다.'),
        perspective:asText(entry.perspective,'제품 각도와 사용 장면에 맞는 시점을 고르고 합성 층의 원근을 맞춥니다.'),
        props:asText(entry.props,'사용 맥락을 설명하는 소품을 필요한 만큼만 배치합니다.'),
      };
      const parts=[
        [label,description.subject,description.concept].join(' · '),
        '구도 '+description.composition,'조명 '+description.lighting,'색상 '+description.palette,
        '가로세로 비율 '+description.aspect,'배경 '+description.background,'사용 위치 '+description.placement,
        '질감 '+description.texture,'원근 '+description.perspective,'소품 '+description.props,
        '카피와 숫자, 워터마크는 넣지 않습니다. 한글 문구는 HTML 편집 단계에 배치합니다.',
        '실물 사진이 있으면 상품의 라벨·색·재질·형태와 개수를 유지합니다. 실적 화면이나 인증, 후기를 만들어 넣지 않습니다.',
      ];
      if(asText(design.direction,'')) parts.splice(1,0,'선택한 콘셉트 '+design.direction);
      if(design.imageTreatment || design.art?.visual) {
        parts.splice(1,0,'이미지 연출 '+[design.imageTreatment,design.art?.visual].filter(Boolean).join(' · '));
      }
      const prompt=needsProof&&!actual.length
        ?'실물 원본이 필요한 섹션입니다. 대체 이미지가 필요할 때는 검토용 콘셉트라는 표기를 유지하세요. '+parts.join('\n')
        :parts.join('\n');
      return {...description,prompt};
    });
  });
}

if(require.main===module){
  const [input,output,design]=process.argv.slice(2);
  if(!input||!output) {
    process.stderr.write('사용법: node visual-plan.cjs 상품.json 출력.json [디자인.json]\n');
    process.exitCode=1;
  } else {
    try {
      const product=readJson(input);
      const list=createPlan(product,resolveTheme(input,product,design).config);
      fs.mkdirSync(path.dirname(path.resolve(output)),{recursive:true});
      fs.writeFileSync(output,JSON.stringify(list,null,2)+'\n');
      process.stdout.write(list.length+'개 이미지 기획 저장\n');
    } catch(error) {process.stderr.write(error.message+'\n');process.exitCode=1;}
  }
}

module.exports={createPlan,types};


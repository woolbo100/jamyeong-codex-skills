'use strict';

const fs = require('node:fs');
const {effectClasses}=require('./effects.cjs');
const {validateSurface}=require('./dark-signature.cjs');
const {validateSignatureLayout}=require('./signature-layout.cjs');
const path = require('node:path');
const {variants, tones} = require('./modules.cjs');
const {mergeArt}=require('./campaign.cjs');
const {modes,validateMicro}=require('./micro.cjs');
const {checkTreatment,verifyComposition}=require('./visuals.cjs');

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
}

function localFile(folder, file) {
  if (typeof file !== 'string' || path.isAbsolute(file) || !file) {
    throw Error('상대 파일 경로가 필요합니다: ' + file);
  }
  const base = fs.realpathSync(folder);
  const target = fs.realpathSync(path.resolve(base, file));
  const relative = path.relative(base, target);
  if (relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative) ||
      !fs.statSync(target).isFile()) throw Error('작업 폴더의 파일을 사용하세요: ' + file);
  return target;
}

function isDate(date) {
  if (typeof date!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed=new Date(date);
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0,10)===date;
}

function validateFunding(s) {
  const {start,end,delivery,quantity}=s.funding || {};
  if (![start,end,delivery].every(isDate) || start>end || end>delivery ||
      (quantity!==undefined && (!Number.isSafeInteger(quantity) || quantity<1)) || !s.price || !s.terms) {
    throw Error('얼리버드 가격·혜택·기간·제공 일정 또는 수량을 확인하세요.');
  }
}
function input(file) {
  const root = path.dirname(file);
  const product = readJson(file);
  const review = product.status === 'review';
  const types = ['ebook','oneday','trend','vod','program','certificate','digital','free'];
  if (!product.name || !types.includes(product.type) || !['review','approved'].includes(product.status) ||
      !['QUICK','STANDARD','SIGNATURE'].includes(product.mode)) throw Error('상품명·상태·유형·모드를 확인하세요.');
  if (product.microMode!==undefined && !modes.includes(product.microMode)) throw Error('microMode는 auto 또는 off를 지정하세요.');
  const assets = product.assets || {};
  const evidence = product.evidence || {};
  const sections = product.sections;
  const warnings = [];
  if (!Array.isArray(sections) || sections.length < 1 || sections[0]?.type !== 'hero') {
    throw Error('첫 섹션은 hero여야 합니다.');
  }
  const assetFiles = new Map();
  function useAsset(id, needProof=false) {
    const item = Object.hasOwn(assets, id) ? assets[id] : null;
    if (!item?.alt || (!review && (item.approved !== true ||
        (needProof && (!item.source || item.public !== true || item.kind !== 'actual'))))) throw Error('이미지 승인·출처·설명을 확인하세요: ' + id);
    if (!assetFiles.has(id)) {
      checkTreatment(item.treatment);
      const slot=String(assetFiles.size + 1).padStart(2,'0');
      if(item.composition!==undefined) {
        if(item.kind!=='composite' || !item.caption || item.file || item.themeable) {
          throw Error('합성 자산에는 composite 종류와 설명을 지정하세요: '+id);
        }
        const layers=verifyComposition(item.composition,root,localFile);
        assetFiles.set(id,{...item,layers,url:'media/'+slot+'.svg'});
        return;
      }
      if (item.kind==='composite') throw Error('합성 자산의 레이어 설정을 확인하세요: '+id);
      if (item.kind==='generated' && !item.caption) throw Error('생성 이미지의 설명을 확인하세요: '+id);
      const src=localFile(root,item.file);
      const ext=path.extname(src).toLowerCase();
      if (!['.png','.jpg','.jpeg','.webp','.svg'].includes(ext)) throw Error('지원하지 않는 이미지 형식: ' + ext);
      assetFiles.set(id,{...item,src,url:'media/'+slot+ext});
    }
  }
  function useEvidence(id, location) {
    const item = Object.hasOwn(evidence, id) ? evidence[id] : null;
    if (item?.approved !== true || item.public !== true || !item.label || !item.source || !item.checkedOn ||
        !/^\d{4}-\d{2}-\d{2}$/.test(item.checkedOn)) throw Error('확인된 근거가 필요합니다: ' + location);
  }
  const itemModules = ['comparison','process','metrics','curriculum','expert','trust','bundle'];
  sections.forEach((section, i) => {
    const {type, variant, tone, title, items, images, image, cover, stage, sheets} = section;
    mergeArt(section.art);
    effectClasses(section.effects);
    validateSurface(section.darkSurface);
    validateSignatureLayout(section);
    if (!Object.hasOwn(variants, type) || !variants[type].includes(variant) || !tones.includes(tone) || !title) {
      throw Error('섹션 유형·레이아웃·색상·제목 확인 필요: ' + (i + 1));
    }
    if (itemModules.includes(type) && (!Array.isArray(items) || !items.length ||
        items.some(item => !(item.title || item.body) || (type === 'metrics' && !item.value)))) {
      throw Error('섹션 항목을 입력하세요: ' + type);
    }
    validateMicro(section);
    if (section.visual!==undefined) {
      if (!section.visual?.asset || !['full','contained'].includes(section.visual.placement)) throw Error('추가 이미지의 위치와 자산을 확인하세요.');
      useAsset(section.visual.asset);
    }
    if (type === 'comparison' && (items.length !== 2 || !['workflow','measured'].includes(section.comparisonKind))) throw Error('비교 항목 2개와 비교 종류를 입력하세요.');
    if (type === 'process' && variant === 'diagram' && items.length > 8) {
      throw Error('다이어그램은 8단계 이내로 나누거나 timeline을 사용하세요.');
    }
    if (type === 'gallery') {
      if (!Array.isArray(images) || images.length === 0) throw Error('갤러리 이미지가 필요합니다.');
      images.forEach(id => useAsset(id, true));
    }
    if (type === 'comparison') items.filter(item => item.image).forEach(item => useAsset(item.image, section.comparisonKind === 'measured'));
    if (type === 'hero' && section.logo) useAsset(section.logo);
    if (stage) useAsset(stage);
    if (sheets !== undefined) {
      if (!Array.isArray(sheets) || sheets.length>3) throw Error('목업에 포함할 보조 내지는 3개까지 가능합니다.');
      sheets.forEach(id=>useAsset(id));
    }
    if (type==='process' && ['funnel','cycle'].includes(variant) && (items.length<2 || items.length>6)) {
      throw Error('퍼널·순환 도식은 2~6단계로 구성하세요.');
    }
    if (type==='bundle' && variant==='reward-table') {
      if (!Array.isArray(section.features) || !section.features.length || section.features.some(f=>typeof f!=='string' || !f.trim()) ||
          items.length<2 || items.length>3 ||
          items.some(t=>!t.title || !Array.isArray(t.includes) || t.includes.length!==section.features.length ||
            t.includes.some(value=>typeof value!=='boolean'))) throw Error('리워드 비교표의 자료·패키지·포함 여부를 확인하세요.');
      items.forEach(t=>useEvidence(t.evidence,'리워드 패키지'));
    }
    if (variant==='network-map') {
      const {groups}=section;
      if (!Array.isArray(groups) || groups.length<1 || groups.length>5 ||
          groups.some(g=>!g?.title || !Number.isInteger(g.count) || g.count<1 || g.count>4) ||
          groups.reduce((total,g)=>total+g.count,0)!==items.length || items.some(item=>!item.title)) {
        throw Error('시스템 지도의 그룹과 단계 수를 확인하세요.');
      }
    }
    if (variant==='value-stairs' && (items.length<2 || items.length>5 || items.some(item=>!item.title))) {
      throw Error('가치 사다리는 이름이 있는 2~5개 단계가 필요합니다.');
    }
    if (variant==='open-spread' && (!Array.isArray(sheets) || sheets.length!==2 || !section.spreadLabel)) {
      throw Error('내지 미리보기는 두 페이지 이미지와 안내가 필요합니다.');
    }
    if (variant==='asset-gallery') {
      if (items.some(item=>!item.title || !item.image)) throw Error('자료별 이름과 목업 파일을 확인하세요.');
      items.forEach(item=>useAsset(item.image));
    }
    if (variant==='offer-bundle') {
      if (!cover || !Array.isArray(section.bundleImages) || !section.bundleImages.length || section.bundleImages.length>6 ||
          !section.bundleLabel) throw Error('구매 번들의 표지·자료·안내를 확인하세요.');
      section.bundleImages.forEach(id=>useAsset(id));
    }
    if (type==='offer' && variant==='earlybird') {
      validateFunding(section);
      useEvidence(section.evidence,'얼리버드 혜택');
    }
    if (image) useAsset(image);
    if (cover) useAsset(cover);
    if (!review && type === 'mockup' && !cover) throw Error('승인본 목업에는 실제 상품 표지가 필요합니다.');
    if (!review && type === 'hero' && !(image || cover)) throw Error('승인본 첫 장에 대표 자산을 넣으세요.');
    if (['metrics','trust'].includes(type)) items.forEach(item => useEvidence(item.evidence, type));
    if (type === 'expert' || (type === 'comparison' && section.comparisonKind === 'measured') ||
        (type === 'offer' && section.price)) useEvidence(section.evidence, type);
    if (type === 'offer' && !section.action) throw Error('구매 또는 신청 안내를 입력하세요.');
    const publicCopy = JSON.stringify([section.title, section.body, section.statement, section.items,
      section.price, section.terms, section.kicker, section.caption, section.coverText, section.action, section.features, section.groups, section.bundleLabel, section.spreadLabel, section.microLabels, section.microLabel]);
    if (/(?:수익|매출|수입)\s*(?:을\s*)?(?:100\s*%\s*)?보장|무조건[^"]{0,16}(?:수익|매출)/u.test(publicCopy)) {
      throw Error('수익 보장 표현을 확인하세요: ' + title);
    }
    const promotionalLabel = /(보너스|사은품|증정)/u.test(JSON.stringify([section.microLabels, section.microLabel]));
    if (promotionalLabel || (variant!=='reward-table' && /(할인|%\s*OFF|특가|한정\s*(?:수량|판매|혜택)|선착순|얼리버드)/iu.test(publicCopy))) useEvidence(section.evidence, title);
  });
  const [min,max] = {QUICK:[5,7],STANDARD:[8,12],SIGNATURE:[12,16]}[product.mode];
  if (sections.length < min || sections.length > max) warnings.push('모드 권장 구간 수: ' + min + '–' + max + '개');
  if (!review && !sections.some(s => s.type === 'offer')) throw Error('등록용 상품에는 구매·신청 안내가 필요합니다.');
  return {product, review, warnings, assetFiles, evidence};
}

module.exports = {input, readJson, localFile};








'use strict';

const path = require('node:path');
const {effectClasses}=require('./effects.cjs');
const {signatureOptions}=require('./dark-signature.cjs');
const {readJson, localFile} = require('./input.cjs');
const {mergeArt} = require('./campaign.cjs');
const themeDir = path.resolve(__dirname,'../assets/themes');
const styles = readJson(path.join(themeDir,'styles.json'));
const colorNames = readJson(path.join(themeDir,'color-names.json'));
const defaultPreset = 'premium-business';
const modes = ['BRAND','PRODUCT','CUSTOM','TREND','REFERENCE'];
const selections = ['AUTO','PRESET','CUSTOM'];
const roles = ['primary','secondary','accent','background','text','highlight'];

const light = '#FFFFFF';
const toneNames = ['paper','ivory','ink','brown'];
const fonts = {
  sans: '"Noto Sans KR","Malgun Gothic",sans-serif',
  serif: '"Noto Serif KR","Malgun Gothic",serif',
  'system-kr': '"Malgun Gothic","Noto Sans KR",sans-serif',
};

function hex(color) {
  if (typeof color !== 'string' || !/^#(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(color)) {
    throw Error('색상은 HEX 형식이어야 합니다: ' + color);
  }
  return (color.length === 4 ? '#' + [...color.slice(1)].map(c => c+c).join('') : color).toUpperCase();
}

function colorValue(value) {
  if (typeof value==='string') {
    const text=value.trim();
    if (text.startsWith('#')) return hex(text);
    const name=text.normalize('NFKC').toLowerCase().replace(/[\s_-]+/gu,'');
    if (Object.hasOwn(colorNames,name)) return colorNames[name];
  }
  throw Error('지원하는 색상명 또는 HEX를 입력하세요: '+value);
}

function channels(color) {
  return hex(color).slice(1).match(/../g).map(x => parseInt(x,16));
}

function luminance(color) {
  const linear = channels(color).map(x => {
    const v=x/255;
    return v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4;
  });
  return linear.reduce((sum, value, i) => sum+value*[.2126,.7152,.0722][i],0);
}

function contrast(foreground, background) {
  const [a,b] = [luminance(foreground),luminance(background)].sort((x,y) => y-x);
  return (a+.05)/(b+.05);
}

function mix(color, target, amount) {
  const other = channels(target);
  return '#' + channels(color).map((x,i) => Math.round(x*(1-amount)+other[i]*amount)
    .toString(16).padStart(2,'0')).join('').toUpperCase();
}

function bestText(surface) {
  return contrast('#000000',surface)>contrast(light,surface) ? '#000000' : light;
}

function readable(color, surface, minimum=4.5) {
  if (contrast(color,surface) >= minimum) return color;
  const target = bestText(surface);
  for (let amount=.1; amount<1; amount+=.1) {
    const adjusted=mix(color,target,amount);
    if (contrast(adjusted,surface) >= minimum) return adjusted;
  }
  return target;
}

function named(value, options, field) {
  if (!options.includes(value)) throw Error(field + ' 설정을 확인하세요: ' + value);
  return value;
}

function object(value, field) {
  if (value === undefined) return {};
  if (!value || Array.isArray(value) || typeof value !== 'object') throw Error(field + '에 JSON 객체가 필요합니다.');
  return value;
}

function options(value, allowed, field) {
  const fields=object(value,field);
  if (Object.keys(fields).some(key=>!allowed.includes(key))) throw Error(field + '에 지원하지 않는 설정 이름이 있습니다.');
  return fields;
}

function font(value, field) {
  if (typeof value !== 'string' || !/^[\p{L}\p{N}][\p{L}\p{N} ._-]{0,59}$/u.test(value)) {
    throw Error(field+'는 글꼴 선택값 또는 설치된 글꼴 이름이어야 합니다.');
  }
  return value;
}

function fontStack(value,fallback) {
  return Object.hasOwn(fonts,value) ? fonts[value] : '"'+value+'",'+fonts[fallback];
}

function fontNumber(value,min,max,field) {
  if (value === undefined) return undefined;
  if (!Number.isFinite(value) || value<min || value>max) throw Error(field+' 허용 범위 '+min+'–'+max);
  return value;
}

function readSelection(file, product, overrideFile) {
  const inline = object(overrideFile ? readJson(overrideFile) : product.design,'design');
  const root = path.dirname(overrideFile || file);
  const imported = inline.themeFile ? object(readJson(localFile(root,inline.themeFile)),'themeFile') : {};
  const merged = {...imported,...inline};
  effectClasses(imported.effects);
  effectClasses(inline.effects);
  merged.effects={...imported.effects,...inline.effects};
  const importedArt=mergeArt(imported.art);
  if((merged.selection!==undefined || selections.includes(merged.mode)) &&
      (inline.layout!==undefined || inline.art?.layout!==undefined)) {
    delete importedArt.layout;
    delete importedArt.layouts;
  }
  merged.art=mergeArt(importedArt,inline.art);
  merged.colors={...options(imported.colors,roles,'colors'),...options(inline.colors,roles,'colors')};
  merged.rebalanceText=Object.hasOwn(inline.colors || {},'background') && !Object.hasOwn(inline.colors || {},'text');
  merged.typography={...imported.typography,...inline.typography};
  const importedTones=options(imported.tones,toneNames,'tones');
  const inlineTones=options(inline.tones,toneNames,'tones');
  merged.tones={...importedTones,...inlineTones};
  if(merged.selection!==undefined || selections.includes(merged.mode)) {
    for (const [tone,key] of [['paper','background'],['ivory','background'],['ink','primary'],['brown','secondary']]) {
      if(!Object.hasOwn(importedTones,tone) || Object.hasOwn(inlineTones,tone)) continue;
      if(Object.hasOwn(inline.colors || {},key)) delete merged.tones[tone];
      else if(Object.hasOwn(inline.colors || {},'text')) {
        const {text,...surface}=options(importedTones[tone],['background','text'],'tones.'+tone);
        merged.tones[tone]=surface;
      }
    }
  }
  return merged;
}

function recommendPreset(product) {
  const brief=product.brief || {};
  const context=[product.name,brief.value,brief.audience,brief.deepDesire,brief.platform]
    .flat().filter(value=>typeof value==='string').join(' ');
  const signals=[
    [/종이책|독립출판|자서전|에세이|필사|시화집|그림책|창작|publishing|memoir|poetry/iu,'emotional-editorial'],
    [/사주|동양학|타로/iu,'luxury-oriental'],
    [/명상|마음챙김|웰니스|치유|힐링|wellness|mindfulness/iu,'natural-healing'],
    [/펀딩|와디즈|텀블벅|crowdfunding/iu,'modern-funding'],
    [/자동화|퍼널|바이브.?코딩|개발자|소프트웨어|데이터|automation|workflow|coding/iu,'tech-future'],
  ];
  return signals.find(([pattern])=>pattern.test(context))?.[1] ||
    ({digital:'modern-minimal',oneday:'vivid-creative',certificate:'modern-minimal',trend:'modern-funding'}[product.type] || defaultPreset);
}

function resolveTheme(file, product, overrideFile) {
  const descriptor=readSelection(file,product,overrideFile);
  const darkSignature=signatureOptions(descriptor.darkSignature);
  const selectionAlias=selections.includes(descriptor.mode)?descriptor.mode:undefined;
  const mode=named(['AUTO','PRESET'].includes(selectionAlias)?'PRODUCT':descriptor.mode || 'PRODUCT', modes,'디자인 모드');
  const selection=descriptor.selection ?? selectionAlias;
  if(selection!==undefined) named(selection,selections,'디자인 선택');
  if(selection==='PRESET' && !descriptor.preset) throw Error('PRESET에서 사용할 프리셋을 지정하세요.');
  if(descriptor.projectCss!==undefined && typeof descriptor.projectCss!=='boolean') {
    throw Error('projectCss에 true 또는 false를 지정하세요.');
  }
  if (descriptor.inspiration!==undefined && (!Array.isArray(descriptor.inspiration) ||
      descriptor.inspiration.some(entry=>typeof entry?.source!=='string' || !entry.source.trim() ||
        typeof entry.observation!=='string' || !entry.observation.trim()))) {
    throw Error('참고 디자인에는 출처와 화면에서 확인한 원리를 기록하세요.');
  }
  if (mode === 'BRAND' && (!String(descriptor.brand?.name || '').trim() ||
      !String(descriptor.brand?.guide || '').trim())) {
    throw Error('BRAND 모드에는 브랜드 이름과 적용한 공식 가이드의 출처가 필요합니다.');
  }
  const presetId=descriptor.preset || (selection ? recommendPreset(product) : defaultPreset);
  if (typeof presetId !== 'string' || !/^[a-z][a-z0-9-]*$/.test(presetId)) throw Error('프리셋 이름을 확인하세요.');
  const preset = readJson(localFile(path.join(themeDir,'presets'),presetId+'.json'));
  const style=named(descriptor.style || preset.style,Object.keys(styles),'스타일');
  const presetSettings=style === preset.style ? preset : {};
  const choices={...styles[style],...presetSettings,...descriptor,
    typography:{...styles[style].typography,...presetSettings.typography,...options(descriptor.typography,['heading','body','heroSize','bodySize','headingWeight','headingLineHeight'],'typography')}};
  const colors=Object.fromEntries(roles.map(key=>[key,colorValue(descriptor.colors[key] ?? preset.colors[key])]));
  if(selection && Object.hasOwn(descriptor.colors,'background') &&
      (!Object.hasOwn(descriptor.colors,'text') || descriptor.rebalanceText)) {
    colors.text=readable(colors.text,colors.background,5);
  }
  if(selection && Object.hasOwn(descriptor.colors,'accent') && !Object.hasOwn(descriptor.colors,'highlight')) {
    colors.highlight=readable(colors.accent,colors.background,5);
  }
  const heading=font(choices.typography.heading,'제목 글꼴');
  const body=font(choices.typography.body,'본문 글꼴');
  const typography={heading,body};
  for (const [key,min,max] of [['heroSize',56,86],['bodySize',28,40],['headingWeight',600,900],['headingLineHeight',1.18,1.55]]) {
    const value=fontNumber(choices.typography[key],min,max,key);
    if (value !== undefined) typography[key]=value;
  }
  const layout=named(choices.layout,['asymmetric','centered','immersive','airy'],'레이아웃');
  const texture=named(choices.texture,['plain','paper','grid'],'질감');
  const decoration=named(choices.decoration,['none','line','frame'],'장식');
  const imageTreatment=named(choices.imageTreatment,['plain','matte','outlined','full-bleed','organic'],'이미지 연출');
  const toneOverrides={...preset.tones,...descriptor.tones};
  for (const [tone,key] of [['ivory','background'],['ink','primary'],['brown','secondary']]) {
    if (Object.hasOwn(descriptor.colors,key) && hex(preset.colors[key]) !== colors[key] &&
        !Object.hasOwn(descriptor.tones,tone)) delete toneOverrides[tone];
  }
  if(selection && Object.hasOwn(descriptor.colors,'text')) {
    for(const tone of toneNames) {
      if(Object.hasOwn(descriptor.tones,tone) || !toneOverrides[tone]?.text) continue;
      const {text,...surface}=toneOverrides[tone];
      toneOverrides[tone]=surface;
    }
  }
  const defaults={paper:colors.background,
    ivory:selection && Object.hasOwn(descriptor.colors,'background') ? colors.background :
      mix(colors.background,light,luminance(colors.background)>.5?.28:.08),
    ink:colors.primary,brown:colors.secondary};
  const audit=[];
  const tones = Object.fromEntries(toneNames.map(name=>{
    const override=options(toneOverrides[name],['background','text'],'tones.'+name);
    const surface=colorValue(override.background ?? defaults[name]);
    const targetContrast=luminance(surface)<.24 ? 7.5 : 5;
    const bodyInk=colorValue(override.text ?? (name === 'paper' && (!selection || !override.background ||
      Object.hasOwn(descriptor.colors,'text')) ? colors.text :
      readable(colors.text,surface,targetContrast)));
    if (contrast(bodyInk,surface)<4.5) throw Error('본문색 대비 부족: ' + name + ' (' + contrast(bodyInk,surface).toFixed(2) + ':1)');
    const well=mix(surface, name === 'ink' || name === 'brown' ? colors.accent : colors.secondary,.12);
    const mark=readable(name === 'paper' || name === 'ivory' ? colors.highlight : colors.accent,surface,5);
    const caption=readable(bodyInk,well,5);
    for (const [role,fg,bg] of [['body',bodyInk,surface],['highlight',mark,surface],['caption',caption,well]]) {
      audit.push({tone:name,role,ratio:Number(contrast(fg,bg).toFixed(2))});
    }
    return [name,{surface,ink:bodyInk,mark,well,caption,rule:mix(surface,mark,.44)}];
  }));
  const cover=mix(colors.primary,colors.secondary,.34);
  const coverText=readable(colors.accent,cover,5);
  const stamp=mix(colors.background,colors.accent,.26);
  const stampText=readable(colors.text,stamp,5);
  audit.push({tone:'cover',role:'cover',ratio:Number(contrast(coverText,cover).toFixed(2))},
    {tone:'stamp',role:'body',ratio:Number(contrast(stampText,stamp).toFixed(2))});
  const explicitLayout=selection && (descriptor.layout!==undefined || descriptor.art.layout!==undefined);
  const presetArt={...preset.art};
  if(explicitLayout) {
    delete presetArt.layout;
    delete presetArt.layouts;
  }
  const art=mergeArt(presetArt,descriptor.art);
  const config={
    mode,name:descriptor.name || preset.name,preset:presetId,style,colors,
    typography,texture,decoration,layout,imageTreatment,
    ...(selection ? {selection,projectCss:descriptor.projectCss ?? false} :
      descriptor.projectCss===undefined ? {} : {projectCss:descriptor.projectCss}),
    ...(selection ? {tones:Object.fromEntries(Object.entries(tones).map(([name,tone])=>
      [name,{background:tone.surface,text:tone.ink}]))} :
      Object.keys(toneOverrides).length ? {tones:toneOverrides}:{}),
    ...(descriptor.brand ? {brand:descriptor.brand}:{}),
    ...(Object.keys(art).length ? {art}:{}),
    ...(Object.keys(descriptor.effects).length ? {effects:descriptor.effects}:{}),
    ...(descriptor.direction ? {direction:descriptor.direction}:{}),
    ...(descriptor.inspiration ? {inspiration:descriptor.inspiration}:{}),
    ...(darkSignature ? {darkSignature}:{}),
  };
  return {config,tones,audit,cover,coverText,stamp,stampText};
}

function themeCss(theme) {
  const {config,tones,cover,coverText,stamp,stampText}=theme;
  const global=Object.entries(config.colors).map(([name,value])=>'--color-'+name+':'+value).join(';');
  const toneCss=Object.entries(tones).map(([name,values])=>
    '.tone-'+name+'{'+Object.entries(values).map(([key,value])=>'--'+key+':'+value).join(';')+'}').join('\n');
  const typography=config.typography;
  const extra=[['hero-size',typography.heroSize,'px'],['body-size',typography.bodySize,'px'],
    ['heading-weight',typography.headingWeight,''],['heading-leading',typography.headingLineHeight,'']]
    .filter(([,value])=>value!==undefined).map(([key,value,unit])=>';--custom-'+key+':'+value+unit).join('');
  const signatureSpacing=config.darkSignature?';--signature-spacing:'+config.darkSignature.spacing:'';
  return ':root{'+global+';--font-heading:'+fontStack(typography.heading,'serif')+';--font-body:'+fontStack(typography.body,'sans')+extra+
    signatureSpacing+';--cover:'+cover+';--cover-text:'+coverText+';--stamp:'+stamp+';--stamp-text:'+stampText+'}\n'+toneCss+'\n';
}

function svgColors(theme) {
  const {colors}=theme.config;
  const panel=mix(colors.background,colors.accent,.08);
  const surface=theme.tones.ink.surface;
  return {surface,panel,stroke:theme.tones.ink.mark,accent:colors.accent,
    'panel-text':readable(colors.text,panel,5),'panel-stroke':readable(colors.highlight,panel,3),'accent-text':readable(colors.text,colors.accent,5),
    grid:mix(surface,theme.tones.ink.mark,.2)};
}

function paintSvg(svg,theme) {
  const tokens=svgColors(theme);
  let count=0;
  const painted=svg.replace(/\{\{([a-z-]+)\}\}/g,(_,key)=>{
    if (!Object.hasOwn(tokens,key)) throw Error('알 수 없는 SVG 색상 토큰: '+key);
    count++;
    return tokens[key];
  });
  if (!count) throw Error('themeable SVG에 적용할 색상 토큰이 없습니다.');
  return painted;
}

module.exports={resolveTheme,themeCss,paintSvg,contrast};







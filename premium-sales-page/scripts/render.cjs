'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {spawnSync} = require('node:child_process');
const {input, readJson, localFile} = require('./input.cjs');
const {renderSection, escape} = require('./modules.cjs');
const {selectMicro}=require('./micro.cjs');
const {effectClasses}=require('./effects.cjs');
const {signatureSections}=require('./dark-signature.cjs');
const {verifyKnowledge}=require('./knowledge-protection.cjs');
const {writeComposition}=require('./visuals.cjs');
const {resolveTheme,themeCss,paintSvg,contrast} = require('./theme.cjs');

const kit = path.resolve(__dirname,'..');
const dpi = 2;
const width = 720;
const heightLimit = 5500;
const pixelLimit = 16000000;
const presets = path.join(kit,'assets','platforms');

function outputProfile(file, publish) {
  const profile = readJson(file);
  if (publish && (profile.verified !== true || !profile.source || !/^\d{4}-\d{2}-\d{2}$/.test(profile.checkedOn || ''))) {
    throw Error('등록 규격 출처, 확인 날짜, verified 상태를 확인하세요.');
  }
  const {width, maxHeight, maxFiles, maxBytes, formats} = profile;
  if (![width,maxHeight,maxFiles,maxBytes].every(x => Number.isSafeInteger(x) && x > 0) ||
      width > 1440 || maxHeight > 16383 || width * maxHeight > 24000000 ||
      !Array.isArray(formats) || !formats.length || new Set(formats).size !== formats.length ||
      !formats.every(format => ['png','jpg','webp'].includes(format))) {
    throw Error('출력 규격이 비어 있거나 도구의 지원 범위를 넘었습니다.');
  }
  return profile;
}

function makeSource(stage, file, model) {
  const source = path.join(stage,'source');
  fs.mkdirSync(path.join(source,'media'), {recursive:true});
  const {product, assetFiles, review, evidence, design} = model;
  const signature=design.config.darkSignature;
  const projectCss=design.config.projectCss!==false ? product.themeFile : undefined;
  const micro=selectMicro(product);
  const sections = signatureSections(product.sections,signature).map((s,i) => renderSection(s,i,
    id => assetFiles.get(id), id => Object.hasOwn(evidence,id) ? evidence[id] : undefined, design.config.art,micro[i],design.config.effects));
  const effectsOn=product.sections.some(s=>effectClasses({...design.config.effects,...s.effects}).length);
  const content = (review ? '<div class="review-stamp">디자인 검토용 · 판매 정보 확인 전</div>' : '') + sections.join('\n');
  const {style,layout,texture,decoration,imageTreatment}=design.config;
  const classes=['style-'+style,'layout-'+layout,'texture-'+texture,
    'decoration-'+decoration,'media-'+imageTreatment,
    ...(signature?['dark-signature','signature-'+signature.character]:[])].join(' ');
  const doc = fs.readFileSync(path.join(kit,'assets','document.html'),'utf8')
    .replace('{{title}}',() => escape(product.name)).replace('{{content}}',() => content)
    .replace('{{design}}',classes)
    .replace('{{effects}}',effectsOn?'<link rel="stylesheet" href="trend.css">':'')
    .replace('{{legacy}}',projectCss ? '<link rel="stylesheet" href="legacy-theme.css">' : '')
    .replace('{{signature}}',signature?'<link rel="stylesheet" href="dark-signature.css"><link rel="stylesheet" href="signature-editorial.css">':'');
  for (const file of ['base.css','art-direction.css','campaign.css','showcase.css','visuals.css','micro.css']) {
    fs.copyFileSync(path.join(kit,'assets',file),path.join(source,file));
  }
  if(effectsOn) for(const file of ['trend.css','grain.svg']) fs.copyFileSync(path.join(kit,'assets',file),path.join(source,file));
  if(signature) for(const file of ['dark-signature.css','signature-editorial.css','signature-'+signature.character+'.webp']) {
    fs.copyFileSync(path.join(kit,'assets',file),path.join(source,file));
  }
  fs.writeFileSync(path.join(source,'theme.css'),themeCss(design));
  fs.writeFileSync(path.join(source,'theme.json'),JSON.stringify(design.config,null,2));
  if (projectCss) {
    const legacy=localFile(path.dirname(file),projectCss);
    if (path.extname(legacy).toLowerCase() !== '.css') throw Error('기존 themeFile은 CSS 파일이어야 합니다.');
    fs.copyFileSync(legacy,path.join(source,'legacy-theme.css'));
  }
  const assets=Object.fromEntries([...assetFiles].map(([id,asset]) => {
    const {src,url,layers,...info}=asset;
    if (layers) return [id,{...info,composition:writeComposition(source,asset)}];
    if (!asset.themeable) {
      fs.copyFileSync(src,path.join(source,url));
      return [id,{...info,file:url}];
    }
    if (path.extname(src).toLowerCase() !== '.svg' || asset.kind === 'actual') {
      throw Error('themeable 설정은 실물 증빙이 아닌 자체 제작 SVG에 사용할 수 있습니다: '+id);
    }
    const templateUrl=url.replace(/\.svg$/,'.template.svg');
    fs.copyFileSync(src,path.join(source,templateUrl));
    const svg=fs.readFileSync(src,'utf8');
    fs.writeFileSync(path.join(source,url),paintSvg(svg,design));
    return [id,{...info,file:templateUrl}];
  }));
  const packaged={...product,assets,design:{themeFile:'theme.json'}};
  delete packaged.knowledgeProtection;
  if (projectCss) packaged.themeFile='legacy-theme.css';
  else delete packaged.themeFile;
  fs.writeFileSync(path.join(source,'product.json'),JSON.stringify(packaged,null,2));
  fs.writeFileSync(path.join(source,'index.html'),doc);
  return source;
}

// Use the classroom runtime when no project override was requested.
const userHome = require('node:os').homedir();
const runtime = path.join(userHome,'.jamyeong-school','lib190');
if (!process.env.PREMIUM_PLAYWRIGHT) {
  for (const modulePath of ['playwright',path.join(runtime,'node_modules','playwright'),
      path.join(userHome,'.cache','codex-runtimes','codex-primary-runtime','dependencies','node','node_modules','playwright')]) {
    try { require.resolve(modulePath); process.env.PREMIUM_PLAYWRIGHT=modulePath; break; } catch {}
  }
}
if (!process.env.PREMIUM_PYTHON && fs.existsSync(path.join(runtime,'python.txt'))) {
  const exe=fs.readFileSync(path.join(runtime,'python.txt'),'utf8').trim();
  if (fs.existsSync(exe)) process.env.PREMIUM_PYTHON=exe;
}
if (process.platform==='darwin' && !process.env.PREMIUM_BROWSER) {
  const browsers=['Google Chrome','Microsoft Edge'].map(n=>'/Applications/'+n+'.app/Contents/MacOS/'+n);
  const found=browsers.find(b=>fs.existsSync(b));
  if (found) process.env.PREMIUM_BROWSER=found;
}

function playwright() {
  try { return require(process.env.PREMIUM_PLAYWRIGHT || 'playwright'); }
  catch {
    throw Error('Playwright가 필요합니다. 기존 패키지 경로를 PREMIUM_PLAYWRIGHT에 지정할 수 있습니다.');
  }
}

async function motionBanner(browser,stage,source) {
  const page=await browser.newPage({viewport:{width,height:1000},deviceScaleFactor:1,reducedMotion:'no-preference'});
  await page.route(/^(https?|wss?):/i,route=>route.abort());
  await page.goto(pathToFileURL(path.join(source,'index.html')).href);
  const hero=page.locator('.module-hero.variant-kinetic');
  const animations=await hero.evaluate(async el=>{
    await document.fonts.ready;
    await Promise.all([...el.querySelectorAll('img')].map(image=>image.decode()));
    return el.getAnimations({subtree:true}).length;
  });
  if (animations===0) {
    await hero.evaluate(el=>el.querySelectorAll('.hero-head h1,.campaign-depth').forEach(node=>{
      node.style.animation='none';
      void node.offsetWidth;
      node.style.animation='';
    }));
  }
  const frames=path.join(stage,'motion-frames');
  fs.mkdirSync(frames);
  const count=16;
  for (let i=0; i<count; i++) {
    const filename=path.join(frames,String(i+1).padStart(2,'0')+'.png');
    await hero.evaluate((el,time)=>el.getAnimations({subtree:true}).forEach(animation=>{
      animation.pause();
      animation.currentTime=time;
    }),i*85+230);
    await hero.screenshot({path:filename,animations:'allow'});
  }
  await page.close();
  const raw=path.join(frames,'clip.mp4');
  const video=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-n','-framerate','12',
    '-i',path.join(frames,'%02d.png'),'-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-c:v','libx264',
    '-pix_fmt','yuv420p',raw],{encoding:'utf8'});
  if (video.error || video.status!==0) throw Error(video.error || video.stderr || '모션 프레임 변환 실패');
  const motion=spawnSync(process.env.PREMIUM_PYTHON || 'python',[path.join(__dirname,'motion.py'),raw,
    path.join(stage,'motion'),'0','1.33'],{encoding:'utf8'});
  if (motion.error || motion.status!==0) throw Error(motion.error || motion.stderr || 'GIF 변환 실패');
  fs.copyFileSync(path.join(stage,'sections','01-hero.png'),path.join(stage,'motion','poster.png'));
  for(const file of fs.readdirSync(frames)) fs.unlinkSync(path.join(frames,file));
  fs.rmdirSync(frames);
}
async function capture(stage, source, review, withMotion) {
  const {chromium} = playwright();
  const edge = path.join(process.env['ProgramFiles(x86)'] || 'C:/Program Files (x86)',
    'Microsoft','Edge','Application','msedge.exe');
  const chrome = path.join(process.env.ProgramFiles || 'C:/Program Files','Google','Chrome','Application','chrome.exe');
  const executablePath = process.env.PREMIUM_BROWSER || [chrome,edge].find(file => fs.existsSync(file));
  const browser = await chromium.launch({executablePath, headless:true});
  try {
    const page = await browser.newPage({viewport:{width,height:1000},deviceScaleFactor:dpi,
      reducedMotion:'reduce',colorScheme:'light'});
    await page.route(/^(https?|wss?):/i, route => route.abort());
    await page.goto(pathToFileURL(path.join(source,'index.html')).href);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(image => image.decode()));
    });
    const textAudit=await page.locator('section h1, section h2, section h3, section p, section figcaption, section blockquote, section .metric strong, section .metric small, section .reward-table th, section .reward-table td, section .flow-funnel li, section .flow-cycle li, section .kicker, section .cover-type strong, section .cover-type span, section .micro-pills-list li, section .micro-ribbon-label, section [data-diagram-label]').evaluateAll(nodes =>
      nodes.map(node => {
        const style=getComputedStyle(node);
        let background='transparent';
        for (let parent=node; parent; parent=parent.parentElement) {
          background=getComputedStyle(parent).backgroundColor;
          if (background !== 'transparent' && background !== 'rgba(0, 0, 0, 0)') break;
        }
        return {color:style.color,background,fontSize:parseFloat(style.fontSize),
          body:node.matches('figcaption,.lede,.action,.row p:not(.source-ref),.system-node p,.asset-item p,.email-track p'),
          label:node.textContent.trim().slice(0,65)};
      }).filter(item=>item.label)
    );
    const asHex=value=>{
      const match=/^rgb\((\d+), (\d+), (\d+)\)$/.exec(value);
      return match && '#'+match.slice(1).map(n=>Number(n).toString(16).padStart(2,'0')).join('');
    };
    const checkedText=textAudit.map(item=>{
      const fg=asHex(item.color),bg=asHex(item.background);
      return {...item,ratio:fg && bg ? contrast(fg,bg) : null};
    });
    const low=checkedText.filter(item=>item.ratio !== null && item.ratio < 4.5);
    if (low.length) throw Error('렌더링된 글자 대비 부족: '+low.map(item=>item.label+' '+item.ratio.toFixed(2)+':1').join(', '));
    const small=checkedText.filter(item=>item.body && item.fontSize<28);
    if (small.length) throw Error('360px에서 본문·캡션이 14px 미만입니다: '+small.map(item=>item.label).join(', '));
    const known=checkedText.filter(item=>item.ratio!==null);
    const renderedContrast={
      checked:known.length,
      minRatio:known.length ? Number(Math.min(...known.map(item=>item.ratio)).toFixed(2)) : null,
      needsVisual:checkedText.length-known.length,
    };
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    const {root} = await cdp.send('DOM.getDocument');
    const fontUsage = {};
    for (const selector of ['h1','p']) {
      const {nodeId} = await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector});
      if (nodeId) fontUsage[selector] = (await cdp.send('CSS.getPlatformFontsForNode',{nodeId})).fonts;
    }
    const info = await page.locator('section').evaluateAll(elements => elements.map((el,i) => {
      const r = el.getBoundingClientRect();
      const overflow = [...el.querySelectorAll('h1,h2,h3,p,figcaption,[data-diagram-label]')]
        .filter(node => {
          if (node.scrollWidth > node.clientWidth + 2) return true;
          const style = getComputedStyle(node);
          return (node.hasAttribute('data-diagram-label') || ['hidden','clip','auto'].includes(style.overflowY)) &&
            node.scrollHeight > node.clientHeight + 2;
        })
        .map(node => node.textContent.slice(0,70));
      const breaks = [...el.querySelectorAll('[data-break]')].map(node => Math.round(node.getBoundingClientRect().top-r.top));
      return {id:el.dataset.section,width:r.width,height:Math.ceil(r.height),breaks,overflow};
    }));
    if (review) {
      const stamp = await page.locator('.review-stamp').evaluate(el => Math.ceil(el.getBoundingClientRect().height));
      info.unshift({id:'00-review',width,height:stamp,breaks:[],overflow:[]});
    }
    const png = path.join(stage,'sections');
    fs.mkdirSync(png);
    for (const cut of info) {
      if (cut.width !== width || cut.height > heightLimit || cut.width * cut.height * dpi ** 2 > pixelLimit || cut.overflow.length) {
        throw Error('섹션 크기 또는 넘침 오류: ' + JSON.stringify(cut));
      }
    }
    for (const [i, cut] of info.entries()) {
      const locator = review && i === 0 ? page.locator('.review-stamp') :
        page.locator('section').nth(i - Number(review));
      await locator.screenshot({path:path.join(png,cut.id+'.png'),animations:'disabled',timeout:12000});
    }
    if (withMotion) await motionBanner(browser,stage,source);
    return {cuts:info,browser:browser.version(),fontUsage,renderedContrast};
  } finally { await browser.close(); }
}

function preview(stage, model, info) {
  const images = info.cuts.map(cut => '<img src="sections/' + cut.id + '.png" alt="' + cut.id + '">').join('\n');
  const html = '<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + escape(model.product.name) + ' 검수</title><link rel="stylesheet" href="source/theme.css"><style>*{box-sizing:border-box}body{margin:0;background:var(--color-background);color:var(--color-text);text-align:center;font:16px system-ui}' +
    'label{display:inline-block;padding:14px 5px}main{width:min(720px,100%);margin:auto}img{display:block;width:100%;height:auto}' +
    '#p360:checked~main{width:min(360px,100%)}#p390:checked~main{width:min(390px,100%)}</style>' +
    '<input type="radio" name="w" id="wide" checked><label for="wide">전체</label>' +
    '<input type="radio" name="w" id="p360"><label for="p360">360px</label>' +
    '<input type="radio" name="w" id="p390"><label for="p390">390px</label><main>' + images + '</main></html>';
  fs.writeFileSync(path.join(stage,'preview.html'),html);
}

async function main(args) {
  const [inputFile,outDir,...rest]=args;
  let profileFile, overrideFile, publish=false, withMotion=false;
  for (let i=0; i<rest.length; i++) {
    const arg=rest[i];
    if (arg === '--design' && !overrideFile && rest[i+1] && !rest[i+1].startsWith('--')) {
      overrideFile=path.resolve(rest[++i]);
    } else if (arg === '--motion' && !withMotion) {
      withMotion=true;
    } else if (arg === '--publish' && !publish) {
      publish=true;
    } else if (!profileFile && !arg.startsWith('--')) {
      profileFile=arg;
    } else {
      throw Error('지원하지 않는 인수: '+arg);
    }
  }
  if (!inputFile || !outDir) {
    throw Error('사용법: node render.cjs product.json 출력폴더 [platform.json] [--design design.json] [--motion] [--publish]');
  }
  const file=path.resolve(inputFile);
  const output=path.resolve(outDir);
  const model=input(file);
  model.design=resolveTheme(file,model.product,overrideFile);
  if (withMotion && model.product.sections[0].variant!=='kinetic') throw Error('--motion은 첫 섹션의 kinetic 배치와 함께 사용하세요.');
  if (publish && (!profileFile || model.review)) throw Error('등록용 출력에는 승인 상품과 확인된 플랫폼 설정이 필요합니다.');
  const knowledge=verifyKnowledge(model,publish);
  const profile = outputProfile(profileFile ? path.resolve(profileFile) : path.join(presets,'review.json'),publish);
  if (fs.existsSync(output)) throw Error('새 출력 폴더 이름을 사용하세요: '+output);
  fs.mkdirSync(path.dirname(output),{recursive:true});
  const stage = fs.mkdtempSync(path.join(path.dirname(output),'.premium-render-'));
  try {
    const source = makeSource(stage,file,model);
    const info = await capture(stage,source,model.review,withMotion);
    const job = {product:model.product.name, status:publish?'platform':'review', profile,
      ...(knowledge?{knowledge}:{}),
      warnings:model.warnings, ...(withMotion ? {motion:["motion/promo.mp4","motion/promo.gif","motion/poster.png"]}:{}), theme:model.design.config, tokenContrast:model.design.audit, ...info, scale:dpi};
    fs.writeFileSync(path.join(stage,'render-info.json'),JSON.stringify(job,null,2));
    const pack = spawnSync(process.env.PREMIUM_PYTHON || 'python',[path.join(__dirname,'pack.py'),stage],{encoding:'utf8'});
    if (pack.error || pack.status !== 0) throw Error(pack.error || pack.stderr || '이미지 변환 실패');
    preview(stage,model,info);
    fs.renameSync(stage,output);
    process.stdout.write(output+'\n');
  } catch (error) {
    throw Error(error.message + '\n검사 중간 파일: ' + stage);
  }
}

main(process.argv.slice(2)).catch(error => {
  process.stderr.write(error.message + '\n');
  process.exitCode = 1;
});











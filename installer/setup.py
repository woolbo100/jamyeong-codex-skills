"""자명스쿨 v1.9.0. Standard library only. No elevation, shell commands or deletion."""
import argparse, hashlib, json, os, re, shutil, subprocess, sys, tempfile, uuid, zipfile
from pathlib import Path as P

HERE=P(__file__).resolve().parent
ROOT=HERE.parent
HOME=P.home()
STATE=HOME/'.jamyeong-school'
LIB=STATE/'lib190'
AG=HOME/'.agents/skills'
OLD=HOME/'.codex/skills'
ROOTS=list(dict.fromkeys([AG,OLD,P(os.getenv('CODEX_HOME',HOME/'.codex')).absolute()/'skills']))
NAMES='jamyeong-picture-book-studio ebook-studio premium-sales-page one-person-brand-visual-kit brand-sns-content-studio logo-automation-system anime-cardnews-studio homepage-brief-to-site naver-blog-ai-poster motion-graphic-studio'.split()
def read(p):return json.loads(p.read_text(encoding='utf-8-sig'))
def save(p,data):
    tmp=p.with_name(uuid.uuid4().hex+'.tmp')
    tmp.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
    tmp.replace(p)
def require(value,msg):
    if not value:raise RuntimeError(msg)
def linked(p):
    return p.is_symlink() or bool(getattr(p.lstat(),'st_file_attributes',0)&1024) if os.path.lexists(p) else False
def safe(p):
    for part in [p,*p.parents]:
        if part==HOME:break
        require(not linked(part),'연결 폴더는 자동 변경하지 않습니다. '+str(part))
def tree(folder,raw=False):
    safe(folder)
    data={}
    for d,dirs,files in os.walk(folder,onerror=lambda err: (_ for _ in ()).throw(err)):
        for n in dirs+files:
            f=P(d)/n
            require(not linked(f),'연결 파일 보호 '+str(f))
            if n in files:
                b=f.read_bytes()
                data[f.relative_to(folder).as_posix()]=hashlib.sha256(b if raw else b.replace(b'\r\n',b'\n')).hexdigest()
    return data
def scan():
    hits={n:set() for n in NAMES}
    for root in ROOTS:
        if not root.is_dir():continue
        for n in NAMES:
            if os.path.lexists(root/n):hits[n].add(root/n)
        def fail(err):raise err
        for d,dirs,files in os.walk(root,onerror=fail):
            for name in dirs.copy():
                p=P(d)/name
                if linked(p):
                    dirs.remove(name)
                    if (p/'SKILL.md').is_file():
                        for n in NAMES:
                            if re.search('(?m)^name: *'+re.escape(n)+' *$',(p/'SKILL.md').read_text(encoding='utf-8-sig',errors='replace')):hits[n].add(p)
            if 'SKILL.md' not in files:continue
            content=(P(d)/'SKILL.md').read_text(encoding='utf-8-sig',errors='replace')[:4096]
            m=re.search(r'''(?m)^name:\s*["']?([-\w]+)''',content)
            if m and m[1] in hits:hits[m[1]].add(P(d))
    return hits
def run(args,**kw):
    return subprocess.run(list(map(str,args)),check=True,timeout=600,**kw)
def dependencies(mode,approved):
    global snapshot
    print('Codex 명령 확인' if shutil.which('codex') else 'Codex 앱 설치 및 로그인은 새 채팅에서 확인해 주세요.')
    require(sys.version_info>=(3,10),'Python 3.10 이상이 필요합니다.')
    print('[2/4] Python과 Node.js, 브라우저를 확인합니다.')
    for path in [LIB,LIB/'py',LIB/'node_modules',LIB/'python.txt']:safe(path)
    require(shutil.which('node'),'Node.js LTS를 nodejs.org에서 설치한 뒤 다시 실행하세요.')
    run(['node','-e','if (+process.versions.node.split(".")[0]<20) throw Error("Node.js LTS 필요")'])
    env=dict(os.environ,PYTHONPATH=str(LIB/'py'))
    missing=[]
    for mod,pkg in [('PIL.Image','Pillow'),('docx','python-docx')]:
        if subprocess.call([sys.executable,'-B','-c','import '+mod],env=env,stderr=subprocess.DEVNULL):
            missing.append(pkg)
    js="""const path=require('path'),h=require('os').homedir();
    for(const p of [process.env.PREMIUM_PLAYWRIGHT,...process.argv.slice(1),
    path.join(h,'.jamyeong-school/lib190/node_modules/playwright'),
    path.join(h,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')]){
    if(p)try{if(require(p).chromium)process.exit(0)}catch{} }process.exit(1)"""
    need_node=subprocess.call(['node','-e',js,*[r/'premium-sales-page/node_modules/playwright' for r in ROOTS]])!=0
    browsers=[P(os.getenv('ProgramFiles','C:/Program Files'))/'Google/Chrome/Application/chrome.exe',
      P(os.getenv('ProgramFiles(x86)','C:/Program Files (x86)'))/'Microsoft/Edge/Application/msedge.exe'] if os.name=='nt' else [P('/Applications')/(a+'.app')/'Contents/MacOS'/a for a in ['Google Chrome','Microsoft Edge']]
    if not any(p.is_file() for p in browsers) and not os.getenv('PREMIUM_BROWSER'):
        print('Chrome 또는 Edge 기본 위치를 찾지 못했습니다. Playwright 브라우저가 없으면 Chrome을 설치하세요.')
    todo=missing+(['Playwright'] if need_node else [])
    print('추가 설치 대상',', '.join(todo) or '없음')
    if mode in ['plan','check']:return not todo
    if missing and (LIB/'py').is_dir() and list((LIB/'py').glob('**/*.*pyd')):
        versions={v for f in (LIB/'py').rglob('*.pyd') for v in re.findall(r'\.cp(\d+)-',f.name)}
        require(not versions or str(sys.version_info.major)+str(sys.version_info.minor) in versions,'전용 라이브러리와 Python 버전이 다릅니다. 기존 실습용 Python으로 다시 실행하세요. '+str(versions))
    if todo and not approved:
        require(input('위 라이브러리만 전용 폴더에 설치할까요? 동의하면 Y 입력 후 Enter > ').lower().strip()=='y','설치를 취소했습니다. 승인 뒤 다시 실행하세요.')
    if need_node:require(shutil.which('npm'),'npm이 포함된 Node.js LTS를 준비하세요.')
    if todo or not (LIB/'python.txt').is_file():
        folder=STATE/'runtime-backups'/uuid.uuid4().hex
        folder.mkdir(parents=True)
        if LIB.exists():
            tree(LIB,True)
            shutil.copytree(LIB,folder/'before')
        snapshot=folder
    LIB.mkdir(parents=True,exist_ok=True)
    if missing:
        run([sys.executable,'-m','pip','install','--disable-pip-version-check','--no-cache-dir','--only-binary=:all:','--target',LIB/'py',*missing])
    if need_node:
        run([shutil.which('npm'),'install','--prefix',LIB,'--ignore-scripts','--no-audit','--no-fund','playwright@1.62.1'])
    exe=LIB/'python.txt'
    if not exe.exists():exe.write_text(sys.executable,encoding='utf8')
    elif not P(exe.read_text(encoding='utf8').strip()).is_file():
        print('이전 Python 경로가 없어 현재 Python을 사용합니다.')
        os.environ['PREMIUM_PYTHON']=sys.executable
    return True

def smoke(paths,out):
    print('[4/4] 예제 파일을 실제로 만듭니다.',out)
    out.mkdir(parents=True,exist_ok=False)
    e=paths['ebook-studio']
    doc=out/'ebook.docx'
    run([sys.executable,'-B',e/'scripts/build_ebook.py',e/'assets/sample-book.json',doc])
    with zipfile.ZipFile(doc) as z:require(not z.testzip() and 'word/document.xml' in z.namelist(),'DOCX 검사 실패')
    p=paths['premium-sales-page']
    args=['node',p/'scripts/render.cjs',HERE/'product.json',out/'detail']
    result=subprocess.run(list(map(str,args)),capture_output=True,timeout=180)
    if result.returncode:
        error=result.stderr.decode('utf8','replace')
        if 'browserType.launch' in error:
            raise RuntimeError('브라우저 실행 실패. Chrome 또는 Edge 설치와 실행 권한을 확인하세요. Codex에서 사용 가능한 Chromium 경로를 PREMIUM_BROWSER로 지정해 다시 시험할 수 있습니다.')
        raise RuntimeError('상세페이지 출력 실패. '+error[:700])
    require((out/'detail/source/index.html').stat().st_size>100,'HTML 검사 실패')
    png=out/'detail/master.png'
    require(png.read_bytes()[:8]==b'\x89PNG\r\n\x1a\n','PNG 검사 실패')
    b=paths['jamyeong-picture-book-studio']
    work=out/'picture'
    (work/'layout').mkdir(parents=True)
    (work/'images').mkdir()
    book=read(b/'examples/sample-project.json')
    asset=next(x for x in book['images'] if x['id']=='asset-scene-01')
    asset['existing']=True
    shutil.copyfile(png,work/'images/scene-01.png')
    save(work/'book-project.json',book)
    shutil.copyfile(b/'examples/sample-page-map.json',work/'layout/page-map.json')
    run([sys.executable,'-B',b/'scripts/prepare_editing_handoff.py',work,'--scene','scene-01','--output',out/'handoff.json'])
    require(read(out/'handoff.json')['pages'],'편집 자료 검사 실패')
    print('DOCX, HTML, PNG, 그림책 편집 데이터 통과. 그림책 검사용 이미지는 출력 PNG를 재사용했습니다.')
def rollback(tx):
    records=read(tx/'changes.json')
    for row in records:
        dest=P(row['dest'])
        require(dest.name in NAMES and dest.parent in ROOTS,'복원 위치 확인 필요')
        safe(dest)
        if (tx/'done').exists() and not (tx/'reverted'/dest.name).exists():
            require(dest.is_dir() and tree(dest,True)==row['new'],'설치 후 수정되어 자동 복구를 보류합니다. '+str(dest))
    for row in reversed(records):
        dest=P(row['dest'])
        n=dest.name
        require(n in NAMES and dest.parent in ROOTS,'복원할 설치 위치를 확인하세요.')
        safe(dest)
        backup=tx/'before'/n
        moved=tx/'reverted'/n
        if backup.exists():require(tree(backup,True)==row['old'],'원본 백업 확인 필요')
        if moved.exists() and dest.exists():continue
        if not backup.exists() and row['old']:continue
        if dest.exists():
            require(tree(dest,True)==row['new'],'설치 후 변경된 파일 보호. 직접 비교하세요. '+str(dest))
            dest.rename(moved)
        if backup.exists():
            require(tree(backup,True)==row['old'],'원본 백업 확인 필요')
            backup.rename(dest)
    if (tx/'runtime.json').exists() and (tx/'done').exists():
        info=read(tx/'runtime.json')
        folder=STATE/'runtime-backups'/info['id']
        require(folder.parent==STATE/'runtime-backups' and re.fullmatch('[0-9a-f]{32}',folder.name),'복구 기록 확인 필요')
        if LIB.is_dir() and tree(LIB,True)==info['files']:
            undo_runtime(folder)
        else:print('설치 후 달라진 공용 실습 라이브러리는 보존했습니다.')
    (tx/'restored').touch()
    print('스킬 복구 완료',tx)
def undo_runtime(folder):
    if LIB.exists():LIB.rename(folder/'reverted')
    if (folder/'before').exists():(folder/'before').rename(LIB)
    print('전용 라이브러리 복구 완료',folder)
snapshot=None
def apply(changes,paths,test):
    tx=STATE/'history'/uuid.uuid4().hex
    for name in ['before','reverted','stage']:(tx/name).mkdir(parents=True)
    records=[]
    save(tx/'changes.json',records)
    try:
        for n,dest,old in changes:
            safe(dest)
            dest.parent.mkdir(parents=True,exist_ok=True)
            stage=tx/'stage'/n
            shutil.copytree(ROOT/n,stage)
            require(tree(stage)==read(HERE/'current.json')[n],'복사본 확인 실패')
            require((tree(dest,True) if dest.exists() else None)==old,'설치 도중 변경되었습니다. 다시 확인하세요.')
            records.append(dict(dest=str(dest),old=old,new=tree(stage,True)))
            save(tx/'changes.json',records)
            if old:dest.rename(tx/'before'/n)
            stage.rename(dest)
            print('설치 완료',dest)
        if test:smoke(paths,tx/'examples')
        if snapshot:save(tx/'runtime.json',dict(id=snapshot.name,files=tree(LIB,True)))
        (tx/'done').touch()
    except BaseException:
        rollback(tx)
        raise
    print('작업 기록',tx)
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('mode',choices=['plan','install','check','update','restore'])
    parser.add_argument('--approved-libs',action='store_true')
    parser.add_argument('--premium-only',action='store_true')
    a=parser.parse_args()
    safe(STATE)
    history=STATE/'history'
    jobs=sorted((p.parent for p in history.glob('*/changes.json') if not (p.parent/'restored').exists() and read(p)),key=lambda p:(p/'changes.json').stat().st_mtime_ns,reverse=True)
    if a.mode=='restore':
        require(jobs,'복구할 변경 내역이 없습니다.')
        print('최근 작업',jobs[0])
        require(input('최근 설치에서 바뀐 스킬을 복원할까요? Y 입력 > ').strip().lower()=='y','취소했습니다.')
        rollback(jobs[0]);return 0
    require(all((p/'done').exists() for p in jobs),'이전 설치가 중단되었습니다. 먼저 복구를 실행하세요.')
    print('자명스쿨 v1.9.0  [1/4] 설치 위치와 중복 검사',AG)
    old,current=read(HERE/'legacy.json'),read(HERE/'current.json')
    hits=scan()
    paths={}; changes=[]; blocked=[]
    for n in (['premium-sales-page'] if a.premium_only else NAMES):
        require(tree(ROOT/n)==current[n],'다운로드 파일이 다릅니다. 공식 ZIP을 다시 받으세요. '+n)
        found=hits[n]
        d=next(iter(found),AG/n)
        if len(found)>1 or d.parent not in ROOTS or d.name!=n or linked(d):
            print('[보호] 중복 또는 다른 위치',n,*found);blocked.append(n);continue
        safe(d)
        state=tree(d) if d.is_dir() else None
        if state==current[n]:
            print('[확인]',d);paths[n]=d;continue
        if d.exists() and state!=old[n]:
            print('[보호] 개인 변경 또는 다른 버전',d);blocked.append(n);continue
        paths[n]=d
        if d.exists() and a.mode not in ('update','plan'):
            print('[기존 유지] 03 업데이트 가능',d)
            blocked.append(n)
            continue
        print('[업데이트]' if d.exists() else '[신규]',d)
        changes.append((n,d,tree(d,True) if d.exists() else None))
    if a.mode in ('install','update') and not changes and not paths:
        print('설치할 수 있는 항목이 없어 개인 파일을 보호하고 중단합니다.')
        return 2
    ready=dependencies(a.mode,a.approved_libs)
    print('[3/4] 변경 대상',len(changes),'보호 또는 확인 필요',len(blocked))
    test=all(n in paths and (not paths[n].exists() or tree(paths[n])==current[n] or a.mode=='update') for n in NAMES[:3])
    if a.mode=='plan':return 2 if blocked else 0
    if a.mode=='check':
        if ready and test and not changes:
            with tempfile.TemporaryDirectory() as folder:smoke(paths,P(folder)/'examples')
        if changes or blocked or not ready:return 2
    elif changes:apply(changes,paths,test)
    elif test:
        with tempfile.TemporaryDirectory() as folder:smoke(paths,P(folder)/'examples')
    if a.premium_only and not blocked:
        print('상세페이지 설치 파일 확인 완료. 개별 출력은 별도 확인합니다.')
        return 0
    if not test:print('통합 출력 검사는 보류했습니다. 세 가지 실습 스킬의 버전을 확인하세요.')
    print('새 Codex 채팅에서 스킬 목록과 ImageGen을 확인하세요. 그림책 편집 시에만 Canva를 연결하세요.')
    return 2 if blocked or not test else 0
if __name__=='__main__':
    try:
        # Only one installer at a time. The OS releases this lock even after a crash.
        if any(x in sys.argv[1:] for x in ('install','update','restore')):
            safe(STATE/'install.lock')
            STATE.mkdir(parents=True,exist_ok=True)
            lock=open(STATE/'install.lock','a+b')
            try:
                if os.name=='nt':
                    import msvcrt
                    lock.seek(0)
                    msvcrt.locking(lock.fileno(),msvcrt.LK_NBLCK,1)
                else:
                    import fcntl
                    fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
            except OSError:
                raise RuntimeError('다른 설치 창을 닫고 다시 실행하세요.')
        try:
            rc=main()
        except BaseException:
            if snapshot:undo_runtime(snapshot)
            raise
        if rc:print('일부 확인이 필요합니다. 보호 항목은 그대로 두고 Codex에 위 메시지를 보여 주세요.')
        sys.exit(rc)
    except subprocess.CalledProcessError as exc:
        print('프로그램 실행 실패',exc.cmd[0], '인터넷 연결, pip 및 npm 설치 상태, Node.js LTS 버전을 확인하세요. 위 오류를 Codex에 보여 주세요.')
        sys.exit(1)
    except (Exception,KeyboardInterrupt) as exc:
        print('진행 중단',str(exc),'\n인터넷 연결, 압축 해제, Python 3.10 이상과 Node.js LTS, Chrome 또는 Edge를 확인하세요. 사용 중인 파일을 닫고 다시 실행하세요.')
        sys.exit(1)

"""자명스쿨 수강생 환경 점검 및 설치. 기본 실행은 읽기 전용."""
import argparse
import array
import io
import json
import math
import os
from pathlib import Path
import platform
import shutil
import subprocess
import sys
import tempfile
import wave

HERE = Path(__file__).resolve().parent
STARTER = json.loads((HERE / "starter.json").read_text(encoding="utf-8"))
DEPS = {**STARTER["dependencies"], **STARTER["devDependencies"]}
WIN = sys.platform == "win32"
EXE = ".exe" if WIN else ""


def run(args, cwd=None, binary=False, timeout=600):
    p = subprocess.run([str(a) for a in args], cwd=cwd, stdin=subprocess.DEVNULL,
                       stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=timeout)
    if p.returncode:
        log = (p.stdout[-1000:] + p.stderr[-1600:]).decode("utf-8", "replace")
        raise RuntimeError(f"{Path(args[0]).name} 종료 코드 {p.returncode}\n{log}")
    return p.stdout if binary else p.stdout.decode("utf-8", "replace").strip()


def hint(error):
    msg = str(error).lower()
    for keys, help_text in [
        (("enotfound","eai_again","timeout","timed out","econn","certificate","403","407"),
         "인터넷, 학교망의 npm·Google 다운로드 허용 여부와 인증서 설정을 확인하세요."),
        (("3221225477","-1073741819","access violation"),
         "프로그램 실행이 중단됐습니다. 격리 환경 밖에서 승인 후 다시 점검하세요. 설치 누락으로 단정하지 마세요."),
        (("enospc","no space","disk full"), "저장 공간을 확보한 뒤 다시 실행하세요."),
        (("eperm","eacces","permission","access is denied","winerror 5"),
         "쓰기 가능한 개인 폴더를 선택하고 파일을 사용 중인 프로그램을 닫으세요. 권한 변경은 별도 승인 후 진행하세요."),
        (("ensurepip","no module named pip","venv"), "Python 설치에서 pip와 venv 지원을 확인하세요."),
        (("browser","chrome","chromium"), "브라우저 다운로드와 실행 권한을 확인하세요. 기존 브라우저는 삭제하지 마세요."),
        (("cannot find module","missing","eresolve","ebadengine"), "Node.js LTS와 패키지 버전을 확인하고 새 폴더에서 다시 시도하세요."),
    ]:
        if any(k in msg for k in keys):
            return help_text
    return "위의 실패 단계와 오류를 확인하세요. 기존 프로젝트의 파일이나 설정을 삭제하지 마세요."


def required_tools():
    print(f"운영체제 {platform.system()} {platform.machine()} / Python {platform.python_version()}")
    if sys.platform not in ("win32","darwin"):
        raise RuntimeError("지원 환경은 Windows 및 macOS입니다.")
    if sys.version_info < (3,9):
        raise RuntimeError("Python 3.9 이상이 필요합니다. python.org에서 지원 중인 버전을 선택하세요.")
    missing = []
    tools = {}
    for name in ["node","npm","git"]:
        tool = shutil.which("npm.cmd" if WIN and name == "npm" else name)
        try:
            if not tool:
                raise RuntimeError("실행 경로에서 찾지 못함")
            if sys.platform == "darwin" and name == "git" and tool == "/usr/bin/git":
                run(["xcode-select","-p"])
            version = run([tool,"--version"], timeout=30)
            print(name, version)
            if name == "node" and int(version.lstrip("v").split(".")[0]) < 18:
                raise RuntimeError("Node.js 18 이상 필요, 현재 LTS 권장")
            if WIN and name == "node" and run([tool,"-p","process.arch"]) != "x64":
                raise RuntimeError("이 수업 버전은 Windows에서 x64 Node.js가 필요합니다.")
            tools[name] = tool
        except (OSError, RuntimeError, subprocess.TimeoutExpired) as err:
            print(name, err)
            missing.append(name)
    try:
        print(run([sys.executable,"-m","pip","--version"]))
    except RuntimeError:
        print("pip 없음 · 기본 영상에는 필요하지 않습니다. 선택 기능은 가상환경의 pip를 사용합니다.")
    if missing:
        raise RuntimeError("확인 필요 " + ", ".join(missing) +
                           ". Node.js와 npm은 nodejs.org, Git은 git-scm.com에서 설치 후 Codex를 다시 여세요.")
    return tools


def korean_fonts():
    if WIN:
        folders = [Path(os.getenv("WINDIR","C:/Windows"))/"Fonts",
                   Path.home()/"AppData/Local/Microsoft/Windows/Fonts"]
    else:
        folders = [Path("/System/Library/Fonts"),Path("/Library/Fonts"),Path.home()/"Library/Fonts"]
    return sorted({p.name for d in folders if d.is_dir() for p in d.rglob("*")
                   if p.suffix.lower() in (".ttf",".otf",".ttc")
                   and any(tag in p.name.lower().replace(" ","") for tag in
                           ("malgun","applesdgothic","notosanskr","notosanscjk","nanum","pretendard","applegothic"))})


def versions(root):
    missing = []
    for name, wanted in DEPS.items():
        manifest = root/"node_modules"/name/"package.json"
        if not manifest.is_file():
            missing.append(name)
        elif json.loads(manifest.read_text(encoding="utf-8"))["version"] != wanted:
            raise RuntimeError(name + " 버전이 다릅니다. 기존 버전을 보존하고 별도의 새 폴더를 지정하세요.")
    return missing


def browser(root):
    folder = root/"node_modules/.remotion/chrome-headless-shell"
    if not folder.is_dir():
        return None
    version = folder/"VERSION"
    if version.exists() and version.read_text().strip() != "149.0.7790.0":
        raise RuntimeError("다른 버전의 렌더링 브라우저가 있습니다. 새 프로젝트 폴더에서 준비하세요.")
    return next((p for p in folder.rglob("chrome-headless-shell"+EXE) if p.is_file()),None)


def pair(folder):
    paths = [folder/(name+EXE) for name in ("ffmpeg","ffprobe")]
    return paths if all(p.is_file() for p in paths) else None


MEDIA = {"ffmpeg":"@ffmpeg-installer/ffmpeg@1.1.0", "ffprobe":"@ffprobe-installer/ffprobe@2.1.2"}


def external_tools(root):
    base = root/".studio-media/node_modules"
    result = {}
    for name in MEDIA:
        installed = shutil.which(name)
        result[name] = Path(installed) if installed else next(
            (p for p in (base/("@"+name+"-installer")).glob("*/"+name+EXE) if p.is_file()),None)
    return result


def binaries(root, node, standalone=False):
    if not standalone:
        arch = run([node,"-p","process.arch"])
        package = "win32-"+arch+"-msvc" if WIN else "darwin-"+arch
        result = pair(root/"node_modules/@remotion"/("compositor-"+package))
        if result:
            return "Remotion 내장", result
    paths = list(external_tools(root).values())
    return ("독립형", paths) if all(paths) else ("없음",None)


def optional(root, args, approve):
    packages = {name: mod for name, mod, need in
                [("numpy","numpy",args.numpy),("Pillow","PIL",args.pillow)] if need}
    if not packages:
        return True
    env = root/".studio-venv"
    py = env/("Scripts/python.exe" if WIN else "bin/python")
    if env.exists() and not (env/"pyvenv.cfg").is_file():
        raise RuntimeError("기존 .studio-venv 폴더를 보존합니다. 다른 새 폴더를 선택하세요.")
    if not py.exists() and approve:
        print("설치 · 프로젝트 전용 Python 가상환경")
        run([sys.executable,"-m","venv",env])
    missing = []
    for name, mod in packages.items():
        if not py.is_file() or run([py,"-I","-c",
             f"import importlib.util; print(importlib.util.find_spec('{mod}') is not None)"]) != "True":
            missing.append(name)
    if missing:
        print("선택 설치 필요 ·", ", ".join(missing))
        if not approve:
            return False
        run([py,"-I","-m","pip","install","--disable-pip-version-check",*missing])
    for name, mod in packages.items():
        print(name, run([py,"-I","-c",f"import {mod}; print({mod}.__version__)"]))
    print("선택 기능용 Python", py)
    return True


def audio(path):
    rate = 48000
    samples = array.array("h",[0])*(3*rate)
    for start, hz in [(0.12,523.25),(1.45,659.25),(1.65,783.99)]:
        for n in range(rate//3):
            t = n/rate
            samples[int(rate*start)+n] += int(9500*min(1,t*160)*math.exp(-17*t)*math.sin(2*math.pi*hz*t))
    if sys.byteorder == "big":
        samples.byteswap()
    with wave.open(str(path),"wb") as w:
        w.setparams((1,2,rate,0,"NONE",""))
        w.writeframes(samples.tobytes())


def verify(movie, ff, probe):
    data = json.loads(run([probe,"-v","error","-count_frames","-show_entries",
        "stream=codec_type,codec_name,duration,width,height,nb_read_frames,r_frame_rate",
        "-of","json",movie]))
    streams = {x["codec_type"]:x for x in data["streams"]}
    v, a = streams.get("video",{}), streams.get("audio",{})
    if (v.get("codec_name"),v.get("width"),v.get("height"),v.get("nb_read_frames"),v.get("r_frame_rate"),
        a.get("codec_name")) != ("h264",1280,720,"90","30/1","aac") or any(
        abs(float(st.get("duration",0))-3) > .06 for st in (a,v)):
        raise RuntimeError("영상 규격 또는 소리 길이 오류 " + str(streams))
    decoded = run([ff,"-v","error","-xerror","-i",movie,"-vn","-ac","1","-ar","48000",
                   "-c:a","pcm_s16le","-f","wav","pipe:1"],binary=True)
    with wave.open(io.BytesIO(decoded),"rb") as w:
        samples = array.array("h",w.readframes(144000))
    if sys.byteorder == "big":
        samples.byteswap()
    if len(samples)<140000 or any(max(map(abs,samples[n:n+7200]),default=0)<500 for n in [5760,69600,79200]):
        raise RuntimeError("효과음이 없거나 너무 작습니다.")
    frames = [run([ff,"-v","error","-ss",str(t),"-i",movie,"-frames:v","1","-c:v","png",
                   "-f","image2pipe","pipe:1"],binary=True) for t in (.8,1.43,2.5)]
    if len(set(frames))!=3 or any(not f.startswith(b"\x89PNG") or len(f)<5000 for f in frames):
        raise RuntimeError("전환 전후 화면 변화가 확인되지 않습니다.")
    return frames


def render(root, node, cli, chrome, paths):
    source = root/"src/index.tsx"
    sound = root/"public/studio-tone.wav"
    source.parent.mkdir(exist_ok=True)
    sound.parent.mkdir(exist_ok=True)
    if not source.exists():
        shutil.copyfile(HERE/"check.tsx",source)
    test = root/"src/studio-check.tsx"
    if not test.exists():
        shutil.copyfile(HERE/"check.tsx",test)
    elif test.read_text(encoding="utf-8") != (HERE/"check.tsx").read_text(encoding="utf-8"):
        raise RuntimeError("수정된 src/studio-check.tsx를 보호합니다. 새 폴더에서 검사하세요.")
    if not sound.exists():
        audio(sound)
    with tempfile.TemporaryDirectory(dir=root,prefix=".studio-check-") as work:
        work = Path(work)
        movie = work/"studio-check.mp4"
        print("검사 영상 제작 중 · 3초")
        run([node,cli,"render","src/studio-check.tsx","StudioCheck",movie,
             "--browser-executable="+str(chrome),"--concurrency=2","--codec=h264","--audio-codec=aac"],root)
        frames = verify(movie,*paths)
        for i, frame in enumerate(frames):
            (root/f"studio-preview-{i+1}.png").write_bytes(frame)
        movie.replace(root/"studio-check.mp4")
    print("검증 통과 · 3초 1280×720 30fps 90프레임 · 화면 변화 및 AAC 효과음 3회 확인")
    print("한글 표시 확인용 이미지 studio-preview-1.png / studio-preview-3.png")
    print("영상",root/"studio-check.mp4")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("project",type=Path,help="전용 작업 폴더")
    parser.add_argument("--prepare",action="store_true",help="준비 후 3초 영상 검사")
    parser.add_argument("--approve",action="store_true",help="사용자가 설치에 동의한 경우에만 지정")
    parser.add_argument("--numpy",action="store_true",help="음원 합성 등 수치 계산")
    parser.add_argument("--pillow",action="store_true",help="이미지 처리")
    parser.add_argument("--standalone",action="store_true",help="별도 FFmpeg 명령이 필요한 작업 전용")
    args = parser.parse_args()
    if args.approve and not args.prepare:
        parser.error("--approve는 --prepare와 함께 사용하세요.")
    root = args.project.expanduser().resolve()
    print("프로젝트",root)
    tools = required_tools()
    fonts = korean_fonts()
    print("한글 글꼴 후보",", ".join(fonts[:5]) or "발견하지 못했습니다. 운영체제 한국어 글꼴을 확인하세요.")
    manifest = root/"package.json"
    if root.exists() and (not root.is_dir() or (any(root.iterdir()) and
        (not manifest.is_file() or json.loads(manifest.read_text(encoding="utf-8-sig"))!=STARTER))):
        raise RuntimeError("기존 작업 폴더를 보호합니다. 비어 있는 새 수강생 프로젝트 폴더를 지정하세요.")
    for name in ("src","public","node_modules",".studio-media",".studio-venv","studio-check.mp4",
                 "package.json","package-lock.json","src/index.tsx","src/studio-check.tsx","public/studio-tone.wav",
                 *[f"studio-preview-{n}.png" for n in range(1,4)]):
        p = root/name
        if p.is_symlink() or (hasattr(p,"is_junction") and p.is_junction()):
            raise RuntimeError("외부 연결 경로를 피해서 새 폴더를 사용하세요. "+name)
    missing = versions(root)
    node, npm = tools["node"], tools["npm"]
    cli = root/"node_modules/@remotion/cli/remotion-cli.js"
    chrome = browser(root)
    if args.standalone:
        for name, path in external_tools(root).items():
            print("독립형",name,path or "추가 설치 필요")
    if not fonts:
        print("한글 표시를 확인할 수 없습니다. Windows 맑은 고딕 또는 macOS Apple SD Gothic Neo를 확인하세요.")
        return 2
    if missing:
        print("설치 필요 ·",", ".join(missing))
    else:
        print("프로젝트 패키지 확인 ·",", ".join(DEPS))
    if not chrome:
        print("준비 필요 · 렌더링 브라우저")
    if missing or not manifest.exists():
        if not args.approve:
            optional(root,args,False)
            print("프로젝트 설치 후 내장 FFmpeg·FFprobe를 확인합니다.")
            return 2
        root.mkdir(parents=True,exist_ok=True)
        if not manifest.exists():
            shutil.copyfile(HERE/"starter.json",manifest)
        print("설치 · 프로젝트 내부 npm 패키지")
        run([npm,"install","--no-audit","--no-fund","--include=dev","--include=optional",
             "--fetch-retries=1"],root)
        if versions(root):
            raise RuntimeError("npm 설치 후 패키지가 누락됐습니다.")
    if not cli.exists():
        raise RuntimeError("Remotion CLI 파일 누락. 새 프로젝트 폴더에서 다시 준비하세요.")
    if not chrome and args.approve:
        print("설치 · 렌더링 브라우저")
        run([node,cli,"browser","ensure"],root)
        chrome = browser(root)
        if not chrome:
            raise RuntimeError("Chrome 실행 파일을 찾지 못했습니다.")
    if chrome:
        print("브라우저 확인",chrome.name)
    kind, paths = binaries(root,node,args.standalone)
    if not paths:
        if args.standalone and args.approve:
            folder = root/".studio-media"
            folder.mkdir(exist_ok=True)
            local = folder/"package.json"
            if not local.exists():
                local.write_text('{"name":"studio-media","private":true}',encoding="utf-8")
            print("설치 · 독립형 FFmpeg와 FFprobe")
            needed = [MEDIA[name] for name, path in external_tools(root).items() if not path]
            run([npm,"install","--no-audit","--no-fund","--save-exact",*needed],folder)
            kind, paths = binaries(root,node,True)
        if not paths:
            print("FFmpeg·FFprobe 준비 필요. 독립형이 필요하면 설치 동의 후 --standalone을 추가하세요.")
    if paths:
        for path in paths:
            print(kind,run([path,"-version"],timeout=30).splitlines()[0])
            if args.standalone:
                print(path)
    extras = optional(root,args,args.approve)
    if not (paths and chrome and extras and fonts):
        return 2
    if args.prepare:
        render(root,node,cli,chrome,paths)
    else:
        print("점검 통과 · 설치 및 영상 제작은 실행하지 않았습니다.")
    return 0


if __name__ == "__main__":
    if hasattr(sys.stdout,"reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8",errors="replace",line_buffering=True)
    try:
        code = main()
        if code == 2:
            print("준비 대기 · 누락 항목을 확인하세요. 설치는 동의 후 --prepare --approve로 진행합니다.")
        sys.exit(code)
    except (OSError,RuntimeError,ValueError,subprocess.TimeoutExpired,wave.Error,EOFError) as exc:
        print("준비 중단 ·",exc)
        print("해결 방법 ·",hint(exc))
        sys.exit(1)

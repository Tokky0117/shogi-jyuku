"""Build the offline app from pinned upstream binaries and public opening books."""
from pathlib import Path
from hashlib import sha256
import subprocess
import shutil

out = Path('dist')
cache = Path('downloads')
cache.mkdir(exist_ok=True)
out.mkdir(exist_ok=True)
seven = shutil.which('7zz') or shutil.which('7z')
if not seven:
    seven = Path(subprocess.check_output(['node','-p',"require('7zip-bin').path7za"], text=True).strip())
    seven.chmod(0o755)

def fetch(url, digest):
    target = cache / url.split('/')[-1]
    if not target.exists() or sha256(target.read_bytes()).hexdigest() != digest:
        subprocess.run(['curl', '-fLsS', '--retry', '3', url, '-o', target], check=True)
    if sha256(target.read_bytes()).hexdigest() != digest:
        raise ValueError('Checksum mismatch ' + str(target))
    return target

def square(s):
    return (s[0]-49)*9+s[1]-97

def compact(source, target):
    # 64-bit position key + three slots (16-bit USI move, signed 24-bit cp).
    # 0xffff marks missing slots. Scores can exceed signed 16-bit range.
    rows = [[] for _ in range(64)]
    key = None
    def finish():
        if key is not None:
            rows[key[0] >> 2].append(key + slots.ljust(15, b'\xff'))
    proc = subprocess.Popen([seven,'x','-so',source,'*.db'],stdout=subprocess.PIPE)
    for line in proc.stdout:
        if line.startswith(b'sfen '):
            finish()
            key = sha256(b' '.join(line.split()[1:4])).digest()[:8]
            slots = b''
        elif key and len(slots) < 15 and line[:1] in b'123456789PLNSGBR':
            move, _, score, *_ = line.split()
            origin = 81+b'PLNSGBR'.index(move[0]) if move[1]==42 else square(move)
            code = origin*81+square(move[2:])+(8192 if move.endswith(b'+') else 0)
            slots += code.to_bytes(2,'big') + int(score).to_bytes(3,'big',signed=True)
    finish()
    if proc.wait() or sum(map(len,rows)) != 2252118:
        raise RuntimeError(source)
    for number, group in enumerate(rows):
        group.sort()
        with Path(f'{target}.{number}').open('wb') as file:
            file.writelines(group)
    print(target, sum(map(len,rows)), flush=True)

# Only the explicitly MIT-licensed opening book is included in the site.
for stale in out.glob('*.book.*'):
    if not stale.name.startswith('peta3.book.'):
        stale.unlink()
books = [
 ('peta', 'new_petabook233/new_petabook_20250505c.7z', '158a891fcb685af65a7d633541b5af57eb085422ff26372d53f6d92158031fb3')
]
for name, path, checksum in books:
    target = out / (name+'3.book')
    if not all(Path(f"{target}.{i}").exists() for i in range(64)):
        compact(fetch('https://github.com/yaneurao/YaneuraOu/releases/download/'+path,checksum),target)

base='https://raw.githubusercontent.com/NuthanNumarsh/yaneuraou-wasm-singlethread/ed791a9af1c7402703e6a8090326b09ec5dacedc/'
for item, digest, name in [
    ('wasm-build/mini/yaneuraou.mini.js','c1554353ca8291628a59af130909a0748e5599bec8caa61cb246d568dd30d554','yaneuraou.mini.js'),
    ('wasm-build/mini/yaneuraou.mini.wasm','cf2c20ccda83b8488d11d6322472b1da3d07b0a13517483e6a7cb24627a46e45','yaneuraou.mini.wasm'),
    ('LICENSE','8ceb4b9ee5adedde47b31e975c1d90c73ad27b6b165a1dcd80c7c545eb65b903','gpl.txt'),
    ('wasm-build/eval-licenses/tsuyoura11mini.txt','6a456efcc079d87bc3fd74637de7a8da3f170b0f58c707f70db9038fb45c3f85','model.txt')
]:
    shutil.copy(fetch(base+item,digest),out/name)
for f in ('mt.js','mt.wasm','mt.worker.js','mt-source.zip'):
    shutil.copy('vendor/'+f,out/f)
model=fetch('https://storage.yaneu.com/yaneuraou/TuyouraOu11mini-SFNN_ka2_4096_8_64_progress8-epoch0010-20261003.7z','bd5cd719e000ee3e8c4f158ecd7b56913655569fa73911bd95209f55bbb772ea')
subprocess.run([seven,'e','-y',model,'-odist','*.bin'],check=True)
shutil.copy('node_modules/tsshogi/LICENSE',out/'tsshogi.txt')
shutil.copytree('app',out,dirs_exist_ok=True,ignore=shutil.ignore_patterns('main.js', 'vrm-demo.js'))
subprocess.run(['node_modules/.bin/esbuild','app/main.js','--bundle','--format=esm','--outfile=dist/main.js'],check=True)
subprocess.run(["node_modules/.bin/esbuild","app/gallery.js","--bundle","--format=esm","--external:./vrm-demo.js","--outfile=dist/gallery.js"],check=True)
subprocess.run(["node_modules/.bin/esbuild","app/vrm-demo.js","--bundle","--minify","--format=esm","--outfile=dist/vrm-demo.js"],check=True)
subprocess.run(['node','icons.cjs'],check=True)
(out/'fflate.txt').unlink(missing_ok=True)
(out/'.nojekyll').touch()
files=sorted(f for f in out.rglob("*") if f.is_file())
version=sha256(b''.join(sha256(f.read_bytes()).digest() for f in files)).hexdigest()[:16]
worker=(out/'sw.js').read_text().replace('BUILD_VERSION',version)
(out/'sw.js').write_text(worker)

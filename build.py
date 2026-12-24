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
    # Each record carries the first 64 bits of SHA256(SFEN without ply)
    # and a 16-bit move. Stable sort preserves the book's preference order.
    rows = [[] for _ in range(16)]
    proc = subprocess.Popen([seven,'x','-so',source,'*.db'],stdout=subprocess.PIPE)
    for line in proc.stdout:
        if line.startswith(b'sfen '):
            key = sha256(b' '.join(line.split()[1:4])).digest()[:8]
        elif line[:1] in b'123456789PLNSGBR':
            move = line.split(None,1)[0]
            origin = 81+b'PLNSGBR'.index(move[0]) if move[1]==42 else square(move)
            code = origin*81+square(move[2:])+(8192 if move.endswith(b'+') else 0)
            rows[key[0]>>4].append(key+code.to_bytes(2,'big'))
    if proc.wait() or not all(rows):
        raise RuntimeError(source)
    for number, group in enumerate(rows):
        group.sort(key=lambda r:r[:8])
        with Path(f'{target}.{number}').open('wb') as file:
            file.writelines(group)
    print(target, sum(map(len,rows)), flush=True)

books = [
 ('standard','v4.73_book/standard_book.zip','9eb11fa7495fddd5c24522ec40faac7896a92a4ba274a8baf1f951f318e54575'),
 ('large','v4.73_book/yaneura_book1_V101.zip','9c3a72777326ce6172d02dcd9fcba0d69be629f758f5da3b6f275cee5c826996'),
 ('true','v4.73_book/yaneura_book3.zip','b613e1b59801f5e8f43096cb2498d30360464932365ee4d34346b63c8698e0e0'),
 ('100','BOOK-100T-Shock/100T-shock-book.zip','405ae4bb7d3c721005ced66a4afb3696403414bce4b84b2d6f2514f88374f220'),
 ('700','BOOK-700T-Shock/700T-shock-book.zip','0d14943c5e960fad35d554bea6700edcbd929e9cdb5fa048dc6c472a89cb90c3'),
 ('peta','new_petabook233/new_petabook_20250505c.7z','158a891fcb685af65a7d633541b5af57eb085422ff26372d53f6d92158031fb3')
]
for name, path, checksum in books:
    target = out / (name+'.book')
    if not all(Path(f"{target}.{i}").exists() for i in range(16)):
        compact(fetch('https://github.com/yaneurao/YaneuraOu/releases/download/'+path,checksum),target)

base='https://raw.githubusercontent.com/NuthanNumarsh/yaneuraou-wasm-singlethread/ed791a9af1c7402703e6a8090326b09ec5dacedc/'
for item, digest, name in [
    ('wasm-build/mini/yaneuraou.mini.js','c1554353ca8291628a59af130909a0748e5599bec8caa61cb246d568dd30d554','yaneuraou.mini.js'),
    ('wasm-build/mini/yaneuraou.mini.wasm','cf2c20ccda83b8488d11d6322472b1da3d07b0a13517483e6a7cb24627a46e45','yaneuraou.mini.wasm'),
    ('LICENSE','8ceb4b9ee5adedde47b31e975c1d90c73ad27b6b165a1dcd80c7c545eb65b903','gpl.txt'),
    ('wasm-build/eval-licenses/tsuyoura11mini.txt','6a456efcc079d87bc3fd74637de7a8da3f170b0f58c707f70db9038fb45c3f85','model.txt')
]:
    shutil.copy(fetch(base+item,digest),out/name)
model=fetch('https://storage.yaneu.com/yaneuraou/TuyouraOu11mini-SFNN_ka2_4096_8_64_progress8-epoch0010-20261003.7z','bd5cd719e000ee3e8c4f158ecd7b56913655569fa73911bd95209f55bbb772ea')
subprocess.run([seven,'e','-y',model,'-odist','*.bin'],check=True)
shutil.copy('node_modules/tsshogi/LICENSE',out/'tsshogi.txt')
shutil.copytree('app',out,dirs_exist_ok=True,ignore=shutil.ignore_patterns('main.js'))
subprocess.run(['node_modules/.bin/esbuild','app/main.js','--bundle','--format=esm','--outfile=dist/main.js'],check=True)
subprocess.run(['node','icons.cjs'],check=True)
files=sorted(f for f in out.iterdir() if f.is_file())
version=sha256(b''.join(sha256(f.read_bytes()).digest() for f in files)).hexdigest()[:16]
worker=(out/'sw.js').read_text().replace('BUILD_VERSION',version)
(out/'sw.js').write_text(worker)

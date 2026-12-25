from pathlib import Path
from zipfile import ZipFile
import hashlib
out=Path('output')
out.mkdir(exist_ok=True)
dest=out/'suishiji.zip'
tmp=dest.with_suffix('.tmp')
entries={}
for line in Path('release.sha256').read_text().splitlines():
    h,n=line.split('  ')
    if n.endswith('.html') and n!='index.html':
        continue
    entries[n]=h
with ZipFile(tmp,'w') as book:
    for n in entries:
        book.write(Path('public')/n,n)
with ZipFile(tmp) as book:
    if book.testzip() or any(hashlib.sha256(book.read(n)).hexdigest()!=h for n,h in entries.items()):
        raise ValueError('Invalid offline archive')
tmp.replace(dest)
print(dest)

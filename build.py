from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent
with ZipFile(root / 'cuotas-ia@local.shell-extension.zip', 'w', ZIP_DEFLATED) as archive:
    for name in ('metadata.json', 'extension.js', 'read.py', 'LICENSE'):
        archive.write(root / name, name)

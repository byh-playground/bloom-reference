"""Build a self-contained BLOOM style lab from pinned, integrity-checked inputs."""
import base64
import gzip
import hashlib
from io import BytesIO
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parent
KIT = 'https://cdn.jsdelivr.net/gh/byh-playground/bloom-gamekit@7dc687eaf0fbc629f1acebb730ea8b4d4f9cb48f/'
ESBUILD_VERSION = '0.28.2'
DEPS = {
    'input.js': (KIT + 'input.js', '984e457702884567e001bc5380ef2dbf6b5803bce851e76136abfc1af08b6f5a'),
    'simloop.js': (KIT + 'simloop.js', '3406ead823b166fa5f2ad8e1e1d8690d893990cc1321872901daa2e9284cea66'),
    'three-kit.js': (KIT + 'three-kit.js', 'ba9f09f2c22c31a4425611b71653f157a7408b2caf1c21a24eaf346014f4a2e4'),
    'three.module.js': (
        'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',
        '76dea8151bc9352aef3528b4262e249b2604f62543828328db978d060d61a495',
    ),
}


def dependency(name, url, expected):
    local = os.environ.get('STYLE_LAB_VENDOR')
    if local:
        data = (Path(local) / name).read_bytes()
    else:
        data = subprocess.check_output(['curl', '-fsSL', '--max-time', '25', url])
    if hashlib.sha256(data).hexdigest() != expected:
        raise ValueError(f'Unexpected digest for {name}')
    return data


def main():
    override = os.environ.get('ESBUILD')
    command = [str(Path(override).resolve())] if override else [
        shutil.which('npx') or 'npx', '--yes', f'esbuild@{ESBUILD_VERSION}',
    ]
    version = subprocess.check_output([*command, '--version'], text=True).strip()
    if version != ESBUILD_VERSION:
        raise ValueError(f'esbuild {ESBUILD_VERSION} required, got {version}')
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp)
        (work / 'vendor').mkdir()
        for name, (url, sha) in DEPS.items():
            (work / 'vendor' / name).write_bytes(dependency(name, url, sha))
        shutil.copy2(ROOT / 'lab.js', work / 'lab.js')
        (work / 'art').mkdir()
        for name in ('petal-art.js', 'battle-art.js'):
            shutil.copy2(ROOT / 'art' / name, work / 'art' / name)
        subprocess.run([
            *command, 'lab.js', '--bundle', '--minify', '--format=iife', '--outfile=runtime.js',
        ], cwd=work, check=True)
        # Use GzipFile's stable header (no filename or timestamp).
        stream = BytesIO()
        with gzip.GzipFile(filename='', mode='wb', fileobj=stream, mtime=0) as packed:
            packed.write((work / 'runtime.js').read_bytes())
    template = (ROOT / 'template.html').read_text(encoding='utf-8')
    marker = '__STYLE_LAB_GZIP__'
    if template.count(marker) != 1:
        raise ValueError('Expected one packed script marker')
    base64_data = base64.b64encode(stream.getvalue()).decode('ascii')
    (ROOT.parent / 'bloom-style-lab.html').write_text(
        template.replace(marker, base64_data), encoding='utf-8', newline='\n',
    )


if __name__ == '__main__':
    main()

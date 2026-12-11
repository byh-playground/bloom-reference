"""Build a portable demo from the two authored source files using Python 3."""
from base64 import b64encode
from pathlib import Path

root = Path(__file__).resolve().parent
template = (root / 'template.html').read_text(encoding='utf-8')
scene = (root / 'scene.js').read_text(encoding='utf-8').rstrip()
art_marker = '/* ART_ATLAS */'
assert scene.count(art_marker) == 1
atlas = b64encode((root / 'art-atlas.png').read_bytes()).decode('ascii')
scene = scene.replace(art_marker, 'data:image/png;base64,' + atlas)
marker = '/* INLINE_SCENE */'
assert template.count(marker) == 1 and '</script' not in scene.lower()
(root.parent / 'hd2d-pipeline.html').write_text(template.replace(marker, scene), encoding='utf-8', newline='\n')

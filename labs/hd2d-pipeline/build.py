"""Build a portable demo from the two authored source files using Python 3."""
from pathlib import Path

root = Path(__file__).resolve().parent
template = (root / 'template.html').read_text(encoding='utf-8')
scene = (root / 'scene.js').read_text(encoding='utf-8').rstrip()
marker = '/* INLINE_SCENE */'
assert template.count(marker) == 1 and '</script' not in scene.lower()
(root.parent / 'hd2d-pipeline.html').write_text(template.replace(marker, scene), encoding='utf-8', newline='\n')

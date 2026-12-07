#!/usr/bin/env python3
"""Manually convert a real 60 FPS gameplay MP4 into a small looping README GIF."""
import argparse
import json
import shutil
import subprocess
import sys
import tempfile
from fractions import Fraction
from pathlib import Path

TARGET_BYTES = 5_000_000
MAX_BYTES = 10_000_000


def probe(path):
    raw = subprocess.check_output([
        'ffprobe', '-v', 'error', '-select_streams', 'v:0',
        '-show_entries', 'stream=width,height,avg_frame_rate,nb_frames:format=duration',
        '-of', 'json', str(path),
    ], text=True)
    return json.loads(raw)


def convert(source, dest, width, fps, colors, bayer, start, duration):
    filters = (
        f'fps={fps},scale={width}:-1:flags=lanczos,split[a][b];'
        f'[a]palettegen=max_colors={colors}:stats_mode=diff[p];'
        f'[b][p]paletteuse=dither=bayer:bayer_scale={bayer}:diff_mode=rectangle'
    )
    cmd = ['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y',
           '-threads', '2', '-filter_complex_threads', '2']
    if start:
        cmd += ['-ss', str(start)]
    if duration is not None:
        cmd += ['-t', str(duration)]
    cmd += ['-i', str(source), '-filter_complex', filters, '-loop', '0',
            '-gifflags', '+offsetting+transdiff', str(dest)]
    subprocess.run(cmd, check=True)
    return dest.stat().st_size


def candidates(width, fps, colors, auto):
    yield width, fps, colors
    if not auto:
        return
    # Reduce palette and resolution before dropping to 15 FPS. Never upscale.
    for factor in (1, 0.9, 0.8, 0.7):
        w = max(160, int(width * factor) // 2 * 2)
        yield min(width, w), fps, min(colors, 80)
    if fps == 20:
        for factor in (0.8, 0.7, 0.6):
            w = max(160, int(width * factor) // 2 * 2)
            yield min(width, w), 15, min(colors, 80)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('input', type=Path, help='Source MP4 (capture at 60 FPS)')
    parser.add_argument('output', type=Path, help='Output GIF, e.g. docs/media/gameplay.gif')
    parser.add_argument('--width', type=int, default=640)
    parser.add_argument('--fps', type=int, choices=(15, 20), default=20)
    parser.add_argument('--colors', type=int, default=96)
    parser.add_argument('--bayer-scale', type=int, choices=range(6), default=5)
    parser.add_argument('--start', type=float, default=0)
    parser.add_argument('--duration', type=float, help='Optional clip length in seconds')
    parser.add_argument('--auto', action='store_true', help='Try smaller profiles to fit 5 MB')
    args = parser.parse_args()
    if not args.input.is_file() or args.input.suffix.lower() != '.mp4':
        parser.error('input must be an existing MP4')
    if args.output.suffix.lower() != '.gif':
        parser.error('output must end in .gif')
    if args.width < 160 or not 4 <= args.colors <= 256:
        parser.error('width >= 160 and 4 <= colors <= 256 are required')
    if args.start < 0 or (args.duration is not None and args.duration <= 0):
        parser.error('start must be >= 0 and duration > 0')
    for tool in ('ffmpeg', 'ffprobe'):
        if not shutil.which(tool):
            parser.error(f'{tool} must be installed and available on PATH')
    info = probe(args.input)['streams'][0]
    source_fps = float(Fraction(info['avg_frame_rate']))
    if source_fps < 59:
        parser.error(f'input is {source_fps:.2f} FPS; capture a real 60 FPS source first')
    width = min(args.width, info['width'])
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=args.output.parent) as temp:
        best = None
        seen = set()
        for profile in candidates(width, args.fps, args.colors, args.auto):
            if profile in seen:
                continue
            seen.add(profile)
            path = Path(temp) / f'{len(seen)}.gif'
            w, fps, colors = profile
            size = convert(args.input, path, w, fps, colors, args.bayer_scale,
                           args.start, args.duration)
            print(f'{w}px / {fps} FPS / {colors} colors: {size / 1e6:.3f} MB', flush=True)
            candidate = (size, path, profile)
            if best is None or size < best[0]:
                best = candidate
            if size <= TARGET_BYTES:
                best = candidate
                break
        size, path, profile = best
        if size > MAX_BYTES:
            parser.exit(2, 'ERROR: exceeds 10 MB; shorten clip or reduce width/colors. Existing output unchanged.\n')
        if size > TARGET_BYTES:
            print('WARNING: exceeds the 5 MB target (within 10 MB); report size before committing.', file=sys.stderr)
        result = probe(path)
        stream = result['streams'][0]
        path.replace(args.output)
        print(f'{args.output}: {stream["width"]}x{stream["height"]}, '
              f'{profile[1]} FPS requested, {size:,} bytes, '
              f'{result["format"]["duration"]} seconds')


if __name__ == '__main__':
    main()

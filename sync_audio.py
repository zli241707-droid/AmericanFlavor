"""Check local audio or import missing tracks from a mounted project or audio directory."""
import argparse
import hashlib
import json
from pathlib import Path
import re

AUDIO = Path(__file__).resolve().parent / 'Source/BuildTools/audio'


def sync(source=None, target=AUDIO):
    manifest = json.loads((target/'audio.json').read_text(encoding='utf8'))
    if not manifest or any(not re.fullmatch('[a-z0-9_]+', key) for key in manifest):
        raise ValueError('Invalid cue list')
    if source and (source/'Source/BuildTools/audio').is_dir():
        source = source/'Source/BuildTools/audio'
    errors = []
    pending = {}
    for cue, spec in manifest.items():
        dest = target/(cue+'.ogg')
        path = dest if dest.exists() or dest.is_symlink() or source is None else source/dest.name
        if path.is_symlink() or not path.is_file():
            errors.append('missing or unsafe: '+dest.name)
            continue
        data = path.read_bytes()
        if not data.startswith(b'OggS') or hashlib.sha256(data).hexdigest() != spec['sha256']:
            errors.append('hash or format mismatch: '+str(path))
        elif path != dest:
            pending[dest] = data
    if errors:
        raise ValueError('\n'.join(errors))
    for dest, data in pending.items():
        with dest.open('xb') as out:
            out.write(data)
    if pending:
        sync(None, target)
    return len(manifest), len(pending)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--from-dir', type=Path)
    try:
        print('Verified %d tracks, imported %d' % sync(parser.parse_args().from_dir))
    except (OSError, ValueError) as exc:
        raise SystemExit(str(exc))

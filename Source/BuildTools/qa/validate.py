"""Validate a disposable copy using the official Minecraft 1.20.1 WorldLoader."""
import hashlib
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import zipfile

HERE = Path(__file__).resolve().parent


def validate(server, world, dinner=False, smoke=False, journey=False, pier=False):
    if hashlib.sha1(server.read_bytes()).hexdigest() != '84194a2f286ef7c14ed7ce0090dba59902951553':
        raise ValueError('Expected Mojang vanilla server 1.20.1')
    with tempfile.TemporaryDirectory(dir=world.parent) as tmp:
        work = Path(tmp).resolve()
        shutil.copytree(world, work / 'Reel56')
        (work / 'lib').mkdir()
        with zipfile.ZipFile(server) as bundle:
            for entry in bundle.namelist():
                if entry.startswith(('META-INF/libraries/', 'META-INF/versions/')) and entry.endswith('.jar'):
                    with bundle.open(entry) as src, (work / 'lib' / Path(entry).name).open('xb') as dst:
                        shutil.copyfileobj(src, dst)
        cp = os.pathsep.join(['.', 'lib/*'])
        subprocess.run(['javac', '--release', '17', '-encoding', 'UTF-8', '-cp', cp,
                        '-d', '.', *[str(HERE / name) for name in ('Parse.java','Smoke.java','Dinner.java','Coldstore.java')]], cwd=work, check=True)
        subprocess.run(['java', '-Xmx2G', '-cp', cp, 'qa.Parse', 'Reel56'],
                       cwd=work, check=True, timeout=180)
        if dinner or smoke or journey or pier:
            for mode in ('solo', 'duo'):
                shutil.copytree(world, work / mode)
                subprocess.run(['java', '-Xmx2G', '-Daf.pier=' + str(pier).lower(), '-Daf.journey=' + str(journey).lower(), '-Daf.dinner=' + str(dinner).lower(), '-cp', cp,
                                'qa.Smoke', mode, mode], cwd=work, check=True, timeout=180)


if __name__ == '__main__':
    validate(Path(sys.argv[1]), HERE.parent / 'build' / 'AmericanFlavor', '--dinner' in sys.argv[2:], '--smoke' in sys.argv[2:], '--journey' in sys.argv[2:], '--pier' in sys.argv[2:])

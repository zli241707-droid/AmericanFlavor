"""American Flavor 6 development builds. Never update a played save."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import platform
import shutil
import subprocess
import sys
import tempfile
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / 'Source' / 'BuildTools'
VERSION = '6.0.0-internal.10'
SAVE = 'Reel60-Definitive'
NAME = '美国风味 · 爱只在300ms后作数 ' + VERSION


def archive(path, folders, files=None):
    path.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(path, 'x', ZIP_DEFLATED) as z:
        for prefix, base in folders.items():
            for file in sorted(base.rglob('*')):
                if file.is_file():
                    z.write(file, prefix + file.relative_to(base).as_posix())
        for key, value in (files or {}).items():
            if isinstance(value, Path):
                z.write(value, key)
            else:
                z.writestr(key, json.dumps(value, ensure_ascii=False) if isinstance(value, dict) else value)
    with ZipFile(path) as z:
        if z.testzip():
            raise ValueError(path)


def clients(dest, world, mod):
    client = dest / 'Client'
    game = '1.20.1'
    forge = '47.4.29'
    folders = {'overrides/saves/' + SAVE + '/': world}
    mods = {'overrides/mods/' + mod.name: mod}
    manifest = dict(minecraft=dict(version=game, modLoaders=[dict(id='forge-'+forge, primary=True)]),
                    manifestType='minecraftModpack', manifestVersion=1, name=NAME,
                    author='American Flavor', version=VERSION, files=[], overrides='overrides')
    pack = dict(name=NAME, version=VERSION, addons=[dict(id='game',version=game),
                dict(id='forge',version=forge)], files=[])
    archive(client/'AmericanFlavor-PCL.zip', folders, {
        **mods, 'manifest.json':manifest, 'mcbbs.packmeta':pack,
        'overrides/PCL/Setup.ini':'VersionArgumentIndie:1\r\nVersionArgumentIndieV2:True\r\n'})
    archive(client/'AmericanFlavor.mrpack', folders, {**mods, 'modrinth.index.json':
        dict(formatVersion=1,game='minecraft',versionId=VERSION,name=NAME,summary=NAME,
             files=[],dependencies=dict(minecraft=game,forge=forge))})
    archive(client/'AmericanFlavor-macOS.zip', {'saves/'+SAVE+'/':world}, {'mods/'+mod.name:mod})
    shutil.copyfile(world/'resources.zip',client/'Harbor.zip')
    # Supply the verified vanilla JAR separately. Never distribute it or accept the EULA.
    props = ('level-name='+SAVE+'\ngamemode=adventure\nforce-gamemode=true\nonline-mode=true\n'
             'white-list=true\nenforce-whitelist=true\nspawn-protection=0\nmax-players=8\npvp=false\n')
    scripts = {'StartServer.sh':'#!/bin/sh\nset -eu\ncd "$(dirname "$0")"\ntest -f '+SAVE+'/level.dat\nexec java -Xmx3G -jar server.jar nogui\n',
               'StartServer.bat':'@echo off\r\ncd /d "%~dp0"\r\nif not exist '+SAVE+'\\level.dat exit /b 1\r\njava -Xmx3G -jar server.jar nogui\r\n'}
    archive(dest/'Server/ServerPack.zip', {SAVE+'/':world},
            {**scripts,'server.properties':props,'Harbor.zip':world/'resources.zip'})
    for name, data in scripts.items():
        (dest/'Server'/name).write_bytes(data.encode())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--server', required=True, type=Path)
    parser.add_argument('--deps', type=Path, help='Compile Pocket with Forge client libraries')
    parser.add_argument('--full', action='store_true')
    args = parser.parse_args()
    if (args.full or args.deps) and not (args.deps and os.getenv('JAVA_HOME')):
        parser.error('--full requires --deps and JAVA_HOME')
    if args.full:
        from sync_audio import sync
        try:
            sync()
        except (ValueError, OSError) as exc:
            sys.exit(str(exc))
    print(platform.system(), platform.machine(), VERSION, flush=True)
    output = ROOT / 'outputs'
    output.mkdir(exist_ok=True)
    target = output / ('AmericanFlavor-'+VERSION+('-full' if args.full else '-client-dev' if args.deps else '-world'))
    if target.exists():
        sys.exit('Output exists, preserve or move it first: '+str(target))
    with tempfile.TemporaryDirectory(dir=output) as tmp:
        work = Path(tmp)/'tools'
        dest = Path(tmp)/'package'
        for pattern in ('*.cjs','*.java','mods.toml','compile-mac.py','qa/*.java','qa/validate.py','audio/audio.json'):
            for path in SOURCE.glob(pattern):
                copy = work/path.relative_to(SOURCE)
                copy.parent.mkdir(parents=True,exist_ok=True)
                shutil.copyfile(path,copy)
        if args.deps:
            (work/'cast').mkdir()
            for key in ('wan','xiao','jiale','okie'):
                name = key+'.png'
                shutil.copyfile(ROOT/'Source/Assets/Cast'/name,work/'cast'/name)
        if args.full:
            for cue in json.loads((work/'audio/audio.json').read_text(encoding='utf8')):
                file = SOURCE/'audio'/(cue+'.ogg')
                shutil.copyfile(file,work/'audio'/file.name)
        (work/'menu-save.txt').write_text(SAVE, encoding='ascii')
        if args.deps:
            subprocess.run([sys.executable,'compile-mac.py','--jdk',os.environ['JAVA_HOME'],
                            '--deps',str(args.deps.resolve())],cwd=work,check=True)
        subprocess.run(['node','build.cjs']+([] if args.full else ['--world-only']),
                       env=dict(os.environ, AF_LEVEL_NAME=NAME),cwd=work,check=True)
        for mode in ('--smoke','--dinner','--pier'):
            run = subprocess.run([sys.executable,'-B','qa/validate.py',str(args.server.resolve()),mode],
                                 cwd=work,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
            log = run.stdout.decode('utf8',errors='replace')
            expected = (['Integration path PASS: solo','Integration path PASS: two embedded players']
                        if mode=='--smoke' else ['COLDSTORE PASS solo','COLDSTORE PASS duo'] if mode=='--pier' else ['DINNER PASS solo','DINNER PASS duo','RADIO PASS solo','RADIO PASS duo'])
            if run.returncode or '/ERROR]' in log or not all(marker in log for marker in expected):
                print(log)
                sys.exit('Validation failed '+mode)
            print('\n'.join(line for line in log.splitlines() if ' PASS' in line or 'Parsed functions' in line))
        build = work/'build'
        world = build/'AmericanFlavor'
        if (world/'session.lock').exists() or not (world/'level.dat').is_file():
            raise ValueError('Invalid save')
        archive(dest/'World/AmericanFlavor-World.zip',{SAVE+'/':world})
        archive(dest/'Source/Scripts/af.zip',{'':world/'datapacks/af'})
        for item in ('WorldMap.png','Locations.json'):
            shutil.copyfile(build/item,dest/'World'/item)
        if args.deps:
            mod = build/'afpocket-6.0.0.jar'
            with ZipFile(mod) as jar:
                for key in ('af/pocket/Pocket.class','af/pocket/Stage.class','af/pocket/HarborMenu.class','af/pocket/menu-save.txt','META-INF/mods.toml','pack.mcmeta'):
                    jar.getinfo(key)
            archive(dest/'Client/Pocket-Forge.zip',{}, {'mods/'+mod.name:mod})
        if args.full:
            clients(dest,world,mod)
            from verify_pack import verify
            verify(dest, SAVE, VERSION, json.loads((work/'audio/audio.json').read_text(encoding='utf8')))
        (dest/'README.txt').write_text(NAME+'\n'+
            ('Forge 47.4.29 · Java 17 · 服务器需另备原版 1.20.1 server.jar 并自行阅读 EULA。' if args.full else
             ('含开发模组。将 Client/Pocket-Forge.zip 解压到全新 Forge 47.4.29 实例，保留唯一 afpocket。' if args.deps else '仅世界开发包。使用独立的 5.6.0 实例。')+
             '启用原 Harbor.zip，将 World 下的 ZIP 解压至 saves，保留 '+SAVE+' 目录。不要覆盖旧存档。'),
             encoding='utf8')
        sums = [hashlib.sha256(p.read_bytes()).hexdigest()+'  '+p.relative_to(dest).as_posix()
                for p in sorted(dest.rglob('*')) if p.is_file()]
        (dest/'SHA256.txt').write_text('\n'.join(sums)+'\n',encoding='utf8')
        dest.rename(target)
    print(target)


if __name__ == '__main__':
    try:
        main()
    except subprocess.CalledProcessError as exc:
        sys.exit(exc.returncode)

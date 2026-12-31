"""Verify nested distributables without extracting a played save or starting a client."""
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path, PurePosixPath
from zipfile import ZipFile


def require(ok, label):
    if not ok:
        raise ValueError('Package check failed: '+label)


def safe(z):
    names = z.namelist()
    require(len(names) == len(set(names)), 'duplicate entries')
    for name in names:
        path = PurePosixPath(name)
        require(not path.is_absolute() and '..' not in path.parts and not set('\\:') & set(name)
                and path.name not in ('session.lock','server.jar','eula.txt')
                and not {'playerdata','stats','advancements'} & set(path.parts[:2]), name)
    require(z.testzip() is None, 'CRC')


def verify_radio(world, save, audio):
    def function(name):
        return world.read(save+'/datapacks/af/data/af/functions/'+name+'.mcfunction').decode()
    panel = function('music/menu').splitlines()[0].split('run function af:')[-1]
    packet = json.loads(function(panel).splitlines()[0].split(' set value ')[1])
    buttons = packet['buttons']
    actions = [item['id'] for item in buttons]
    require(len(actions) == len(set(actions)) == len(audio)+2, 'radio button count')
    routes = function('pick').splitlines()
    for index, cue in enumerate(audio):
        trigger = actions[index]
        require(trigger > 0 and buttons[index]['name'], cue+' click')
        matches = [line for line in routes if 'af_pick matches '+str(trigger)+' ' in line]
        require(len(matches)==1 and 'unless score #q af matches 24' in matches[0], cue+' route')
        path = matches[0].split('run function af:')[-1]
        body = function(path)
        require('playsound af:'+cue+' record @s ' in body and
                'function af:music/start/'+cue in body and 'tag @s add af_battle_audio' not in body,
                cue+' playback')
    require(actions[-2:] == [82,83], 'radio controls')
    print('RADIO MENU PASS',len(audio),'tracks')


def verify(root, save, version, audio):
    client = root/'Client'
    harbor = (client/'Harbor.zip').read_bytes()
    with ZipFile(BytesIO(harbor)) as pack:
        safe(pack)
        sounds = json.loads(pack.read('assets/af/sounds.json'))
        require(set(sounds)==set(audio), 'sound events')
        for cue, spec in audio.items():
            require(sounds[cue]['sounds'][0]['name']=='af:'+cue, cue+' mapping')
            data = pack.read('assets/af/sounds/'+cue+'.ogg')
            require(data.startswith(b'OggS') and sha256(data).hexdigest()==spec['sha256'],cue)
    with ZipFile(client/'Pocket-Forge.zip') as pocket:
        safe(pocket)
        mod = 'mods/afpocket-5.6.0.jar'
        jar = pocket.read(mod)
    with ZipFile(root/'World/AmericanFlavor-World.zip') as world:
        safe(world)
        verify_radio(world, save, audio)
        require(all(n.startswith(save+'/') for n in world.namelist()),'world directory')
        files = {n:sha256(world.read(n)).digest() for n in world.namelist()}
        require(save+'/level.dat' in files and files[save+'/resources.zip']==sha256(harbor).digest(),'world resources')
    for path, prefix in [('Client/AmericanFlavor-PCL.zip','overrides/'),
                         ('Client/AmericanFlavor.mrpack','overrides/'),
                         ('Client/AmericanFlavor-macOS.zip',''),('Server/ServerPack.zip','')]:
        with ZipFile(root/path) as z:
            safe(z)
            if path.startswith('Server'):
                require(('level-name='+save) in z.read('server.properties').decode().splitlines(),'server world')
                require(z.read('Harbor.zip')==harbor,'server pack')
                for name in ('StartServer.sh','StartServer.bat'):
                    require(z.read(name)==(root/'Server'/name).read_bytes(),name)
                folder = ''
            else:
                require(z.read(prefix+mod)==jar,path+' mod')
                folder = prefix+'saves/'
            if path.endswith('PCL.zip'):
                meta = json.loads(z.read('manifest.json'))
                alt = json.loads(z.read('mcbbs.packmeta'))
                require(meta['version']==alt['version']==version and meta['overrides']=='overrides'
                        and meta['minecraft']=={'version':'1.20.1','modLoaders':[{'id':'forge-47.4.29','primary':True}]}
                        and {a['id']:a['version'] for a in alt['addons']}=={'game':'1.20.1','forge':'47.4.29'},'PCL')
                require(b'VersionArgumentIndieV2:True' in z.read('overrides/PCL/Setup.ini'),'PCL isolation')
            if path.endswith('mrpack'):
                index = json.loads(z.read('modrinth.index.json'))
                require(index['versionId']==version and index['dependencies']=={'minecraft':'1.20.1','forge':'47.4.29'},'Modrinth')
            for name, digest in files.items():
                require(sha256(z.read(folder+name)).digest()==digest,path+' '+name)
            print('PACKAGE PASS',path,len(files),'world files',len(audio),'tracks')


if __name__ == '__main__':
    import sys
    from build import SAVE, VERSION, SOURCE
    verify(Path(sys.argv[1]), SAVE, VERSION, json.loads((SOURCE/'audio/audio.json').read_text(encoding='utf8')))

"""Verify nested distributables without extracting a played save or starting a client."""
from hashlib import sha256
from io import BytesIO
import json
import re
from pathlib import Path, PurePosixPath
from zipfile import ZipFile


def require(ok, label):
    if not ok:
        raise ValueError('Package check failed: '+label)


def safe(z):
    names = z.namelist()
    require(len(names) == len({n.rstrip('/').casefold() for n in names}), 'case-insensitive duplicate entries')
    for name in names:
        path = PurePosixPath(name)
        require(not path.is_absolute() and '..' not in path.parts and not set('\\:') & set(name)
                and path.name not in ('session.lock','server.jar','eula.txt')
                and not any(part.lower() in {'playerdata','stats','advancements','screenshots',
                    'launcher_accounts.json','accounts.json','servers.dat','usercache.json','options.txt'}
                    for part in path.parts)
                and path.suffix.lower() not in {'.jpg','.jpeg'}, name)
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


def verify_cast(ui):
    root = Path(__file__).resolve().parent/'Source/Assets/Cast'
    keys = ['wan','xiao','jiale','okie']
    names = {'assets/afpocket/textures/cast/'+key+'.png' for key in keys}
    require({n for n in ui.namelist() if '/textures/cast/' in n and not n.endswith('/')} == names, 'cast atlas scope')
    require(not any(n.lower().endswith(('.jpg','.jpeg')) for n in ui.namelist()), 'unprocessed photo')
    for name in names:
        sheet = ui.read(name)
        require(sheet==(root/name.split('/')[-1]).read_bytes() and
                sheet[:8]==bytes.fromhex('89504e470d0a1a0a') and
                sheet[16:24]==bytes.fromhex('0000020000000100'), 'head material '+name)
    for name in ('Cast','CastHeads','CastHeads$Head','Griddle','Keepsake'):
        require(ui.read('af/pocket/'+name+'.class').startswith(bytes.fromhex('cafebabe')),name)


def verify_admission(fn):
    def packet(name):
        route = next(line.split('function af:')[-1] for line in fn(name).splitlines() if 'function af:panel/item' in line)
        return json.loads(fn(route).splitlines()[0].split(' set value ',1)[1])
    choices = ['浙江音乐学院','星海艺术学院','国美艺术学院','下一页']
    for name in ('use/2','apply/1180','apply/1181','apply/1182','apply/1183'):
        page = packet(name)
        expected = list(enumerate(['天津职业学院','上一页'],1184)) if name=='apply/1183' else list(enumerate(choices,1180))
        require([(item['id'],item['name']) for item in page['buttons']]==expected, 'school page '+name)
        require('af:step/' not in fn(name),'premature admission '+name)
    for i,reason in enumerate(['差几分','名额让给好兄弟','一考排名没达标']):
        require(reason in packet('apply/'+str(1180+i))['body'],'school reason '+reason)
    for i in range(1180,1186):
        routes = [l for l in fn('pick').splitlines() if 'af_pick matches '+str(i)+' ' in l]
        page = 1 if i<=1183 else 2
        require(len(routes)==1 and all(s in routes[0] for s in ('#q af matches 2 ','#night af matches 0 ',
            '@s af_apply matches '+str(page)+' ','distance=..6]', 'af:apply/'+str(i))), 'school guard '+str(i))
    require('af:use/2' in fn('apply/1185') and 'af:step/3' in fn('apply/1184') and
            '天津职业学院录取' in packet('apply/1184')['body'],'school confirmation')
    for name in ('east/fight','pier/start','cargo/unseal'):
        require('as @a[tag=!af_quiet] at @s run function af:music/boss' in fn(name),'battle cue '+name)
    require(fn('pier/start').index('af:pier/kit') < fn('pier/start').index('af:music/boss'),'play after transport')
    require('af_length 3752' in fn('music/start/love_me') and 'af:music/combat' in fn('live') and
            'af:music/combat' in fn('join') and 'af_battle_audio' in fn('music/boss'),'battle continuation')
    print('ADMISSION & COMBAT PASS')


def verify_oklahoma(fn):
    for tag, expected in [('seat0','wan'),('seat3','xiao'),('seat5','jiale')]:
        require(any(tag in line and 'AFRole:"'+expected+'"' in line for line in fn('cast/set').splitlines()),tag+' actor')
    require('AFRole' in fn('step/1') and 'kill @e[tag=seat5]' in fn('ending'),'empty seats')
    for key, pos in [('wan','83.5 64 12.5'),('xiao','42.5 64 12.5')]:
        require(any(line.startswith('summon villager '+pos+' ') and 'AFRole:"'+key+'"' in line
                    for line in fn('props').splitlines()), key+' anchored')
    for key, speaker in [('wan','万学斌'),('xiao','陈晓生'),('jiale','陈嘉乐')]:
        require(any(speaker in line and 'AFRole:"'+key+'"' in line
                    for line in fn('final/lastrain').splitlines()), key+' visitor')
    for i,key in enumerate(('', 'wan', '', 'jiale')):
        reel=fn('screen/reel'+str(i))
        require(('AFRole:"'+key+'"' in reel) if key else 'AFRole' not in reel,'screen roles '+str(i))
    require('俄克拉荷马州' in fn('lens/land') and 'ROUTE 66' in fn('lens/bus3'),'OK location')
    require('af_okgrill' in fn('ok/props') and 'af:ok/use' in fn('interact'),'counter entry')
    require('tag=af_host' in fn('hud') and 'facing entity @p' in fn('hud'),'turn to player')
    require('minecraft:feather' not in fn('props') and 'af_seat"' in fn('props'),'cabin title sightline')
    for i in range(1160,1173):
        action='af_pick matches '+str(i)+' '
        lines=[line for line in fn('pick').splitlines() if action in line]
        require(len(lines)==1 and (i<1162 or i==1169 or ('af_grill' in lines[0] and 'distance=..3.9' in lines[0])),action)
    print('CAST PASS four UV sheets, actor records, nicknames, Oklahoma counter')

def verify_dialogue(world, save):
    prefix = save+'/datapacks/af/data/af/functions/'
    packets = []
    props = world.read(prefix+'props.mcfunction').decode()
    refresh = world.read(prefix+'labels/refresh.mcfunction').decode()
    for title in ('陈晓生 · 爵士夜校', '刘长根 · 技校管理员', '325 室', '325 · 床头柜'):
        require(title in props and title in refresh, 'nameplate '+title)
    require('af:labels/refresh' in world.read(prefix+'join.mcfunction').decode(), 'refresh old labels')
    stale = re.compile(r'天津大学|南昌 →|AF 327 南昌|阿桑|档案员|值班员|327\s*室|327 · 床头柜|325\s*ms')
    for path in world.namelist():
        if not path.startswith(prefix) or not path.endswith('.mcfunction'):
            continue
        source = world.read(path).decode()
        require(not stale.search(source), 'stale name or number '+path)
        if not path.startswith(prefix+'panel/item'):
            continue
        packet = json.loads(source.splitlines()[0].split(' set value ',1)[1])
        actor, label = packet.get('speaker',''), packet.get('label','')
        require(bool(actor.strip()) != bool(label.strip()), 'ambiguous heading '+path)
        require('潮汐港' not in (actor,label) and packet['body'].strip(), 'empty card or city heading '+path)
        if actor:
            require(packet['voice']==1 and not re.match(re.escape(actor)+r'[\s：:/·]', packet['body']), 'speaker repeated '+path)
        packets.append(packet)
    for name in ('刘长根','陈晓生','万学斌','陈嘉乐'):
        cards = [p for p in packets if p.get('speaker')==name]
        require(any(p['buttons'] for p in cards) and any(not p['buttons'] for p in cards),name+' story and choice')
    require(any(p.get('speaker')=='Okie' for p in packets) and not any(p.get('speaker') in ('风味人','CZW','美国风味人') for p in packets), 'Okie alias')
    require(any(p.get('speaker')=='陈嘉乐' and p.get('context')=='七年前' and '我等你' in p['body']
                for p in packets), 'flashback speaker')
    require(any(p.get('label')=='旁白' and '刘长根在门口' in p['body'] for p in packets), 'name in narration')
    for trigger, label in [(22,'国服登录'),(30,'配电箱'),(41,'爵士夜校'),(327,'公寓门禁')]:
        group = [p for p in packets if p['buttons'] and p['buttons'][0]['id']==trigger]
        require(group and all(p.get('label')==label for p in group), label)
        if trigger==327:
            require(all('325 室' in p['buttons'][0]['name'] for p in group), 'room number vs action id')
            require(any('锁亮了' in p['body'] for p in group) and
                    any('一短，两长' in p['body'] for p in group), 'arrival vs return knock')
        if trigger==22:
            require('327 ms' in group[0]['body'], 'network latency')
    print('DIALOGUE PASS',len(packets),'panels,',sum('speaker' in p for p in packets),'attributed')


def verify(root, save, version, audio):
    client = root/'Client'
    harbor = (client/'Harbor.zip').read_bytes()
    with ZipFile(BytesIO(harbor)) as pack:
        safe(pack)
        model=json.loads(pack.read("assets/af/models/item/item_frame.json"))
        require(len(model["elements"])==5,"fridge print geometry")
        for name in ("jiale","okie"):
            require(pack.read("assets/af/textures/item/photo_"+name+".png")==
                    (Path(__file__).parent/"Source/Assets/Cast"/(name+".png")).read_bytes(),"photo sheet "+name)
            for side in ("north","south"):
                require(any(element["faces"].get(side)=={"texture":"#"+name,"uv":[4,8,8,16]}
                        for element in model["elements"]),"fridge print "+side+" "+name)
        sounds = json.loads(pack.read('assets/af/sounds.json'))
        require(set(sounds)==set(audio), 'sound events')
        for cue, spec in audio.items():
            require(sounds[cue]['sounds'][0]['name']=='af:'+cue, cue+' mapping')
            data = pack.read('assets/af/sounds/'+cue+'.ogg')
            require(data.startswith(b'OggS') and sha256(data).hexdigest()==spec['sha256'],cue)
    with ZipFile(client/'Pocket-Forge.zip') as pocket:
        safe(pocket)
        mod = 'mods/afpocket-6.0.0.jar'
        jar = pocket.read(mod)
    with ZipFile(BytesIO(jar)) as ui:
        safe(ui)
        verify_cast(ui)
        require(ui.read("af/pocket/menu-save.txt").decode("ascii")==save, "menu target")
        for name in ("HarborMenu","HarborMenu$Entry","Pocket","Pocket$Guide","Stage"):
            require(ui.read("af/pocket/"+name+".class").startswith(bytes.fromhex("cafebabe")),name)
        for name in ("diner","logo"):
            require(ui.read("assets/afpocket/textures/gui/"+name+".png").startswith(bytes.fromhex("89504e47")),"menu "+name)
        require(sha256(ui.read("assets/afpocket/sounds/theme.ogg")).hexdigest()==audio["theme"]["sha256"], "menu music")
        require("theme" in json.loads(ui.read("assets/afpocket/sounds.json")), "menu music mapping")
    with ZipFile(root/'World/AmericanFlavor-World.zip') as world:
        safe(world)
        verify_radio(world, save, audio)
        verify_dialogue(world, save)
        def fn(name):
            return world.read(save+"/datapacks/af/data/af/functions/"+name+".mcfunction").decode()
        verify_oklahoma(fn)
        verify_admission(fn)
        park = 'tag=af_prop,x=66.5,y=65.7,z=26.5,distance=..0.6] at @s run tp @s ~ ~-5 ~'
        require(park in fn('step/24') and any('#q af matches 24 ' in line and park in line for line in fn('props').splitlines()), 'station clearance on start/reload')
        for route in ('win','fail'):
            end = fn(route)
            safe_pos = end.find('tp @a[x=66.5,y=64,z=26.5,distance=..1.8]')
            restore = end.find('tag=af_prop,x=66.5,y=60.7,z=26.5,distance=..0.6] at @s run tp @s ~ ~5 ~')
            require(0 <= safe_pos < restore, 'station clearance on '+route)
        # Compare the shipped commands, since later story modules rewrite scenes.
        for i in range(5):
            cue = fn("time/5_"+str(40+i*65))
            require("title @a" not in cue and cue.count("af:panel/item")==1, "bus caption "+str(i))
        blackout = fn("option/23")
        require(blackout.count("天津职业学院旧账号异常，已切断专线。")==1 and "af:panel/item" not in blackout, "blackout duplicate")
        require("tag=!af_onDate" in fn("cross/check") and "#examStage" in fn("cross/check"),"date edge check")
        require("af_year60" in fn("restore") and "af:restore" in fn("timeout"),"exam cleanup")
        for cue in ["time/17_10","time/17_34","time/17_58","jam/start1","jam/start2","jam/start3"]:
            require(" title @a title " not in " "+fn(cue) and "#jamFrame" in fn(cue), "jam cue covers actor "+cue)
        require("ui.jamFrame" in fn("pocket/update") and "ui.jamMask" in fn("pocket/update"),"jam timing")
        require(all("af:jam/missed" in fn("jam/orig"+str(k)) and "af:play" not in fn("jam/orig"+str(k))
                    for k in (1,2,3)), "jam retry reset")
        clues=fn("east/casehint")
        require(clues.count("distance=4..48")==4,"archive near particles")
        require(clues.count("particle minecraft:end_rod")==4 and "actionbar" not in clues,"archive guidance")
        require(all("#case54 af matches 3" in l for l in fn("nav/16").splitlines()
                    if "24.5 66.7 41.5" in l or "机场站南侧" in l),"premature restaurant destination")
        require("af:panel/item" not in fn("step/13"), "power clue interrupted")
        require("unless score #old af matches 15 run function af:market/apps" in fn("phone"),"inbox fallthrough")
        require(fn("pocket/900").strip().endswith("run function af:phone"),"post-letter launcher")
        require("af:panel/item" not in fn("step/16")+fn("letter"),"night job menu collision")
        require(fn("pick").count("af_pick matches 1110 ")==1, "inbox routing")
        for k in ["option/"+str(n) for n in range(10,16)]+["apply/1184","use/3","use/12"]:
            lines=fn(k)
            require(lines.index("af:step/")<lines.index("af:panel/item"),k+" reply must survive transition")
        for event,clip in [("music/arrival","arrival"),("music/boss","love_me"),("music/theme","theme")]:
            require("playsound af:"+clip+" record" in fn(event),event)
        for k in ["pier/clean","cargo/clean","win","music/exit","step/26","enter/7"]:
            require("af:music/clear" in fn(k),k+" music cleanup")
        require("#flame af 2" in fn("parcel/open"),"north parcel")
        require("#parcel60 af 1" in fn("slip60/open"),"ticket investigation")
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
                expected = {folder+n for n in files} | {prefix+mod,'manifest.json','mcbbs.packmeta','overrides/PCL/Setup.ini'}
                require(set(z.namelist())==expected, 'unexpected PCL override')
                require(meta['manifestType']=='minecraftModpack' and meta['manifestVersion']==1
                        and meta['files']==alt['files']==[] and meta['name']==alt['name']
                        and meta['version']==alt['version']==version and meta['overrides']=='overrides'
                        and meta['minecraft']=={'version':'1.20.1','modLoaders':[{'id':'forge-47.4.29','primary':True}]}
                        and {a['id']:a['version'] for a in alt['addons']}=={'game':'1.20.1','forge':'47.4.29'},'PCL')
                require(z.read('overrides/PCL/Setup.ini').splitlines()==
                        [b'VersionArgumentIndie:1',b'VersionArgumentIndieV2:True'],'PCL isolation')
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

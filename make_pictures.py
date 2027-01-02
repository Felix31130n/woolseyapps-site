"""Store pictures for the app pages. python3 make_pictures.py : takes our own copies (folder per app below), makes small ones in src/shots, and records their heights."""
import json, pathlib, sys
from PIL import Image
R=pathlib.Path(__file__).parent/"src";S=R/"shots";S.mkdir(exist_ok=True);P=pathlib.Path("/mnt/project-files")
FROM={"markets":"store-assets/markets/pictures/ios/%s",
"invest":"store-poster/invest/ios","morse":"store-poster/morse/ios","math":"store-assets/math/ios-screens","geography":"store-poster/geography/ios",
"blackjack":"store-poster/blackjack/ios","pool":"store-poster/pool/ios","twc":"store-assets/twc-ios","footballgm":"store-poster/footballgm/ios","kingdom":"store-assets/kings-word/pictures/iphone",
"philosophy":"/root/work/pics/philosophy","business":"/root/work/pics/business","company":"/root/work/pics/company"}
PICK={"twc":["iphone-6.9-%d.png"%i for i in (1,2,3,4)],"markets":["1-cover.png","2-hold.png","4-crash.png","7-parts.png"]}
sizes=json.loads((S/"sizes.json").read_text()) if (S/"sizes.json").exists() else {}
for icon,d in FROM.items():
    d=P/d.replace("/%s","")
    names=PICK.get(icon) or [p.name for p in sorted(d.glob("*.png"))+sorted(d.glob("*.jpg"))][:4]
    for n,f in enumerate(names,1):
        if not (d/f).exists(): print("missing",d/f);continue
        im=Image.open(d/f).convert("RGB");im=im.resize((440,round(im.height*440/im.width)),Image.LANCZOS)
        o=f"{icon}-{n}.webp";im.save(S/o,"WEBP",quality=80);sizes[o]=round(im.height*360/440)
    print(icon,len(names))
(S/"sizes.json").write_text(json.dumps(sizes,indent=0))

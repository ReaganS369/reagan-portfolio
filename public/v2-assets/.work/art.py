from pathlib import Path
from PIL import Image, ImageDraw, ImageColor, ImageFont, ImageOps, ImageFilter, ImageEnhance
from scipy import ndimage
import json, math, numpy as np, functools, io, re, sys

ROOT=Path('public/v2-assets')
WORK=ROOT/'.work'
GEN=Path(r'C:\Users\reaga\.codex\generated_images\01a24619-1387-7fc1-853d-09641265bac8')
R=Image.Resampling.LANCZOS
BG='#1d1010'
INK='#f2efe7'
ORANGE='#f58a1f'
COPPER='#a65d35'
RULE='#574036'
manifest=json.loads((ROOT/'manifest.json').read_text(encoding='utf-8'))
slots=manifest['slots']
sources=Path('src/features/featured-work/data/projectsData.tsx').read_text(encoding='utf-8')
groups={}
for prefix,slug in [('AM','aeimate'),('KS','kingsummon'),('SE','sanaease'),('AD','arithmetic-destination')]:
    groups[slug]=[p for p in dict.fromkeys(re.findall(r'projectAssetUrl\("([^"]+)"\)',sources)) if p.startswith(prefix+'/') and p.endswith(('.png','.jpeg')) and not re.search(r'logo|thumbnail',p.lower())]

@functools.lru_cache(maxsize=64)
def source(path):
    return Image.open(WORK/('projects/'+path if not path.startswith('models/') else path)).convert('RGBA')

def feed(slug,index):
    return source(groups[slug][index])

@functools.lru_cache(maxsize=32)
def font(size, small=False):
    file='Cabinet/Cabinet Grotesk Variable.woff2' if small else 'Posterama2001W04/Posterama2001W04-Bold.woff2'
    f=ImageFont.truetype('public/fonts/'+file, size)
    if small: f.set_variation_by_axes([650])
    return f

def write(img, at, content, size, fill=INK, tracking=0, small=False, anchor='lt'):
    d=ImageDraw.Draw(img)
    f=font(max(10, int(size)),small)
    if tracking:
        x,y=at
        for c in content:
            d.text((x,y),c,font=f,fill=fill,anchor=anchor)
            x+=d.textlength(c,font=f)+tracking
    else:
        d.text(at,content,font=f,fill=fill,anchor=anchor)

def bottom_title(img, lines, max_w, scale=.089, x=.158, y=.83, fill=INK):
    w,h=img.size
    sz=int(h*scale)
    d=ImageDraw.Draw(img)
    while max(d.textlength(s,font=font(sz)) for s in lines)>w*max_w: sz-=1
    for i,s in enumerate(lines):
        write(img,(int(w*x),round(h*y-(len(lines)-1-i)*sz*1.03)),s,sz,fill,anchor='lb')

def scene(size, focus=(.68,.42), energy=1., calm=False, grid=True):
    w,h=size
    y,x=np.mgrid[0:h,0:w].astype('float32')
    x/=w; y/=h
    gx,gy=focus
    amber=np.exp(-(((x-gx)/.44)**2+((y-gy)/.52)**2)*2.3)*energy
    floor=np.exp(-(((x-gx)/.45)**2+((y-.81)/.115)**2)*2.1)*.34*energy
    vignette=np.maximum(0,(x-.5)**2+(y-.46)**2)*14
    m=(amber+floor)*((np.clip((x-.33)/.24,0,1)*.83+.17) if calm else 1)
    grain=np.random.default_rng(461).normal(0,1.18,(h,w)).astype('float32')
    rgb=np.stack([base+grain-vignette*fac+m*rise for base,fac,rise in [(32,1.0,66),(18,.73,31),(18,.7,14)]],axis=-1)
    img=Image.fromarray(np.uint8(np.clip(rgb,0,255))).convert('RGBA')
    if grid:
        plate=Image.new('RGBA',size)
        d=ImageDraw.Draw(plate)
        st=max(.35,gx-.32)
        for k in range(9):
            px=int(w*(st+k*.071))
            if px<w: d.line((px,int(h*.18),px,int(h*.84)),fill=(219,147,99,20),width=1)
        for k in range(8):
            py=int(h*(.18+k*.093))
            d.line((int(w*st),py,int(w*min(.91,st+.57)),py),fill=(219,147,99,20),width=1)
        for a,b in [(st,.18),(min(.91,st+.57),.18),(st,.83),(min(.91,st+.57),.83)]:
            px,py=int(w*a),int(h*b)
            c=(244,177,121,92)
            d.line((px-7,py,px+7,py),fill=c); d.line((px,py-7,px,py+7),fill=c)
        img.alpha_composite(plate)
    return img

def matte(img, photo, amount=.7, origin=(.5,.5)):
    photo=ImageOps.fit(photo.convert('RGB'),img.size,R,centering=origin).convert('RGBA')
    rgb=np.array(photo,dtype=np.float32)
    y,x=np.mgrid[0:img.height,0:img.width].astype('float32'); x/=img.width; y/=img.height
    light=np.clip((x-.12)*1.6,0,1)*.8+.2
    light*=np.clip(1-((y-.42)**2)*1.12,0,1)
    rgb[:,:,3]=light*amount*255
    img.alpha_composite(Image.fromarray(rgb.astype('uint8')))

def crop(src, rel):
    w,h=src.size
    return src.crop(tuple(round(k*v) for k,v in zip(rel,(w,h,w,h))))

def fit_box(src, size):
    return ImageOps.contain(src,size,R)

def place(img, tile, cx, cy, shadow=.68, blur=19, offset=18):
    x,y=round(cx-tile.width/2),round(cy-tile.height/2)
    if shadow:
        dark=Image.new('RGBA',img.size)
        a=Image.new('L',img.size)
        a.paste(tile.getchannel('A').point(lambda v:int(v*shadow)),(x,y+offset))
        dark.putalpha(a.filter(ImageFilter.GaussianBlur(blur)))
        img.alpha_composite(dark)
    img.alpha_composite(tile,(x,y))

def frame(photo, limit, kind='panel', angle=0):
    original=fit_box(photo,limit)
    w,h=original.size
    rim=max(4,int(min(w,h)*(.048 if kind=='phone' else .019)))
    top=int(max(rim*2.3,h*.054)) if kind=='web' else rim
    depth=max(3,rim//2)
    tile=Image.new('RGBA',(w+rim*2+depth,h+top+rim+depth))
    d=ImageDraw.Draw(tile)
    rad=int(max(5,min(w,h)*(.13 if kind=='phone' else .027)))
    d.rounded_rectangle((depth,depth,tile.width-1,tile.height-1),rad,fill='#100b0b',outline='#6c4027',width=max(1,rim//6))
    d.rounded_rectangle((0,0,tile.width-depth-1,tile.height-depth-1),rad,fill='#221a19',outline='#af805e',width=max(1,rim//6))
    inner=Image.new('L',(w,h)); ImageDraw.Draw(inner).rounded_rectangle((0,0,w-1,h-1),max(2,rad-rim),fill=255)
    tile.paste(original,(rim,top),inner)
    if kind=='web':
        d.line((rim,top-1,w+rim,top-1),fill='#584037',width=1)
        rr=max(2,top//12)
        for i,c in enumerate(('#cb865d','#86644e','#594339')):
            x=int(top*.65)+(rr*4)*i
            d.ellipse((x,top//2-rr,x+rr*2,top//2+rr),fill=c)
    return tile.rotate(angle,Image.Resampling.BICUBIC,expand=True) if angle else tile

def art_panel(src, size, rnd=.025):
    art=ImageOps.fit(src,size,R)
    tile=Image.new('RGBA',size)
    mask=Image.new('L',size)
    rad=max(3,int(min(size)*rnd))
    ImageDraw.Draw(mask).rounded_rectangle((0,0,size[0]-1,size[1]-1),rad,fill=255)
    tile.paste(art,(0,0),mask)
    ImageDraw.Draw(tile).rounded_rectangle((0,0,size[0]-1,size[1]-1),rad,outline='#91654b',width=max(1,min(size)//300))
    return tile

def accent(img, x, y, length=.10):
    w,h=img.size
    d=ImageDraw.Draw(img)
    d.line((int(w*x),int(h*y),int(w*(x+length)),int(h*y)),fill=COPPER,width=max(1,round(h/500)))
    d.line((int(w*x),int(h*y),int(w*(x+.022)),int(h*y)),fill=ORANGE,width=max(2,round(h/360)))

def store_img(slot, img, alt, ext='webp'):
    path=ROOT/(slot+'.'+ext)
    if ext=='webp':
        for q in [92,87,82,77,72,67,62,57,52,47,42]:
            img.save(path,quality=q,method=5)
            if path.stat().st_size<=450000: break
    elif ext=='png':
        img.save(path,optimize=True)
        if path.stat().st_size>450000:
            img.convert('RGB').quantize(230,Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(path,optimize=True)
    else:
        for q in [94,91,88,84,78,70,60]:
            img.convert('RGB').save(path,quality=q,subsampling=0,optimize=True)
            if path.stat().st_size<=450000: break
    assert path.stat().st_size<=450000,(path,path.stat().st_size)
    slots[slot]={'file':path.name,'alt':alt,'w':img.width,'h':img.height,'version':1}
    print(path.name,img.size,path.stat().st_size,flush=True)

def save_manifest():
    (ROOT/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')

def key_games(size, category=False):
    w,h=size
    img=scene(size,focus=(.73,.43),calm=category)
    src=source('KS/ks_thumbnail.png')
    matte(img,ImageEnhance.Color(src.convert('RGB')).enhance(.68),.50 if category else .43,(.56,.53))
    idx=.681 if category else .50
    panel=frame(feed('kingsummon',6),(round(min(w*.49,h*1.20)),round(h*.57)),angle=5)
    place(img,panel,w*idx,h*.48,blur=26)
    phone=frame(feed('arithmetic-destination',0),(round(w*.20),round(h*.61)),'phone',-8)
    place(img,phone,w*(idx+.157),h*.54,blur=25)
    return img

def key_apps(size, category=False):
    w,h=size
    img=scene(size,focus=(.73,.43),calm=category)
    idx=.67 if category else .48
    browser=frame(feed('aeimate',0),(round(min(w*.56,h*1.18)),round(h*.51)),'web',5)
    place(img,browser,w*idx,h*.47,blur=28)
    phone=frame(feed('sanaease',0),(round(w*.20),round(h*.63)),'phone',-7)
    place(img,phone,w*(idx+.179),h*.53,blur=24)
    return img

@functools.lru_cache(maxsize=1)
def heart():
    photo=source('models/human-heart-thumb.jpg').convert('RGB')
    a=np.asarray(photo).astype('float32')
    chroma=a.max(axis=2)-a.min(axis=2)
    m=chroma>24
    labels,count=ndimage.label(m)
    counts=np.bincount(labels.ravel())
    counts[0]=0
    m=labels==counts.argmax()
    m=ndimage.binary_closing(m,iterations=4)
    m=ndimage.binary_fill_holes(m)
    # Exclude the actual open gap between the tall vessels.
    Y,X=np.ogrid[:2160,:2160]
    gap=(X>645)&(X<859)&(Y>457)&(Y<734)&(chroma<24)
    m[gap]=False
    m=ndimage.binary_erosion(m,iterations=2)
    alpha=Image.fromarray(np.uint8(m)*255).filter(ImageFilter.GaussianBlur(1.4))
    fy,fx=np.ogrid[:2160,:2160]; fx=fx/2160;fy=fy/2160
    key=.66+.66*np.exp(-((fx-.36)**2/.12+(fy-.31)**2/.18))
    rim=(m & ~ndimage.binary_erosion(m,iterations=11))*.33
    for i,(gain,copper) in enumerate([(1.38,44),(1.05,25),(.84,8)]):
        a[:,:,i]=np.clip(a[:,:,i]*key*gain+rim*copper*4,0,255)
    out=Image.fromarray(a.astype('uint8')).convert('RGBA')
    out.putalpha(alpha)
    return out.crop(alpha.getbbox())

def key_heart(size, category=False, project=None):
    w,h=size
    x=.731 if category else (.63 if project else .54)
    img=scene(size,focus=(x,.39),energy=1.2,calm=category)
    aura=Image.new('RGBA',size)
    d=ImageDraw.Draw(aura)
    c=(240,135,65,72)
    for j in range(3):
        rx=h*(.27+j*.045)
        ry=rx*.88
        d.arc((w*x-rx,h*.47-ry,w*x+rx,h*.47+ry),205,328,fill=c,width=2)
        d.arc((w*x-rx,h*.47-ry,w*x+rx,h*.47+ry),21,139,fill=c,width=2)
    d.ellipse((w*x-h*.265,h*.80,w*x+h*.265,h*.87),outline=(246,115,40,49),width=2)
    img.alpha_composite(aura)
    cut=fit_box(heart(),(round(w*.46),round(h*.69)))
    place(img,cut,w*x,h*.476,shadow=.70,blur=27,offset=32)
    if project: bottom_title(img,['HUMAN HEART'],.38,scale=.075)
    return img

info={
    'kingsummon':('KingSummon','KS/ks_logo.png',('kingsummon',6),('kingsummon',1)),
    'aeimate':('AeiMate','AM/aeimate_logo.png',('aeimate',0),('aeimate',1)),
    'sanaease':('SanaEase','SE/se_logo.png',('sanaease',0),('sanaease',5))
}

@functools.lru_cache(maxsize=8)
def logo(slug):
    im=source(info[slug][1])
    if slug=='kingsummon':
        return im
    return im.crop(im.getchannel('A').getbbox())

@functools.lru_cache(maxsize=8)
def palette(slug):
    original=np.array(logo(slug))
    vals=original[original[:,:,3]>248][:,:3]
    if slug=='kingsummon':
        n=original.shape[0]
        vals=original[n//6:-n//6,n//6:-n//6,:3].reshape(-1,3)
    vals=vals[::max(1,len(vals)//22000)]
    hsv=np.array(Image.fromarray(vals[None,:,:],'RGB').convert('HSV'))[0]
    buckets=[(hsv[:,2]<68),(hsv[:,2]>202)&(hsv[:,1]>48), (hsv[:,2]>100)&(hsv[:,2]<202)&(hsv[:,1]>75), (hsv[:,2]>174)&(hsv[:,1]<85)]
    result=[]
    for p in buckets:
        pix=vals[p] if np.any(p) else vals
        center=np.median(pix,axis=0)
        nearest=pix[np.argmin(((pix-center)**2).sum(axis=1))]
        result.append('#'+''.join(f'{n:02X}' for n in nearest))
    return result

def tile(img, box, color, radius=13, outline=RULE):
    ImageDraw.Draw(img).rounded_rectangle(tuple(round(p) for p in box),radius,fill=color,outline=outline,width=2)

def box_img(img, pic, box, color, padding=.09):
    x0,y0,x1,y1=[round(v) for v in box]; bw=x1-x0;bh=y1-y0
    tile(img,(x0,y0,x1,y1),color)
    scaled=fit_box(pic,(round(bw*(1-2*padding)),round(bh*(1-2*padding))))
    img.alpha_composite(scaled,(round((x0+x1-scaled.width)/2),round((y0+y1-scaled.height)/2)))

def design_board(slug, size):
    w,h=size
    img=scene(size,focus=(.55,.37),energy=.62,grid=False)
    name,_,p1,p2=info[slug]
    write(img,(int(w*.077),int(h*.088)),name.upper(),h*.079)
    accent(img,.078,.188,.85)
    box_img(img,logo(slug),(w*.078,h*.23,w*.493,h*.555),'#1d1010')
    box_img(img,logo(slug),(w*.505,h*.23,w*.92,h*.555),'#eee5d8')
    colors=palette(slug)
    for j,c in enumerate(colors):
        x=.078+j*.214
        tile(img,(w*x,h*.585,w*(x+.196),h*.649),c,radius=9)
        write(img,(round(w*x),round(h*.663)),c,h*.024,fill=INK,tracking=3,small=True)
    p=feed(*p1); q=feed(*p2)
    if slug=='sanaease':
        p=crop(p,(.02,.06,.98,.40));q=crop(q,(.02,.18,.98,.53))
    elif slug=='aeimate':
        p=crop(p,(.23,.10,.85,.74));q=crop(q,(.21,.18,.96,.79))
    else:
        p=crop(p,(.00,.01,.72,.51));q=crop(q,(.38,.02,1,.62))
    box_img(img,p,(w*.078,h*.721,w*.493,h*.92),'#221616',.028)
    box_img(img,q,(w*.505,h*.721,w*.92,h*.92),'#221616',.028)
    return img

def graphic(size, category=False):
    w,h=size
    img=scene(size,focus=(.73,.4),calm=category)
    names=['kingsummon','aeimate','sanaease']
    layout=[(.35,.46,8,.36),(.52,.46,-1,.43),(.69,.48,-8,.35)]
    if category: layout=[(.585,.46,7,.35),(.721,.46,-1,.44),(.853,.47,-6,.36)]
    for name,(x,y,ang,wide) in zip(names,layout):
        board=design_board(name,(round(min(w*wide,h*.55)),round(min(w*wide,h*.55)*.75)))
        # A warm paper edge separates the board from the dark floor.
        ImageDraw.Draw(board).rounded_rectangle((1,1,board.width-2,board.height-2),12,outline='#8f674d',width=2)
        place(img,board.rotate(ang,Image.Resampling.BICUBIC,expand=True),w*x,h*y,blur=23)
    return img

def monogram(img, cx,cy,d, mask=False):
    t=Image.new('RGBA',(d,d))
    D=ImageDraw.Draw(t)
    # Letter forms share an aligned cap height with cropped, chamfered terminals.
    f=font(round(d*(.47 if mask else .53)))
    color=ORANGE
    for s,x in [('R',.38),('S',.63)]:
        D.text((round(d*x),round(d*.47)),s,anchor='mm',font=f,fill=color)
    y=round(d*.715)
    D.line((d*.23,y,d*.76,y),fill='#9b5829',width=max(1,d//130))
    D.line((d*.23,y,d*.43,y),fill=color,width=max(2,d//66))
    place(img,t,cx,cy,shadow=0)

def og(slot, lines, bg_index=None):
    w,h=1200,630
    im=scene((w,h),(.76,.48),.8,grid=(bg_index is None))
    if bg_index:
        im=ImageOps.fit(Image.open(GEN/('exec-'+bg_index+'.png')).convert('RGBA'),(w,h),R)
        overlay=Image.new('RGBA',(w,h))
        dd=ImageDraw.Draw(overlay)
        for x in range(w):
            alpha=round(208*np.clip((950-x)/700,0,1)**1.5)
            dd.line((x,0,x,h),fill=(29,16,16,alpha))
        im.alpha_composite(overlay)
    if slot=='og-builds':
        ks=frame(feed('kingsummon',6),(325,195),angle=8)
        ae=frame(feed('aeimate',0),(295,155),'web',-7)
        se=frame(feed('sanaease',0),(100,194),'phone',-5)
        place(im,ks,845,259,blur=18)
        place(im,ae,899,374,blur=18)
        place(im,se,1022,311,blur=16)
    if slot=='og-default':
        d=ImageDraw.Draw(im,'RGBA')
        for k in range(4):
            p=k*27
            d.arc((758+p,139+p,1112-p,491-p),225,562,fill=(244,122,54,116-k*14),width=2)
        monogram(im,930,317,270)
    monogram(im,1061,113,74)
    accent(im,.105,.655,.204)
    size=78 if slot in ('og-default','og-builds') else 60
    for i,s in enumerate(lines): write(im,(124,382-(len(lines)-1-i)*int(size*1.02)),s,size,anchor='lb')
    write(im,(126,446),'Technical Artist · Game Developer · XR Creator',28,small=True)
    return im

def priority1():
    assets={
        'og-default':(['REAGAN','SAGOLSEM'],None,'Reagan Sagolsem — Technical Artist, Game Developer and XR Creator'),
        'og-builds':(['Selected','Work'],None,'Selected Work, with screenshots from KingSummon, AeiMate and SanaEase'),
        'og-origin':(['Where It All','Began'],'5b6bbf52-2d47-48f7-8e09-cc7d9f34b0a6','Where It All Began, with sunrise over layered hills'),
        'og-stats':(["What I’m","Made Of"],'ece6a477-3753-4ff1-8d82-3918463f1901','What I’m Made Of, with a copper neural brain motif'),
        'og-comms':(["Let's build","something worth","remembering."],'a93fb9f9-d3f8-42cd-8cd7-01250df8d5ba',"Let's build something worth remembering, beside an open illuminated doorway")
    }
    assets['og-stats'][0][0]="What I'm"
    for slot,(lines,bg,alt) in assets.items(): store_img(slot,og(slot,lines,bg),alt,'jpg')
    for slot,size,mask in [('icon-512',512,False),('icon-maskable-512',512,True),('apple-touch-icon',180,False)]:
        i=Image.new('RGBA',(size,size),BG)
        monogram(i,size/2,size/2,round(size*(.82 if mask else .96)),mask)
        store_img(slot,i,'Orange RS monogram on warm near-black','png')
    i=ImageOps.fit(Image.open(GEN/'exec-57c50d1a-e246-400c-b238-aac294c2f31e.png').convert('RGB'),(1600,1000),R)
    store_img('notfound-art',i,'A broken floating level dissolving into orange wireframe and fragments')
    for short,f,alt in [
        ('3d',key_heart,'A relit screenshot of the Human Heart 3D model with visible wireframe'),
        ('graphic',graphic,'Brand boards with real KingSummon, AeiMate and SanaEase logos and interface details'),
        ('game',key_games,'KingSummon gameplay beside Arithmetic Destination on a phone'),
        ('xr',key_apps,'SanaEase on a phone beside AeiMate in a dark browser frame')]:
        store_img('bento-'+short+'-cover',f((1600,1200)),alt)
    save_manifest()

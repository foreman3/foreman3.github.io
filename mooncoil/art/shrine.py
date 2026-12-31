ink, persimmon, jade, silk, brass = '22213e','cb3425','209e94','fff2cd','ffbb43'
def disc(c,y,r,h,end=None):
    rod(c,(0,y,0),(0,y+h,0),r,end,24)
asset('Drum',(0,0,0))
disc(ink,0,1,.28)
disc(brass,.27,1.04,.1)
disc(persimmon,.37,.98,.42,.88)
disc(ink,.79,.9,.16)
disc(brass,.95,.93,.08)
disc(silk,1.03,.84,.04)
for i in range(12):
    x,z=.79*sin(i*pi/6),.79*cos(i*pi/6)
    oval(ink,(x,1.077,z),(.052,.04,.052),6)
part('sun',finish='glow')
disc('ff5427',1.08,.53,.02)
bake()

asset('Fin',(4,0,0))
for z,h,d,c in [(0,.26,.39,ink),(.23,.12,.428,brass),(.34,.14,.36,persimmon)]:
    box(c,(1.85,z+h/2,0),(3.7,h,d*2))
    for x in [0,3.7]:rod(c,(x,z,0),(x,z+h,0),d,n=16)
rod(brass,(0,.47,0),(0,.56,0),.31,n=16)
rod(ink,(0,.56,0),(0,.58,0),.2,n=16)
for x in range(1,7):box(silk,(x*.54,.49,0),(.2,.025,.2),pi/4,'Y')
bake()

def roof(y,w,d):
    for s in sides:
        for color,dy in [(brass,-.09),(ink,0)]:
            rows=[]
            for i in range(-6,7):
                u=i/6
                rows.append([(w*u*(.85+.15*t),y+dy+u**4*.32+.63*(1-t)**2,s*t*d) for t in [0,.25,.5,.75,1]])
            grid(rows,color)
            tube(color,[row[-1] for row in rows],.07)
    rod(ink,(-w*.93,y+.68,0),(w*.93,y+.68,0),.13)
asset('Gate',(0,0,-6))
for s in sides:
    x=2.05*s
    rod(persimmon,(x,0,0),(x*.92,2.7,0),.245,.18)
    for y,c,r in [(0,ink,.36),(.32,brass,.3),(1.99,brass,.245)]:
        rod(c,(x*(1-y*.03),y,0),(x*(1-y*.03),y+.21,0),r)
    rod(brass,(s*2.6,2.58,0),(s*2.6,1.1,0),.044)
    oval(red,(s*2.6,1.8,0),(.34,.49,.34))
    for j in range(3):rod(silk,(s*2.6,1.53+.22*j,0),(s*2.6,1.6+.22*j,0),[.3,.35,.34][j])
box(persimmon,(0,2.42,0),(5.4,.29,.43))
box(brass,(0,2.69,0),(6.1,.23,.57))
roof(2.89,3.32,.87)
box(ink,(0,2.55,.31),(.9,1,.2))
oval(brass,(0,2.54,.46),(.29,.29,.08))
bake()

asset('Temple',(-7,0,-4))
for i in range(4):
    w=2.5-i*.37
    y=1.95*i
    box(persimmon,(0,y+.85,0),(w*1.43,1.7,w*1.43))
    for s in sides:
        for j in range(-2,3):
            box(silk,(j*.25*w,y+.94,s*.72*w),(.18*w,.86,.1))
            box(silk,(s*.72*w,y+.94,j*.25*w),(.1,.86,.18*w))
    roof(y+1.62,w,w)
rod(brass,(0,8,0),(0,10,0),.15,.04)
for i in range(5):disc(brass,8.45+i*.29,.35-i*.045,.1)
bake()

asset('Ryu',(9,0,-5))
oval(jade,(0,1.36,0),(1.75,1.33,1.55),18)
oval(ink,(0,.69,1.65),(1.13,.42,1.16))
oval(jade,(0,1,1.97),(1.19,.43,1.08))
for s in sides:
    oval(silk,(s*.57,1.53,2.5),(.23,.2,.24))
    oval(ink,(s*.57,1.66,2.6),(.14,.11,.17))
    oval(silk,(s*.95,1.75,1.07),(.53,.47,.37))
    oval(ink,(s*.91,1.78,1.36),(.255,.34,.18))
    oval(silk,(s*.87,1.91,1.52),(.09,.08,.05))
    tube(brass,[(s*.4,1.98,1.46),(s*1.21,2.32,1.25),(s*1.9,2.38,.43)],[.14,.26,.04])
    tube(brass,[(s*.84,2.1,-.4),(s*1.31,3.25,-.91),(s*1.46,3.59,-1.87)],[.3,.19,.02])
    rod(brass,(s*1.25,3.07,-.8),(s*1.14,3.96,-.68),.16,.01)
    tube(silk,[(s*.76,1,2.66),(s*1.92,1.37,2.02),(s*2.73,1.11,1.52),(s*3.1,1.81,1.3)],[.106,.085,.06,.012])
    for i in range(4):
        rod(persimmon,(s*1.12,.8+i*.4,.21),(s*(2.2-i*.12),.41+i*.74,-.88),.57,.02)
part('jaw',(0,.4,1.14))
oval(brass,(0,.32,1.83),(1.13,.24,1))
for s in sides:rod(silk,(s*.77,.43,2.21),(s*.86,.95,2.29),.18,.02)
bake()

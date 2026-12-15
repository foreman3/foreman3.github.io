"""Scenery for the moving exhibits and the long gallery crossings.
Towers and other buildings rest on Y=0. Hand props pivot at the origin.
"""
wine,peacock,honey,foam,indigo='c02051','086985','ffbe31','b6fbff','423280'
def flag(x,y,c):
    rod(gold,(x,y,0),(x,y+.61,0),.021)
    egg(honey,x,y+.63,0,.048)
    loft(c,[(x,.026,.155,y+.43),(x+.18,.048,.15,y+.47),(x+.5,.004,.01,y+.42)],8,'X')

start('turret')
lathe('81aec9',[(0,.48),(.18,.48),(.23,.39),(1.52,.39),(1.65,.49),(1.89,.49)])
for y in [.22,1.6,1.89]:cyl(gold,.5 if y>1 else .43,y,y+.053)
for x in [-.16,.16]:
    for y in [.61,1.16]:
        box(indigo,(x,y,.36),(.128,.267,.06))
        box(honey,(x,y,.395),(.064,.213,.025))
lathe(indigo,[(1.94,.6),(2,.6),(2.25,.38),(2.96,.024)])
flag(0,2.8,wine)
bake()

start('beacon')
for j in range(5):
    rod(red if j%2==0 else ivory,(0,j*.36,0),(0,j*.36+.36,0),.479-j*.049,.43-j*.049,24)
for y in [1.81,2.26]:cyl(navy,.43,y,y+.075)
for x in sides:
    for z in sides:rod(navy,(x*.22,1.85,z*.22),(x*.22,2.29,z*.22),.032)
lathe(red,[(2.32,.456),(2.61,.09)])
egg(brass,0,2.64,0,.108)
part('lamp',finish='glow')
cyl('fff49f',.244,1.89,2.26)
bake()

start('gantry')
for x in sides:box(red,(.205*x,1.5,0),(.068,3,.25))
for i in range(7):
    box(ivory,(0,i*.4+.2,0),(.557,.069,.094),.79*(-1)**i)
    box(red,(0,i*.4,0),(.478,.058,.254))
box(navy,(0,2.92,0),(.606,.132,.41))
egg('ff5133',0,3.1,0,.121,.164)
bake()

start('marquee')
# A scalloped silk canopy with radial stripes and gold trim.
grid([[((r+.035*sin(j*pi/3))*cos(tau*j/72),y,(r+.035*sin(j*pi/3))*sin(tau*j/72)) for j in range(72)]
      for r,y in [(2,-.095),(2,.08),(1.22,.24),(.44,.51),(.03,.81)]],
     lambda i,j: ivory if (j//6)%2 else wine,True,True)
for j in range(12):
    a=(j+.5)*tau/12
    egg(ivory if j%2 else wine,1.92*cos(a),-.056,1.92*sin(a),.49,.217,.24,n=10)
flag(0,.76,red)
bake()

start('ship')
loft('733721',[(-1.91,.06,.04,.49),(-1.4,.42,.36,.214),(-.8,.53,.4,.11),(.92,.53,.41,.12),(1.46,.32,.45,.29),(1.61,.19,.24,.49)],12,'X')
for s in sides:
    tube(brass,[(-1.89,.49,.059*s),(-1.39,.384,.41*s),(-.85,.338,.484*s),(.87,.34,.493*s),(1.49,.506,.296*s)],.052)
    for i in range(-2,3):egg(brass,i*.44,.113,.527*s,.086,.093,.038)
for x,h in [(-.75,1.84),(.45,2.38)]:
    rod(bark,(x,0,0),(x,h,0),.047)
    rod(oak,(x-.58,h-.18,0),(x+.58,h-.18,0),.04)
    flag(x,h-.04,ink)
    for j in range(5):
        tube(ivory if j%2==0 else peacock,[(x+(j-2)*.216,h-.245-k*.126,.03+.26*sin(k*pi/8)) for k in range(9)],.125,10)
bake()

start('swell')
for k,c in enumerate([peacock,'0697c3',sky,foam]):
    tube(c,[(-1.65,-.29+k*.097,.092*k),(-.73,-.334+k*.115,.092*k),(.01,-.23+k*.12,.092*k),(.63,.186+k*.124,.092*k),(1.14,.33+k*.091,.092*k),(1.52,.259+k*.079,.092*k)], [.026,.12,.144,.132,.113,.039])
for j in range(7):
    egg(ivory,.61+j*.15,.617+.07*sin(j),.32,.095+.025*(j%3),n=8)
bake()

start('speaker')
box(ink,(0,0,0),(.751,1.795,.538))
for x in sides:box(gold,(x*.35,0,.255),(.047,1.8,.086))
for y,r in [(-.386,.294),(.255,.198),(.65,.115)]:
    rod('232c41',(0,y,.253),(0,y,.301),r,n=24)
    circle(rose,0,y,.299,r,.024)
    egg('83ffed',0,y,.31,r*.47,r*.47,r*.21)
bake()

start('keyboard')
for j in range(17):
    x=(j-8)*.215
    box(ivory,(x,0,0),(.201,.194,.76))
    if j%7 not in [2,6] and j<16:box(ink,(x+.109,.115,-.14),(.125,.211,.46))
box(ink,(0,-.133,.005),(3.71,.122,.82))
bake()

start('note')
egg('ffdb40',-.169,0,0,.217,.15,.096,.35)
box(brass,(0,.403,0),(.065,.831,.077))
tube(brass,[(0,.785,0),(.174,.641,0),(.312,.578,0),(.285,.366,0)],[.065,.094,.087,.018])
bake()

start('poppy')
rod('419e58',(0,0,0),(0,1.547,0),.054)
for s in sides:egg('6bac31',s*.194,.53+.21*s,0,.342,.112,.082,s*.674)
for j in range(10):
    a=j*tau/10
    egg('ff834b' if j%2 else 'ff527e',.394*cos(a),1.58+.394*sin(a),0,.312,.159,.113,a)
egg('ffc623',0,1.58,.14,.267,.267,.166)
bake()

start('honeycomb')
for i in range(7):
    x,y=(0,0) if i==6 else (.625*cos(i*tau/6),.625*sin(i*tau/6))
    rod('ee8719',(x,y,-.21),(x,y,-.154),.362,n=6)
    loop(yellow,[(x+.344*cos((j+.5)*tau/6),y+.344*sin((j+.5)*tau/6),.004) for j in range(6)],.046)
bake()

start('snow')
for j in range(6):
    a=j*tau/6
    def tip(x,y):
        return (x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),0)
    rod(foam,(0,0,0),tip(.506,0),.037)
    for s in sides:rod(foam,tip(.237,0),tip(.401,s*.131),.032)
bake()
start('ice')
for x,h in [(-.38,1.17),(0,2.35),(.38,1.47)]:
    tube('88dfff',[(x*.53,0,0),(x,h*.69,0),(x*1.6,h,0)],[.38,.268,.013],5)
    tube(foam,[(x,h*.69,.206),(x*1.6,h,.017)],[.077,.009],5)
bake()

start('tentacle')
pts=[(.33*sin(j*.287),j*.237,.083*sin(j*.566)) for j in range(16)]
tube('9654be',pts,[.345-j*.02 for j in range(16)],12)
for i,(x,y,z) in enumerate(pts):
    egg(rose,x,y,z+.32-i*.019,.105-.004*i,.081,.053,n=8)
bake()

start('trident')
rod(brass,(0,0,0),(0,2.78,0),.064)
tube(honey,[(-.326,2.57,0),(-.326,2.2,0),(0,2.12,0),(.326,2.2,0),(.326,2.57,0)],.051)
for j in [-1,0,1]:
    y=2.57 if j else 2.769
    rod(honey,(j*.326,y,0),(j*.326,y+.292,0),.11,.008)
bake()

start('treasure')
box(bark,(0,.128,0),(1.765,.812,.791))
for j in range(3):box(wood,(0,j*.209-.11,.375),(1.792,.19,.087))
for s in sides:box(brass,(s*.649,.13,.01),(.09,.866,.875))
box(brass,(0,.322,.43),(.267,.264,.059))
for i in range(29):egg(rnd.choice([gold,yellow,'ffe588']),rnd.uniform(-.81,.81),.55+rnd.random()*.214,rnd.uniform(-.327,.318),.132,.074,.114,n=8)
bake()

start('planet')
egg('ed713f',0,0,0,.532,n=24)
loop('ffdd81',[(.938*cos(i*tau/44),.28*cos(i*tau/44)+.131*sin(i*tau/44),.94*sin(i*tau/44)) for i in range(44)],.07)
bake()

start('clock')
rod(indigo,(0,0,-.19),(0,0,0),.59,n=30)
circle(brass,0,0,.025,.545,.036)
for i in range(12):
    a=i*tau/12
    box(ivory,(.443*sin(a),.443*cos(a),.043),(.044,.108,.055),-a)
for x in sides:
    egg(wine,x*.435,.501,0,.243,.133,.17,-x*.594)
    rod(brass,(x*.186,-.42,0),(x*.436,-.688,0),.046)
rod(foam,(0,0,.078),(-.271,.082,.078),.031)
egg(gold,0,0,.132,.056)
bake()

start('horn')
tube(brass,[(0,-.46,0),(0,-.18,0),(.04,.13,0),(.2,.31,.03),(.37,.44,.155),(.48,.54,.32)],[.067,.081,.107,.175,.256,.426],24)
rod('b65110',(.477,.538,.32),(.49,.55,.337),.365,n=24)
bake()

start('boot')
egg('ff4b31',.131,-.212,0,.526,.229,.286)
egg(ivory,.117,-.344,0,.543,.115,.298)
box('f64533',(-.139,.082,0),(.475,.558,.527))
box(ivory,(-.139,.34,0),(.5,.084,.558))
for j in range(3):box(ivory,(.13+j*.121,-.13,.239),(.056,.189,.038),-.47)
bake()

start('magnifier')
circle(brass,0,0,0,.642,.058)
rod(wood,(.42,-.43,0),(.93,-.943,0),.099)
rod(honey,(.851,-.859,0),(.93,-.943,0),.117)
bake()

start('mushroom')
lathe(cream,[(0,.249),(.12,.3),(.63,.151),(1,.21)])
lathe(red,[(.736,.719),(.892,.689),(1.24,.432),(1.33,.152),(1.34,.012)])
for j in range(8):
    a=j*tau/8
    egg(ivory,.532*cos(a),1.112,.532*sin(a),.099,n=8)
bake()

start('spotlight')
rod('222850',(0,-.54,0),(0,.31,0),.19,.38,16)
cyl(honey,.399,.263,.338)
part('lens',finish='glow')
cyl('ffed9f',.342,.331,.369)
bake()

start('star')
for i in range(5):
    a=i*tau/5
    tube('ffcb33',[(0,0,0),(.258*sin(a),.258*cos(a),0),(.56*sin(a),.56*cos(a),0)],[.265,.167,.009],6)
bake()

start('drumstick')
rod(oak,(0,-.6,0),(0,.49,0),.04)
egg(ivory,0,.493,0,.149)
bake()

start('scroll')
box('fff0b6',(0,0,0),(2.43,2.03,.073))
for s in sides:
    rod('efc187',(-1.34,1.03*s,0),(1.34,1.03*s,0),.133, n=14)
    for x in sides:egg(brass,x*1.358,1.03*s,0,.084,.153,.15)
bake()

start('pine')
rod(bark,(0,0,0),(0,1.47,0),.115)
for j in range(4):rod(['0d6b61','00917c','33a381','60bf8a'][j],(0,.45+j*.403,0),(0,1.45+j*.416,0),.712-j*.099,.018,12)
bake()

start('frond')
for j in range(-3,4):
    tube(['74c240','35a47a','1a6f67'][j%3],[(0,0,0),(j*.123,1.3-abs(j)*.23,.06*j),(j*.301,1.78-abs(j)*.232,-.054*j)],[.074,.154,.006],6)
bake()

start('bank')
# An old-fashioned savings bank.
egg('ff7793',0,0,0,.767,.483,.456,n=20)
for i in sides:
    egg('ff5b79',i*.321,.337,.077,.138,.242,.095,-i*.434)
    egg('ff4991',i*.381,-.414,0,.115,.187,.116)
    eye(i*.236,.084,.438,.089)
egg('ffa497',0,-.104,.476,.241,.139,.087)
for i in sides:egg(ink,i*.097,-.117,.55,.037,.062,.024)
box(ink,(0,.476,0),(.417,.042,.095))
bake()

start('parcel')
box('ec4472',(0,0,0),(.825,.74,.71))
box(gold,(0,0,0),(.177,.763,.726))
box(gold,(0,0,0),(.836,.133,.73))
for s in sides:circle(yellow,.115*s,.459,0,.106,.036)
bake()

start('magnet')
tube(wine,[(-.459,.43,0),(-.459,0,0),(-.387,-.29,0),(-.21,-.458,0),(0,-.501,0),(.21,-.458,0),(.387,-.29,0),(.459,0,0),(.459,.43,0)],.144,12)
for s in sides:rod(metal,(s*.459,.4,0),(s*.459,.675,0),.145,n=12)
bake()

start('mirrorball','alloy')
grid([[(.586*cos(a)*cos(j*tau/20),.586*sin(a),.586*cos(a)*sin(j*tau/20)) for j in range(20)]
      for a in [(i/12-.5)*3.131 for i in range(13)]],lambda i,j:rnd.choice(['85eeff','f3caf3','fdfcf9','4bbbee']),True,True,False)
bake()

start('cactus')
rod('4faa50',(0,0,0),(0,2,0),.187,n=12)
egg('4faa50',0,2,0,.186)
for s in sides:
    y=1+.18*s
    tube('97c941',[(0,y-.48,0),(s*.376,y-.342,0),(s*.46,y,0),(s*.46,y+.296,0)],.112)
    egg('ff5080',s*.46,y+.311,0,.136)
bake()

start('cauldron')
lathe(indigo,[(-.54,.32),(-.4,.62),(-.05,.73),(.28,.64),(.345,.567)])
cyl(brass,.664,.284,.408)
cyl('83ff68',.591,.401,.426)
for i in sides:circle(brass,i*.691,.158,0,.134,.042)
bake()

start('mountain')
for s in [-1,0,1]:
    h=2.431-.76*abs(s)
    x=s*.751
    rod('5570a9',(x,0,0),(x,h*.703,0),.96,.297,7)
    rod(foam,(x,h*.7,0),(x,h,0),.303,.008,7)
bake()

start('fan')
for i in range(6):
    a=i*tau/6
    egg('45bcd4',.47*cos(a),.47*sin(a),0,.441,.122,.057,a+.265)
egg(brass,0,0,.121,.178)
bake()

start('hoof')
for s in sides:egg('283040',s*.114,-.005,.03,.145,.166,.227)
rod(cream,(0,.094,0),(0,.441,0),.184)
bake()

start('donutStand')
# Bakery awning. One mesh so the fringe and supports can cast a single shadow.
for j in range(11):
    c=rose if j%2==0 else ivory
    x=(j-5)*.33
    box(c,(x,.15,0),(.332,.071,1.437),.273,'X')
    egg(c,x,-.043,.684,.174,.166,.072,n=10)
for s in sides:rod(oak,(s*1.66,-2.789,-.329),(s*1.66,.246,-.329),.066)
bake()

start('fork')
rod(metal,(0,-.822,0),(0,.36,0),.046)
rod(metal,(-.187,.35,0),(.187,.35,0),.044)
for j in [-1,0,1]:rod(metal,(j*.186,.35,0),(j*.186,.85,0),.043,.012)
bake()

start('lamp')
lathe(peacock,[(0,.326),(.17,.326),(.253,.143),(1.92,.062),(2.094,.316)])
lathe('ff9c27',[(2.59,.431),(2.63,.431),(2.894,.058)])
for x in sides:rod(brass,(x*.213,2.044,.117),(x*.329,2.608,.162),.033)
part('light',finish='glow')
rod('ffef93',(0,2.07,0),(0,2.6,0),.214,.336,8)
bake()

start('bowl')
lathe('f6cb8d',[(-.54,.324),(-.406,.643),(.057,1.015),(.164,1.046)])
cyl(red,1.048,.082,.184)
cyl('701940',.997,.181,.195)
bake()


# Humpbacks swim along local +X. The tail pivots separately in Three.
start('humpback')
rows=[]
for x,r,y in [(-2.51,.091,-.013),(-1.97,.193,-.097),(-1.3,.376,-.121),(-.57,.555,-.077),(.344,.714,.008),(1.09,.689,.033),(1.69,.517,.119),(2.13,.299,.156),(2.297,.103,.151)]:
    rows.append([(x,y+r*cos(j*tau/24),r*.86*sin(j*tau/24)) for j in range(24)])
grid(rows,lambda i,j: 'd4e9ed' if 7<=j<=16 else '30578a',True,True)
for s in sides:
    tube('284970',[(.314,-.196,s*.501),(-.09,-.457,s*.963),(-.383,-.632,s*1.316),(-1.204,-.723,s*1.819)],[.252,.215,.153,.024],12)
    egg(navy,1.214,.012,s*.583,.069)
    egg(ivory,1.249,.026,s*.633,.021)
    tube(navy,[(.946,-.077,s*.593),(1.709,-.078,s*.426),(2.108,.014,s*.242),(2.272,.101,.045*s)],.022)
    for j in range(5):egg('6482a2',1.586+j*.132,.542-j*.043,s*.21,.052,n=7)
tube('284970',[(-.69,.355,0),(-.87,.571,0),(-1.169,.655,0)],[.171,.1,.019])
bake()
start('flukes')
for s in sides:
    tube('2f5082',[(0,0,0),(-.054,0,.355*s),(-.165,.094,.739*s),(-.452,.285,1.018*s)],[.132,.194,.128,.012])
bake()

# A padded deck visually supports the side props of each stage.
start('deck')
for y,h,r,c in [(0,.132,1.65,'125060'),(.062,.04,1.708,brass),(.098,.035,1.684,'1a656d')]:
    grid([[(r*cos(j*tau/40),y+v*h/2-.1,.71*r*sin(j*tau/40)) for j in range(40)] for v in sides],c,True,True)
bake()

start('carriage')
box(red,(0,.028,0),(1.692,.426,.69))
for s in sides:
    dot(cream,s*.63,.036,.362,.097)
    egg(ink,.592*s,-.188,0,.124,.202,.274)
box(brass,(0,-.158,.361),(1.793,.063,.064))
bake()

# Retain the original editable props in Blender, without making visitors
# download scenery that has been retired from the walk and its pictures.
for unused in """flask sulfur match chip salt bolt weight foil brush candle
marquee speaker keyboard poppy honeycomb snow ice tentacle trident planet
clock horn boot magnifier mushroom spotlight star drumstick scroll pine
frond bank parcel magnet mirrorball cactus cauldron mountain fan hoof
donutStand fork lamp bowl deck""".split():
    models.pop(unused)

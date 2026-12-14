# Dawn balloon. Scalloped gores, alternating chevrons, woven gondola.
asset('balloon',(22,17,0),1.1)
profile=[(-12,2.1),(-11,2.5),(-9,3.77),(-6,5.85),(-4,7.3),(-2,8.52),
         (0,9.4),(2,9.98),(4,10.27),(6,10.21),(8,9.83),(10,9.03),
         (12,7.56),(13.5,5.7),(14.5,3.5),(15,.7),(15.04,.01)]
for j in range(16):
    rows=[]
    for y,r in profile:
        row=[]
        for k in range(6):
            f=k/5
            a=tau*(j+f)/16
            d=r*(1-.038*(2*f-1)**2)
            row.append((d*sin(a),y,d*cos(a)))
        rows.append(row)
    part('envelope',finish='fabric')
    def fabric(i,k):
        if i<2:return '532f32'
        if i in (4,10,14):return '9c8374'
        if i in (5,9):return 'fff0bc'
        return 'ffffff' if j%2 else 'eabfae'
    white=[3,6+j%2,11+j%2,15]
    for i in range(len(rows)-1):
        part('trim' if i in white else 'envelope',finish='matte' if i in white else 'fabric')
        grid(rows[i:i+2],ivory if i in white else fabric(i,0))
    part('trim')
    if j%2==0:
        x,y,z=rows[0][0]
        rod(carbon,(x,y,z),(x*.76,-16,z*.76),.045,n=5)
        rod(navy,(x,y,z),(x*1.68,-9,z*1.68),.055,n=5)
box(wood,(0,-17.25,0),(3.85,2.4,3.85))
for k in range(6):
    box(oak if k<5 else bark,(0,-18+k*.36,0),(3.97,.16,3.97))
for i in sides:
    for j in sides:
        rod(bark,(i*1.88,-18.41,j*1.88),(i*1.79,-15.96,j*1.79),.146)
        rod(slate,(i*1.79,-15.96,j*1.79),(i*.95,-13.89,j*.95),.071)
box(carbon,(0,-13.89,0),(2.38,.33,2.38))
bake()

# Golden eagle. Leading-edge sweep, layered secondaries and spread primary fingers.
asset('eagle',(-9,1,-6),.22)
umber,bronze,dark,sand='633d29','a9723d','382a24','f7d083'
loft(lambda a,b:bronze if a==0 or (a<3 and min(b,15-b)<3) else umber,
     [(-1.08,.2,.17,.065),(-.76,.261,.257,.03),(-.46,.348,.372,-.014),
      (0,.439,.447,-.049),(.59,.31,.32,-.065),(1.28,.102,.096,-.08)])
for j in range(-5,6):
    a=j*.065
    tube(dark if abs(j)%2 else umber,[(0,0,.73),(a,-.05,1.28),(a*1.76,-.09,1.78-abs(a)*.35)],
         [.072,.106,.057],6)
    rod(sand,(a*1.63,-.08,1.69-abs(a)*.35),(a*1.76,-.09,1.79-abs(a)*.35),.066,.054,6)
part('head',(0,.07,-.7))
loft(lambda a,b:sand if min(b,15-b)<3 else bronze,
     [(-1.515,.155,.127,.115),(-1.38,.262,.229,.14),(-1.19,.296,.28,.155),
      (-.98,.28,.254,.141),(-.77,.244,.17,.115)])
tube(gold,[(0,.111,-1.42),(0,.099,-1.644),(0,.031,-1.762),(0,-.083,-1.739)],
     [.163,.11,.063,.013],12)
for side in sides:
    oval(dark,(side*.221,.189,-1.373),(.057,.084,.126))
    oval(gold,(side*.269,.184,-1.398),(.032,.05,.047))
    oval(carbon,(side*.294,.183,-1.412),(.022,.031,.028),8)
    rod(umber,(side*.22,.241,-1.51),(side*.293,.289,-1.254),.038,.057)
    # Shoulder pivots are independent of the tips.
    part('wing'+str(side),(side*.258,0,0))
    ribs=[(.18,-.499,.89,.04),(.81,-.46,.97,.094),(1.27,-.61,.99,.124),
          (1.75,-.831,.89,.155),(2.08,-.913,.73,.124),(2.49,-.791,.52,.068),
          (2.99,-.613,.196,.007),(3.3,-.469,-.117,-.045)]
    for face in sides:
        grid([[(side*x,h+.081*sin(pi*t)+face*(.112-.023*x)*sin(pi*t)**.6,front+(back-front)*t)
              for t in [0,.12,.28,.48,.69,.91,1]] for x,front,back,h in ribs],
             lambda a,b:dark if b>=4 or a>=5 else bronze if b==0 else umber)
    for j in range(19):
        x=.46+.106*j
        front=.38-.024*j
        rear=1.125-.004*(j-4)**2*.67
        h=.15+.02*cos(j*.65)
        grid([[(side*(x+.127*t+v*.087),h-t*.119-v*v*.025,front+t*(rear-front)-.055*v*v)
               for v in [-1,0,1]] for t in [0,.65,1]],lambda a,b:(dark if j%2 else '514037') if a else ('856045' if j%2 else '735138'))
    for j in range(8):
        end=3.9-.031*(j-2)**2
        grid([[(side*(2.035+(end-2.035)*t-.09*v*v),.127-.13*t+.27*t**4-.03*v*v,
               -.48+j*.109+(.116-t*.049)*v+t*t*(j*.12-.267))
               for v in [-1,0,1]] for t in [0,.44,.72,.91,1]],
             lambda a,b:('32262a' if b else '46342a') if a else umber)
    part('head',(0,.07,-.7))
bake()

# Bull elk. Tapered chest and rump, articulated hocks and asymmetric antler tines.
asset('elk',(-9,3,1),.34)
hide,neck,hoof,cream='b9804b','553125','281e1b','f2d29a'
loft(lambda a,b:neck if a<2 else cream if a>=8 else '99653e' if min(b,15-b)<3 else hide,
     [(-2.09,.21,.36,.31),(-1.94,.67,.856,.155),(-1.61,.755,1.15,.04),
      (-1.18,.849,1.129,.023),(-.69,.874,1.014,.004),(.12,.874,.953,0),
      (.95,.796,.92,.087),(1.57,.838,1.068,.092),(2,.607,.936,.099),(2.27,.19,.47,.13)],axis='X')
oval(cream,(2.12,.339,0),(.22,.546,.247),tilt=.24)
for side in sides:
    for end in sides:
        x=end*1.38
        z=side*.436
        part('leg%d%d'%(side,end),(x,0,z))
        tube(hide,[(x,.4,z),(x,-.405,z),(x-.18,-.99,z),(x+.248*end,-1.51,z)],
             [.371,.443,.272,.15],12)
        tube(neck,[(x+.248*end,-1.42,z),(x+.28*end,-1.65,z),(x,-2.36,z),(x-.02,-2.56,z)],
             [.161,.132,.085,.118])
        oval(hoof,(x-.095,-2.612,z),(.221,.13,.134),10,.14)
part('neck',(-1.38,.24,0))
tube(neck,[(-1.29,.17,0),(-1.85,.566,0),(-2.12,1.15,0),(-2.29,1.67,0),(-2.38,1.9,0)],
     [.889,.805,.574,.455,.429],16)
loft(lambda a,b:hoof if a==0 else '704533' if a<4 else neck,
     [(-3.772,.149,.143,1.466),(-3.62,.284,.24,1.553),(-3.41,.266,.268,1.61),
      (-3.1,.316,.353,1.737),(-2.799,.442,.51,1.875),(-2.48,.46,.501,1.977),(-2.21,.294,.264,2)],axis='X')
for i in sides:
    oval(cream,(-2.953,1.992,.373*i),(.178,.122,.09))
    oval(hoof,(-2.981,2.012,.424*i),(.124,.094,.064))
    oval(ivory,(-3.014,2.049,.48*i),(.026,.026,.012),8)
    oval(hide,(-2.26,2.285,i*.674),(.19,.171,.498),12,-i*.49,'X')
    oval(cream,(-2.366,2.329,i*.742),(.076,.113,.32),10,-i*.49,'X')
    horn=[(-2.65,2.22,.229*i),(-2.722,2.578,.505*i),(-2.51,2.856,.813*i),
          (-2.105,3.026,1.194*i),(-1.632,3.291,1.494*i),(-1.06,3.76,1.67*i),(-.73,4.308,1.74*i)]
    tube(cream,horn,[.135,.118,.105,.087,.078,.056,.009])
    for k,(x,y,z) in enumerate(horn[1:-1]):
        size=[.718,.53,.855,.812,.574][k]+i*.05
        tube(cream,[(x,y,z),(x-.212,y+.33*size,z+i*.129),(x-.316,y+size,z+i*.139)],
             [.076,.055,.008],7)
    for j in range(6):
        x=-2.057-.072*j
        rod(neck,(x,.17*j,.132*i),(x-.18,.17*j-.348,.189*i),.193,.013)
bake()

# Rainbow trout. Lateral stripe and small vermiculations over the dorsal line.
asset('trout',(-9,1,6),.16)
loft(lambda a,b:'465c43' if min(b,19-b)<3 else 'e57555' if min(b,19-b)==5 else
     'ffe0ae' if min(b,19-b)>6 else '8abb94',
     [(-2.26,.123,.21,.04),(-1.76,.14,.228,.073),(-1.34,.24,.395,.122),
      (-.56,.399,.626,.09),(.396,.488,.714,.052),(1.26,.43,.661,.011),
      (1.89,.287,.462,-.048),(2.42,.088,.184,-.167)],20,'X')
for i in sides:
    oval(gold,(1.85,.041,i*.282),(.167,.164,.058))
    oval(carbon,(1.85,.046,i*.336),(.114,.111,.026))
    tube('833f35',[(2.423,-.186,0),(2.256,-.21,i*.176),(2.059,-.188,i*.224)],.027)
    tube('b34a35',[(1.57,.378,i*.258),(1.399,.143,i*.45),(1.466,-.218,i*.393)],.049)
    oval('e88b50',(.799,-.329,.471*i),(.476,.13,.146),10,.36)
    for j in range(22):
        x=-1.32+2.63*((j*17)%23)/23
        y=.239+.348*((j*7)%11)/11
        w=max(.07,.47-.069*(x-.41)**2)
        a=w*sqrt(max(.025,1-((y-.072)/(w*1.491))**2))
        oval('344336',(x,y,i*a),(.056,.042,.044),6)
part('caudal',(-1.953,0,0))
for sign in sides:
    grid([[(x,sign*y,.057*sin(x*5)) for x,y in [(-1.85,.19*t),(-2.31,.204+.418*t),(-2.87-.24*t,.08+.73*t)]]
         for t in [0,.34,.68,1]],lambda a,b:'d3663c' if b else 'b65032')
part('body')
mesh([(-1.25,.475,0),(-.96,.991,0),(-.312,1.138,0),(.013,.642,0)],[[0,1,2,3]],'626441')
bake()

# River kayak and paddler. The shoulders, arms and paddle move around a common waist.
asset('kayak',(-18,2,0),.35)
part('hull',finish='paint')
loft(lambda a,b:navy if 5<=b<=10 else gold if b in (4,11) else red,
     [(-5,.05,.092,-.27),(-4.55,.361,.337,-.52),(-3.46,.694,.455,-.68),
      (-1.94,1.029,.629,-.823),(-.22,1.119,.631,-.912),(1.66,1.035,.596,-.831),
      (3.27,.731,.448,-.716),(4.65,.236,.266,-.442),(4.86,.02,.046,-.304)])
oval(carbon,(0,-.3,0),(.896,.311,1.615))
loop(ivory,[(.827*sin(j*tau/24),-.168,1.434*cos(j*tau/24)) for j in range(24)],.056)
for end in sides:
    for j in range(4):
        rod(carbon,(((-1)**j)*.54,-.29,end*(2.02+.39*j)),((-1)**(j+1)*.54,-.29,end*(2.412+.39*j)),.034)
part('paddler',(0,0,0))
suit='084c66'
tube(suit,[(0,-.37,.42),(0,.32,.27),(0,1.23,.19),(0,1.67,.15)],[.522,.569,.731,.424],16)
oval('be7345',(0,2.069,.01),(.465,.602,.498),16)
oval(red,(0,2.352,.056),(.566,.466,.612),16)
oval(navy,(0,2.156,-.31),(.494,.166,.319))
for side in sides:
    box(gold,(side*.348,1.006,-.294),(.606,1.245,.447),side*.066)
    box('ff9314',(side*.353,1.049,.655),(.664,1.19,.387),side*.054)
    box(slate,(side*.348,.793,-.522),(.64,.127,.042))
    box(ivory,(side*.348,1.352,-.522),(.338,.135,.054))
    tube(suit,[(side*.55,1.441,.12),(side*1.019,.966,.055),(side*1.34,1.086,-.968)],[.264,.202,.148])
    oval(carbon,(side*1.33,1.074,-1.05),(.196,.199,.249))
    oval('ffe38d',(side*3.391,1.08,-1.088),(.806,.415,.084))
    rod(red,(side*2.799,1.081,-1.088),(side*4,1.081,-1.088),.075,.035)
rod(carbon,(-3,1.08,-1.088),(3,1.08,-1.088),.071)
bake()

# Alpine mill with timber frame, stone footings, cedar shingles, shutters and sluice.
asset('mill',(33,10,31),1.46)
stucco,tile='f1d3a2','a23821'
box(stucco,(0,-1.141,0),(15.04,13.8,11.77))
box('6e6053',(0,-8.2,0),(15.85,5.56,12.6))
for side in sides:
    mesh([(-7.5,5.7,5.86*side),(7.5,5.7,5.86*side),(0,10.56,5.86*side)],[[0,1,2]],stucco)
    box(bark,(side*4.23,8.013,0),(10.24,.64,14.76),-side*.57)
    for j in range(13):
        box(tile if j%3 else 'b85032',(side*(.32+.661*j),10.911-.422*j,0),(.913,.262,14.767),-side*.48)
    for j in range(10):
        z=-6.7+1.49*j
        box(wood,(side*7.88,5.255,z),(1.764,.247,.189),-side*.621)
    for x in [-7.52,-2.41,2.41,7.52]:
        box(bark,(x,.184,side*5.99),(.414,11.98,.431))
    for y in [-5.67,.05,5.781]:
        box(bark,(0,y,side*6),(15.81,.45,.428))
        box(bark,(7.58*side,y,0),(.484,.45,12.38))
    for k in [-1,1]:
        rod(wood,(k*6.53,6.02,side*6),(k*2.015,9.381,side*6),.244)
        box(bark,(k*2.02,7.71,6*side),(.301,3.807,.295))
    for x in [-4.988,0,4.988]:
        box('243944',(x,2.86,6.028*side),(2.166,2.959,.298))
        for k in sides:
            box(teal,(x+k*1.561,2.86,6.149*side),(.803,3.026,.196))
        for k in [-1,0,1]:
            box(oak,(x+k,2.86,6.233*side),(.122,3.122,.15))
            box(oak,(x,2.86+k*1.424,6.241*side),(2.135,.153,.168))
        box(wood,(x,1.34,6.254*side),(2.797,.218,.562))
    for z in (-5.89,0,5.89):
        box(bark,(side*7.6,0,z),(.412,11.56,.371))
    for z in (-2.9,2.9):
        box('223844',(side*7.581,2.836,z),(.199,2.899,2.73))
        for k in [-1,0,1]:
            box(oak,(side*7.752,2.86,z+k*1.37),(.152,3.1,.162))
            box(oak,(side*7.752,2.86+k*1.473,z),(.148,.168,2.947))
# Timber jetty
for z in (7,11.8,16):
    rod(bark,(6.493,-12,z),(6.493,-5.94,z),.338)
    rod(bark,(4.97,-12,z),(4.97,-5.94,z),.237)
box(wood,(6.447,-6.968,11.395),(.46,.432,10.328))
for k in range(17):
    box(oak if k%3 else wood,(6.313,-6.577,6.52+k*.589),(3.31,.35,.563))
box('745450',(4.789,8.88,-3.583),(1.86,7.9,1.86))
box(slate,(4.789,12.56,-3.583),(2.234,.577,2.234))
# Cross-braces, wheel bearings, masonry courses, attic ventilator.
for s in sides:
    rod(wood,(7.643*s,.19,.24),(7.643*s,4.86,5.633),.167)
    rod(wood,(7.643*s,.19,-.24),(7.643*s,4.86,-5.633),.167)
    rod(wood,(s*.101,6,6.068),(s*1.909,8.477,6.067),.192)
    box(bark,(s*4.851,-2.71,6.066),(.284,5.562,.287))
for j in range(5):
    box('837771',(0,-5.883-j*.68,6.301),(15.794,.63,.057))
rod(bark,(0,7.769,5.84),(0,7.769,6.209),.943,n=16)
rod(glass,(0,7.769,6.189),(0,7.769,6.302),.714,n=16)
box(oak,(0,7.769,6.341),(.1,1.427,.145))
box(oak,(0,7.769,6.341),(1.427,.1,.146))
rod(bark,(-1.73,-2.174,5.32),(-1.73,-2.174,11.021),.45)
part('wheel',(-1.73,-2.174,8.51))
for i in range(20):
    a=i*tau/20
    def wp(r,z):return (-1.73-r*sin(a),-2.174+r*cos(a),8.51+z)
    for z in [-1.255,1.255]:
        if i%2==0:box(wood,wp(3.16,z),(.284,6.37,.27),a)
        box(bark,wp(5.698,z),(1.86,.58,.319),a)
        box(oak,wp(5.92,z),(1.877,.18,.335),a)
        rod(metal,wp(5.687,z),wp(5.687,z+.227),.09,n=6)
    box(wood if i%2 else oak,wp(6.07,0),(.181,1.289,3.01),a)
rod(wood,(-1.73,-2.174,7),(-1.73,-2.174,10.148),.858,n=16)
bake()


# Jointed basalt buttresses and mossy shelves beside the cataract.
from random import Random
rng=Random(42)
rand=rng.uniform

def crag(x,z,y0,height,rx,rz,lean):
    count=11
    rim=[(cos(tau*k/count)*rand(.76,1.18),sin(tau*k/count)*rand(.78,1.15),rand(-.072,.06)) for k in range(count)]
    rows=[]
    for h,scale in [(0,.95),(.26,1),(.61,.898),(.91,.846),(.984,.693),(1,.47)]:
        rows.append([(x+lean*h+a*rx*scale*rand(.92,1.1),y0+height*(h+b),z+c*rz*scale*rand(.93,1.07)) for a,c,b in rim])
    grid(rows,lambda a,b:'788048' if a==4 and b%3 else '7b7767' if a>=3 else '665f55' if a>0 else '464740',True,True,False)

asset('gorge',(50,27,-16),3.4)
part('basalt',finish='stone')
for j in range(-6,7):
    z=j*4.1
    crag(14,z,-27,rand(50,55),rand(8,10),6,rand(0,2))
    crag(21,z,-26,rand(52,56),8,6,-1)
for side in sides:
    for k in range(18):
        z=side*rand(14.4,24)
        x=rand(-7,8)
        crag(x,z,-27,49+x+rand(-16,2),rand(3,7),rand(3,5),rand(1,5))
    for j in range(9):
        crag(rand(-11,4),side*rand(11,24),-27,rand(5,14),rand(2,6),rand(3,5),1)
bake()

asset('ledge',(-35,0,-14),1.8)
part('outcrop',finish='stone')
for j in range(16):
    x=rand(-12,12)
    crag(x,rand(-4,2),-23,rand(17,18.51)-.009*x*x,rand(4,6),rand(3,6),1)
for j in range(14):
    a=j*tau/14
    crag(12.6*cos(a),7.4*sin(a),-23,rand(17.3,19.2),rand(4,6),rand(3,5),-.32)
part('grass',finish='moss')
grid([[(15*q*cos(tau*j/32)+rand(-.74,.74)*q,-3.32-3.35*q**8+rand(-.12,.12),9*q*sin(tau*j/32)+rand(-.71,.71)*q) for j in range(32)]
      for q in [.01,.28,.58,.79,.91,1]],'9ea344',True,True)
for j in range(176):
    a=rand(0,tau)
    x,z=rand(7.5,13)*cos(a),rand(4.4,8.51)*sin(a)
    y=-3.52-3.35*(x*x/225+z*z/81)**4
    for i in sides:
        mesh([(x-.36,y,z),(x+.36,y,z),(x+i*.46,y+rand(.45,1.28),z-.37)],[[0,1,2]],rng.choice(['727731','bcc751','9b9835']))
    if j%4==0:oval('ffcb53',(x,y+.56,z),(.127,.131,.121),6)
bake()

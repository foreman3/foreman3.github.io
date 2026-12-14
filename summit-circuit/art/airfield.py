# Kestrel 27. Separate groups for the hinge lines and propeller.
asset('kestrel',(0,0,0),.48)
part('skin',finish='paint')
stations=[(-3.24,.43,.45,.06),(-3.2,.56,.55,.04),(-3,.68,.62,.025),
          (-2.76,.716,.66,.01),(-2.1,.765,.7,0),(-1.83,.785,.718,0),
          (-1.75,.8,.74,0),(-1.35,.823,.757,0),(-.84,.84,.77,0),
          (.03,.847,.77,.01),(.73,.8,.733,.035),(1.12,.737,.681,.072),
          (1.7,.639,.608,.12),(2.45,.503,.486,.18),(3.4,.358,.381,.233),
          (4.37,.214,.274,.274),(5.05,.145,.207,.31),(5.42,.086,.133,.34),(5.53,.014,.02,.35)]

# Swept pinstripes flow continuously from the engine cowl to the rudder.
def paint(i,j):
    band=min(j,47-j)
    if band>=15: return navy
    if band==14:return gold
    if band==13:return navy
    if i<5 or 10<=band<=12:return red
    if i==5:return gold
    return ivory
rows=[]
for z,w,h,y in stations:
    row=[]
    for j in range(48):
        a=tau*j/48
        a+=sin(a)*(.32*cos(.6*z+.3)-.21*z/5)
        row.append((w*sin(a),y+h*cos(a),z))
    rows.append(row)
grid(rows,paint,True,True)
# Windshield, pressure bow, sliding roof and rear quarter glazing.
cabin=[(-1.61,.43,.044,.61),(-1.45,.58,.26,.58),(-1.22,.69,.52,.55),
       (-.92,.751,.711,.522),(-.58,.775,.802,.51),(-.12,.78,.846,.5),
       (.45,.746,.83,.49),(.94,.68,.72,.49),(1.31,.568,.562,.49),
       (1.62,.443,.339,.51),(1.99,.239,.128,.54),(2.18,.081,.03,.57)]
def arch(st):
    z,w,h,y=st
    return [(w*sin(i*pi/20),y+h*cos(i*pi/20),z) for i in range(-10,11)]
arches=[arch(st) for st in cabin]
part('canopy',finish='glass')
grid(arches,glass)
part('frames',finish='paint')
for k in [0,3,6,9]:
    tube(navy,arches[k],.055)
    tube(ivory,[(x*1.029,y+.015,z) for x,y,z in arches[k]],.04)
tube(ivory,[a[10] for a in arches],.052)
for i in sides:
    tube(navy,[a[0 if i<0 else -1] for a in arches],.051)
    tube(ivory,[a[3 if i<0 else -4] for a in arches[6:]],.025)
    # Intake ducts and engine louvers
    oval(carbon,(i*.36,.05,-3.218),(.206,.123,.052))
    for k in range(5):
        z=-2.55+k*.113
        box(navy,(i*(.746+k*.008),.038,z),(.023,.24,.073),-.34,'X')
    tube(slate,[(i*.4,-.48,-2.46),(i*.48,-.593,-2.26),(i*.49,-.688,-1.9)],.065)
    rod(carbon,(i*.49,-.688,-1.9),(i*.49,-.694,-1.88),.059)
    # Door seals and wing-root grips
    tube(slate,[(i*.777,.4,-.91),(i*.837,-.12,-.95),(i*.83,-.19,.545),(i*.796,.363,.563)],.013)
    box(metal,(i*.779,.29,.36),(.056,.052,.23))
    oval(carbon,(i*.345,.796,.012),(.274,.333,.144))
    oval(navy,(i*.34,.757,-.293),(.269,.212,.19))
    oval(carbon,(i*.509,.99,-.307),(.063,.095,.076))
    oval(ivory,(i*.34,.993,-.31),(.192,.201,.207))
    oval(navy,(i*.34,1.01,-.422),(.194,.11,.113))
    oval(red,(i*.34,1.152,-.31),(.072,.052,.146))
box(navy,(0,.74,-1.02),(1.21,.13,.28))
rod(navy,(0,.566,2.62),(0,1.02,2.8),.048,.016)

# Cambered wing sections, inset flaps, movable ailerons, tip lenses.
for i in sides:
    part('wings',finish='paint')
    def wing(x,t,face=1):
        q=x/6.18
        chord=2.26-.75*q-4.9*max(0,q-.94)
        z=-1.566+.97*q+3.8*max(0,q-.94)+chord*t
        h=.21*sqrt(t)*(1-t)*(1.65-.44*q)
        return (i*x,-.269+.086*x+h*face+.033*sin(t*pi)+.95*max(0,x-5.91),z)
    spans=[0,.87,1.11,1.18,2.68,2.73,3.29,4.05,4.34,4.49,5.17,5.32,5.79,5.91,6.09,6.18]
    chord=[0,.009,.028,.071,.123,.171,.26,.4,.59,.76,.773,1]
    def color(a,b):
        if a>=12:return red
        if a in (7,10):return navy
        if a in (8,11):return gold
        if a==9:return red
        if b<4:return red
        if b==4:return navy
        if b==9:return slate
        if a==2:return navy
        return ivory
    for face in sides:
        rows=[[wing(x,t,face) for t in chord] for x in spans]
        grid([r[:10] for r in rows],color)
        grid([r[9:] for r in rows[:7]],lambda a,b:color(a,b+9))
        grid([r[9:] for r in rows[-4:]],lambda a,b:color(a+12,b+9))
        part('roll'+str(i),(i*3.29,.014,.36),'paint')
        grid([r[9:] for r in rows[6:13]],lambda a,b:color(a+6,b+9))
        part('wings',finish='paint')
    grid([[wing(6.18,t,f) for t in chord] for f in sides],red)
    for x in [1.2,2.73,3.29,5.8]:
        tube(slate,[wing(x,t) for t in chord],.008,5)
    for x in [1.4,2.6,3.59,5.52]:
        rod(slate,wing(x,.737),wing(x,.814),.026)
    for x in [1.64,2.19]:
        a=Vector(wing(x,.395))
        rod(navy,a,a+Vector((0,.013,0)),.11,n=16)
        rod(metal,a,a+Vector((0,.019,0)),.081,n=16)
    for k in range(6):
        a=Vector(wing(1.02,.37+.063*k))
        box(carbon,a,(.25,.017,.084))
    # White racing chevron over the orange outer panel
    for a in [.26,.47]:
        pts=[(4.53,a),(4.8,a-.12),(5.12,a),(5.12,a+.105),(4.8,a-.014),(4.53,a+.105)]
        mesh([(x,y+.012,z) for x,y,z in (wing(*p) for p in pts)],[[0,1,4,5],[1,2,3,4]],ivory,False)
    # Tailplanes
    def tail(x,t):
        return (i*x,.459+.061*x,3.82+.37*x+t*(1.55-.32*x))
    grid([[tail(x,t) for t in (0,.16,.7,.73,1)] for x in (0,1.11,1.33,1.41,1.87,2.02)],
         lambda a,b:navy if b==2 or a==1 else gold if a==2 else red if a>=3 or b==0 else ivory)
    tube(red,[tail(x,0) for x in [0,1.87,2.02]],.046)
    part('lights',finish='glow')
    oval('ff361b' if i<0 else '39ffab',wing(6.15,.26),(.069,.068,.125))
    oval('ffefc8',wing(3.59,.006),(.138,.066,.064))

# Swept fin with a twin-stripe cap and anti-collision beacon.
part('fin',finish='paint')
for side in sides:
    def rudder(h,t):
        return (side*(.098-.033*h),h,3.42+.801*(h-.44)+t*(2.096-.773*(h-.44)))
    grid([[rudder(h,t) for t in [0,.071,.77,.79,1]] for h in [.31,.64,1.63,1.741,1.85,1.94,2.15]],
         lambda a,b:navy if b==2 or a==3 else ivory if a==2 else gold if a==4 else red)
    # Alpine insignia
    for y,z,size in [(1,4.63,.36),(1,4.98,.31)]:
        mesh([(side*.079,y,z-size),(side*.079,y+size,z+.09),(side*.079,y,z+size)],[[0,1,2]],ivory)
box(red,(0,2.14,5.18),(.083,.06,.782))
rod(red,(0,.44,3.42),(0,2.14,4.8),.096,.042)
rod(navy,(0,.34,5.51),(0,2.14,5.57),.089,.035)
part('lights',finish='glow')
oval('ff3820',(0,2.197,5.46),(.052,.062,.093))

# Tricycle undercarriage with fork, brake disc, hubs and polished oleos.
part('gear',finish='alloy')
for side in [-1,0,1]:
    x=side*1.4
    z=.48 if side else -2.52
    r=.322 if side else .252
    y=-1.46+r
    rod(navy,(side*.5,-.43,z-.09),(x,y,z),.09,.044)
    rod(metal,(side*.916,-.767,z-.05),(x,y,z),.048,.043)
    rod(metal,(x-.135,y,z),(x+.135,y,z),r*.5,n=16)
    for f in sides:
        rod(carbon,(x+f*.134,y,z),(x+f*.146,y,z),r*.378,n=14)
        rod(metal,(x+f*.146,y,z),(x+f*.153,y,z),r*.22,n=12)
    part('rubber')
    grid([[(x+.107*cos(a),y+(r-.083+.083*sin(a))*sin(tau*j/20),z+(r-.083+.083*sin(a))*cos(tau*j/20))
           for j in range(20)] for a in [tau*k/10 for k in range(11)]],tire,True)
    part('gear',finish='alloy')
    if side:
        rod(navy,(side*.8,-.35,z-.6),(x,y+.09,z),.033)
        oval(red,(x,y+.12,z+.044),(.157,.186,.392))
part('prop',(0,.06,-3.29),'paint')
for k in range(3):
    R=Matrix.Rotation(k*tau/3,3,'Z')
    grid([[Vector((0,.06,-3.29))+R@Vector((w*sin(tau*j/10)+x,r,.033*cos(tau*j/10)+.19*w*sin(tau*j/10)))
           for j in range(10)] for r,w,x in [(.12,.046,0),(.44,.095,0),(.95,.084,.042),(1.14,.073,.08),(1.2,.064,.096),(1.25,.026,.121)]],
         lambda a,b:carbon if a<3 else gold,True,True)
part('spinner',finish='alloy')
loft(lambda a,b:red if a<3 else metal,[(-3.927,.024,.024,.06),(-3.86,.16,.16,.06),(-3.73,.28,.28,.06),
     (-3.57,.363,.363,.06),(-3.42,.387,.387,.06),(-3.35,.398,.398,.06)],24)
bake()


# Corrugated steel airfield hangar and projecting eaves.
asset('hangar',(0,0,33),1.73)
box('929da0',(0,3.84,0),(24,7.83,20))
for k in sides:
    mesh([(-12,7.72,k*10),(12,7.72,k*10),(0,11.621,k*10)],[[0,1,2]],ivory,False)
    box('954434',(6.24*k,9.794,0),(13.37,.477,21.97),-k*.309)
    for j in range(19):
        box('c46048',(6.24*k,10.062,j*1.18-10.62),(13.28,.087,.105),-k*.309)
    box(red,(12.04*k,1.25,0),(.26,2.5,20.35))
    for j in range(9):
        box(metal,(12.05*k,4,j*2.4-9.6),(.168,7.9,.138))
    box(navy,(12.08*k,5.91,0),(.318,1.43,19))
    for j in range(15):
        box(ivory,(12.26*k,5.9,1.27*j-8.9),(.089,1.51,.123))
box(navy,(0,3.679,10.12),(21.74,7.408,.255))
for j in range(6):
    x=(j-2.5)*3.47
    box('627986',(x,3.41,10.337),(3.398,6.78,.185))
    box('223e4d',(x,5.091,10.453),(3.227,1.387,.089))
    for y in [1,2,3,4,6]:
        box('889599',(x,y,10.462),(3.351,.046,.078))
    box(ivory,(x+1.605,3.44,10.515),(.105,6.84,.137))
    box('ffb228',(x,.32,10.499),(3.256,.163,.067))
box(red,(0,7.595,10.311),(24,.426,.7))
box('303744',(0,.014,13.141),(25,.035,6.3))
bake()

asset('tower',(23,0,-29),1.7)
rod('d6dad1',(0,0,0),(0,13.44,0),3.43,3.01,10)
for k in range(4):
    rod(slate,(0,k*3.05+1.62,0),(0,k*3.05+2.45,0),3.49-.102*k,n=10)
for j in range(8):
    a=j*pi/4
    rod(ivory,(3.42*sin(a),0,3.42*cos(a)),(3.07*sin(a),13.681,3.07*cos(a)),.148)
rod(navy,(0,12.49,0),(0,14.53,0),3.26,5.5,12)
rod(red,(0,14.5,0),(0,15.35,0),5.921,n=12)
rod(ivory,(0,15.37,0),(0,16.06,0),4.33,n=12)
part('windows',finish='paint')
rod('204862',(0,16,0),(0,19.1,0),4.12,5.05,12)
part('body')
for j in range(12):
    a=j*tau/12
    rod(carbon,(4.12*sin(a),16,4.12*cos(a)),(5.1*sin(a),19.2,5.1*cos(a)),.13)
    rod(navy,(5.71*sin(a),15.3,5.71*cos(a)),(5.71*sin(a),16.6,5.71*cos(a)),.068)
loop(metal,[(5.71*sin(k*tau/12),16.6,5.71*cos(k*tau/12)) for k in range(12)],.055)
rod(ivory,(0,19,0),(0,19.56,0),5.71,n=12)
rod(red,(0,19.56,0),(0,20.72,0),5.71,2.56,12)
rod(slate,(0,20,0),(0,26,0),.149,.066)
oval(ivory,(1.557,21.1,0),(1.15,1.17,1.15))
part('beacon',finish='glow')
oval(red,(0,26.06,0),(.208,.235,.208))
bake()

# Sewn delta wing with curved battens, kingpost, flying wires and hang strap.
asset('delta',(0,2,-18))
part('sail')
for side in sides:
    def pt(x,t):
        f=x/5.877
        chord=3.483-2.597*f
        z=-2.53+4.003*f+t*chord
        y=1.701-.763*f+.309*sin(t*pi)-.047*(sin(10*f*pi)**2)*sin(t*pi)-.121*t*f
        return (x*side,y,z)
    def color(a,b):
        rib=a//4
        if b==0 or rib==9:return red
        if b==1 or rib==8 or b==8:return navy
        if b<2+rib%4:return ivory
        if rib<2:return red
        return 'ffb118' if rib<7 else ivory
    grid([[pt(i*5.877/40,t) for t in [0,.067,.098,.23,.344,.511,.633,.83,.969,1]] for i in range(41)],color)
    for j in range(1,10):
        tube(slate,[pt(5.877*j/10,k/10) for k in range(11)],.009,5)
    rod(red,pt(0,0),pt(5.877,0),.069,.041)
    rod(metal,(0,1.51,0),(.791*side,-.49,-.745),.043)
    for tip in [(0,1.71,-2.53),pt(4.86,0),(0,1.673,1.393)]:
        rod(carbon,tip,(.791*side,-.49,-.745),.01,n=5)
        rod(slate,tip,(0,2.797,-.31),.009,n=5)
rod(metal,(0,1.66,-2.53),(0,1.668,1.394),.052)
rod(metal,(0,1.53,-.31),(0,2.796,-.31),.025)
rod(carbon,(0,1.671,0),(0,.16,.09),.045)
rod(navy,(-.79,-.49,-.745),(.79,-.49,-.745),.043)
bake()


# Folding survey quad, gimbal, lens barrel and pitched propeller blades.
asset('survey',(0,2,13),.15)
part('shell',finish='paint')
loft(lambda a,b:navy if 5<=b<=10 else red if a==1 else ivory,
     [(-1.168,.414,.146,.018),(-.992,.616,.271,.07),(-.734,.65,.301,.094),
      (.051,.688,.326,.059),(.928,.526,.281,.109),(1.24,.38,.179,.109)])
for side in sides:
    for k in range(6):
        box(carbon,(side*(.633-.017*k),.165,.14+k*.122),(.063,.13,.071),.23,'X')
    oval(navy,(.276*side,.127,-1.144),(.149,.13,.091))
    oval(glass,(.276*side,.127,-1.202),(.091,.081,.046))
    rod(slate,(side*.407,-.079,-.799),(side*.401,-.461,-.876),.106)
    for end in sides:
        x,z=1.74*side,1.49*end
        tube(navy,[(.449*side,.134,.58*end),(.976*side,.083,.929*end),(x,.085,z)],[.226,.14,.119])
        rod(ivory,(.687*side,.151,.745*end),(.876*side,.166,.878*end),.19)
        rod(slate,(x,-.161,z),(x,.393,z),.182,.231,16)
        rod(red,(x,.29,z),(x,.36,z),.234,n=16)
        rod(navy,(x,.395,z),(x,.578,z),.158,.071,12)
        rod(navy,(x,-.14,z),(x,-.88,z),.107,.059)
        oval(teal if end==1 else red,(x,-.865,z),(.104,.082,.125))
        for k in sides:
            a=side*end*.391
            grid([[(x+k*(t*cos(a)-v*w*sin(a)),.478+v*w*.21,z+k*(t*sin(a)+v*w*cos(a)))
                   for v in [-1,1]] for t,w in [(.09,.082),(.44,.122),(1.037,.077),(1.151,.04)]],
                 lambda a,b:gold if a==2 else carbon,False,False,False)
part('gimbal',finish='alloy')
rod(carbon,(-.471,-.452,-.861),(.471,-.452,-.861),.129)
box(slate,(0,-.464,-.901),(.698,.605,.61))
for z,r,c in [(-1.112,.327,carbon),(-1.23,.305,metal),(-1.263,.29,carbon),(-1.35,.261,navy),(-1.373,.217,glass)]:
    rod(c,(0,-.461,z),(0,-.461,z-.059),r,n=24)
oval('47b1bb',(-.082,-.405,-1.434),(.047,.044,.009),10)
bake()

# Harnessed flyer. Splayed limbs in freefall, close harness for the power pack.
for prone in (True,False):
    asset('jumper' if prone else 'rocketeer',(9 if prone else 13,1.6,10),.093)
    tube(red,[(0,-.211,0),(0,.068,0),(0,.381,0),(0,.509,0),(0,.603,0)],
         [.196,.203,.265,.239,.126],16)
    for s in sides:
        tube(navy,[(s*.101,-.172,0),(s*.195,-.37,0),
                   (s*(.412 if prone else .214),-.65,-.08)],[.16,.149,.113],12)
        knee=Vector((s*(.412 if prone else .214),-.65,-.08))
        foot=Vector((s*(.571 if prone else .236),-1.063,.331 if prone else .084))
        tube(red,[knee,knee.lerp(foot,.41),foot],[.116,.126,.081],10)
        rod(ivory,knee.lerp(foot,.46),knee.lerp(foot,.614),.123,.118)
        oval(carbon,foot,(.107,.139,.204),10)
        box(slate,foot+Vector((0,-.103,-.022)),(.18,.043,.344))
        elbow=Vector((s*.545,.341 if prone else .12,-.116))
        hand=Vector((s*.689,.751 if prone else .03,-.486))
        shoulder=Vector((s*.186,.473,0))
        tube(red,[shoulder,shoulder.lerp(elbow,.26),elbow,elbow.lerp(hand,.472),hand],
             [.124,.132,.092,.103,.074],12)
        rod(ivory,shoulder.lerp(elbow,.39),shoulder.lerp(elbow,.57),.127,.119)
        rod(navy,elbow.lerp(hand,.65),hand,.104,.087)
        oval(carbon,hand,(.107,.098,.124),10)
        tube(navy,[(s*.142,.41,.207),(s*.174,.564,.082),(s*.146,.535,-.149),
                   (s*.133,.298,-.235),(s*.146,.049,-.139),(s*.23,-.12,.057)],.041)
        box(metal,(s*.134,.317,-.264),(.085,.094,.032))
    rod(carbon,(0,-.04,0),(0,.032,0),.236,n=16)
    box(slate,(0,.211,.217),(.488,.755,.203))
    box(red,(0,.222,.322),(.384,.623,.081))
    for s in sides:
        box(navy,(s*.121,.216,.362),(.048,.619,.026))
        box(ivory,(s*.078,.324,.377),(.175,.046,.021),s*.571)
    part('helmet',finish='paint')
    oval(ivory,(0,.824,-.042),(.248,.281,.261),20)
    oval(navy,(0,.838,-.14),(.252,.187,.229),20)
    oval(glass,(0,.842,-.191),(.232,.146,.197),16)
    for s in sides:
        rod(slate,(s*.218,.842,-.055),(s*.261,.842,-.055),.081,n=12)
    if not prone:
        part('turbines',finish='alloy')
        for s in sides:
            x=s*.31
            oval(slate,(x,.127,.352),(.199,.661,.216),16)
            for y,r,col,h in [(-.47,.204,carbon,.19),(-.302,.211,metal,.038),(-.144,.211,red,.169),
                              (.042,.211,slate,.319),(.349,.21,red,.163),(.521,.197,navy,.043),(.59,.159,metal,.113)]:
                rod(col,(x,y,.355),(x,y+h,.355),r,n=16)
            for j in range(6):
                box(navy,(x,.069+j*.049,.562),(.15,.026,.019))
            tube(metal,[(x,.584,.356),(x*1.58,.433,.29),(x*1.83,.066,.083),(s*.686,.047,-.489)],.041)
    bake()

# Ram-air canopy. Full cells bulge between the attachment seams.
asset('canopy',(-15,2,18),.31)
for k in range(-6,7):
    def para(a,t,h):
        r=5.05+h+.26*sin(pi*t)
        return (r*sin(a),1.55+r*cos(a),-1.44+2.89*t)
    sheets=[]
    for face in sides:
        rows=[]
        for j in range(7):
            a=(k+j/6-.5)*.175
            rows.append([para(a,t,face*(.154+.218*sin(pi*j/6)**.59)*(1-.84*t**3))
                         for t in [0,.07,.219,.517,.746,.87,.946,1]])
        sheets.append(rows)
        grid(rows,lambda a,b:navy if b==0 or abs(k)==5 else ivory if b==5 or abs(k) in [1,4] else gold if abs(k)==2 else red)
    for idx in [0,-1]:
        grid([[row[idx] for row in sheet] for sheet in sheets],navy if idx==0 else red)
    if abs(k)==6:
        grid([sheet[0 if k<0 else -1] for sheet in sheets],navy)
    for t in [.14,.73]:
        tip=para(k*.175,t,-.237)
        junction=(tip[0]*.48,tip[1]*.45,tip[2]*.51)
        tube(slate,[tip,junction,((1 if k>0 else -1)*.192,.466,0)],.009,5)
bake()

# Narrow-gauge 0-6-0 saddle tank. Forward is -Z.
ink, paint, trim, warm='152335','067674','ffc14a','ed4727'
asset('Sundog',(0,0,0))
box(ink,(0,.86,0),(2.25,.37,6.4))
box(warm,(0,1.09,0),(2.42,.16,6.6))
rod(ink,(0,1.8,-2.95),(0,1.8,1.3),.87,n=24)
for z in [-2.87,-2,-.7,.64]:
    rod(trim,(0,1.8,z),(0,1.8,z+.09),.9,n=24)
for z in [-2.55,-1.38,-.26]:
    h=3.74 if z<-2 else 3
    tube(ink if z<-2 else trim,[(0,y,z) for y in [2.45,2.71,h-.39,h-.13,h]],[.43,.25,.3,.48,.45],16)
    rod(trim,(0,h-.12,z),(0,h-.02,z),.49,n=16)
    if z>-2: oval(trim,(0,h,z),(.45,.19,.45))
for i in range(-5,6): rod(warm,(i*.22,.95,-3.12),(i*.25,.2,-4+abs(i)*.12),.07)
box(paint,(0,1.72,2),(2.48,1.31,2.46))
for z in [.83,3.13]:
    for x in [-1.12,0,1.12]: box(paint,(x,2.97,z),(.17,1.56,.16))
    for x in [-.56,.56]: box(glass,(x,3,z),(.95,1.15,.11))
    for y in [2.36,3.54]: box(trim,(0,y,z),(2.54,.12,.22))
for sign in sides:
    box(ink,(sign*.7,3.87,2),(1.54,.18,3),-.17*sign)
    for z in [.53,3.47]: box(trim,(sign*.7,3.87,z),(1.54,.15,.1),-.17*sign)
    x=1.18*sign
    box(glass,(x,2.95,2),(.1,1.15,2.21))
    for z in [1,1.94,3]: box(paint,(x,2.96,z),(.22,1.32,.16))
    for y in [1.28,2.35,3.56]: box(trim,(x,y,2),(.18,.1,2.55))
    rod(trim,(x,1.56,-2.84),(x,1.56,1.5),.06)
    rod(trim,(x,1.8,2),(x*1.09,1.8,2),.43,n=16)
    for z in [2.8,-2.6]:
        rod(trim,(sign,1.48,z),(sign,1.95,z),.16)
        oval('fff0ac',(sign,1.72,z),(.15,.15,.13))
box(paint,(0,4.08,2),(1.21,.32,1.47))
box(ink,(0,4.28,2),(1.47,.12,1.67))
rod(trim,(0,1.77,3.21),(0,1.77,3.31),.49,n=24)
for i in range(8):
    a=i*pi/4
    box(warm,(.26*cos(a),1.77+.26*sin(a),3.33),(.32,.083,.04),a)
for i,z in enumerate([-1.53,0,1.53]):
    part('wheel'+str(i),(0,.72,z))
    for sign in sides:
        x=sign*.95
        for c,r,d in [(ink,.72,1.16),(warm,.62,1.21),(ink,.47,1.235),(trim,.18,1.28)]:
            rod(c,(x,.72,z),(d*sign,.72,z),r,n=20)
        for j in range(5): box(trim,(1.24*sign,.72,z),(.05,.08,1.09),j*pi/5,'X')
part('link')
for sign in sides:
    box(metal,(1.32*sign,.72,0),(.11,.16,3.32))
    for z in [-1.53,0,1.53]: rod(ink,(1.35*sign,.72,z),(1.44*sign,.72,z),.13)
bake()

asset('Depot',(9,0,0),1.4)
box(bark,(0,.4,0),(6,.8,22))
box(oak,(0,.85,0),(6.2,.16,22))
box('f6c472',(1,2.84,0),(3.75,4,10))
for z in range(-5,6):
    box(wood,(-.94,2.83,z),(.1,4,.09))
    if z%2==0:
        box(ink,(-1,2.96,z),(.17,2,1.36))
        box('ffdf9c',(-1.1,2.96,z),(.1,1.7,1.06))
        box(wood,(-1.17,2.96,z),(.13,1.9,.1))
for sign in sides:
    box('a33221',(.8+1.67*sign,5.26,0),(3.66,.26,12),-.31*sign)
    for z in range(-5,6):
        box(warm,(.8+1.67*sign,5.4,z),(3.66,.06,.11),-.31*sign)
    for z in [-5,-2,2,5]: box(wood,(-2.36,2.8,z),(.16,4,.16))
    box(bark,(0,.96,10.56*sign),(6,.09,.25))
    box(trim,(-3,.96,5.4*sign),(.15,.07,10.3))
box(wood,(1.6,5,3),(.74,4,.84))
box(bark,(1.6,7,3),(.91,.35,1))
bake()

asset('Cactus',(-6,0,0))
rod('347559',(0,0,0),(0,4,0),.35,.27)
oval('498961',(0,4,0),(.27,.27,.27),8)
for sign in sides:
    y=1.69+.49*sign
    tube('529857',[(0,y,0),(.71*sign,y,0),(.94*sign,y+.25,0),(.94*sign,y+1.32,0)],[.25,.23,.23,.2])
    oval('f55342',(.94*sign,y+1.32,0),(.2,.27,.2),8)
bake()

asset('Clipper',(16,0,0))
loft('fff0c5',[(-7,.12,.12,0),(-6,1.85,1.7,0),(-4,2.65,2.46,0),(-1,2.95,2.8,0),(2,2.7,2.5,0),(5,1.9,1.7,0),(7,.48,.46,0)],24)
for z,r in [(-4,2.65),(-1,2.96),(2,2.7),(5,1.92)]:
    loop(warm,[(r*sin(a*pi/12),.94*r*cos(a*pi/12),z) for a in range(24)],.11)
for sign in sides:
    box(warm,(1.77*sign,0,5.68),(3.5,.24,2.57),.3*sign,'Y')
    box(paint,(0,sign*1.92,5.54),(.24,3,2.3),-.32*sign,'X')
    for z in [-3,1]:
        rod(bark,(1.8*sign,-1.4,z),(.65*sign,-3.7,z*.62),.055)
box(paint,(0,-3.6,-.59),(1.65,1.3,4.1))
box(trim,(0,-3,-.59),(1.76,.21,4.26))
for z in [-2,-1,0,.91]:
    box(ink,(0,-3.46,z),(1.74,.65,.65))
bake()

asset('Windpump',(24,0,0))
for sign in sides:
    for other in sides: rod(bark,(sign*1.72,0,other*1.72),(sign*.36,10,other*.36),.15)
    for h in [1,3,5,7,9]:
        w=1.72-.136*h
        rod(oak,(-w,h,w*sign),(w,h,w*sign),.1)
        rod(wood,(-w,h,w*sign),(w-.27,h+2,(w-.27)*sign),.09)
rod(ink,(0,10,-.6),(0,10,1.24),.22)
part('vane',(0,10,1.27))
for j in range(12):
    a=j*pi/6
    rod(metal,(0,10,1.27),(3*sin(a),10+3*cos(a),1.27),.08)
    box(ivory if j%3 else warm,(2.74*sin(a),10+2.74*cos(a),1.29),(.93,1.89,.12),-a)
oval(trim,(0,10,1.32),(.46,.46,.31))
bake()

asset('Bison',(32,0,0))
oval('59342b',(0,1.32,0),(.66,.78,1.37))
oval('3c2523',(0,1.61,-.66),(.8,1,.84),10)
oval('271d21',(0,1.32,-1.51),(.55,.67,.47))
oval(oak,(0,1.11,-1.88),(.39,.26,.25),8)
for sign in sides:
    tube(ivory,[(sign*.41,1.54,-1.42),(sign*.71,1.67,-1.42),(sign*.76,1.95,-1.42)],[.17,.11,.02])
    for z in [-.82,.84]:
        rod('392424',(sign*.39,1,z),(sign*.44,0,z),.21,.14)
bake()

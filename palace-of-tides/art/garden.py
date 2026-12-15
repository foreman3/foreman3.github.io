# Hero silhouettes, architecture and wildlife.
start('tree','alloy')
for i in range(11):
    a=i*2.4
    r=2.4+1.1*sin(i*7)+.4
    def branch(t):
        b=a+.9*sin(t*5)*min(1,2*t)
        d=.21+1.6*max(0,.2-t)+r*max(0,(t-.42)/.58)**1.55
        return Vector((cos(b)*d+.32*sin(8*t),t*4.5+sin(3*t)-max(0,t-.5)*r*.45,sin(b)*d))
    tube(rnd.choice(['d1793b','f8ae57','b95e2e']),[branch(j/22) for j in range(23)],[.03+.26*(1-j/22)**1.4 for j in range(23)],10)
    for j in range(4):
        p=branch(.74+j*.085)
        v=Vector((cos(a+j*3)*.7,rnd.uniform(.49,1.67),sin(a+j*3)*.72))
        tube(copper,[p,p+v*.45+Vector((.14,-.1,0)),p+v],[.092,.063,.018])
        part('salt',finish='glass')
        for k in range(3):
            w=.53 if k==0 else .28
            box(rnd.choice(['fffaec','d2f7ff','ffdfb9']),p+v+Vector((k*.25,k*.17,0)),(w,w,w),i+j+k)
        part('body',finish='alloy')
bake()
start('pillar','matte')
lathe('f7e6c9',[(0,.48),(.2,.48),(.24,.4),(.37,.37),(.44,.3),(3.6,.26),(3.72,.4),(3.92,.49),(4,.49)])
for i in range(14):
    a=i*tau/14
    rod('f3dfc3',(.288*cos(a),.45,.288*sin(a)),(.25*cos(a),3.61,.25*sin(a)),.044,.039)
part('fillet',finish='alloy')
for y,r in [(.17,.49),(.38,.357),(3.56,.308),(3.79,.46),(4,.51)]:
    cyl(brass,r,y-.034,y+.034)
bake()
start('plinth','matte')
lathe('fff1cf',[(0,1),(.12,1),(.18,.92),(.22,.83),(.78,.73),(.84,.91),(.94,.92)],32)
part('inlay',finish='alloy')
for y,r in [(.18,.95),(.29,.84),(.79,.89),(.94,.93)]:
    cyl(brass,r,y-.026,y+.026)
cyl(teal,.884,.966,.995)
bake()
start('wheel','alloy')
for j in range(16):
    a=tau*j/16
    rod(oak,(0,0,0),(cos(a)*2,sin(a)*2,0),.083)
    box(wood,(cos(a)*2,sin(a)*2,0),(.52,.08,.9),a)
    for s in sides:oval(gold,(cos(a)*1.91,sin(a)*1.91,s*.42),(.08,)*3,8)
for s in sides:circle(brass,0,0,.35*s,1.92,.106)
rod(copper,(0,0,-.76),(0,0,.76),.35,n=24)
bake()
start('aerostat')
rows=[]
for i in range(24):
    a=pi*i/23
    rows.append([((1+.035*sin(j*pi/4))*cos(j*tau/96)*sin(a),-cos(a)*1.1-.52*max(0,cos(a))**4,(1+.035*sin(j*pi/4))*sin(j*tau/96)*sin(a)) for j in range(96)])
grid(rows,lambda i,j: red if i in (7,8,15,16) else ivory if j//8%2 else gold,True,True)
box(wood,(0,-1.81,0),(.47,.35,.47))
for s in sides:
    for k in sides:rod(bark,(s*.22,-1.79,k*.22),(s*.246,-1.27,k*.246),.012)
bake()
for name in ['shark','fish']:
    start(name)
    big=name=='shark'
    c='50809c' if big else 'ff9a17'
    h=.28 if big else .55
    rows=[]
    for x,r in [(-1.26,.05),(-1,.11),(-.5,.57),(.12,1),(.53,.9),(.89,.57),(1.11,.11)]:
        rows.append([(x,r*h*cos(tau*j/16),.24*r*sin(tau*j/16)) for j in range(16)])
    grid(rows,lambda i,j: ivory if 5<=j<=10 or (not big and i in (2,4)) else c,True,True)
    for s in sides:
        tube(c,[(-1.1,0,0),(-1.28,.23*s,0),(-1.5,s*.51,0)],[.1,.11,.006])
        tube(c,[(.27,0,s*.15),(.03,-.09,s*.44),(-.36,-.19,s*.82)],[.152,.084,.006])
        oval(navy,(.76,.062,.166*s),(.05,)*3)
    tube(c,[(0,h*.8,0),(-.04,h+.15,0),(-.26,h+.41,0)],[.161,.123,.006])
    bake()
start('coral')
for i in range(8):
    a=i*2.4
    p=Vector((.54*cos(a),rnd.random()+.5,.54*sin(a)))
    tube('ff5244',[(0,0,0),p*.6,p],[.11,.082,.034],6)
    for j in range(3):
        t=p*(.45+.2*j)
        tube('ff8c4f',[t,t+Vector((cos(i+j)*.27,.18,sin(i+j)*.27)),t+Vector((cos(i+j)*.32,.39,sin(i+j)*.32))],[.057,.043,.014],5)
bake()

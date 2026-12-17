ink='302039'
sun='ffb116'
asset('bumble',(0,0,0),.19)
oval(ink,(0,0,-.46),(.47,.44,.39),24)
oval(sun,(0,.01,-.15),(.53,.51,.43),24)
# striped abdomen
grid([[(.5*sin(a)*sin(i*tau/32),.45*cos(i*tau/32)*sin(a),.29-.66*cos(a)) for i in range(32)]
      for a in [i*pi/32 for i in range(1,32)]],lambda i,j: ink if i<14 or 19<=i<24 else sun if i<19 else ivory,True,True)
rod(ink,(0,0,.87),(0,-.08,1.06),.094,.002)
for s in sides:
    oval('172035',(s*.33,.09,-.676),(.174,.228,.155),16)
    oval(ivory,(s*.396,.18,-.798),(.045,.061,.04))
    tube(ink,[(s*.19,.31,-.52),(s*.22,.53,-.62),(s*.36,.656,-.73)],.028)
    oval(ink,(s*.36,.656,-.73),(.066,.074,.066))
    for i in range(3):
        z=i*.32-.41
        tube(ink,[(s*.25,-.18,z),(s*.5,-.31,z+.08),(s*.45,-.58,z+.21)],.042)
        oval(ink,(s*.45,-.58,z+.21),(.066,.068,.1))
    part('fan'+str(s),(s*.2,.34,-.12),'glass')
    for w,d,z in [(.62,.24,-.1),(.45,.185,.23)]:
        oval('caffff',(s*(.18+w),.34,z),(w,.045,d),20,-s*(z+.19),'Y')
        tube('fcffff',[(s*.2,.35,-.12),(s*(w+.16),.38,z-.12),(s*(w*1.87),.36,z+.024)],[.021,.017,.005])
    part('body')
bake()

asset('skep',(6,0,0))
for i in range(8):
    r=2.6-.031*i*i
    oval('dc7523' if i%2 else 'ffad32',(0,.52+i*.61,0),(r,.82,r),24)
oval(ink,(0,1.51,2.39),(.73,.91,.22),16)
box(wood,(0,.7,2.81),(2.1,.2,1.2))
for i in range(9):
    a=i*tau/9
    oval(ivory,(.51*cos(a),3.38+.51*sin(a),1.96),(.39,.18,.15),10,a)
oval(sun,(0,3.38,2.09),(.37,.37,.2))
bake()

asset('snail',(-6,0,0))
oval('f7aa75',(0,.41,.16),(.59,.42,1.8),16)
oval('ffc689',(0,.89,-1.03),(.56,.89,.49),16)
oval('cb4542',(0,1.34,.37),(.83,1.1,1.13),20)
for s in sides:
    tube('ffac67',[(s*.4,1.34,-1.1),(s*.56,2.12,-1.28)],.073)
    oval(ivory,(s*.56,2.12,-1.28),(.19,.21,.19))
    oval(ink,(s*.56,2.15,-1.42),(.1,.13,.1))
    tube('ffce73',[(s*.835*sqrt(1-(i/70)**2),1.34+i/65*sin(i*.21),.37+i/65*cos(i*.21)) for i in range(67)],.071)
bake()

asset('bell',(0,0,6))
grid([[ (r*cos(i*tau/18),y,r*sin(i*tau/18)) for i in range(18)] for r,y in [(.07,1.2),(.46,1),(.62,.55),(.64,.14),(.89,.01),(.9,-.12),(.8,-.16),(.55,.1),(.45,.71)]],lambda i,j: 'ffcf43' if i!=4 else 'fff8bb',True,True)
oval(wood,(0,-.13,0),(.23,.28,.23))
for s in sides: oval('50bd69',(s*.38,1.23,0),(.55,.13,.27),12,s*.4)
bake()

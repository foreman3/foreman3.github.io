# Wrapped box with a tied ribbon, viewed from slightly above.
asset('gift', (0,0,0), .16)
box('dc0730',(0,-.22,0),(1.85,1.43,1.85))
box('ff2733',(0,.48,0),(2,.44,2))
part('ribbon', finish='paint')
for angle in (0,pi/2):
    for side in sides:
        box('ffce32',(.94*sin(angle)*side,-.31,.94*cos(angle)*side),(.32,1.26,.05),angle,'Y')
        box('ffdc45',(1.01*sin(angle)*side,.48,1.01*cos(angle)*side),(.35,.45,.04),angle,'Y')
    box('ffcf2e',(0,.71,0),(.35,.04,2),angle,'Y')
for side in sides:
    tube('ffcf20',[(side*x,y,0) for x,y in ((0,.78),(.39,1.19),(.7,1.21),(.79,1.02),(.57,.84),(0,.77))],.115)
oval('ffed72',(0,.87,0),(.25,.2,.25))
bake()

# Six branches with mirrored barbs and a faceted, violet ice core.
asset('ice', (4,0,0), .08)
for i in range(6):
    a = i*pi/3
    def point(r,s=0):
        return (r*sin(a)+s*cos(a),r*cos(a)-s*sin(a),0)
    rod('8feaff',point(.1),point(1.23),.135,.065,5)
    for side in sides:
        rod('dfffff',point(.62),point(.95,side*.3),.095,.06,5)
    oval('ffffff',point(1.21),(.09,.09,.09),6)
rod('9e77ff',(0,0,-.1),(0,0,.14),.51,.42,6)
rod('e2bdff',(0,0,.14),(0,0,.32),.43,.02,6)
bake()

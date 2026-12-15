"""Miniatures viewed from the front (+Z). The stage animates the props separately."""
ink, rose, sky, cherry, lime, violet, cream = '201933','ff88a0','29cbed','f72e56','85dd39','8237d5','ffe1a2'
def egg(c,x,y,z,w,h=None,d=None,angle=0,n=12):
    oval(c,(x,y,z),(w,h or w,d or w),n,angle)
def eye(x,y,z,r):
    egg(ivory,x,y,z,r,r*1.1,r*.6)
    egg(ink,x,y,z+.52*r,r*.62,r*.79,r*.31)
    egg('ffffff',x-r*.19,y+r*.26,z+.83*r,r*.17,n=7)
def grin(y,z,w=.18):
    tube(ink,[(x*w,y+.06*x*x,z-.025*x*x) for x in [-1,-.7,-.4,0,.4,.7,1]],.021)
def face(y=.04,z=.4,r=.13):
    for i in sides:
        eye(i*.194,y,z,r)
        egg(rose,i*.32,y-.16,z-.044,.067,.036,.023,n=8)
    grin(y-.23,z+.019)
def dot(c,x,y,z,r):
    rod(c,(x,y,z-.022),(x,y,z+.022),r,n=20)
def scarf(c):
    egg(c,0,-.4,0,.48,.12,.395)
    box(c,(.28,-.5,.26),(.2,.36,.115),.27)
    box(yellow,(.31,-.57,.33),(.193,.044,.034),.27)
def ear(c,s):
    tube(c,[(s*.32,.21,0),(s*.41,.38,0),(s*.51,.64,0)],[.226,.16,.024],9)
    egg(rose,s*.42,.39,.118,.073,.16,.035,-s*.38)
def beak():
    egg(gold,0,-.116,.464,.148,.08,.166)
    egg('ed791a',0,-.183,.464,.11,.067,.11)
def hat(c):
    lathe(c,[(.28,.52),(.332,.53),(.35,.31),(.64,.37),(.68,.36)],24)
    cyl(cherry,.335,.35,.44)
def bellows(c):
    for s in sides:egg(c,s*.46,-.115,.02,.185,.3,.19,s*.44)

start('knight')
egg('647e9e',0,-.115,0,.57,.55,.48,n=22)
lathe('cad9ea',[(.025,.585),(.103,.58),(.24,.49),(.349,.32),(.39,.04)])
cyl(brass,.596,.023,.079)
egg(ink,0,-.08,.342,.546,.162,.16)
for s in sides:
    eye(s*.199,-.074,.48,.104)
    dot(brass,s*.507,-.088,.344,.057)
egg(metal,0,-.38,.24,.47,.261,.25,n=16)
for j in range(-2,3):
    box(navy,(j*.125,-.388,.495-.012*j*j),(.056,.205,.024))
tube(cherry,[(0,.36,0),(-.028,.54,0),(.13,.63,0),(.36,.6,0),(.56,.41,0),(.661,.1,0)],[.047,.08,.126,.138,.115,.025])
cyl(gold,.118,.35,.435)
bake()

start('snake')
path=[(.44,-.5,0),(.23,-.62,0),(-.2,-.64,0),(-.416,-.49,0),(-.42,-.29,0),(-.253,-.112,0),(.23,.063,0),(.394,.227,0),(.368,.39,0),(.18,.506,0),(-.215,.49,0)]
tube(yellow,[(-x,y,z) for x,y,z in path],[.012,.065,.109,.131,.135,.136,.132,.13,.13,.126,.119],12)
for i,(x,y,z) in enumerate(path[2:10]):
    egg('f09000',-x,y,.127,.038,n=8)
egg(yellow,.287,.467,.029,.317,.212,.212)
for s in sides:
    eye(.292+s*.137,.53,.211,.079)
    rod(cherry,(.31,.332,.221),(.31+.071*s,.195,.32),.02,.008)
bake()

start('pea')
egg(lime,0,-.102,0,.534,.53,.504,n=18)
eye(.196,-.1,.457,.155)
egg(ink,-.189,-.072,.46,.156,.143,.068)
rod(ink,(-.42,-.18,.32),(.14,.32,.45),.034)
grin(-.358,.448)
egg('366e25',0,-.54,0,.47,.074,.34)
egg(ink,0,.362,0,.677,.165,.504)
egg(navy,0,.41,0,.403,.303,.403)
box(cherry,(0,.269,.418),(1.04,.082,.115))
for a in [-.74,.74]:box(cream,(0,.485,.4),(.296,.039,.047),a)
bake()

start('moon')
tube(yellow,[(.12+.495*cos(i*.12),.54*sin(i*.12),0) for i in range(8,45)],
     [.016+.225*sin(j*pi/36) for j in range(37)],14)
eye(-.39,.13,.21,.097)
egg(ink,-.389,-.118,.22,.077,.122,.028)
bake()

for name,c in [('cat','ff9e34'),('cyan','1fd9ef'),('lion','ffc64c'),('bear','ab5830'),('seal','aacada'),('hippo','b492dc'),('rabbit','fff1dc'),('goose',ivory),('owl','b66437'),('crow','374368'),('cow','365cef'),('ox','9a4821'),('sheep',ivory)]:
    start(name)
    if name in ('lion','sheep'):
        for i in range(14):
            a=tau*i/14
            egg('e55a24' if name=='lion' else ivory,.488*cos(a),.458*sin(a),-.012,.19,n=10)
    if name in ('goose','owl','crow','seal'):
        egg(c,0,-.294,0,.421,.365,.374)
        egg(cream if name=='owl' else ivory,0,-.32,.21,.306,.292,.201)
        bellows(c)
        for s in sides:
            egg(gold if name!='seal' else slate,s*.169,-.61,.076,.152,.067,.193)
    if name in ('owl','crow','goose'):
        egg(c,0,.138,0,.52,.473,.426,n=18)
        for s in sides:
            if name=='owl':
                ear(c,s)
                egg(cream,s*.206,.16,.342,.259,.265,.114)
            eye(s*.204,.139,.431 if name=='owl' else .39,.195 if name=='owl' else .142)
        beak()
        if name=='crow':
            tube(c,[(0,.48,0),(-.1,.63,0),(-.339,.704,0)],[.136,.079,.008])
            egg('c1cde2',0,-.114,.519,.15,.07,.145)
        bake()
        continue
    egg(c if name!='sheep' else '4a3552',0,0,0,.549,.455,.452,n=18)
    for s in sides:
        if name in ('cat','cyan'):ear(c,s)
        if name in ('rabbit','bear','hippo','lion'):
            tall=.42 if name=='rabbit' else .17
            egg(c,s*.332,.45 if name=='rabbit' else .355,0,.166,tall,.155,-s*.28)
            egg(rose,s*.34,.455 if name=='rabbit' else .371,.109,.092,tall*.76,.058,-s*.28)
        if name in ('ox','cow','sheep'):
            egg(c,s*.527,.094,0,.191,.101,.119,-s*.4)
            if name!='sheep':
                tube(cream,[(s*.255,.27,0),(s*.522,.385,0),(s*.665,.65,0)],[.141,.096,.008])
        if name=='cyan':
            tube(ink,[(s*.194+j*.11,.042+.06*j*j,.442-.052*s*j) for j in [-1,-.5,0,.5,1]],.023)
        else:eye(s*.204,.083,.417,.116)
        if name in ('seal','cyan','cat'):
            for a in [-.14,0,.14]:
                rod(ink,(s*.225,-.139,.438),(s*.645,-.136+a,.461),.012,.005)
    if name in ('cow','ox','hippo'):
        egg(rose if name!='ox' else cream,0,-.17,.376,.4,.219,.202)
        for s in sides:egg(bark,s*.148,-.149,.553,.064,.047,.036)
        if name=='hippo':
            for s in sides:box(ivory,(s*.165,-.357,.5),(.095,.132,.091))
    else:
        for s in sides:egg(cream,s*.096,-.14,.396,.147,.119,.089)
        egg(cherry if name=='rabbit' else ink,0,-.07,.487,.099,.067,.063)
    if name=='bear':scarf(cherry)
    if name=='rabbit':
        for s in sides:box(ivory,(s*.047,-.26,.461),(.08,.115,.033))
    bake()

start('clown')
for s in sides:
    for j in range(5):
        egg([cherry,red,gold,sky,violet][j],s*(.416+.085*sin(j)),.348-j*.143,0,.168)
egg(ivory,0,-.042,0,.501,.512,.472,n=20)
for s in sides:
    eye(s*.207,.034,.423,.106)
    egg(sky,s*.227,.182,.38,.068,.107,.042,s*.4)
    egg(cherry,s*.295,-.19,.36,.094,.067,.036)
    egg(violet,s*.142,-.519,.214,.174,.106,.108,s*.22)
egg('ff1927',0,-.087,.501,.148)
tube(cherry,[(x*.05,-.328+.005*x*x,.411-.003*x*x) for x in range(-5,6)],.035)
rod(sky,(0,.338,0),(0,.686,0),.304,.02,14)
egg(gold,0,.686,0,.092)
bake()

start('eye')
egg(ivory,0,0,0,.602,.54,.531,n=24)
egg('1cabcc',0,0,.402,.377,.366,.195,n=20)
egg(navy,0,0,.561,.222,.236,.092,n=16)
egg('ffffff',-.097,.101,.639,.065)
for i in range(-2,3):
    a=.444*i
    rod(ink,(.54*sin(a),.488*cos(a),0),(.745*sin(a),.738*cos(a),0),.036,.012)
bake()
start('flamingo')
egg('ff699e',0,-.124,0,.445,.232,.293)
egg('f33068',-.125,-.115,.161,.382,.166,.123,.18)
tube('ff699e',[(.304,-.1,0),(.4,.08,0),(.31,.287,0),(.13,.42,0),(.2,.529,0)],[.118,.093,.078,.072,.09])
egg('ff699e',.233,.516,0,.19,.161,.181)
eye(.297,.56,.151,.051)
tube(ink,[(.361,.502,.03),(.519,.414,.03),(.522,.262,.03)],[.09,.07,.007])
rod('e64251',(0,-.29,0),(0,-.721,0),.029)
tube('e64251',[(.15,-.28,0),(.33,-.47,0),(-.24,-.42,0)],.024)
egg('e64251',.061,-.71,.034,.121,.033,.063)
bake()

start('soda')
lathe('f43355',[(-.536,.31),(-.486,.4),(.389,.4),(.49,.317)])
for y in [-.533,.511]:cyl(metal,.34,y-.028,y+.028)
circle(metal,0,.647,0,.122,.031)
for s in sides:
    eye(s*.166,.122,.359,.12)
    tube(navy,[(s*.357,0,0),(s*.55,.073,0),(s*.656,.275,0)],.042)
    egg(ivory,s*.666,.286,0,.093)
egg(ink,0,-.188,.387,.136,.177,.047)
egg(rose,0,-.281,.425,.091,.052,.024)
bake()
start('magician')
egg('a97858',0,-.066,0,.45,.466,.437)
hat(violet)
face(.015,.402)
for s in sides:egg(ivory,s*.157,-.179,.46,.214,.067,.073,s*.33)
rod(navy,(.33,-.54,.24),(.716,.341,.24),.038)
rod(ivory,(.687,.259,.24),(.728,.369,.24),.04)
bake()
start('berry')
lathe(cherry,[(-.531,.047),(-.372,.265),(-.15,.421),(.156,.5),(.312,.449),(.392,.22)])
for i in range(8):
    a=i*tau/8
    egg('429445',.313*cos(a),.394,.313*sin(a),.214,.06,.148)
    for j in range(2):egg(yellow,.363*cos(a+j*.3),-.21-j*.1,.363*sin(a+j*.3),.027,.049,.023)
face(.133,.462)
bake()
start('sleeper')
for s,c in zip(sides,[teal,sky]):
    box(c,(0,-.383+s*.112,0),(1.14,.19,.467),s*.053)
egg(cream,0,.046,0,.455,.396,.371)
for s in sides:
    tube(ink,[(.195*s+j*.114,.046+.06*j*j,.342-j*s*.048) for j in [-1,-.5,0,.5,1]],.018)
egg(ink,0,-.1,.361,.058,.083,.02)
tube(violet,[(0,.258,0),(-.048,.44,0),(-.241,.567,0),(-.526,.49,0),(-.628,.238,0)],[.44,.368,.219,.109,.028],16)
egg(ivory,-.628,.227,0,.106)
bake()
start('foot')
egg('ffb685',0,-.051,0,.38,.49,.228)
egg('ffb685',0,-.433,0,.262,.218,.182)
for i in range(5):
    r=.151-.016*i
    egg('ffb685',-.343+.205*i,.5-.015*i*i,.027,r,r*1.126,r)
bake()
start('snail')
egg(lime,0,-.32,0,.728,.189,.257)
egg(lime,-.413,-.037,0,.228,.375,.239)
for s in sides:
    x=-.421+s*.168
    rod('84bc29',(-.424+s*.066,.221,0),(x,.46,0),.033)
    eye(x,.47,.029,.111)
tube(ink,[(-.53,.024,.213),(-.415,-.032,.241),(-.311,.015,.213)],.022)
bake()
start('jar')
lathe('c3732b',[(-.565,.331),(-.497,.409),(.274,.409),(.403,.341)])
cyl('e72f4e',.392,.371,.551)
cyl(cream,.416,-.35,.202)
for i in sides:egg('bd7238',.068*i,-.084+i*.104,.41,.122,.177,.061,-.57)
bake()
start('gator')
egg('65bf3d',0,.116,0,.45,.31,.363)
for i in sides:
    egg(lime,i*.214,.319,0,.195)
    eye(i*.214,.333,.151,.128)
egg('418348',0,-.367,.232,.538,.112,.352)
egg('99264b',0,-.305,.259,.512,.081,.326)
egg(lime,0,-.042,.257,.644,.188,.417)
for s in sides:egg('385949',s*.32,.058,.492,.061)
for x in [-.301,0,.301]:rod('d5f3ff',(x,-.109,.568),(x,-.348,.56),.11,.008)
bake()
start('car')
box('fb3742',(0,-.093,0),(1.28,.333,.566))
egg('ff5042',-.036,.085,0,.489,.346,.269)
egg('7bd9f5',-.035,.155,.075,.403,.245,.196)
box('de142d',(-.05,.248,.263),(.053,.315,.067))
for s in sides:
    dot('ffdb57',s*.514,-.061,.291,.071)
    eye(s*.201,.154,.252,.076)
grin(-.187,.311)
bake()
start('surfer')
tube(yellow,[(-.254,-.4,.19),(.12,-.378,.19),(.274,-.244,.19),(.171,-.093,.19),(-.136,.024,.19),(-.205,.189,.19),(-.026,.311,.19),(.214,.276,.19)],.085)
egg('27bfcd',0,-.483,0,.74,.064,.261,.08)
egg('fd6156',0,-.55,0,.663,.038,.233,.08)
for s in sides:
    egg(navy,.122+s*.112,.274,.272,.105,.081,.042)
    rod(navy,(s*.05+.122,.309,.295),(.12,.299,.295),.019)
egg('ffc74c',.131,.463,.137,.284,.154,.197)
bake()
start('ace')
box(ivory,(0,0,0),(.801,1.152,.092))
for s in sides:
    x,y=s*.283,s*.444
    box(cherry,(x-.026,y,.057),(.028,.118,.022),-.38)
    box(cherry,(x+.026,y,.057),(.028,.118,.022),.38)
    box(cherry,(x,y-.014,.057),(.064,.022,.022))
bake()
for fruit,c in [('mango','ffab13'),('purple','9e4ae5'),('green','60c43a')]:
    start(fruit)
    egg(c,0,-.031,0,.487,.595,.403,-.325,n=18)
    egg('388d35',.341,.538,-.02,.255,.101,.091,-.394)
    rod(wood,(.144,.51,0),(.074,.724,0),.043)
    face(.041,.368)
    bake()
start('bee')
egg(gold,0,-.037,0,.401,.513,.354)
for y in [-.282,-.097]:egg(ink,0,y,0,.41+y*.147,.069,.366+y*.127)
for i in sides:
    egg('a9e9ff',i*.422,.077,-.171,.248,.357,.137,-i*.59)
    rod(ink,(i*.114,.37,0),(i*.242,.637,0),.018)
    egg(ink,i*.242,.637,0,.051)
    eye(i*.139,.164,.309,.109)
bake()
start('hydrant')
cyl(cherry,.324,-.483,.362)
egg(red,0,.327,0,.374,.263,.369)
cyl(brass,.433,-.587,-.447)
cyl(brass,.405,.256,.318)
cyl(cherry,.098,.556,.667)
rod(cherry,(-.647,-.101,0),(.647,-.101,0),.159)
for s in sides:
    rod(brass,(s*.489,-.101,0),(s*.572,-.101,0),.191)
    eye(s*.139,.068,.296,.112)
grin(-.221,.338)
bake()
for name,c in [('ninja',navy),('astronaut',ivory)]:
    start(name)
    egg(c,0,0,0,.56,.55,.502,n=18)
    if name=='ninja':
        cyl(cherry,.531,.223,.332)
        for s in sides:rod(red,(-.381,.259,0),(-.737,.372+s*.198,0),.103,.011)
        egg(cream,0,.034,.364,.478,.156,.176)
    else:
        for s in sides:egg(copper,s*.543,0,0,.117,.205,.206)
        egg(gold,0,.03,.306,.514,.439,.29)
        egg('074567',0,.03,.336,.481,.403,.296)
        egg('72efff',.186,.277,.523,.116,.042,.047,-.39)
    for s in sides:eye(s*.205,.043,.52 if name=='ninja' else .598,.107)
    bake()
start('mercury','alloy')
lathe('bddeff',[(-.482,.091),(-.401,.306),(-.202,.456),(.031,.46),(.32,.255),(.66,.015)])
for s in sides:
    tube('dbecff',[(s*.372,0,0),(s*.53,-.22,.092),(s*.241,-.241,.471),(s*.061,-.179,.504)],.078)
    eye(s*.167,.048,.417,.114)
bake()
start('bike')
for x,y,r in [(-.405,-.271,.274),(.417,-.276,.266),(0,.374,.267)]:
    circle(ink,x,y,0,r,.054)
    circle(brass,x,y,0,r-.045,.018)
    for i in range(5):
        a=i*tau/5
        rod(metal,(x,y,0),(x+r*cos(a),y+r*sin(a),0),.014)
loop(cherry,[(-.405,-.271,.065),(.417,-.276,.065),(0,.374,.065)],.048)
rod(sky,(0,.376,.063),(0,-.334,.067),.037)
box(navy,(.379,.168,.061),(.271,.088,.116))
rod(metal,(.367,.162,.065),(.273,-.168,.065),.03)
bake()
start('citrus')
dot('ffa614',0,0,0,.603)
dot('fff5c3',0,0,.048,.524)
dot('ffba1b',0,0,.082,.477)
for j in range(8):
    a=tau*j/8
    rod(cream,(0,0,.108),(.489*cos(a),.489*sin(a),.108),.022)
bake()
start('hHat')
cyl(ivory,.422,-.214,.341)
cyl('dbedff',.657,-.285,-.191)
cyl(red,.433,-.157,-.05)
for s in sides:box(ink,(s*.121,.142,.409),(.061,.268,.035))
box(ink,(0,.142,.422),(.204,.063,.035))
bake()
start('plantain')
tube(yellow,[(x*.13,.005*x*x,0) for x in range(-5,6)],[.025,.079,.096,.114,.117,.128,.131,.124,.102,.079,.039],12)
rod(oak,(.65,.129,0),(.721,.16,0),.041)
bake()
start('board')
egg('23d3df',0,0,0,.741,.068,.264,.066)
egg('ff5344',0,-.067,0,.624,.04,.219,.066)
bake()

# A bent knee in a striped sock taps the neon sign.
start('knee')
skin='ffbf83'
egg('3443c3',-.417,.109,0,.308,.232,.198,-.29)
rod(skin,(-.34,.045,0),(.244,.18,0),.177,n=20)
rod(skin,(.249,.181,0),(.169,-.18,0),.151,n=20)
egg(skin,.248,.177,0,.206,.207,.194)
rod(ivory,(.19,-.09,0),(.086,-.537,0),.168,n=20)
for y,c in [(-.123,sky),(-.194,cherry)]:
    rod(c,(.213+y*.231,y,0),(.201+y*.231,y-.047,0),.177,n=20)
egg(cherry,.275,-.554,0,.369,.151,.206,-.093)
egg(ivory,.572,-.576,0,.133,.106,.196)
box(ivory,(.298,-.663,0),(.749,.067,.394))
for x in [.221,.306,.391]:box(ivory,(x,-.482,.176),(.035,.119,.03),-.41)
bake()

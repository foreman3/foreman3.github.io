"""Stillpine lodge. Y-up metres, +Z forward. Build with Blender 5.2."""
import bpy, sys, struct, json, base64
from pathlib import Path
from math import sin, cos, tau, pi, exp
from mathutils import Vector

game=Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
V,F,U,C=[],[],[],[]
records={}
materials={}
sides=(-1,1)

def material(sheet):
    if sheet in materials: return materials[sheet]
    mat=bpy.data.materials.new(sheet)
    mat.use_nodes=True
    nodes=mat.node_tree.nodes
    link=mat.node_tree.links.new
    col=nodes.new('ShaderNodeVertexColor')
    col.layer_name='Tint'
    output=col.outputs[0]
    if sheet!='Fabric':
        image=nodes.new('ShaderNodeTexImage')
        image.image=bpy.data.images.load(str(game/(sheet+'.webp')))
        mix=nodes.new('ShaderNodeMixRGB')
        mix.blend_type='MULTIPLY'
        mix.inputs[0].default_value=1
        link(output,mix.inputs[1]); link(image.outputs[0],mix.inputs[2])
        output=mix.outputs[0]
    link(output,nodes.get('Principled BSDF').inputs['Base Color'])
    materials[sheet]=mat
    return mat

def finish(name,offset=(0,0,0),sheet='terrace'):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([(x,-z,y) for x,y,z in V],[],F)
    mesh.update()
    ob=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(ob)
    x,y,z=offset
    ob.location=(x,-z,y)
    mesh.materials.append(material('Fabric'))
    mesh.materials.append(material(sheet))
    uv=mesh.uv_layers.new()
    tint=mesh.color_attributes.new(name='Tint',type='BYTE_COLOR',domain='POINT')
    for i,c in enumerate(C): tint.data[i].color_srgb=(*[v/255 for v in c],1)
    for face in mesh.polygons:
        face.use_smooth=True
        face.material_index=int(U[face.vertices[0]] is not None)
    for loop in mesh.loops: uv.data[loop.index].uv=U[loop.vertex_index] or (0,0)
    mesh.calc_loop_triangles()
    buf=bytearray()
    for i,v in enumerate(mesh.vertices):
        x,y,z=v.co
        nx,ny,nz=v.normal
        buf.extend(struct.pack('<3h3b3B2H',*[round(a*10000) for a in (x,z,-y)],
            *[round(a*127) for a in (nx,nz,-ny)],*C[i],*[round(a*65535) for a in (U[i] or (0,0))]))
    for tri in mesh.loop_triangles: buf.extend(struct.pack('<3H',*tri.vertices))
    records[name]=[len(V),base64.b64encode(buf).decode()]
    V.clear();F.clear();U.clear();C.clear()

def tile(index,u,v):
    return ((index%2+min(.99,max(.01,u)))*.5,1-(index//2+min(.99,max(.01,v)))*.5)

def grid(rows,n,color,point,uv=None):
    start=len(V)
    for i in range(rows):
        t=i/(rows-1)
        for j in range(n):
            a=tau*(j/n-.5)
            xyz=point(i,a,t)
            V.append(xyz)
            U.append(uv(a,t,*xyz) if uv else None)
            c=color(i,a,t) if callable(color) else color
            C.append(bytes.fromhex(c))
            if i:
                k=start+i*n+j
                l=start+i*n+(j+1)%n
                F.append((k-n,l-n,l,k))

def loft(rows,c,n=16,uv=None,warp=None):
    # Each section gives height, lateral centre, depth centre and half axes.
    def section(i,a,t):
        y,x,z,w,d=rows[i]
        p=(x+w*sin(a),y,z+d*cos(a))
        return warp(a,t,*p) if warp else p
    grid(len(rows),n,c,section,uv)

def oval(c,x,y,z,w,h,d,n=12,uv=None):
    def section(i,a,t):
        b=(t-.5)*3.134
        return x+w*cos(b)*sin(a),y+h*sin(b),z+d*cos(b)*cos(a)
    grid(n//2+1,n,c,section,uv)

def tube(c,path,n=10,uv=None):
    centers=[Vector(p[:3]) for p in path]
    rows=[]
    for i,p in enumerate(centers):
        direction=(centers[min(i+1,len(path)-1)]-centers[max(0,i-1)]).normalized()
        normal=Vector((0,0,1)) if i==0 else rows[-1][1]
        if abs(normal.dot(direction))>.98: normal=Vector((0,1,0))
        side=direction.cross(normal).normalized()
        rows.append((side,side.cross(direction).normalized()))
    def section(i,a,t):
        r=path[i][3]
        return centers[i]+r*(sin(a)*rows[i][0]+cos(a)*rows[i][1])
    grid(len(path),n,c,section,uv)

# Facial relief. Fit the silhouette separately from the eyes, nose and mouth
# so the image stays in registration when the head turns.
def portrait(k):
    spa=k==2
    skin=['bb7959','985336','c77a4b'][k]
    cz=[.307,.34,.39][k]
    low=[.953,.896,.949][k]
    h=[.205,.198,.192][k]
    w=[.102,.094,.092][k]
    def shape(a,t,x,y,z):
        g=lambda u,v:exp(-((x-u)/v)**2)
        r=lambda u,v:exp(-((y-u)/v)**2)
        nose=.019*g(0,.012)*r(-.017,.032)+.015*g(0,.017)*r(-.035,.012)
        socket=.006*g(.033,.022)+.006*g(-.033,.022)
        lips=.007*g(0,.029)*r(-.058,.012)
        return x,y,z+max(0,cos(a))*(nose+lips-socket*r(0,.012)+.003*r(.017,.009))
    rows=[(-.121,.012,.061,.014),(-.117,.032,.056,.033),(-.105,.055,.038,.056),
          (-.086,.073,.016,.079),(-.068,.078,.006,.092),(-.057,.081,0,.1),
          (-.049,.084,-.004,.101),(-.042,.087,-.005,.102),(-.035,.089,-.006,.103),
          (-.027,.091,-.007,.105),(-.018,.092,-.008,.107),(-.008,.092,-.009,.108),
          (0,.092,-.011,.111),(.009,.093,-.012,.114),(.019,.094,-.013,.117),
          (.033,.095,-.015,.117),(.065,.093,-.018,.118),(.092,.084,-.02,.105),
          (.114,.066,-.023,.08),(.134,.034,-.021,.038),(.139,.002,-.022,.002)]
    def face(a,t,x,y,z):
        u=.5+max(-.352,min(.352,x/.21))
        if cos(a)<0: u=.5+(.35 if a>0 else -.35)
        if k==0:
            # Fan the beard out along the jaw instead of stretching one texel
            # between the cheek and ear.
            u=.5+.375*sin(a)*(1-.073*max(0,-y/.11))
            if cos(a)<0: u=.5+(.36 if a>0 else -.36)
        if spa:
            edge=.295-.088*max(0,min(1,(-y-.045)/.060))
            u=.5+edge*sin(a) if cos(a)>0 else .5+(.29 if a>0 else -.29)
        return tile(0 if spa else k,u,cz-y/h*low)
    loft([(y,0,z,b*w/.094,d) for y,b,z,d in rows],'ffffff',48,face,shape)
    for s in sides:
        if spa:
            oval('e8d8c3',s*w,-.026,-.008,.017,.035,.023,16,
                 lambda a,t,x,y,z:tile(1,.77-(z+.008)*4.05,.48-(y+.026)*3.9))
            continue
        oval(skin,s*w,-.026,-.008,.018,.036,.021)
        oval('97492e',s*(w+.01),-.025,-.003,.009,.022,.013)
        oval(skin,s*(w+.01),-.033,.006,.009,.013,.01)
    if not spa: oval(skin,0,-.157,-.017,.067,.097,.069)
    brown='39201a'
    def hair(a,t,*p):return tile(3,.5+.45*sin(a*1.5),1-t)
    # Swept hairline rises over the forehead, falls behind the ears.
    def cap(i,a,t):
        b=(-.6+1.12*cos(a))*(1-t)+1.568*t
        return .108*cos(b)*sin(a),.01+.153*sin(b),-.019+.136*cos(b)*cos(a)
    grid(12,32,'ffffff' if spa else brown,cap,hair if spa else None)
    if spa:
        oval('f8dbca',0,.116,-.129,.078,.076,.074,24,hair)
        oval('ddad99',.006,.126,-.14,.073,.073,.074,20,hair)
        for s in sides:
            tube(brown,[(s*.076,.059,.059,.008),(s*.089,.027,.039,.009),
                  (s*.091,-.005,.027,.006),(s*.087,-.042,.03,.003),(s*.084,-.066,.047,.0005)])
        return
    def knit(a,t,x,y,z):return tile(k,.5+.33*sin(2*a),.099-.082*t)
    def hem(a,t,x,y,z):
        ridge=1+.012*sin(36*a)
        return x*ridge,y-.026*(1-cos(a))*(1-t),z*ridge
    loft([(y,0,-.02,w,d) for y,w,d in [(.038,.101,.116),(.04,.116,.144),(.049,.12,.148),
         (.092,.119,.147),(.101,.113,.143),(.106,.107,.137),(.115,.114,.144),
         (.136,.105,.126),(.154,.089,.101),(.173,.055,.069),(.184,.003,.003)]],
         'ffffff',96,knit,hem)
    if k==1:
        for s in sides:
            for j in range(9):
                tube(['321c16','492d23','251410'][j%3],[(s*(.082+.007*cos(j+i*.89)+.0016*i),.035-i*.016,
                    .035-.019*j+.009*sin(i*.79+j)+.014*max(0,i-9),.009+.016*sin(pi*i/21)-.0004*i) for i in range(22)],8)
    else:
        oval(brown,0,-.085,.002,.077,.063,.073)
        for s in sides: oval(brown,s*.084,-.069,-.052,.024,.044,.04)


def outdoor(k):
    name=['player','listener'][k]
    base=(k*1.6,0,0)
    portrait(k)
    V[:]=[(x*1.19,y*1.13,z*1.17) for x,y,z in V]
    finish(name+'Head',(base[0],1.57,.087))
    # Down-filled baffles and a storm collar. The sleeve UVs avoid the zipper.
    def quilt(a,t,*p): return tile(k+2,.5+.464*sin(a) if cos(a)>0 else .12+.09*sin(a),1-t)
    def cuff(a,t,*p): return tile(k+2,.219+.19*sin(a),1-t)
    def pad(a,t,x,y,z):
        f=1+.043*sin(5*pi*t)**2+.007*sin(8*a+11*t)
        return x*f,y,z*f
    values=[(.77,.218,.157),(.798,.249,.186),(.876,.244,.193),(.96,.233,.173),
            (1.08,.247,.167),(1.219,.257,.178),(1.294,.253,.152),(1.34,.173,.136),(1.36,.12,.104)]
    sections=[]
    for i in range(31):
        y=.77+i*.59/30
        (a,w,d),(b,u,v)=next((a,b) for a,b in zip(values,values[1:]) if b[0]>=y-1e-5)
        f=(y-a)/(b-a)
        sections.append((y,0,(y-.77)*.08,w+f*(u-w),d+f*(v-d)))
    loft(sections,'ffffff',24,quilt,pad)
    oval('212332',0,1.348,.052,.136,.104,.122)
    loft([(1.282,0,.018,.211,.171),(1.36,0,.02,.188,.169),(1.404,0,.028,.165,.154),
          (1.41,0,.036,.104,.108)],'ffffff',24,cuff)
    for s in sides:
        # Seated insulated trousers, cuffed boots and lacing
        x=s*.201
        tube('222d40',[(s*.09,.826,-.059,.124),(s*.134,.831,.18,.122),
             (x,.825,.456,.112),(x,.785,.518,.114),(x,.701,.55,.095),
             (x,.601,.58,.104),(x,.553,.588,.095),(x,.514,.6,.103),(x,.31,.651,.085)],16)
        loft([(y,x,z,w,d) for y,z,w,d in [(.174,.712,.082,.149),(.21,.724,.099,.181),
            (.28,.73,.099,.17),(.314,.687,.09,.124),(.354,.646,.092,.101),
            (.391,.636,.093,.104),(.405,.634,.105,.116),(.43,.634,.102,.11)]],'47322b')
        oval('171d25',x,.188,.73,.104,.046,.196)
        for i in range(4):
            for j in sides:
                tube('c69f67',[(x+j*.053,.3+i*.024,.829-i*.023,.005),
                       (x-j*.053,.322+i*.024,.82-i*.023,.005)],6)
        elbow=(s*.338,1.045,.312) if k else ((.359,1.065,.227) if s>0 else (-.315,1.351,.34))
        tube('ffffff',[(s*.119,1.251,.04,.06),(s*.229,1.252,.063,.11),
            (s*.278,1.198,.124,.101),(*elbow,.088)],16,cuff)
        oval('ffffff',*elbow,.088,.09,.089,14,cuff)
        skin='b57954' if not k else '975536'
        if k:
            tube('ffffff',[(*elbow,.085),(s*.253,1.057,.394,.082),(s*.144,1.075,.433,.067),
                            (s*.12,1.082,.445,.054)],16,cuff)
            oval(skin,s*.078,1.083,.466,.046,.054,.062)
            for j in range(4):
                y=1.057+.02*j
                tube(skin,[(s*.089,y,.488,.012),(s*.081,y,.537,.012),
                    (s*.052,y,.551,.011),(s*.024,y,.561,.008)],8)
        elif s>0:
            tube('ffffff',[(*elbow,.086),(.45,1.115,.317,.083),(.513,1.174,.36,.064),(.538,1.203,.379,.055)],16,cuff)
            oval(skin,.565,1.222,.411,.055,.073,.046)
            for j in range(4):
                u=.532+j*.02
                tube(skin,[(u,1.2,.43,.012),(u,1.235+j*.007,.495,.011),(u,1.276+j*.007,.49,.008)],8)
    if k:
        loft([(.99,0,.48,.068,.068),(1.0,0,.48,.074,.074),(1.16,0,.48,.079,.079),
              (1.16,0,.48,.072,.072),(1.15,0,.48,.072,.072)],'fbe4b3',20)
        oval('4a2317',0,1.142,.48,.071,.009,.071)
    # Let the boots hang just above the decking from the deep chair.
    V[:]=[(x,y-.104*min(1,max(0,(.77-y)/.36)),z) for x,y,z in V]
    finish(name,base)
    if not k:
        tube('ffffff',[(0,0,0,.087),(.069,-.024,.138,.082),(.14,-.095,.178,.063),(.165,-.112,.176,.053)],16,cuff)
        tube('b57954',[(.146,-.098,.167,.039),(.192,-.119,.18,.04),(.233,-.11,.164,.024)])
        oval('b57954',.237,-.12,.16,.051,.051,.038)
        for j in range(4):
            u=.21+j*.017
            tube('b57954',[(u,-.14,.168,.012),(u+.009,-.169,.157,.011),
                 (u+.016,-.187,.141,.009),(u+.016,-.19,.134,.005)],8)
        tube('b57954',[(.251,-.098,.152,.018),(.276,-.13,.149,.015),(.279,-.152,.14,.008)],8)
        finish('strum',(-.315,1.351,.34))

for index in range(2): outdoor(index)

# An illustrated adult character, rigged at the neck, hips, knees and elbows.
portrait(2)
finish('cedarHead',(3.2,.719,.008),'cedar')
# Sculpt the adult figure in a relaxed A pose. Fuse the volumes before
# skinning so the shoulder, knee and hip silhouettes stay continuous.
skin='ac643f'
def section(rows):
    loft([(y,x,z,w,d) for y,x,z,w,d in rows],skin,24)

section([(-.108,0,-.013,.026,.032),(-.09,0,-.012,.109,.076),
    (-.065,0,-.007,.159,.106),(-.008,0,0,.179,.124),
    (.054,0,.003,.173,.123),(.098,0,.007,.163,.116),(.144,0,.005,.141,.103),
    (.192,0,-.002,.123,.092),(.228,0,-.003,.125,.092),(.29,0,-.005,.139,.104),
    (.325,0,-.006,.148,.105),(.38,0,-.007,.15,.108),(.426,0,-.003,.151,.109),
    (.47,0,0,.166,.096),(.5,0,0,.169,.084),(.522,0,0,.144,.073),
    (.542,0,-.003,.093,.067),(.56,0,-.005,.064,.061),(.59,0,-.011,.05,.051),
    (.626,0,-.006,.048,.05),(.665,0,.006,.059,.053),(.684,0,.009,.027,.042)])

# The same rest transforms are exported to the runtime for binding.
joints=[('hips',-1,(0,0,0)),('spine',0,(0,.176,-.012)),('neck',1,(0,.54,0))]
spread=.42
stance=.09
for s,label in zip(sides,'LR'):
    # Gluteal and scapular masses
    oval(skin,s*.077,.004,-.064,.092,.11,.081,20)
    oval(skin,s*.069,.421,-.045,.077,.098,.061,20)
    hip=(s*.087,0,0)
    arm=(s*.17,.476,0)
    def chain(origin,angle,a,b,names):
        first=len(joints)
        for i,d in enumerate([0,a,a+b]):
            x,y,z=origin
            joints.append((names[i]+label,first+i-1 if i else int(origin==arm),
                           (x+s*d*sin(angle),y-d*cos(angle),z)))
    chain(hip,stance,.427,.382,['hip','knee','ankle'])
    chain(arm,spread,.274,.238,['shoulder','elbow','wrist'])
    def pose(start,center,angle):
        c,r=cos(angle),sin(angle)*s
        for i in range(start,len(V)):
            x,y,z=V[i]
            V[i]=(center[0]+x*c-y*r,center[1]+x*r+y*c,z)
    start=len(V)
    section([(-.837,0,0,.023,.024),(-.802,0,-.004,.035,.04),(-.765,0,-.006,.028,.034),
        (-.72,0,-.008,.031,.035),(-.666,0,-.014,.04,.047),(-.6,s*.004,-.019,.052,.062),
        (-.56,s*.004,-.018,.055,.066),(-.513,0,-.01,.05,.058),(-.464,0,-.004,.044,.048),
        (-.427,0,.004,.05,.05),(-.39,0,.009,.055,.06),(-.345,0,.012,.061,.065),
        (-.26,0,.014,.071,.082),(-.19,0,.012,.079,.095),(-.112,0,0,.085,.109),
        (-.045,0,-.003,.09,.116),(.011,0,-.003,.088,.11),(.06,0,-.003,.059,.073)])
    oval(skin,0,-.421,.04,.034,.038,.022)
    oval(skin,0,-.832,-.006,.039,.045,.053)
    oval(skin,0,-.846,.044,.039,.034,.085)
    oval(skin,0,-.858,.102,.047,.023,.05)
    for i in range(5):
        oval(skin,s*(i*.018-.034),-.864,.154-i*i*.0019,.013-i*.001,.015-i*.001,.031-i*.002)
    pose(start,hip,stance)
    start=len(V)
    section([(-.528,0,0,.024,.018),(-.51,0,0,.027,.019),(-.468,0,0,.027,.022),
        (-.401,0,.002,.034,.033),(-.339,0,.002,.041,.04),(-.314,0,0,.04,.041),
        (-.274,0,-.004,.034,.037),(-.238,0,0,.036,.04),(-.205,0,0,.04,.044),
        (-.141,0,0,.047,.052),(-.1,0,-.003,.047,.053),(-.066,0,0,.051,.062),
        (-.018,0,0,.059,.065),(.009,0,0,.056,.058),(.035,0,0,.038,.041),
        (.05,0,0,.015,.016)])
    oval(skin,0,-.551,0,.041,.061,.022,16)
    for j in range(4):
        u=s*(j-1.5)*.018
        end=-.683+[.01,0,.009,.026][j]
        tube(skin,[(u,-.574,0,.011),(u,-.612,.004,.01),
              (u*1.07,end+.021,.014,.009),(u*1.07,end,.025,.005)],8)
    tube(skin,[(-s*.021,-.535,0,.018),(-s*.044,-.568,.018,.015),
               (-s*.048,-.61,.032,.008)],8)
    pose(start,arm,spread)

def fuse():
    mesh=bpy.data.meshes.new('Clay')
    mesh.from_pydata(V,[],F)
    mesh.update()
    figure=bpy.data.objects.new('Clay',mesh)
    bpy.context.collection.objects.link(figure)
    bpy.context.view_layer.objects.active=figure
    figure.select_set(True)
    # Close the construction sections for the volume conversion.
    import bmesh
    bm=bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary])
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    mesh.remesh_voxel_size=.005
    bpy.ops.object.voxel_remesh()
    smooth=figure.modifiers.new('Blend joints','SMOOTH')
    smooth.iterations=5
    smooth.factor=.65
    bpy.ops.object.modifier_apply(modifier=smooth.name)
    # Preserve the shape of the anatomical landmarks when reducing polygons.
    for v in figure.data.vertices:
        v.co.z=sculpt(*v.co)[0]
    reduce=figure.modifiers.new('Game resolution','DECIMATE')
    reduce.ratio=min(1,7900/len(figure.data.vertices))
    bpy.ops.object.modifier_apply(modifier=reduce.name)
    V[:]=[tuple(v.co) for v in figure.data.vertices]
    F[:]=[tuple(p.vertices) for p in figure.data.polygons]
    C.clear()
    U[:]=[None]*len(V)
    bpy.data.objects.remove(figure,do_unlink=True)
    if mesh.users==0: bpy.data.meshes.remove(mesh)

def gauss(x,r):return exp(-(x/r)**2)
def smoothstep(a,b,x):
    t=min(1,max(0,(x-a)/(b-a)))
    return t*t*(3-2*t)

# Sculpt shallow forms into the continuous surface. Preserve soft painted
# colour breaks around the jaw, joints, breast, navel and rib cage.
def sculpt(x,y,z):
    u=abs(x)
    front=smoothstep(.006,.076,z)
    back=smoothstep(.024,.085,-z)
    torso=1-smoothstep(.147,.185,u)
    shade=1-.23*smoothstep(.54,.641,y)
    if -.085<y<.575 and u<.2:
        bust=gauss(u-.076,.066)*gauss(y-.368,.085 if y>.368 else .052)
        detail=gauss(u-.086,.016)*gauss(y-.364,.016)
        collar=gauss(y-.49-.021*sin(11*u),.009)*gauss(u-.079,.073)
        navel=gauss(u,.011)*gauss(y-.147,.012)
        abdomen=.014*gauss(y-.113,.076)*gauss(u,.079)
        z+=front*torso*(.063*bust+.004*detail+.005*collar+abdomen-.009*navel)
        z+=back*torso*(.008*gauss(u,.016)+.009*gauss(y-.195,.103))
        shade+=front*torso*(.05*collar-.235*detail-.15*navel-.1*gauss(y-.308,.02)*gauss(u-.08,.052))
    shade-=.06*gauss(y+.41,.042)+.04*gauss(y-.21,.04)*smoothstep(.23,.28,u)
    return z,shade

fuse()
for vertex in V:
    shade=sculpt(*vertex)[1]
    C.append(bytes(round(c*shade) for c in bytes.fromhex(skin)))

def bind():
    # Smooth bone influences across shared vertex rings in rest space.
    weights=[]
    for x,y,z in V:
        u=abs(x)
        index=3 if x<0 else 9
        def blend(a,b,t):return {a:1-t,b:t}
        if u>.15+max(0,.45-y)*.215 and y>-.195:
            d=(.476-y)*cos(spread)+(u-.17)*sin(spread)
            if d<.142: w=blend(1,index+3,smoothstep(.133,.215,u))
            elif d<.392:w=blend(index+3,index+4,smoothstep(.22,.33,d))
            else:w=blend(index+4,index+5,smoothstep(.475,.55,d))
        elif y<.091:
            if y>-.25:w=blend(0,index,smoothstep(.05,-.125,y))
            elif y>-.62:w=blend(index,index+1,smoothstep(-.363,-.49,y))
            else:w=blend(index+1,index+2,smoothstep(-.755,-.842,y))
        elif y>.454:w=blend(1,2,smoothstep(.528,.652,y))
        else:w=blend(0,1,smoothstep(.104,.26,y))
        weights.append(w)
    neighbours=[set() for p in V]
    for face in F:
        for v in face: neighbours[v].update(face)
    for iteration in range(3):
        out=[]
        for i,group in enumerate(neighbours):
            w={}
            for j in group:
                for k,value in weights[j].items(): w[k]=w.get(k,0)+value/len(group)
            out.append(w)
        weights=out
    packed=bytearray()
    for weightsAtVertex in weights:
        top=sorted(weightsAtVertex,key=weightsAtVertex.get,reverse=True)[:4]
        total=sum(weightsAtVertex[k] for k in top)
        factors=[round(255*weightsAtVertex[k]/total) for k in top]
        factors[0]+=255-sum(factors)
        packed.extend(bytes(top).ljust(4,b'\0')+bytes(factors).ljust(4,b'\0'))
    return packed

influences=bind()
finish('cedarBody',(3.2,0,0),'cedar')
records['cedarBody']+=[joints,base64.b64encode(influences).decode()]

def terry(a,t,*p):return tile(2,.5+.49*sin(a*2),1-t)
def folds(a,t,x,y,z):
    f=1+.015*sin(13*a+2*t)+.029*sin(8*a-1.7*t)
    return x*f,y+.007*cos(4*a+t),z*f+.025*max(0,1-t*2)
loft([(y,0,z,w,d) for y,z,w,d in [(-.319,0,.237,.163),(-.31,0,.238,.167),(-.219,0,.222,.163),
      (-.09,0,.226,.174),(.017,0,.215,.172),(.091,0,.195,.155),(.17,0,.173,.14),
      (.245,0,.169,.133),(.325,.005,.185,.136),(.389,.004,.188,.138),
      (.421,0,.188,.142),(.443,0,.188,.141),(.45,0,.175,.115)]],'ffffff',40,terry,folds)
finish('wrap',(3.2,0,0),'cedar')
# Player's hand and cuff, in camera space. Curl around the mug.
def sleeve(a,t,*p): return tile(3,.21+.19*sin(a),t)
tube('ffffff',[(.19,-.31,.21,.087),(.136,-.2,.143,.078),(.111,-.163,.103,.074),
                (.101,-.129,.076,.069)],20,sleeve)
tube('18222b',[(.106,-.148,.09,.063),(.098,-.111,.067,.062),(.093,-.09,.052,.049)],20)
hand='bf7a50'
tube(hand,[(.099,-.12,.065,.047),(.092,-.073,.043,.05),(.088,-.036,.029,.042),
           (.083,-.009,.022,.033),(.083,.004,.022,.012)],16)
for j in range(4):
    y=-.08+j*.022
    u=[.03,.012,.005,.011][j]
    tube(hand,[(.096,y-.009,.037,.014),(.076,y,.061,.014),(.052,y+.003,.076,.013),
               (u+.007,y+.005,.085,.011),(u,y+.005,.084,.008),(u-.004,y+.005,.083,.002)])
tube(hand,[(.092,-.049,.013,.026),(.077,-.017,-.008,.022),(.063,.006,-.019,.017),
           (.047,.01,-.035,.014),(.04,.009,-.038,.005)])
finish('grip',(4.1,1.4,0))
(game/'people-data.js').write_text('// Generated by stillpine/art/people.py\nexport default '+json.dumps(records,separators=(',',':'))+';\n')
def editable_rig():
    # Mirror the game skeleton and byte weights in the optional .blend.
    body=bpy.data.objects['cedarBody']
    head=bpy.data.objects['cedarHead']
    rig=bpy.data.armatures.new('Cedar')
    actor=bpy.data.objects.new('Cedar rig',rig)
    bpy.context.collection.objects.link(actor)
    actor.location=body.location.copy()
    bpy.context.view_layer.objects.active=actor
    actor.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    for i,(name,parent,(x,y,z)) in enumerate(joints):
        bone=rig.edit_bones.new(name)
        bone.head=(x,-z,y)
        next_pos=next((p for _,j,p in joints if j==i),None)
        if next_pos:
            a,b,c=next_pos
            bone.tail=(a,-c,b)
        else:
            bone.tail=bone.head+Vector((0,0,.1 if name=='neck' else -.095))
        if parent>=0: bone.parent=rig.edit_bones[joints[parent][0]]
    bpy.ops.object.mode_set(mode='OBJECT')
    groups=[body.vertex_groups.new(name=name) for name,_,_ in joints]
    for i in range(len(body.data.vertices)):
        for k in range(4):
            weight=influences[i*8+4+k]
            if weight: groups[influences[i*8+k]].add([i],weight/255,'REPLACE')
    head.vertex_groups.new(name='neck').add(list(range(len(head.data.vertices))),1,'REPLACE')
    for obj in [body,head]:
        obj.modifiers.new('Pose','ARMATURE').object=actor
    rig.display_type='STICK'

if '--' in sys.argv:
    editable_rig()
    target=Path(sys.argv[sys.argv.index('--')+1]).resolve()
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(target))
print('Lodge meshes:',len(records),'parts,',sum(r[0] for r in records.values()),'vertices')

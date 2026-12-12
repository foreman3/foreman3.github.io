"""Rebuild with blender --background --factory-startup --python lagoon-links/art/build.py.
Export indexed triangles instead of shipping a model loader with the arcade.
"""
import bpy
import json
from math import cos, sin, pi
from mathutils import Vector
from pathlib import Path

bpy.ops.wm.read_factory_settings(use_empty=True)
assets = {}
palette = {}


def paint(obj, color):
    if color not in palette:
        mat = bpy.data.materials.new(name=color)
        mat.diffuse_color = tuple((int(color[i:i+2], 16)/255)**2.2 for i in [0,2,4])+(1,)
        palette[color] = mat
    obj.data.materials.append(palette[color])
    return obj


def oval(color, x, y, z, w, d, h, tilt=0, detail=2):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=detail, location=(x,y,z))
    obj = paint(bpy.context.object, color)
    obj.scale = (w,d,h)
    obj.rotation_euler.y = tilt
    return obj


def rod(color, start, end, r, tip=None):
    axis = Vector(end)-Vector(start)
    bpy.ops.mesh.primitive_cone_add(vertices=9, radius1=r, radius2=r if tip is None else tip,
                                    depth=axis.length, location=Vector(start)+axis*.5)
    obj = paint(bpy.context.object, color)
    obj.rotation_euler = axis.to_track_quat('Z','Y').to_euler()


def export(key):
    bpy.context.view_layer.update()
    parts = {}
    for obj in bpy.context.scene.objects:
        positions, triangles = parts.setdefault(obj.active_material.name, ([],[]))
        base = len(positions)//3
        for vert in obj.data.vertices:
            x,y,z = obj.matrix_world @ vert.co
            positions.extend(round(v,3) for v in (x,z,-y))
        obj.data.calc_loop_triangles()
        for tri in obj.data.loop_triangles:
            triangles.extend(base+i for i in tri.vertices)
    assets[key] = parts
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()


ink, cream, gold, scarlet, coral = '12314c','fff5d7','ffb419','e6322a','ff6331'
oval(scarlet,0,0,.34,.55,.42,.315)
oval(coral,0,0,.42,.53,.43,.265)
oval('ffb65d',0,-.24,.29,.42,.23,.15)
for s in [-1,1]:
    for i in range(3):
        y = -.17+.21*i
        k = (.63*s,y,.27)
        rod(scarlet,(.32*s,y,.32),k,.091,.067)
        rod(coral,k,((.71-i*.015)*s,y*1.4,.01),.074,.025)
    rod(scarlet,(s*.35,-.23,.29),(s*.67,-.43,.51),.089)
    oval(coral,s*.68,-.43,.57,.197,.165,.19)
    for t in [-1,1]:
        rod(coral,(s*.68+t*.09,-.43,.64),(s*.67+t*.08,-.5,.88),.10,.02)
    rod(scarlet,(s*.213,-.22,.48),(s*.208,-.26,.78),.081)
    oval(cream,s*.21,-.25,.786,.151,.14,.166)
    oval(ink,s*.20,-.363,.812,.078,.057,.096)
    oval('ffffff',s*.18,-.404,.856,.033,.025,.04,detail=1)
    oval('ff9d55',s*.25,-.396,.47,.076,.022,.04)
for i in range(-3,4):
    oval(ink,i*.033,-.427,.389+.004*i*i,.024,.015,.022,detail=1)
export("crab")

# Nested, irregular rings create the crater rim and fluted basalt slopes.
def ridge(name, loops, color):
    verts, faces = [], []
    n = 24
    for l,(r,z,wave) in enumerate(loops):
        for j in range(n):
            a = 2*pi*j/n
            d = r*(1+.095*sin(7*a)+.043*sin(a*11))
            verts.append((d*cos(a),d*sin(a),z+wave*sin(5*a+.6)))
            if l:
                k = n*(l-1)
                i = (j+1)%n
                faces.append((k+j,k+i,k+n+i,k+n+j))
    geo = bpy.data.meshes.new(name)
    geo.from_pydata(verts, [], faces)
    obj = bpy.data.objects.new(name,geo)
    bpy.context.collection.objects.link(obj)
    paint(obj,color)


ridge('Foot',[(3.28,0,.07),(2.7,.81,.22),(2.06,1.29,.2)],'57405e')
ridge('Flank',[(2.06,1.29,.2),(1.58,2,.18),(1.03,3.47,.18)],'864253')
ridge('Lava',[(1.19,3.07,.27),(1.04,3.53,.18),(.82,3.58,.13),(.71,3.25,0)],'ff5721')
rod('ffcd29',(0,0,3.12),(0,0,3.36),.75,.81)
for i in range(9):
    a=i*pi*2/9
    def at(d,z): return (d*cos(a),d*sin(a),z)
    rod('ff6523',at(1,3.46),at(1.69,1.95),.14,.097)
    rod('ff9a19',at(1.69,1.95),at(2.2,1.22),.097,.041)
for i in range(18):
    a=i*2.4
    oval('493951',3*cos(a),3*sin(a),.21,.53,.46,.61,detail=1)
export("volcano")

for j in range(-4,5):
    a = j*.266
    oval('ff8a82' if j%2 else 'ffd4b5',.4*sin(a),0,.41*cos(a),.141,.14,.51,a)
oval(cream,0,-.18,.18,.24,.19,.24)
export("shell")

oval(cream,0,0,.36,.33,.53,.38)
oval('b0becd',0,.22,.39,.36,.45,.29)
rod(cream,(0,-.28,.38),(0,-.28,.93),.19,.14)
oval(cream,0,-.3,.99,.25,.26,.25)
oval(gold,0,-.7,.87,.16,.515,.137)
oval('ffe774',0,-.7,.96,.17,.56,.047)
for s in [-1,1]:
    oval(ink,s*.183,-.445,1.04,.059,.063,.077)
    oval(gold,s*.14,-.04,.04,.09,.19,.041)
export("pelican")

# The two long tentacles are articulated by the game around this hub.
purple, pink = '9632cf', 'ff88ce'
oval(purple,0,0,.86,.74,.65,.79)
for j in range(6):
    a = j*pi/3+.52
    oval(purple,.49*cos(a),.47*sin(a),.25,.27,.27,.18)
    oval(pink,.55*cos(a),.53*sin(a),.18,.205,.21,.15)
for s in [-1,1]:
    oval(cream,.283*s,-.553,.99,.234,.154,.264)
    oval(ink,.258*s,-.68,1.005,.115,.077,.161)
    oval('ffffff',.253*s-.021,-.752,1.066,.046,.028,.058,detail=1)
    oval(pink,.409*s,-.513,.718,.113,.075,.059)
oval(pink,0,-.603,.688,.186,.146,.15)
oval(ink,0,-.731,.708,.102,.045,.088)
# Tricorn with a gold edge, sash and a tiny pearl emblem.
oval(scarlet,0,0,1.437,.69,.63,.21)
oval(ink,0,0,1.719,.649,.552,.4)
for s in [-1,1]:
    oval(gold,s*.46,0,1.719,.66,.67,.105,-s*.34)
    oval(ink,s*.46,0,1.77,.667,.674,.117,-s*.34)
oval(gold,0,-.532,1.833,.257,.125,.257)
oval(cream,0,-.634,1.866,.149,.08,.149)
export("kraken")

blue = '3373a3'
oval(blue,0,0,.11,.43,1.04,.51)
oval(cream,0,-.13,-.036,.419,.946,.337)
rod(blue,(0,.63,.11),(0,1.41,.12),.321,.07)
for s in [-1,1]:
    rod(blue,(s*.24,0,.13),(s*.94,.44,.07),.173,.012)
    rod(blue,(0,1.35,.11),(0,1.72,.11+s*.4),.13,.013)
    oval(ink,s*.267,-.722,.313,.064,.09,.069)
    oval(cream,s*.28,-.764,.347,.023,.039,.026,detail=1)
rod(blue,(0,.05,.46),(0,.35,1.06),.212,.009)
export("shark")

out = Path(__file__).resolve().parents[1] / 'models.js'
out.write_text('// Generated with Blender by art/build.py\nexport default '+
               json.dumps(assets,separators=(',',':'))+'\n',encoding='utf-8')
print(out, out.stat().st_size)

"""Summit Circuit model shop. Run with Blender 5.2 in background mode.
Supply an optional .blend destination after -- for the editable collection.
Model in game metres (right, up, aft), convert to Blender Z-up on creation.
"""
import bpy, bmesh, sys, json, struct, base64
from math import pi, sin, cos, sqrt, radians
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
from pathlib import Path
from collections import defaultdict

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
root = Path(__file__).resolve().parent
models = {}
tau = pi*2
sides = [-1, 1]
ivory, navy, red, gold = 'fff8e8', '11263b', 'ed3d17', 'ffb52e'
carbon, metal, tire, teal = '222934', 'acbbc3', '191d24', '127782'
wood, oak, bark, slate = '99512c', 'c7884d', '522f23', '435364'
glass = '21546a'

def xyz(p):
    return Vector((p[0],-p[2],p[1]))

def game(p):
    return (p.x, p.z, -p.y)

def rgb(c):
    return tuple(bytes.fromhex(c))

def material(c, finish):
    key = finish+' '+c
    if key not in bpy.data.materials:
        mat = bpy.data.materials.new(key)
        mat.diffuse_color = [*((v/255)**2.2 for v in rgb(c)), .58 if finish=='glass' else 1]
        mat.roughness = {'paint':.25, 'glass':.09, 'alloy':.23}.get(finish,.72)
        mat.metallic = .72 if finish=='alloy' else .06
    return bpy.data.materials[key]

def asset(name, offset, reach=.54):
    global pieces, collection, base, radius
    pieces = {}
    collection = bpy.data.collections.new(name)
    scene.collection.children.link(collection)
    base = bpy.data.objects.new(name, None)
    base.location = xyz(offset)
    collection.objects.link(base)
    radius = reach
    part('body')

def part(name, pivot=(0,0,0), finish='matte'):
    global piece
    piece = pieces.setdefault((name,finish), (Vector(pivot), [], [], []))

def mesh(vertices, faces, color, smooth=True):
    pivot, verts, polys, info = piece
    start = len(verts)
    verts.extend(xyz(Vector(v)-pivot) for v in vertices)
    for i,f in enumerate(faces):
        polys.append([j+start for j in f])
        info.append((color[i] if isinstance(color,list) else color,smooth))

def grid(rows, color, loop=False, caps=False, smooth=True):
    n=len(rows[0])
    faces,colors=[],[]
    for i in range(len(rows)-1):
        for j in range(n if loop else n-1):
            a=i*n+j
            b=i*n+(j+1)%n
            faces.append([a,b,b+n,a+n])
            colors.append(color(i,j) if callable(color) else color)
    if caps:
        faces.extend([list(reversed(range(n))),list(range(n*(len(rows)-1),n*len(rows)))])
        colors.extend([colors[0],colors[-1]])
    mesh([v for row in rows for v in row],faces,colors,smooth)

def box(c, p, dims, tilt=0, axis='Z'):
    R=Matrix.Rotation(tilt,3,axis)
    vs=[Vector(p)+R@Vector((x*dims[0]/2,y*dims[1]/2,z*dims[2]/2))
        for z in sides for y in sides for x in sides]
    mesh(vs,[[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]],c,False)

def tube(c, points, radii, n=8, caps=True):
    pts=list(map(Vector,points))
    rings=[]
    for i,p in enumerate(pts):
        v=(pts[min(len(pts)-1,i+1)]-pts[max(i-1,0)]).normalized()
        if i==0: u=v.orthogonal().normalized()
        w=v.cross(u).normalized()
        u=w.cross(v)
        r=radii[i] if isinstance(radii,list) else radii
        rings.append([p+r*(u*cos(tau*j/n)+w*sin(tau*j/n)) for j in range(n)])
    grid(rings,c,True,caps)

def rod(c,a,b,r,end=None,n=8):
    tube(c,[a,b],[r,r if end is None else end],n)

def loop(c,points,r,n=6):
    tube(c,points+[points[0]],r,n,False)

def oval(c,p,dims,n=12,tilt=0,axis='Z'):
    R=Matrix.Rotation(tilt,3,axis)
    m=max(5,n//2)
    grid([[Vector(p)+R@Vector((dims[0]*cos(a)*cos(tau*i/n),dims[1]*sin(a),dims[2]*cos(a)*sin(tau*i/n)))
           for i in range(n)] for a in [(j/m-.5)*3.134 for j in range(m+1)]],c,True,True)

def loft(c, stations, n=16, axis='Z'):
    # Each ring contains distance along the axis, half-width, half-height, and centre height.
    rows=[]
    for z,w,h,y in stations:
        row=[]
        for j in range(n):
            a=tau*j/n
            x=w*sin(a)
            row.append((x,y+h*cos(a),z) if axis=='Z' else (z,y+h*cos(a),x))
        rows.append(row)
    grid(rows,c,True,True)

def bake():
    # Weld, orient and triangulate the Blender parts. Bake short-range
    # occlusion against the whole assembly, including neighbouring parts.
    batch=defaultdict(list)
    verts,polys=[],[]
    for (name,finish),(origin,points,faces,info) in pieces.items():
        if not faces: continue
        data=bpy.data.meshes.new(name)
        data.from_pydata(points,[],faces)
        palette=list(dict.fromkeys(c for c,_ in info))
        for c in palette: data.materials.append(material(c,finish))
        for poly,(c,smooth) in zip(data.polygons,info):
            poly.material_index=palette.index(c)
            poly.use_smooth=smooth
        bm=bmesh.new()
        bm.from_mesh(data)
        bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.00008)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.to_mesh(data)
        bm.free()
        data.update()
        data.calc_loop_triangles()
        obj=bpy.data.objects.new(name,data)
        collection.objects.link(obj)
        obj.parent=base
        obj.location=xyz(origin)
        batch[finish].append((name,obj,palette))
        if finish!='glass':
            start=len(verts)
            verts.extend(v.co+obj.location for v in data.vertices)
            polys.extend([i+start for i in tri.vertices] for tri in data.loop_triangles)
    tree=BVHTree.FromPolygons(verts,polys,all_triangles=True)
    dirs=[Vector((cos(j*2.4)*sqrt(1-z*z),sin(j*2.4)*sqrt(1-z*z),z))
          for j,z in enumerate((.15,.29,.42,.55,.68,.79,.92))]
    output=[]
    for finish,parts in batch.items():
        for name,obj,palette in parts:
            data=obj.data
            indices,buf,seen,ao=[],bytearray(),{},{}
            quant=512 if any(max(map(abs,v.co))>=31.99 for v in data.vertices) else 1024
            for tri in data.loop_triangles:
                for idx in tri.vertices:
                    v=data.vertices[idx]
                    normal=v.normal if tri.use_smooth else data.polygons[tri.polygon_index].normal
                    norm=tuple(round(t*127) for t in game(normal))
                    key=(idx,norm,tri.material_index)
                    if key not in seen:
                        seen[key]=len(seen)
                        if (idx,norm) not in ao:
                            weight=1
                            if finish not in ('glow','glass') and normal.length>.1:
                                start=v.co+obj.location+normal*.008
                                basis=normal.to_track_quat('Z','Y')
                                for ray in dirs:
                                    d=tree.ray_cast(start,basis@ray,radius)[3]
                                    if d is not None: weight-=.065*(1-d/radius)
                            ao[idx,norm]=max(.52,weight)
                        col=[round(t*ao[idx,norm]) for t in rgb(palette[tri.material_index])]
                        buf.extend(struct.pack('<3h3b3B',*(round(t*quant) for t in game(v.co)),*norm,*col))
                    indices.append(seen[key])
            buf.extend(struct.pack('<%dH'%len(indices),*indices))
            output.append([name,finish,[round(x,5) for x in game(obj.location)],quant,len(seen),base64.b64encode(buf).decode()])
    models[collection.name]=output
    print(collection.name, len(polys), 'triangles', sum(len(a[-1]) for a in output)//1024,'KiB',flush=True)

for source in ('airfield.py','valley.py'):
    exec(compile((root/source).read_text(encoding='utf-8-sig'),source,'exec'))

# The packed module is synchronous, local, and included in the arcade offline cache.
(root.parent/'fleet-data.js').write_text('// Generated in Blender by art/build.py\nexport default '+json.dumps(models,separators=(',',':'))+';\n')
if '--' in sys.argv:
    bpy.context.preferences.filepaths.save_version=0
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.shading.color_type='MATERIAL'
            area.spaces.active.region_3d.view_distance=21
    bpy.ops.wm.save_as_mainfile(filepath=sys.argv[sys.argv.index('--')+1],compress=True)

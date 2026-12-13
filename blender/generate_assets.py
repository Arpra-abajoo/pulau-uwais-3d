"""Run with Blender 4.5 LTS. Coordinates in metres, front faces -Y."""
import bpy
from math import sin, cos, pi
from mathutils import Vector
from pathlib import Path
from random import Random

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
out = Path(__file__).resolve().parents[1] / 'public' / 'models'
out.mkdir(parents=True, exist_ok=True)
rng = Random(7)
cream, dark, gold, red = 'FFF3D7', '392439', 'FFBA20', 'FF5052'
teal, leaf, lime, brown = '12BBA6', '39BA64', 'A4DB39', 'A2542A'
orange, pink = 'FF791F', 'FF8A89'
parts = []
mats = {}


def finish(color, bevel=0):
    obj = bpy.context.object
    if color not in mats:
        mat = bpy.data.materials.new(color)
        mat.diffuse_color = [pow(int(color[i:i+2], 16)/255, 2.2) for i in (0, 2, 4)] + [1]
        mat.roughness = .68
        mats[color] = mat
    obj.data.materials.append(mats[color])
    if bevel:
        mod = obj.modifiers.new('Round', 'BEVEL')
        mod.width, mod.segments = bevel, 4
        bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.ops.object.shade_smooth_by_angle(angle=.88)
    parts.append(obj)
    return obj


def shape(kind, p, size, color, bevel=0):
    if kind == 'ball':
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, location=p)
    elif kind == 'box':
        bpy.ops.mesh.primitive_cube_add(size=1, location=p)
    else:
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, depth=1, location=p)
    bpy.context.object.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(color, bevel)


def ball(p, s, c):
    return shape('ball', p, (s,)*3 if isinstance(s, (int, float)) else s, c)


def box(p, s, c, b=.055):
    return shape('box', p, s, c, b)


def disk(p, s, c, b=.05):
    return shape('disk', p, s, c, b)


def save(name):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in parts:
        obj.select_set(True)
    obj = parts[0]
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.join()
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    low = min(v.co.z for v in obj.data.vertices)
    for v in obj.data.vertices:
        v.co.z -= low
    obj.name = name
    obj.data.name = name
    parts.clear()


def prism(points, depth, color, bevel):
    n = len(points)
    verts = [(x, y, z) for y in (-depth/2, depth/2) for x, z in points]
    faces = [list(range(n)), list(reversed(range(n, 2*n)))]
    for i in range(n):
        j = (i+1) % n
        faces.append((i, i+n, j+n, j))
    mesh = bpy.data.meshes.new('Form')
    mesh.from_pydata(verts, [], faces)
    obj = bpy.data.objects.new('Form', mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    finish(color, bevel)


def face(z, y, span):
    for a in [-1, 1]:
        x = a*span
        ball((x, y, z), (.088, .06, .119), dark)
        ball((x-.022, y-.052, z+.04), .028, 'FFFFFF')
        ball((x*1.5, y+.048, z-.135), (.108, .044, .059), pink)
    for i in range(-6, 7):
        ball((i*.019, y-.046, z-.19+.002*i*i), .023, dark)


prism([(sin(-i*pi/5)*r, cos(i*pi/5)*r) for i in range(10)
       for r in [1 if i % 2 == 0 else .57]], .42, gold, .096)
face(.09, -.21, .235)
save('hadiah')

# Uwi, rubah penjaga pulau
ball((0, 0, .86), (.69, .55, .82), orange)
ball((0, -.44, .79), (.48, .16, .57), cream)
for a in [-1, 1]:
    ball((a*.41, -.25, .21), (.32, .41, .22), brown)
    ball((a*.7, -.06, 1.1+.31*a), (.24, .24, .47), orange).rotation_euler.y = a*.57
    ball((a*.87, -.12, 1.1+.67*a), .216, brown)
    for y, r, c in [(0, .49, orange), (-.115, .32, 'FB8571')]:
        bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=r, radius2=.055,
                                       depth=r*2, location=(a*.713, y, 2.65))
        finish(c, .067).rotation_euler.y = a*.32
disk((0, 0, 1.33), (.74, .63, .26), teal, .12)
ball((-.37, -.54, 1.1), (.17, .11, .38), teal).rotation_euler.y = .52
ball((0, 0, 2.08), (1.04, .773, .85), orange)
for a in [-1, 1]:
    ball((a*.366, -.554, 1.86), (.593, .247, .38), cream).rotation_euler.y = -a*.21
    ball((a*.385, -.705, 2.193), (.101, .064, .142), dark)
    ball((a*.41, -.76, 2.246), .035, 'FFFFFF')
    ball((a*.614, -.783, 1.965), (.127, .026, .061), pink)
ball((0, -.81, 2), (.128, .087, .085), dark)
ball((0, -.789, 1.823), (.115, .05, .119), dark)
ball((0, -.826, 1.771), (.076, .022, .055), red)
ball((-1, .38, .68), (.42, .35, .91), orange).rotation_euler.y = -.88
ball((-1.58, .38, 1.174), (.322, .29, .44), cream).rotation_euler.y = -.6
save('uwi')

disk((0, 0, .33), (5.28, 3.54, .66), 'FFCF79', .3)
disk((0, .17, .616), (5.02, 3.16, .37), '9BDB4B', .18)
disk((0, -.25, .822), (3.08, 2.25, .115), 'FFE2A1')
for a in [-1, 1]:
    x, y = a*3.68, .55
    for i in range(8):
        r = .226-.012*i
        disk((x, y, .85+i*.267), (r, r, .324), ['BF6937', 'E89349'][i%2])
        x += a*.05
    for i in range(9):
        angle = i*2*pi/9
        # A folded, drooping palm frond
        verts, faces = [], []
        for j in range(8):
            t = j/7
            h = .55*sin(pi*t)-.51*t+i%2*.42*t
            for k in [-1, 0, 1]:
                d = k*(.425*sin(pi*t)+.006)
                verts.append((x+1.57*t*cos(angle)-d*sin(angle),
                              y+1.57*t*sin(angle)+d*cos(angle),
                              2.81+h-abs(d)*.51))
            if j:
                for k in [0, 1]:
                    m = j*3+k
                    faces.append((m-3, m, m+1, m-2))
        mesh = bpy.data.meshes.new('Palm')
        mesh.from_pydata(verts, [], faces)
        obj = bpy.data.objects.new('Palm', mesh)
        bpy.context.collection.objects.link(obj)
        bpy.context.view_layer.objects.active = obj
        obj.select_set(True)
        mod = obj.modifiers.new('Leaf', 'SOLIDIFY')
        mod.thickness = .045
        bpy.ops.object.modifier_apply(modifier=mod.name)
        finish([leaf, lime, '20AA67'][i%3])
    for i in range(3):
        ball((x+(i-1)*.31, y-.19, 2.68-.21*(i%2)), .224, brown)
    for i in range(17):
        u, v = a*rng.uniform(3, 4.33), rng.uniform(-.89, 1.43)
        ball((u, v, .986), (.27, .29, rng.uniform(.36, .86)),
             rng.choice([leaf, lime, teal])).rotation_euler.y = rng.uniform(-.88, .88)
    for u, v in [(3.35, -1.24), (4, -.92), (2.87, -1.52)]:
        c = rng.choice([red, cream, pink])
        for i in range(5):
            ball((a*u+.14*sin(i*1.257), v, 1.104+.14*cos(i*1.257)), .11, c)
        ball((a*u, v-.09, 1.104), .109, gold)
    for i in range(8):
        ball((a*rng.uniform(2.2, 3.36), rng.uniform(-2.19, -1.69), .799),
             (.13, .118, .066), cream)
save('pulau')

for a in [-1, 1]:
    ball((a*.27, 0, .7), (.55, .65, .71), red)
disk((0, 0, 1.464), (.065, .065, .43), brown).rotation_euler.y = .23
ball((.286, 0, 1.57), (.352, .128, .15), leaf).rotation_euler.y = -.44
save('apel')
ball((0, 0, .8), .8, '338BF2')
for x, c in [(-.422, gold), (0, cream), (.422, red)]:
    r = (.81**2-x*x)**.5
    disk((0, 0, .8+x), (r, r, .236), c, .08).rotation_euler.x = 0
save('bola')
for y in [-.18, .18]:
    box((0, y, .84), (1.34, .09, 1.68), teal)
box((0, 0, .84), (1.26, .32, 1.58), cream)
box((-.62, 0, .84), (.18, .5, 1.68), '1972A9')
box((.075, -.23, 1.14), (.76, .05, .39), cream)
save('buku')
ball((0, 0, .32), (.79, .74, .75), red)
disk((0, -.58, .32), (.8, .67, .118), gold)
ball((0, 0, 1.05), .1, gold)
save('topi')
box((0, 0, .56), (1.52, 1, 1.12), cream)
box((-.316, -.524, .42), (.432, .094, .84), brown)
box((.36, -.524, .636), (.43, .097, .436), teal)
prism([(-1, 1), (1, 1), (0, 1.93)], 1.36, red, .06)
save('rumah')
ball((0, 0, .8), (.83, .83, .8), '70B948')
for i in range(7):
    disk((0, 0, i*.17+.29), (.82, .82, .045), '428840', .018)
disk((0, 0, 1.62), (.055, .055, .26), brown)
save('melon')

box((0, 0, .35), (1.55, .82, .7), 'DA5435')
for x in [-.46, 0, .46]:
    disk((x, 0, .703), (.16, .16, .01), brown, .002)
save('bata')
for x in [-.71, .71]:
    for y in [-.32, .32]:
        box((x, y, .55), (.18, .18, 1.1), brown)
box((0, 0, 1.15), (1.88, 1.04, .19), 'EF9344')
save('meja')

labels = list('ABCDEFGHIJKLMNOPQRSTUVWXYZ') + 'la ku pi ja ba bi bu bo ma mi mu me ta ti to apel bola buku topi rumah'.split()
for i, label in enumerate(labels):
    w = max(1, .42*len(label)+.42)
    box((0, 0, .51), (w, .42, 1.02), [red, teal, gold, '6597FF'][i%4], .123)
    box((0, -.205, .51), (w-.125, .068, .89), cream, .034)
    bpy.ops.object.text_add(location=(0, -.243, .51), rotation=(pi/2, 0, 0))
    font = bpy.context.object.data
    font.body = label
    font.align_x = 'CENTER'
    font.align_y = 'CENTER'
    font.size = .91 if len(label) == 1 else .705
    font.extrude, font.bevel_depth = .015, .008
    bpy.ops.object.convert(target='MESH')
    finish('25345C')
    save('tile_'+label)

bpy.ops.object.light_add(type='AREA', location=(-3, -4, 8))
bpy.context.object.data.energy = 950
bpy.context.object.data.size = 6
bpy.ops.export_scene.gltf(filepath=str(out/'pulau.glb'), export_format='GLB',
                          export_draco_mesh_compression_enable=True,
                          export_draco_mesh_compression_level=6)



import bpy
import math
import os

OUTPUT_MODELS = r"C:\Users\SnoopyPc\.gemini\antigravity\scratch\castle_kitchen\assets\models"
OUTPUT_BLEND = r"C:\Users\SnoopyPc\.gemini\antigravity\scratch\castle_kitchen\assets\blend"

def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def make_mat(name, color, roughness=0.7, metallic=0.0, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (color[0], color[1], color[2], 1.0)
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
        if emission and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (emission[0], emission[1], emission[2], 1.0)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat

def add_part(name, primitive, location, scale, rotation=(0,0,0), mat=None, parent=None):
    if primitive == 'sphere':
        bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=1.0, location=location, rotation=rotation)
    elif primitive == 'cube':
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=location, rotation=rotation)
    elif primitive == 'cylinder':
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=1.0, depth=1.0, location=location, rotation=rotation)
    elif primitive == 'cone':
        bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=1.0, radius2=0.0, depth=1.0, location=location, rotation=rotation)
    elif primitive == 'torus':
        bpy.ops.mesh.primitive_torus_add(major_radius=1.0, minor_radius=0.22, location=location, rotation=rotation)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bpy.ops.object.shade_smooth()
    if mat:
        obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj

def export_glb(filename, blend_name=None):
    if blend_name:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUTPUT_BLEND, blend_name))
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUTPUT_MODELS, filename), export_format='GLB', export_apply=True)

def build_barrel():
    clear_scene()
    m_wood = make_mat("BarrelWood", (0.34, 0.21, 0.11), roughness=0.75)
    m_iron = make_mat("BarrelIron", (0.18, 0.18, 0.22), roughness=0.5, metallic=0.8)
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    r = bpy.context.active_object
    add_part("BarrelBody", 'cylinder', (0, 0, 0.45), (0.38, 0.38, 0.88), (0, 0, 0), m_wood, r)
    add_part("BarrelBelly", 'sphere', (0, 0, 0.45), (0.42, 0.42, 0.44), (0, 0, 0), m_wood, r)
    add_part("RingTop", 'torus', (0, 0, 0.72), (0.39, 0.39, 0.10), (0, 0, 0), m_iron, r)
    add_part("RingBot", 'torus', (0, 0, 0.18), (0.39, 0.39, 0.10), (0, 0, 0), m_iron, r)
    export_glb("prop_barrel.glb", "prop_barrel.blend")

def build_candelabra():
    clear_scene()
    m_gold = make_mat("BrassDark", (0.58, 0.45, 0.20), roughness=0.35, metallic=0.8)
    m_wax = make_mat("CandleWax", (0.95, 0.90, 0.78), roughness=0.5)
    m_flame = make_mat("CandleFlame", (1.0, 0.65, 0.12), roughness=0.1, emission=(1.0, 0.58, 0.10), emission_strength=3.0)
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    r = bpy.context.active_object
    add_part("Base", 'cone', (0, 0, 0.08), (0.28, 0.28, 0.16), (0, 0, 0), m_gold, r)
    add_part("Stem", 'cylinder', (0, 0, 0.65), (0.04, 0.04, 1.15), (0, 0, 0), m_gold, r)
    add_part("CrossBar", 'cylinder', (0, 0, 1.10), (0.025, 0.025, 0.65), (0, math.pi/2, 0), m_gold, r)
    for cx in [-0.30, 0.0, 0.30]:
        add_part(f"Cup_{cx}", 'cylinder', (cx, 0, 1.16), (0.06, 0.06, 0.04), (0, 0, 0), m_gold, r)
        add_part(f"Wax_{cx}", 'cylinder', (cx, 0, 1.28), (0.038, 0.038, 0.22), (0, 0, 0), m_wax, r)
        add_part(f"Flame_{cx}", 'cone', (cx, 0, 1.44), (0.028, 0.028, 0.10), (0, 0, 0), m_flame, r)
    export_glb("prop_candelabra.glb", "prop_candelabra.blend")

def build_captive_npc():
    clear_scene()
    m_skin = make_mat("NpcSkin", (0.98, 0.88, 0.82), roughness=0.6)
    m_hair = make_mat("NpcSilverHair", (0.78, 0.82, 0.94), roughness=0.4)
    m_dress = make_mat("NpcBlueDress", (0.20, 0.32, 0.58), roughness=0.7)
    m_eye = make_mat("NpcEye", (0.18, 0.55, 0.85), roughness=0.2, emission=(0.20, 0.60, 0.95), emission_strength=0.4)
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    r = bpy.context.active_object
    add_part("Skirt", 'cone', (0, 0, 0.45), (0.34, 0.30, 0.55), (0, 0, 0), m_dress, r)
    add_part("Head", 'sphere', (0, 0, 0.96), (0.30, 0.28, 0.28), (0, 0, 0), m_skin, r)
    add_part("Hair", 'sphere', (0, -0.02, 1.00), (0.32, 0.31, 0.30), (0, 0, 0), m_hair, r)
    add_part("EyeL", 'sphere', (-0.10, 0.25, 0.96), (0.055, 0.02, 0.07), (0, 0, 0), m_eye, r)
    add_part("EyeR", 'sphere', (0.10, 0.25, 0.96), (0.055, 0.02, 0.07), (0, 0, 0), m_eye, r)
    r.rotation_euler = (0, 0, math.pi)
    export_glb("npc_captive_friend.glb", "npc_captive_friend.blend")

if __name__ == "__main__":
    build_barrel()
    build_candelabra()
    build_captive_npc()
    print("CASTLE PROPS EXPORTED!")

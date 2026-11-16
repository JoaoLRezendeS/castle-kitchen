import bpy
import bmesh
import math
import os

OUTPUT_MODELS = r"C:\Users\SnoopyPc\.gemini\antigravity\scratch\castle_kitchen\assets\models"
OUTPUT_BLEND = r"C:\Users\SnoopyPc\.gemini\antigravity\scratch\castle_kitchen\assets\blend"

os.makedirs(OUTPUT_MODELS, exist_ok=True)
os.makedirs(OUTPUT_BLEND, exist_ok=True)

def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def make_mat(name, color, roughness=0.7, metallic=0.0, emission=None, emission_strength=0.0, alpha=1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    bsdf = nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (color[0], color[1], color[2], 1.0)
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
        if emission and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (emission[0], emission[1], emission[2], 1.0)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
        elif emission and "Emission" in bsdf.inputs:
            bsdf.inputs["Emission"].default_value = (emission[0], emission[1], emission[2], 1.0)
            if "Emission Strength" in bsdf.inputs:
                bsdf.inputs["Emission Strength"].default_value = emission_strength
        if alpha < 1.0 and "Alpha" in bsdf.inputs:
            bsdf.inputs["Alpha"].default_value = alpha
    return mat

def assign_mat(obj, mat):
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)

def add_part(name, primitive, location, scale, rotation=(0,0,0), mat=None, parent=None, shade_smooth=True):
    if primitive == 'sphere':
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=1.0, location=location, rotation=rotation)
    elif primitive == 'cube':
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=location, rotation=rotation)
    elif primitive == 'cylinder':
        bpy.ops.mesh.primitive_cylinder_add(vertices=18, radius=1.0, depth=1.0, location=location, rotation=rotation)
    elif primitive == 'cone':
        bpy.ops.mesh.primitive_cone_add(vertices=18, radius1=1.0, radius2=0.0, depth=1.0, location=location, rotation=rotation)
    elif primitive == 'torus':
        bpy.ops.mesh.primitive_torus_add(major_radius=1.0, minor_radius=0.25, location=location, rotation=rotation)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if shade_smooth:
        bpy.ops.object.shade_smooth()
    if mat:
        assign_mat(obj, mat)
    if parent:
        obj.parent = parent
    return obj

def export_glb(filename, blend_name=None):
    if blend_name:
        blend_path = os.path.join(OUTPUT_BLEND, blend_name)
        bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    glb_path = os.path.join(OUTPUT_MODELS, filename)
    bpy.ops.export_scene.gltf(
        filepath=glb_path,
        export_format='GLB',
        export_apply=True
    )
    print(f"Exported: {glb_path}")

# ==============================================================================
# 1. CHIBI HEROINE WITH KITCHEN KNIFE (Hierarquia nomeada para animação fluida)
# ==============================================================================
def build_chibi_heroine():
    clear_scene()
    
    # Materials
    mat_skin = make_mat("Skin", (0.98, 0.86, 0.80), roughness=0.6)
    mat_blush = make_mat("Blush", (0.95, 0.45, 0.50), roughness=0.6, emission=(0.95, 0.35, 0.45), emission_strength=0.2)
    mat_hair = make_mat("DarkHair", (0.10, 0.08, 0.16), roughness=0.45)
    mat_hair_tip = make_mat("HairHighlight", (0.28, 0.16, 0.38), roughness=0.4)
    mat_eye_dark = make_mat("EyeIris", (0.55, 0.12, 0.28), roughness=0.2, emission=(0.65, 0.15, 0.35), emission_strength=0.35)
    mat_eye_pupil = make_mat("EyePupil", (0.04, 0.02, 0.06), roughness=0.1)
    mat_eye_shine = make_mat("EyeShine", (1.0, 1.0, 1.0), roughness=0.0, emission=(1.0, 1.0, 1.0), emission_strength=1.2)
    mat_dress_dark = make_mat("GothicDress", (0.14, 0.10, 0.22), roughness=0.7)
    mat_dress_crimson = make_mat("CrimsonTrim", (0.52, 0.10, 0.18), roughness=0.6)
    mat_apron = make_mat("WhiteApron", (0.94, 0.92, 0.88), roughness=0.75)
    mat_gold = make_mat("GoldBrooch", (0.92, 0.75, 0.25), roughness=0.25, metallic=0.85)
    mat_boots = make_mat("LeatherBoots", (0.15, 0.10, 0.09), roughness=0.5)
    mat_stockings = make_mat("Stockings", (0.22, 0.18, 0.28), roughness=0.6)
    mat_steel = make_mat("KnifeBlade", (0.85, 0.88, 0.94), roughness=0.18, metallic=0.92)
    mat_wood_handle = make_mat("KnifeHandle", (0.28, 0.14, 0.08), roughness=0.55)

    # Root empty
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    root = bpy.context.active_object
    root.name = "HeroineRoot"

    # Torso / Body Pivot
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0.65))
    body_pivot = bpy.context.active_object
    body_pivot.name = "BodyPivot"
    body_pivot.parent = root

    # Torso upper
    add_part("Torso", 'cone', (0, 0, 0.12), (0.20, 0.15, 0.34), (math.pi, 0, 0), mat_dress_dark, body_pivot)
    # Puffy Skirt (Medieval Gothic Maid/Fantasy)
    add_part("SkirtOuter", 'cone', (0, 0, -0.10), (0.38, 0.34, 0.36), (0, 0, 0), mat_dress_dark, body_pivot)
    add_part("SkirtTrim", 'torus', (0, 0, -0.25), (0.36, 0.32, 0.18), (0, 0, 0), mat_dress_crimson, body_pivot)
    # Cute Apron front
    add_part("ApronFront", 'cube', (0, 0.19, -0.08), (0.30, 0.08, 0.30), (0.22, 0, 0), mat_apron, body_pivot)
    add_part("ApronBib", 'cube', (0, 0.14, 0.14), (0.18, 0.05, 0.18), (-0.1, 0, 0), mat_apron, body_pivot)
    # Crimson Ribbon Bow on chest + Gold Brooch
    add_part("RibbonLeft", 'cone', (-0.07, 0.17, 0.22), (0.05, 0.03, 0.11), (0, 1.3, 0.2), mat_dress_crimson, body_pivot)
    add_part("RibbonRight", 'cone', (0.07, 0.17, 0.22), (0.05, 0.03, 0.11), (0, -1.3, -0.2), mat_dress_crimson, body_pivot)
    add_part("ChestBrooch", 'sphere', (0, 0.18, 0.22), (0.035, 0.025, 0.035), (0, 0, 0), mat_gold, body_pivot)
    # Back Bow
    add_part("BackBowL", 'cone', (-0.10, -0.20, 0.02), (0.07, 0.04, 0.16), (0, 1.2, -0.3), mat_dress_crimson, body_pivot)
    add_part("BackBowR", 'cone', (0.10, -0.20, 0.02), (0.07, 0.04, 0.16), (0, -1.2, 0.3), mat_dress_crimson, body_pivot)

    # Head Pivot (Large Chibi Head!)
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0.30))
    head_pivot = bpy.context.active_object
    head_pivot.name = "HeadPivot"
    head_pivot.parent = body_pivot

    # Chibi Head Sphere (slightly wider cheeks)
    add_part("HeadMesh", 'sphere', (0, 0, 0.28), (0.33, 0.30, 0.30), (0, 0, 0), mat_skin, head_pivot)
    add_part("Neck", 'cylinder', (0, 0, 0.02), (0.07, 0.07, 0.10), (0, 0, 0), mat_skin, head_pivot)

    # Big Expressive Anime Eyes (facing +Y)
    for side in [-1, 1]:
        sname = "L" if side < 0 else "R"
        ex = side * 0.115
        # Iris
        add_part(f"EyeIris_{sname}", 'sphere', (ex, 0.265, 0.27), (0.068, 0.025, 0.082), (0, 0, side * -0.12), mat_eye_dark, head_pivot)
        # Pupil
        add_part(f"EyePupil_{sname}", 'sphere', (ex, 0.278, 0.27), (0.040, 0.020, 0.050), (0, 0, 0), mat_eye_pupil, head_pivot)
        # Big Starry Highlight top
        add_part(f"EyeShineBig_{sname}", 'sphere', (ex - 0.022, 0.292, 0.305), (0.024, 0.012, 0.026), (0, 0, 0), mat_eye_shine, head_pivot)
        # Small Highlight bottom
        add_part(f"EyeShineSmall_{sname}", 'sphere', (ex + 0.022, 0.290, 0.238), (0.013, 0.010, 0.014), (0, 0, 0), mat_eye_shine, head_pivot)
        # Upper Eyelash
        add_part(f"Eyelash_{sname}", 'cube', (ex, 0.275, 0.352), (0.13, 0.03, 0.018), (0, side * 0.12, side * -0.08), mat_hair, head_pivot)
        # Cute Blush
        add_part(f"Blush_{sname}", 'sphere', (side * 0.175, 0.235, 0.205), (0.045, 0.015, 0.022), (0, 0, side * -0.2), mat_blush, head_pivot)

    # Cute tiny mouth
    add_part("Mouth", 'sphere', (0, 0.288, 0.175), (0.025, 0.012, 0.012), (0, 0, 0), mat_dress_crimson, head_pivot)

    # Stylized Anime Hair (Back dome + Bangs + Side locks + Twin pigtails)
    add_part("HairCap", 'sphere', (0, -0.02, 0.31), (0.355, 0.335, 0.32), (0, 0, 0), mat_hair, head_pivot)
    # Front Bangs (5 stylized locks)
    bang_angles = [-0.45, -0.22, 0.0, 0.22, 0.45]
    for i, ang in enumerate(bang_angles):
        bx = math.sin(ang) * 0.24
        by = math.cos(ang) * 0.27
        add_part(f"Bang_{i}", 'cone', (bx, by, 0.37), (0.065, 0.035, 0.22), (0.35, -ang*0.5, -ang), mat_hair, head_pivot)

    # Side Framing Locks (Long anime strands by cheeks)
    for side in [-1, 1]:
        sname = "L" if side < 0 else "R"
        add_part(f"SideLock_{sname}", 'cone', (side * 0.29, 0.12, 0.16), (0.065, 0.045, 0.36), (0.15, side * -0.18, 0), mat_hair, head_pivot)
        # Twin Tails with dark-purple tips
        add_part(f"TwinTail_{sname}", 'cone', (side * 0.38, -0.10, 0.20), (0.095, 0.085, 0.44), (-0.25, side * -0.45, 0), mat_hair, head_pivot)
        add_part(f"TwinTailTip_{sname}", 'cone', (side * 0.48, -0.16, 0.02), (0.06, 0.055, 0.22), (-0.25, side * -0.45, 0), mat_hair_tip, head_pivot)
        add_part(f"HairRibbon_{sname}", 'torus', (side * 0.31, -0.06, 0.34), (0.055, 0.055, 0.055), (0, side * 0.6, 0), mat_dress_crimson, head_pivot)

    # Gothic Maid Headband / Frill
    add_part("Headband", 'torus', (0, 0.02, 0.52), (0.24, 0.18, 0.08), (0.2, 0, 0), mat_apron, head_pivot)
    # Cute Ahoge (top hair antenna)
    add_part("Ahoge", 'cone', (0.02, 0.05, 0.68), (0.035, 0.02, 0.18), (-0.3, 0.4, 0), mat_hair, head_pivot)

    # Left Arm Pivot
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(-0.21, 0, 0.22))
    arm_l = bpy.context.active_object
    arm_l.name = "ArmL"
    arm_l.parent = body_pivot
    add_part("ShoulderPuffL", 'sphere', (-0.02, 0, -0.02), (0.075, 0.075, 0.075), (0, 0, 0), mat_dress_dark, arm_l)
    add_part("ArmMeshL", 'cylinder', (-0.05, 0.02, -0.13), (0.042, 0.042, 0.22), (0.15, -0.25, 0), mat_skin, arm_l)
    add_part("HandL", 'sphere', (-0.08, 0.04, -0.24), (0.048, 0.048, 0.048), (0, 0, 0), mat_skin, arm_l)

    # Right Arm Pivot (Holds the Kitchen Knife!)
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0.21, 0, 0.22))
    arm_r = bpy.context.active_object
    arm_r.name = "ArmR"
    arm_r.parent = body_pivot
    add_part("ShoulderPuffR", 'sphere', (0.02, 0, -0.02), (0.075, 0.075, 0.075), (0, 0, 0), mat_dress_dark, arm_r)
    add_part("ArmMeshR", 'cylinder', (0.05, 0.05, -0.12), (0.042, 0.042, 0.22), (0.35, 0.22, 0), mat_skin, arm_r)
    add_part("HandR", 'sphere', (0.08, 0.10, -0.22), (0.048, 0.048, 0.048), (0, 0, 0), mat_skin, arm_r)

    # Kitchen Knife Pivot attached to Right Hand
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0.08, 0.12, -0.22))
    knife_pivot = bpy.context.active_object
    knife_pivot.name = "KnifePivot"
    knife_pivot.parent = arm_r

    # Handle, bolster, shiny wide chef blade & tip
    add_part("KnifeHandle", 'cylinder', (0, -0.02, 0), (0.022, 0.018, 0.14), (math.pi/2, 0, 0), mat_wood_handle, knife_pivot)
    add_part("KnifeGuard", 'cube', (0, 0.06, 0), (0.03, 0.02, 0.09), (0, 0, 0), mat_gold, knife_pivot)
    add_part("KnifeBladeBody", 'cube', (0, 0.22, -0.01), (0.012, 0.30, 0.085), (0, 0, 0), mat_steel, knife_pivot)
    add_part("KnifeBladeTip", 'cone', (0, 0.42, -0.01), (0.008, 0.045, 0.12), (-math.pi/2, 0, 0), mat_steel, knife_pivot)

    # Legs (Left and Right)
    for side, lname in [(-1, "LegL"), (1, "LegR")]:
        bpy.ops.object.empty_add(type='PLAIN_AXES', location=(side * 0.10, 0, -0.22))
        leg = bpy.context.active_object
        leg.name = lname
        leg.parent = body_pivot
        add_part(f"Stocking_{lname}", 'cylinder', (0, 0, -0.14), (0.052, 0.052, 0.26), (0, 0, 0), mat_stockings, leg)
        add_part(f"BootAnkle_{lname}", 'cylinder', (0, 0, -0.28), (0.058, 0.058, 0.14), (0, 0, 0), mat_boots, leg)
        add_part(f"BootFoot_{lname}", 'sphere', (0, 0.04, -0.35), (0.062, 0.095, 0.048), (0, 0, 0), mat_boots, leg)

    # Rotate root 180 degrees around Z so Blender -Y (glTF +Z) is the character's front
    root.rotation_euler = (0, 0, math.pi)
    export_glb("chibi_heroine.glb", "chibi_heroine.blend")

# ==============================================================================
# 2. SKELETON ENEMY (Articulado + Partes de Ossos para Desmontagem)
# ==============================================================================
def build_skeleton():
    clear_scene()
    mat_bone = make_mat("AncientBone", (0.86, 0.82, 0.72), roughness=0.75)
    mat_dark_socket = make_mat("DarkSocket", (0.05, 0.03, 0.06), roughness=0.9)
    mat_eye_glow = make_mat("RedGlowEye", (1.0, 0.15, 0.10), roughness=0.1, emission=(1.0, 0.12, 0.05), emission_strength=2.5)
    mat_rust = make_mat("RustyIron", (0.32, 0.22, 0.18), roughness=0.6, metallic=0.7)
    mat_cloth = make_mat("TatteredArmor", (0.18, 0.14, 0.22), roughness=0.85)

    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    root = bpy.context.active_object
    root.name = "SkeletonRoot"

    # Pelvis / Spine Pivot
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0.72))
    spine = bpy.context.active_object
    spine.name = "SkelSpine"
    spine.parent = root

    add_part("Pelvis", 'cylinder', (0, 0, -0.05), (0.16, 0.11, 0.10), (0, 0, 0), mat_bone, spine)
    add_part("SpineCol", 'cylinder', (0, -0.02, 0.18), (0.045, 0.045, 0.42), (0, 0, 0), mat_bone, spine)
    # Ribcage
    for r in range(3):
        rz = 0.10 + r * 0.09
        add_part(f"Rib_{r}", 'torus', (0, 0.01, rz), (0.17, 0.12, 0.05), (0.15, 0, 0), mat_bone, spine)
    add_part("ShoulderArmorL", 'sphere', (-0.24, 0, 0.34), (0.09, 0.08, 0.06), (0, 0, 0), mat_rust, spine)
    add_part("ShoulderArmorR", 'sphere', (0.24, 0, 0.34), (0.09, 0.08, 0.06), (0, 0, 0), mat_rust, spine)
    add_part("TatteredTunic", 'cone', (0, 0, -0.14), (0.19, 0.14, 0.22), (0, 0, 0), mat_cloth, spine)

    # Skull Pivot
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0.42))
    skull = bpy.context.active_object
    skull.name = "SkelSkull"
    skull.parent = spine
    add_part("Cranium", 'sphere', (0, 0, 0.15), (0.20, 0.21, 0.19), (0, 0, 0), mat_bone, skull)
    add_part("Jaw", 'cube', (0, 0.07, 0.01), (0.18, 0.16, 0.10), (0, 0, 0), mat_bone, skull)
    for side in [-1, 1]:
        sname = "L" if side < 0 else "R"
        add_part(f"Socket_{sname}", 'sphere', (side * 0.075, 0.18, 0.15), (0.048, 0.025, 0.048), (0, 0, 0), mat_dark_socket, skull)
        add_part(f"GlowEye_{sname}", 'sphere', (side * 0.075, 0.20, 0.15), (0.024, 0.018, 0.024), (0, 0, 0), mat_eye_glow, skull)

    # Arms + Rusty Cleaver/Sword
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(-0.23, 0, 0.32))
    arm_l = bpy.context.active_object
    arm_l.name = "SkelArmL"
    arm_l.parent = spine
    add_part("BoneArmL", 'cylinder', (-0.03, 0.03, -0.18), (0.032, 0.032, 0.36), (0.2, -0.15, 0), mat_bone, arm_l)

    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0.23, 0, 0.32))
    arm_r = bpy.context.active_object
    arm_r.name = "SkelArmR"
    arm_r.parent = spine
    add_part("BoneArmR", 'cylinder', (0.03, 0.08, -0.16), (0.032, 0.032, 0.36), (0.45, 0.15, 0), mat_bone, arm_r)
    # Rusty Sword in Right Hand
    add_part("RustSwordHandle", 'cylinder', (0.05, 0.20, -0.30), (0.022, 0.022, 0.14), (math.pi/2, 0, 0), mat_cloth, arm_r)
    add_part("RustSwordBlade", 'cube', (0.05, 0.44, -0.30), (0.015, 0.42, 0.08), (0, 0, 0), mat_rust, arm_r)

    # Legs
    for side, lname in [(-1, "SkelLegL"), (1, "SkelLegR")]:
        bpy.ops.object.empty_add(type='PLAIN_AXES', location=(side * 0.10, 0, -0.08))
        leg = bpy.context.active_object
        leg.name = lname
        leg.parent = spine
        add_part(f"Femur_{lname}", 'cylinder', (0, 0, -0.30), (0.036, 0.036, 0.56), (0, 0, 0), mat_bone, leg)
        add_part(f"Foot_{lname}", 'cube', (0, 0.05, -0.58), (0.08, 0.16, 0.05), (0, 0, 0), mat_bone, leg)

    # Rotate root 180 degrees around Z so Blender -Y (glTF +Z) is the skeleton's front
    root.rotation_euler = (0, 0, math.pi)
    export_glb("skeleton_enemy.glb", "skeleton_enemy.blend")

# ==============================================================================
# 3. OBSTACLES & HAZARDS (Teias, Fungos Tóxicos, Medicamento, Caldeirão)
# ==============================================================================
def build_spider_web():
    clear_scene()
    mat_web = make_mat("SpiderSilk", (0.90, 0.92, 0.96), roughness=0.4, emission=(0.75, 0.80, 0.90), emission_strength=0.15)
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    root = bpy.context.active_object
    root.name = "WebRoot"
    # Radial strands
    for i in range(6):
        ang = i * (math.pi / 6)
        add_part(f"Radial_{i}", 'cylinder', (0, 0, 1.1), (0.018, 0.018, 2.4), (0, ang, 0), mat_web, root)
    # Concentric rings
    for r in [0.35, 0.68, 1.02]:
        add_part(f"Ring_{int(r*100)}", 'torus', (0, 0, 1.1), (r, r, 0.08), (math.pi/2, 0, 0), mat_web, root)
    export_glb("spider_web.glb", "spider_web.blend")

def build_toxic_fungus():
    clear_scene()
    mat_stem = make_mat("FungusStem", (0.22, 0.18, 0.28), roughness=0.7)
    mat_cap = make_mat("FungusCap", (0.48, 0.14, 0.75), roughness=0.35, emission=(0.55, 0.15, 0.92), emission_strength=1.4)
    mat_spot = make_mat("FungusSpot", (0.45, 1.0, 0.35), roughness=0.2, emission=(0.45, 1.0, 0.35), emission_strength=2.0)
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    root = bpy.context.active_object
    root.name = "FungusCluster"
    clusters = [
        ((0, 0, 0), 1.0, (0, 0, 0)),
        ((-0.26, 0.15, 0), 0.72, (0.15, -0.2, 0)),
        ((0.24, -0.12, 0), 0.65, (-0.1, 0.22, 0)),
        ((0.10, 0.25, 0), 0.50, (0.2, 0.1, 0)),
    ]
    for idx, (pos, sc, rot) in enumerate(clusters):
        add_part(f"Stem_{idx}", 'cylinder', (pos[0], pos[1], 0.22 * sc), (0.09*sc, 0.09*sc, 0.44*sc), rot, mat_stem, root)
        add_part(f"Cap_{idx}", 'sphere', (pos[0], pos[1], 0.44 * sc), (0.28*sc, 0.28*sc, 0.16*sc), rot, mat_cap, root)
        add_part(f"SpotA_{idx}", 'sphere', (pos[0]+0.08*sc, pos[1]+0.06*sc, 0.54*sc), (0.05*sc, 0.05*sc, 0.03*sc), (0,0,0), mat_spot, root)
        add_part(f"SpotB_{idx}", 'sphere', (pos[0]-0.09*sc, pos[1]-0.04*sc, 0.52*sc), (0.04*sc, 0.04*sc, 0.03*sc), (0,0,0), mat_spot, root)
    export_glb("toxic_fungus.glb", "toxic_fungus.blend")

def build_medicine_bottle():
    clear_scene()
    mat_glass = make_mat("PotionLiquid", (0.15, 0.85, 0.95), roughness=0.15, emission=(0.15, 0.85, 0.95), emission_strength=1.2)
    mat_cork = make_mat("Cork", (0.55, 0.38, 0.22), roughness=0.8)
    mat_cross = make_mat("GoldTrim", (0.95, 0.82, 0.30), roughness=0.3, metallic=0.8)
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    root = bpy.context.active_object
    root.name = "MedicineRoot"
    add_part("FlaskBody", 'sphere', (0, 0, 0.20), (0.18, 0.18, 0.20), (0, 0, 0), mat_glass, root)
    add_part("FlaskNeck", 'cylinder', (0, 0, 0.40), (0.07, 0.07, 0.14), (0, 0, 0), mat_glass, root)
    add_part("FlaskRim", 'torus', (0, 0, 0.45), (0.08, 0.08, 0.06), (0, 0, 0), mat_cross, root)
    add_part("FlaskCork", 'cylinder', (0, 0, 0.50), (0.055, 0.055, 0.08), (0, 0, 0), mat_cork, root)
    export_glb("medicine_potion.glb", "medicine_potion.blend")

def build_cooking_pot():
    clear_scene()
    mat_iron = make_mat("CastIron", (0.12, 0.12, 0.15), roughness=0.45, metallic=0.85)
    mat_soup = make_mat("GlowingSoup", (0.95, 0.65, 0.15), roughness=0.2, emission=(0.95, 0.55, 0.10), emission_strength=1.5)
    mat_fire = make_mat("EmberFire", (1.0, 0.32, 0.05), roughness=0.2, emission=(1.0, 0.30, 0.05), emission_strength=2.5)
    mat_stone = make_mat("HearthStone", (0.32, 0.30, 0.34), roughness=0.85)
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    root = bpy.context.active_object
    root.name = "CauldronRoot"
    add_part("StoneRing", 'torus', (0, 0, 0.10), (0.68, 0.68, 0.35), (0, 0, 0), mat_stone, root)
    add_part("Embers", 'cylinder', (0, 0, 0.08), (0.52, 0.52, 0.12), (0, 0, 0), mat_fire, root)
    add_part("CauldronBelly", 'sphere', (0, 0, 0.52), (0.58, 0.58, 0.46), (0, 0, 0), mat_iron, root)
    add_part("CauldronRim", 'torus', (0, 0, 0.85), (0.50, 0.50, 0.16), (0, 0, 0), mat_iron, root)
    add_part("SoupSurface", 'cylinder', (0, 0, 0.82), (0.47, 0.47, 0.05), (0, 0, 0), mat_soup, root)
    export_glb("cooking_cauldron.glb", "cooking_cauldron.blend")

# ==============================================================================
# 4. ALL CULINARY INGREDIENTS (Modelos 3D Individuais para todas as Fases)
# ==============================================================================
def build_ingredients():
    # 1. Cogumelo Real (Mushroom)
    clear_scene()
    m_stem = make_mat("MushStem", (0.95, 0.90, 0.80), roughness=0.6)
    m_cap = make_mat("MushCap", (0.88, 0.22, 0.18), roughness=0.4, emission=(0.88, 0.22, 0.18), emission_strength=0.25)
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    r = bpy.context.active_object
    add_part("Stem", 'cylinder', (0, 0, 0.16), (0.08, 0.08, 0.30), (0, 0, 0), m_stem, r)
    add_part("Cap", 'sphere', (0, 0, 0.32), (0.24, 0.24, 0.15), (0, 0, 0), m_cap, r)
    add_part("Dot1", 'sphere', (0.09, 0.08, 0.42), (0.04, 0.04, 0.02), (0, 0, 0), m_stem, r)
    add_part("Dot2", 'sphere', (-0.10, -0.05, 0.40), (0.045, 0.045, 0.02), (0, 0, 0), m_stem, r)
    export_glb("ing_mushroom.glb")

    # 2. Cenoura Crocante (Carrot)
    clear_scene()
    m_orange = make_mat("CarrotOrange", (0.96, 0.45, 0.08), roughness=0.45, emission=(0.96, 0.45, 0.08), emission_strength=0.2)
    m_leaf = make_mat("LeafGreen", (0.20, 0.75, 0.22), roughness=0.5)
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    r = bpy.context.active_object
    add_part("Body", 'cone', (0, 0, 0.22), (0.12, 0.12, 0.42), (math.pi, 0.25, 0), m_orange, r)
    add_part("Leaf1", 'cone', (-0.05, 0, 0.46), (0.06, 0.03, 0.18), (0, -0.3, 0), m_leaf, r)
    add_part("Leaf2", 'cone', (0.04, 0, 0.46), (0.06, 0.03, 0.18), (0, 0.3, 0), m_leaf, r)
    export_glb("ing_carrot.glb")

    # 3. Cebola Dourada (Onion)
    clear_scene()
    m_onion = make_mat("OnionGold", (0.86, 0.58, 0.22), roughness=0.4, emission=(0.86, 0.58, 0.22), emission_strength=0.2)
    m_sprout = make_mat("SproutGreen", (0.35, 0.80, 0.25), roughness=0.5)
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    r = bpy.context.active_object
    add_part("Bulb", 'sphere', (0, 0, 0.20), (0.20, 0.20, 0.18), (0, 0, 0), m_onion, r)
    add_part("TopTip", 'cone', (0, 0, 0.38), (0.08, 0.08, 0.16), (0, 0, 0), m_onion, r)
    add_part("Sprout", 'cylinder', (0, 0, 0.48), (0.025, 0.025, 0.12), (0, 0, 0), m_sprout, r)
    export_glb("ing_onion.glb")

    # 4. Carne de Monstro (Monster Meat on Bone)
    clear_scene()
    m_meat = make_mat("PrimeMeat", (0.78, 0.18, 0.22), roughness=0.45, emission=(0.78, 0.18, 0.22), emission_strength=0.2)
    m_bone = make_mat("MeatBone", (0.95, 0.92, 0.85), roughness=0.5)
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    r = bpy.context.active_object
    add_part("MeatChunk", 'cylinder', (0, 0, 0.24), (0.18, 0.15, 0.32), (0, math.pi/2, 0), m_meat, r)
    add_part("BoneShaft", 'cylinder', (0, 0, 0.24), (0.045, 0.045, 0.56), (0, math.pi/2, 0), m_bone, r)
    add_part("KnobL", 'sphere', (-0.28, 0.03, 0.24), (0.06, 0.06, 0.06), (0, 0, 0), m_bone, r)
    add_part("KnobR", 'sphere', (0.28, 0.03, 0.24), (0.06, 0.06, 0.06), (0, 0, 0), m_bone, r)
    export_glb("ing_meat.glb")

    # 5. Erva Medicinal / Mágica (Herb)
    clear_scene()
    m_herb = make_mat("GlowingHerb", (0.18, 0.92, 0.45), roughness=0.3, emission=(0.18, 0.92, 0.45), emission_strength=0.55)
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    r = bpy.context.active_object
    for i, ang in enumerate([-0.5, 0.0, 0.5]):
        add_part(f"HerbLeaf_{i}", 'sphere', (math.sin(ang)*0.12, 0, 0.24), (0.09, 0.03, 0.22), (0, ang, 0), m_herb, r)
    export_glb("ing_herb.glb")

    # 6. Ingrediente Especial / Cristal Estelar (Special / Flour / Magic)
    clear_scene()
    m_crys = make_mat("MagicCrystal", (0.95, 0.35, 0.85), roughness=0.15, metallic=0.3, emission=(0.95, 0.35, 0.85), emission_strength=1.2)
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    r = bpy.context.active_object
    add_part("CrystalTop", 'cone', (0, 0, 0.34), (0.16, 0.16, 0.28), (0, 0, 0), m_crys, r)
    add_part("CrystalBot", 'cone', (0, 0, 0.14), (0.16, 0.16, 0.20), (math.pi, 0, 0), m_crys, r)
    export_glb("ing_crystal.glb")

if __name__ == "__main__":
    build_chibi_heroine()
    build_skeleton()
    build_spider_web()
    build_toxic_fungus()
    build_medicine_bottle()
    build_cooking_pot()
    build_ingredients()
    print("ALL BLENDER 3D ASSETS EXPORTED SUCCESSFULLY!")

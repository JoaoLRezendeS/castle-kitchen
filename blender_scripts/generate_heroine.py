import bpy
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
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=1.0, depth=1.0, location=location, rotation=rotation)
    elif primitive == 'cone':
        bpy.ops.mesh.primitive_cone_add(vertices=20, radius1=1.0, radius2=0.0, depth=1.0, location=location, rotation=rotation)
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
    print(f"Exported: {glb_path} ({os.path.getsize(glb_path)} bytes)")

# ==============================================================================
# 1. AYAKA (PLATINUM/SILVER HAIR, STRAIGHT HIME BANGS, RED CORDS, SAPPHIRE EYES)
# ==============================================================================
def build_ayaka_photo_match():
    clear_scene()

    # Materials matching the photo (Kamisato Ayaka anime chibi)
    # Platinum silvery hair with soft ice-blue tint
    mat_hair_plat = make_mat("AyakaSilverHair", (0.89, 0.92, 0.96), roughness=0.38)
    mat_hair_plat_tip = make_mat("AyakaHairTip", (0.80, 0.86, 0.94), roughness=0.35)
    
    # Bright Crimson Red Braided Cords / Ribbons (exact like photo)
    mat_red_cord = make_mat("AyakaRedCord", (0.92, 0.12, 0.18), roughness=0.45, emission=(0.90, 0.10, 0.15), emission_strength=0.15)
    
    # Radiant Sapphire / Crystal Blue Anime Eyes
    mat_eye_white = make_mat("EyeWhite", (0.98, 0.98, 1.0), roughness=0.2)
    mat_eye_sapphire = make_mat("AyakaEyeSapphire", (0.12, 0.45, 0.88), roughness=0.15, emission=(0.15, 0.55, 0.95), emission_strength=0.5)
    mat_eye_pupil = make_mat("EyePupil", (0.02, 0.08, 0.22), roughness=0.1)
    mat_eye_shine = make_mat("EyeShine", (1.0, 1.0, 1.0), roughness=0.0, emission=(1.0, 1.0, 1.0), emission_strength=1.6)
    
    # Pale porcelain skin & soft blush
    mat_skin = make_mat("Skin", (0.99, 0.89, 0.84), roughness=0.52)
    mat_blush = make_mat("Blush", (0.98, 0.50, 0.55), roughness=0.5, emission=(0.95, 0.40, 0.48), emission_strength=0.25)
    mat_mouth = make_mat("Mouth", (0.86, 0.24, 0.35), roughness=0.4)
    
    # Ayaka elegant dress: Deep navy blue, pure white chest/apron, gold accents
    mat_dress_navy = make_mat("AyakaDressNavy", (0.08, 0.12, 0.26), roughness=0.6)
    mat_apron_white = make_mat("WhiteApron", (0.96, 0.96, 0.97), roughness=0.7)
    mat_gold = make_mat("GoldTrim", (0.95, 0.78, 0.24), roughness=0.22, metallic=0.92)
    mat_stockings = make_mat("Stockings", (0.12, 0.15, 0.28), roughness=0.6)
    mat_boots = make_mat("Boots", (0.08, 0.10, 0.16), roughness=0.38)
    
    # Chef Knife
    mat_steel = make_mat("KnifeBlade", (0.90, 0.93, 0.98), roughness=0.10, metallic=0.96)
    mat_wood_handle = make_mat("KnifeHandle", (0.22, 0.11, 0.06), roughness=0.45)

    # Root Empty
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    root = bpy.context.active_object
    root.name = "HeroineRoot"

    # Body Pivot
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0.65))
    body_pivot = bpy.context.active_object
    body_pivot.name = "BodyPivot"
    body_pivot.parent = root

    # Bodice / Torso (Navy Blue with White Apron Front)
    add_part("Torso", 'cone', (0, 0, 0.12), (0.20, 0.15, 0.34), (math.pi, 0, 0), mat_dress_navy, body_pivot)
    add_part("WaistCorset", 'cylinder', (0, 0, 0.01), (0.19, 0.15, 0.10), (0, 0, 0), mat_dress_navy, body_pivot)
    add_part("WaistBuckle", 'cube', (0, 0.16, 0.01), (0.045, 0.015, 0.045), (0, 0, 0), mat_gold, body_pivot)

    # Pleated Skirt (Navy with White Under-layer & Gold/Red cord trim)
    add_part("SkirtOuter", 'cone', (0, 0, -0.10), (0.39, 0.35, 0.36), (0, 0, 0), mat_dress_navy, body_pivot)
    add_part("SkirtTrim", 'torus', (0, 0, -0.25), (0.37, 0.33, 0.16), (0, 0, 0), mat_gold, body_pivot)
    add_part("PetticoatFrill", 'torus', (0, 0, -0.27), (0.39, 0.35, 0.14), (0, 0, 0), mat_apron_white, body_pivot)

    # Cute White Maid/Chef Apron Front
    add_part("ApronFront", 'cube', (0, 0.19, -0.08), (0.30, 0.08, 0.30), (0.22, 0, 0), mat_apron_white, body_pivot)
    add_part("ApronBib", 'cube', (0, 0.14, 0.14), (0.18, 0.05, 0.18), (-0.1, 0, 0), mat_apron_white, body_pivot)
    add_part("ApronFrillL", 'cube', (-0.14, 0.09, 0.18), (0.05, 0.16, 0.04), (0.3, 0.2, 0.3), mat_apron_white, body_pivot)
    add_part("ApronFrillR", 'cube', (0.14, 0.09, 0.18), (0.05, 0.16, 0.04), (0.3, -0.2, -0.3), mat_apron_white, body_pivot)

    # Red Traditional Ribbon on Chest + Gold Brooch
    add_part("RibbonLeft", 'cone', (-0.07, 0.17, 0.22), (0.055, 0.035, 0.12), (0, 1.3, 0.2), mat_red_cord, body_pivot)
    add_part("RibbonRight", 'cone', (0.07, 0.17, 0.22), (0.055, 0.035, 0.12), (0, -1.3, -0.2), mat_red_cord, body_pivot)
    add_part("ChestBrooch", 'sphere', (0, 0.18, 0.22), (0.038, 0.028, 0.038), (0, 0, 0), mat_gold, body_pivot)

    # Back Bow with Cascading Red Cord Tails
    add_part("BackBowL", 'cone', (-0.10, -0.20, 0.02), (0.075, 0.045, 0.17), (0, 1.2, -0.3), mat_red_cord, body_pivot)
    add_part("BackBowR", 'cone', (0.10, -0.20, 0.02), (0.075, 0.045, 0.17), (0, -1.2, 0.3), mat_red_cord, body_pivot)
    add_part("BackBowTailL", 'cube', (-0.07, -0.22, -0.16), (0.035, 0.015, 0.22), (-0.2, 0.15, -0.1), mat_red_cord, body_pivot)
    add_part("BackBowTailR", 'cube', (0.07, -0.22, -0.16), (0.035, 0.015, 0.22), (-0.2, -0.15, 0.1), mat_red_cord, body_pivot)

    # Chef's Spice Pouch on hip
    add_part("HipPouch", 'cube', (-0.22, 0.02, -0.04), (0.09, 0.07, 0.11), (0, 0, 0.15), mat_dress_navy, body_pivot)
    add_part("HipPouchBuckle", 'sphere', (-0.24, 0.06, 0.01), (0.018, 0.018, 0.018), (0, 0, 0), mat_gold, body_pivot)

    # Head Pivot
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0.30))
    head_pivot = bpy.context.active_object
    head_pivot.name = "HeadPivot"
    head_pivot.parent = body_pivot

    # Chibi Head
    add_part("HeadMesh", 'sphere', (0, 0, 0.28), (0.33, 0.30, 0.30), (0, 0, 0), mat_skin, head_pivot)
    add_part("Neck", 'cylinder', (0, 0, 0.02), (0.07, 0.07, 0.10), (0, 0, 0), mat_skin, head_pivot)
    add_part("EarL", 'sphere', (-0.31, 0.02, 0.26), (0.035, 0.05, 0.06), (0, 0, 0.2), mat_skin, head_pivot)
    add_part("EarR", 'sphere', (0.31, 0.02, 0.26), (0.035, 0.05, 0.06), (0, 0, -0.2), mat_skin, head_pivot)
    add_part("Nose", 'sphere', (0, 0.30, 0.24), (0.012, 0.012, 0.012), (0, 0, 0), mat_skin, head_pivot)
    add_part("Mouth", 'sphere', (0, 0.292, 0.185), (0.028, 0.012, 0.014), (0, 0, 0), mat_mouth, head_pivot)

    # AYAKA EYES (CRYSTAL SAPPHIRE BLUE FROM PHOTO)
    for side in [-1, 1]:
        sname = "L" if side < 0 else "R"
        ex = side * 0.115
        # Eye White (Sclera)
        add_part(f"EyeWhite_{sname}", 'sphere', (ex, 0.260, 0.272), (0.074, 0.026, 0.088), (0, 0, side * -0.10), mat_eye_white, head_pivot)
        # Deep Crystal Sapphire Blue Iris
        add_part(f"EyeIris_{sname}", 'sphere', (ex, 0.270, 0.270), (0.066, 0.022, 0.078), (0, 0, side * -0.10), mat_eye_sapphire, head_pivot)
        # Dark Pupil
        add_part(f"EyePupil_{sname}", 'sphere', (ex, 0.280, 0.270), (0.038, 0.018, 0.048), (0, 0, 0), mat_eye_pupil, head_pivot)
        # Big Eye Sparkle (Anime Star Highlight like photo)
        add_part(f"EyeShineBig_{sname}", 'sphere', (ex - 0.022, 0.294, 0.305), (0.024, 0.012, 0.026), (0, 0, 0), mat_eye_shine, head_pivot)
        # Small Bottom Sparkle
        add_part(f"EyeShineSmall_{sname}", 'sphere', (ex + 0.022, 0.292, 0.238), (0.014, 0.010, 0.015), (0, 0, 0), mat_eye_shine, head_pivot)
        # Flutter Lashes
        add_part(f"Eyelash_{sname}", 'cube', (ex, 0.276, 0.354), (0.13, 0.03, 0.020), (0, side * 0.12, side * -0.08), mat_hair_plat, head_pivot)
        # Soft Eyebrows matching hair
        add_part(f"Eyebrow_{sname}", 'cube', (ex, 0.270, 0.388), (0.09, 0.025, 0.014), (0, side * 0.14, side * -0.06), mat_hair_plat, head_pivot)
        # Cheerful Rosy Blush
        add_part(f"Blush_{sname}", 'sphere', (side * 0.175, 0.238, 0.210), (0.048, 0.016, 0.024), (0, 0, side * -0.2), mat_blush, head_pivot)

    # AYAKA HAIR: PLATINUM / ICE-BLUE SILVERY HAIR WITH STRAIGHT BLUNT HIME BANGS!
    add_part("HairCap", 'sphere', (0, -0.02, 0.31), (0.358, 0.338, 0.325), (0, 0, 0), mat_hair_plat, head_pivot)

    # HIME CUT STRAIGHT BLUNT BANGS (Exact cut from photo!)
    # Straight horizontal front fringe cleanly framing forehead
    bang_x_coords = [-0.18, -0.11, -0.04, 0.04, 0.11, 0.18]
    for i, bx in enumerate(bang_x_coords):
        by = 0.275 - abs(bx) * 0.04
        add_part(f"Bang_{i}", 'cube', (bx, by, 0.38), (0.038, 0.025, 0.12), (0.15, 0, 0), mat_hair_plat, head_pivot)

    # Long Straight Side Locks (Hime Side-burns) framing cheeks
    for side in [-1, 1]:
        sname = "L" if side < 0 else "R"
        # Straight long side lock
        add_part(f"SideLock_{sname}", 'cube', (side * 0.26, 0.16, 0.20), (0.045, 0.035, 0.28), (0.1, side * -0.08, 0), mat_hair_plat, head_pivot)

        # CHARACTERISTIC RED BRAIDED CORDS & BOWS (From Photo!)
        # Red bow knot
        add_part(f"RedBowKnot_{sname}", 'sphere', (side * 0.29, -0.02, 0.40), (0.032, 0.028, 0.032), (0, 0, 0), mat_red_cord, head_pivot)
        # Red ribbon loops
        add_part(f"RedBowLoop1_{sname}", 'torus', (side * 0.31, -0.02, 0.43), (0.035, 0.035, 0.025), (0, side * 0.8, 0.3), mat_red_cord, head_pivot)
        add_part(f"RedBowLoop2_{sname}", 'torus', (side * 0.31, -0.02, 0.37), (0.035, 0.035, 0.025), (0, side * 0.8, -0.3), mat_red_cord, head_pivot)
        # Hanging Red Tassel/Cord tails
        add_part(f"RedCordTail_{sname}", 'cylinder', (side * 0.30, 0.02, 0.26), (0.015, 0.015, 0.22), (0.2, 0, side * -0.1), mat_red_cord, head_pivot)

        # High Ponytail / Twin Pigtails with Platinum gradient tips
        add_part(f"TwinTail_{sname}", 'cone', (side * 0.36, -0.10, 0.20), (0.095, 0.085, 0.46), (-0.25, side * -0.45, 0), mat_hair_plat, head_pivot)
        add_part(f"TwinTailTip_{sname}", 'cone', (side * 0.47, -0.16, 0.01), (0.065, 0.06, 0.24), (-0.25, side * -0.45, 0), mat_hair_plat_tip, head_pivot)

    # Cute Ahoge hair antenna on top
    add_part("Ahoge", 'cone', (0.02, 0.05, 0.69), (0.038, 0.022, 0.20), (-0.3, 0.4, 0), mat_hair_plat, head_pivot)

    # Left Arm
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(-0.21, 0, 0.22))
    arm_l = bpy.context.active_object
    arm_l.name = "ArmL"
    arm_l.parent = body_pivot
    add_part("ShoulderPuffL", 'sphere', (-0.02, 0, -0.02), (0.078, 0.078, 0.078), (0, 0, 0), mat_dress_navy, arm_l)
    add_part("ArmMeshL", 'cylinder', (-0.05, 0.02, -0.13), (0.042, 0.042, 0.22), (0.15, -0.25, 0), mat_skin, arm_l)
    add_part("CuffL", 'torus', (-0.07, 0.03, -0.21), (0.055, 0.055, 0.035), (0.15, -0.25, 0), mat_apron_white, arm_l)
    add_part("HandL", 'sphere', (-0.08, 0.04, -0.24), (0.048, 0.048, 0.048), (0, 0, 0), mat_skin, arm_l)

    # Right Arm + Chef Knife
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0.21, 0, 0.22))
    arm_r = bpy.context.active_object
    arm_r.name = "ArmR"
    arm_r.parent = body_pivot
    add_part("ShoulderPuffR", 'sphere', (0.02, 0, -0.02), (0.078, 0.078, 0.078), (0, 0, 0), mat_dress_navy, arm_r)
    add_part("ArmMeshR", 'cylinder', (0.05, 0.05, -0.12), (0.042, 0.042, 0.22), (0.35, 0.22, 0), mat_skin, arm_r)
    add_part("CuffR", 'torus', (0.07, 0.08, -0.19), (0.055, 0.055, 0.035), (0.35, 0.22, 0), mat_apron_white, arm_r)
    add_part("HandR", 'sphere', (0.08, 0.10, -0.22), (0.048, 0.048, 0.048), (0, 0, 0), mat_skin, arm_r)

    # Kitchen Knife
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0.08, 0.12, -0.22))
    knife_pivot = bpy.context.active_object
    knife_pivot.name = "KnifePivot"
    knife_pivot.parent = arm_r

    add_part("KnifeHandle", 'cylinder', (0, -0.02, 0), (0.022, 0.018, 0.15), (math.pi/2, 0, 0), mat_wood_handle, knife_pivot)
    add_part("KnifeGuard", 'cube', (0, 0.065, 0), (0.032, 0.022, 0.095), (0, 0, 0), mat_gold, knife_pivot)
    add_part("KnifeBladeBody", 'cube', (0, 0.23, -0.01), (0.011, 0.31, 0.088), (0, 0, 0), mat_steel, knife_pivot)
    add_part("KnifeBladeTip", 'cone', (0, 0.44, -0.01), (0.008, 0.048, 0.13), (-math.pi/2, 0, 0), mat_steel, knife_pivot)

    # Legs
    for side, lname in [(-1, "LegL"), (1, "LegR")]:
        bpy.ops.object.empty_add(type='PLAIN_AXES', location=(side * 0.10, 0, -0.22))
        leg = bpy.context.active_object
        leg.name = lname
        leg.parent = body_pivot
        add_part(f"Stocking_{lname}", 'cylinder', (0, 0, -0.14), (0.052, 0.052, 0.26), (0, 0, 0), mat_stockings, leg)
        add_part(f"BootAnkle_{lname}", 'cylinder', (0, 0, -0.28), (0.060, 0.060, 0.14), (0, 0, 0), mat_boots, leg)
        add_part(f"BootFoot_{lname}", 'sphere', (0, 0.04, -0.35), (0.064, 0.098, 0.050), (0, 0, 0), mat_boots, leg)
        add_part(f"BootBuckle_{lname}", 'cube', (0, 0.062, -0.28), (0.032, 0.014, 0.032), (0, 0, 0), mat_gold, leg)

    root.rotation_euler = (0, 0, math.pi)
    export_glb("chibi_heroine.glb", "chibi_heroine.blend")

# ==============================================================================
# 2. CAULDRON WITCH NPC (POINTED HAT, MYSTIC ROBE, GOLD BUCKLE, POTION SPOON)
# ==============================================================================
def build_cauldron_witch():
    clear_scene()

    # Materials for Cauldron Witch (Morgana)
    mat_witch_dark = make_mat("WitchRobeDark", (0.09, 0.05, 0.15), roughness=0.65)
    mat_witch_purple = make_mat("WitchPurpleTrim", (0.42, 0.10, 0.58), roughness=0.55)
    mat_witch_gold = make_mat("WitchGold", (0.95, 0.78, 0.22), roughness=0.22, metallic=0.92)
    mat_witch_hair = make_mat("WitchSilverHair", (0.84, 0.82, 0.90), roughness=0.45)
    mat_witch_skin = make_mat("WitchSkin", (0.98, 0.88, 0.82), roughness=0.55)
    mat_witch_eyes = make_mat("WitchEyes", (0.95, 0.75, 0.10), roughness=0.2, emission=(0.95, 0.70, 0.15), emission_strength=0.85)
    mat_potion_wood = make_mat("LadleWood", (0.28, 0.15, 0.08), roughness=0.6)
    mat_potion_glow = make_mat("PotionGlow", (0.3, 0.95, 0.4), roughness=0.2, emission=(0.2, 0.9, 0.35), emission_strength=1.5)

    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    root = bpy.context.active_object
    root.name = "WitchRoot"

    # Body / Robe Pivot
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0.70))
    body = bpy.context.active_object
    body.name = "BodyPivot"
    body.parent = root

    # Flowing Robe Cone down to floor
    add_part("RobeBottom", 'cone', (0, 0, -0.22), (0.42, 0.38, 0.65), (0, 0, 0), mat_witch_dark, body)
    add_part("RobeHemTrim", 'torus', (0, 0, -0.52), (0.43, 0.39, 0.12), (0, 0, 0), mat_witch_purple, body)
    # Upper Bodice
    add_part("RobeTorso", 'cone', (0, 0, 0.15), (0.24, 0.18, 0.38), (math.pi, 0, 0), mat_witch_dark, body)
    # Mystic Belt & Gold Amulet
    add_part("WitchBelt", 'cylinder', (0, 0, 0.02), (0.22, 0.17, 0.08), (0, 0, 0), mat_witch_purple, body)
    add_part("WitchBeltBuckle", 'sphere', (0, 0.17, 0.02), (0.04, 0.025, 0.04), (0, 0, 0), mat_witch_gold, body)
    # Arcane Cloak / Shawl
    add_part("CloakShawl", 'torus', (0, 0, 0.28), (0.26, 0.22, 0.16), (0.15, 0, 0), mat_witch_purple, body)

    # Head Pivot
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0.35))
    head = bpy.context.active_object
    head.name = "HeadPivot"
    head.parent = body

    # Witch Head & Face
    add_part("HeadMesh", 'sphere', (0, 0, 0.26), (0.29, 0.27, 0.28), (0, 0, 0), mat_witch_skin, head)
    add_part("Neck", 'cylinder', (0, 0, 0.02), (0.07, 0.07, 0.10), (0, 0, 0), mat_witch_skin, head)

    # Glowing Golden Eyes
    for side in [-1, 1]:
        ex = side * 0.10
        add_part(f"WitchEye_{side}", 'sphere', (ex, 0.23, 0.26), (0.045, 0.02, 0.055), (0, 0, side * -0.1), mat_witch_eyes, head)
        add_part(f"WitchLash_{side}", 'cube', (ex, 0.24, 0.31), (0.09, 0.025, 0.015), (0, side * 0.15, side * -0.08), mat_witch_dark, head)

    # Silver Hair flowing down under the hat
    add_part("WitchHairCap", 'sphere', (0, -0.02, 0.28), (0.31, 0.30, 0.30), (0, 0, 0), mat_witch_hair, head)
    add_part("WitchHairL", 'cone', (-0.26, 0.02, 0.12), (0.075, 0.06, 0.42), (0.1, -0.15, 0), mat_witch_hair, head)
    add_part("WitchHairR", 'cone', (0.26, 0.02, 0.12), (0.075, 0.06, 0.42), (0.1, 0.15, 0), mat_witch_hair, head)
    add_part("WitchHairBack", 'cone', (0, -0.18, 0.10), (0.18, 0.08, 0.46), (-0.25, 0, 0), mat_witch_hair, head)

    # CLASSIC WITCH HAT (WIDE BRIM + CURVED POINTED CONE)
    # Hat Brim (Aba larga redonda)
    add_part("HatBrim", 'cylinder', (0, 0.02, 0.44), (0.48, 0.46, 0.025), (0.15, 0, 0), mat_witch_dark, head)
    # Hat Ribbon band
    add_part("HatRibbon", 'cylinder', (0, 0.04, 0.49), (0.26, 0.25, 0.08), (0.15, 0, 0), mat_witch_purple, head)
    # Gold Crescent Moon Brooch on hat
    add_part("HatMoonBrooch", 'torus', (0, 0.28, 0.50), (0.05, 0.05, 0.02), (math.pi/2, 0, 0), mat_witch_gold, head)
    # Hat Pointed Cone (curved backwards with a crooked witch tip)
    add_part("HatConeBase", 'cone', (0, 0.02, 0.72), (0.24, 0.22, 0.48), (0.05, 0, 0), mat_witch_dark, head)
    add_part("HatConeTip", 'cone', (0, -0.08, 1.02), (0.14, 0.12, 0.38), (-0.45, 0, 0), mat_witch_dark, head)

    # Arms holding Giant Wooden Potion Spoon
    # Left Arm
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(-0.24, 0.05, 0.20))
    arm_l = bpy.context.active_object
    arm_l.name = "ArmL"
    arm_l.parent = body
    add_part("WitchSleeveL", 'cone', (-0.04, 0.04, -0.12), (0.09, 0.09, 0.26), (0.4, -0.3, 0), mat_witch_dark, arm_l)
    add_part("WitchHandL", 'sphere', (-0.07, 0.12, -0.22), (0.045, 0.045, 0.045), (0, 0, 0), mat_witch_skin, arm_l)

    # Right Arm (holding potion ladle)
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0.24, 0.05, 0.20))
    arm_r = bpy.context.active_object
    arm_r.name = "ArmR"
    arm_r.parent = body
    add_part("WitchSleeveR", 'cone', (0.04, 0.04, -0.12), (0.09, 0.09, 0.26), (0.4, 0.3, 0), mat_witch_dark, arm_r)
    add_part("WitchHandR", 'sphere', (0.07, 0.12, -0.22), (0.045, 0.045, 0.045), (0, 0, 0), mat_witch_skin, arm_r)

    # Giant Potion Stirring Ladle / Staff
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0.08, 0.24, -0.20))
    ladle_pivot = bpy.context.active_object
    ladle_pivot.name = "LadlePivot"
    ladle_pivot.parent = arm_r
    add_part("LadleHandle", 'cylinder', (0, 0, 0), (0.025, 0.025, 0.95), (0.2, 0, -0.3), mat_potion_wood, ladle_pivot)
    add_part("LadleBowl", 'sphere', (-0.12, 0.10, -0.42), (0.07, 0.07, 0.045), (0, 0, 0), mat_potion_wood, ladle_pivot)
    add_part("LadleMagicDrip", 'sphere', (-0.12, 0.10, -0.44), (0.04, 0.04, 0.03), (0, 0, 0), mat_potion_glow, ladle_pivot)

    root.rotation_euler = (0, 0, math.pi)
    export_glb("witch_npc.glb", "witch_npc.blend")

if __name__ == "__main__":
    print("--- 1. BUILDING AYAKA (PHOTO MATCH) ---")
    build_ayaka_photo_match()
    print("--- 2. BUILDING CAULDRON WITCH NPC ---")
    build_cauldron_witch()
    print("ALL ASSETS BUILT AND EXPORTED SUCCESSFULLY!")

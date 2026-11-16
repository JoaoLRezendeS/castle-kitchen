import os
import base64
import json
import re
import shutil

root = r"C:\Users\SnoopyPc\.gemini\antigravity\scratch\castle_kitchen"

with open(os.path.join(root, "index.html"), "r", encoding="utf-8") as f:
    html = f.read()

with open(os.path.join(root, "src", "ui", "styles.css"), "r", encoding="utf-8") as f:
    css = f.read()

# Embed CSS inline
html = html.replace('<link rel="stylesheet" href="src/ui/styles.css" />', f"<style>\n{css}\n</style>")

# Encode all Blender 3D .glb models into base64 data URIs
b64_models = {}
models_dir = os.path.join(root, "assets", "models")
for fname in os.listdir(models_dir):
    if fname.endswith(".glb"):
        with open(os.path.join(models_dir, fname), "rb") as mf:
            b64 = base64.b64encode(mf.read()).decode("ascii")
            b64_models[f"assets/models/{fname}"] = f"data:application/octet-stream;base64,{b64}"

embedded_models_js = "window.EMBEDDED_GLB_DATA = " + json.dumps(b64_models) + ";\n"

js_files = [
    "lib/three.min.js",
    "lib/GLTFLoader.js",
    "src/engine/SoundSystem.js",
    "src/systems/RecipeLevels.js",
    "src/engine/AssetRegistry.js",
    "src/entities/PlayerController.js",
    "src/entities/SkeletonEnemy.js",
    "src/engine/CastleBuilder.js",
    "src/main.js"
]

all_js = embedded_models_js
for jf in js_files:
    p = os.path.join(root, jf)
    with open(p, "r", encoding="utf-8") as f:
        code = f.read()
    if jf == "src/engine/AssetRegistry.js":
        code = code.replace(
            "item.url + cacheBust",
            "(window.EMBEDDED_GLB_DATA && window.EMBEDDED_GLB_DATA[item.url]) ? window.EMBEDDED_GLB_DATA[item.url] : (item.url + cacheBust)"
        )
    all_js += f"\n// --- {jf} ---\n" + code + "\n"

script_block_pattern = r"<!-- Three\.js & GLTFLoader \+ Modular Game Scripts -->.*?</body>"
replacement_block = "<script>\n" + all_js + "\n</script>\n</body>"
html = re.sub(script_block_pattern, lambda m: replacement_block, html, flags=re.DOTALL)

out_html = os.path.join(root, "Castle_Kitchen_Jogo_Completo.html")
with open(out_html, "w", encoding="utf-8") as f:
    f.write(html)

zip_in_root = os.path.join(root, "Castle_Kitchen_The_Last_Recipe.zip")
if os.path.exists(zip_in_root):
    os.remove(zip_in_root)

zip_base = r"C:\Users\SnoopyPc\.gemini\antigravity\scratch\Castle_Kitchen_The_Last_Recipe"
shutil.make_archive(zip_base, "zip", root)
shutil.copy2(zip_base + ".zip", zip_in_root)

print(f"Standalone HTML created: {out_html} ({os.path.getsize(out_html)} bytes)")
print(f"ZIP created: {zip_base}.zip ({os.path.getsize(zip_base + '.zip')} bytes)")

"""Summit Circuit model shop. Run with Blender 5.2 in background mode.
Supply an optional .blend destination after -- for the editable collection.
Model in game metres (right, up, aft), convert to Blender Z-up on creation.
"""
from pathlib import Path

root = Path(__file__).resolve().parent
shop = root.parents[1]/'scripts'/'model-shop.py'
sources = ('airfield.py','valley.py')
output_file = 'fleet-data.js'
exec(compile(shop.read_text(encoding='utf-8'), str(shop), 'exec'))

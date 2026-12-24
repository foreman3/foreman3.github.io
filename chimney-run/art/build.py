from pathlib import Path

root = Path(__file__).resolve().parent
shop = root.parents[1] / 'scripts' / 'model-shop.py'
sources = ('winter.py',)
output_file = 'winter-data.js'
exec(compile(shop.read_text(encoding='utf-8'), str(shop), 'exec'))

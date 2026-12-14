"""Bake seamless weather data for the outdoor shaders with NumPy and Pillow."""
from pathlib import Path
import numpy as np
from PIL import Image

# Periodic gradient noise with a different wind direction at each scale.
size = 512
y, x = np.mgrid[:size, :size] / size
rng = np.random.default_rng(1280)
def octave(n):
    a = rng.random((n,n)) * 2*np.pi
    i, j = (x*n).astype(int), (y*n).astype(int)
    u, v = x*n-i, y*n-j
    def fade(t): return t*t*t*(10+t*(6*t-15))
    def dot(dx, dy):
        angle = a[(j+dy)%n, (i+dx)%n]
        return np.cos(angle)*(u-dx) + np.sin(angle)*(v-dy)
    return sum(dot(dx,dy)*fade(abs(1-dx-u))*fade(abs(1-dy-v))
               for dx in (0,1) for dy in (0,1))

h = sum(octave(4<<k)*.57**k for k in range(7))
dx, dy = (np.roll(h,1,i)-np.roll(h,-1,i) for i in (1,0))
# Density, two signed ripple slopes, and attenuation towards the lit cloud edge.
depth = sum(np.roll(h,(k,-k),(0,1)) for k in range(1,25,3))/8
data = np.stack([.5+h*.71,.5+dx*6,.5+dy*6,.51+(h-depth)*1.2],axis=2)
Image.fromarray(np.uint8(np.clip(data*255,0,255))).save(Path(__file__).resolve().parents[1]/'weather-field.png')

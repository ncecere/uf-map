"""Rebuild the local 5 m canopy grid with rasterio and numpy.

Meta and World Resources Institute (WRI), 2026. CHMv2, CC BY 4.0.
Source imagery for CHM © 2016 Vantor. Accessed 14 December 2026.
https://registry.opendata.aws/dataforgood-fb-forestsv2/
"""
import gzip
import json
import subprocess
from pathlib import Path

import numpy as np
import rasterio
from rasterio.warp import transform_bounds
from rasterio.windows import from_bounds

tile = ("https://dataforgood-fb-data.s3.amazonaws.com/forests/v2/global/"
        "dinov3_global_chm_v2_ml3/chm/0320210323.tif")
root = Path(__file__).resolve().parent
# Use the renderer's origin and scale, including the offset north of UF.
bounds = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    """import {mapWest, mapEast, mapNorth, mapSouth, mapWidth, mapDepth, unproject} from './world.js'
    console.log(JSON.stringify([mapWidth,mapDepth,...unproject(mapWest,mapSouth),...unproject(mapEast,mapNorth)]))"""
], cwd=root))
w, h, *extent = bounds
assert w % 5 == h % 5 == 0
with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'), rasterio.open(tile) as src:
    window = from_bounds(*transform_bounds(4326, src.crs, *extent), src.transform)
    if window.intersection(rasterio.windows.Window(0, 0, src.width, src.height)) != window:
        raise ValueError('Map extends beyond canopy tile')
    heights = src.read(1, window=window, out_shape=(h, w))
# Median suppresses single-pixel outliers along roof edges and thin shadows.
grid = np.median(heights.reshape(h//5, 5, w//5, 5), axis=(1, 3)).astype('uint8')
(root / 'canopy-height.gz').write_bytes(gzip.compress(grid.tobytes(), mtime=0))

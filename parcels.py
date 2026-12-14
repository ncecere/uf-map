"""Match ACPA building characteristics to existing footprints. Run offline with
python parcels.py publicparcels.zip ACPA_CAMAData.zip > appraisal.json
Requires pyshp 3, shapely 2 and pyproj. Never include owner or mailing fields.
"""
import csv
import io
import json
import sys
from collections import defaultdict
from zipfile import ZipFile

import shapefile
from pyproj import Transformer
from shapely import Polygon, STRtree, total_bounds
from shapely.geometry import shape

parcels, cama = sys.argv[1:]
with ZipFile(parcels) as source:
    crs = source.read('PublicParcels.prj').decode()
project = Transformer.from_crs(4326, crs, always_xy=True).transform

def ring(coords):
    return [project(-82.3745 + x * .038 / 3676.5, 29.6545 - z * .022 / 2432.6)
            for x, z in zip(coords[::2], coords[1::2])]

with open('public/gainesville.json') as file:
    buildings = json.load(file)['buildings']
polys = [Polygon(ring(b["p"][0]), [ring(r) for r in b["p"][1:]]) for b in buildings]
index = STRtree(polys)
bounds = total_bounds(index.geometries).tolist()
hits = defaultdict(list)
matches = defaultdict(list)
with shapefile.Reader(parcels) as source:
    for row in source.iterShapeRecords(fields=['Prop_ID'], bbox=bounds):
        parcel = shape(row.shape.__geo_interface__)
        if not parcel.is_valid:
            parcel = parcel.buffer(0)
        for i in index.query(parcel, predicate='intersects'):
            poly = polys[i]
            if poly.is_valid and poly.area and parcel.intersection(poly).area >= .95 * poly.area:
                key = str(row.record.Prop_ID)
                hits[key].append(buildings[i])
                matches[i].append(key)

with ZipFile(cama) as source:
    def rows(table):
        with source.open(table + '.txt') as f:
            yield from csv.DictReader(io.TextIOWrapper(f, encoding='latin1'), delimiter='\t')

    structures = defaultdict(list)
    for row in rows('Improvements'):
        if row['prop_id'] in hits and row['Stories'].strip():
            structures[row['prop_id']].append(row)
    selected = {}
    for i, keys in matches.items():
        b = buildings[i]
        if len(keys) != 1 or b['k'] not in ('yes','detached','house','residential'):
            continue
        key = keys[0]
        if len(structures[key]) != 1 or len([p for p in hits[key] if p['a'] >= 45]) != 1:
            continue
        r = structures[key][0]
        if r['Imprv_Desc'].strip() not in ('SINGLE FAMILY','SFR - ZERO LOT'):
            continue
        levels = float(r['Stories'])
        # Heated square footage excludes open porches and garages.
        area = float(r['Heated_SquareFeet'] or 0) * .092903
        if levels not in (1, 2, 3) or b['a'] < 45 or not .50 <= area / (b['a'] * levels) <= 1.20:
            continue
        selected[(key, r['Imprv_ID'])] = (b['id'], dict(at=[b['cx'], b['cy'], b['a']], levels=int(levels)))
        if 1850 <= float(r['Actual_YrBlt'] or 0) <= 1945:
            selected[(key, r['Imprv_ID'])][1]['prewar'] = True
    for r in rows('ImprvAttributes'):
        key = (r['prop_id'], r['Imprv_ID'])
        field = {'Roof Type':'shape', 'Roofing':'cover', 'Exterior Wall':'wall'}.get(r['Imprv_Attribute'])
        if field and key in selected:
            selected[key][1][field] = r['Imprv_Attr_Desc'].split('-')[0]
    for r in rows('ImprvDetails'):
        key = (r['prop_id'], r['Imprv_ID'])
        if key in selected and r['Imprv_Detail_Type'].strip() in ('FOP','FSP'):
            selected[key][1]['porch'] = True

print(len(matches), 'footprints within parcels,', len(selected), 'single-family matches', file=sys.stderr)
print('{')
print(',\n'.join('  "' + str(key) + '": ' + json.dumps(value, separators=(',', ':'))
                  for key, value in sorted(selected.values())))
print('}')

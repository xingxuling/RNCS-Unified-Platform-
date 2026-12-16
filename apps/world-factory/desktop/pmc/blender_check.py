"""Run with Blender --background --factory-startup --python-exit-code 1 --python blender_check.py."""
import bpy, hashlib, json, math
from pathlib import Path
here=Path(__file__).resolve().parent
data=json.loads((here/'topology.json').read_text())
def make(name):
    c=bpy.data.curves.new(name,'CURVE')
    c.dimensions='3D'
    obj=bpy.data.objects.new(name,c)
    bpy.context.scene.collection.objects.link(obj)
    return obj
path=make('Spine')
section=make('Profile')
mod=path.modifiers.new('Sweep','NODES')
tree=bpy.data.node_groups.new('Check','GeometryNodeTree')
mod.node_group=tree
for direction in ['INPUT','OUTPUT']:
    tree.interface.new_socket(name='Geometry',in_out=direction,socket_type='NodeSocketGeometry')
start=tree.nodes.new('NodeGroupInput')
end=tree.nodes.new('NodeGroupOutput')
info=tree.nodes.new('GeometryNodeObjectInfo')
info.inputs['Object'].default_value=section
sweep=tree.nodes.new('GeometryNodeCurveToMesh')
tree.links.new(start.outputs['Geometry'],sweep.inputs['Curve'])
tree.links.new(info.outputs['Geometry'],sweep.inputs['Profile Curve'])
tree.links.new(sweep.outputs['Mesh'],end.inputs['Geometry'])
def set_points(obj,points,closed):
    obj.data.splines.clear()
    line=obj.data.splines.new('POLY')
    line.points.add(len(points)-1)
    for point,v in zip(line.points,points):point.co=(*v,1)
    line.use_cyclic_u=closed
    obj.data.update_tag()
total=0
for row in data:
    n,p=row['n'],row['p']
    set_points(path,[(0,0,i) for i in range(n)],False)
    set_points(section,[(math.cos(i*2*math.pi/p),math.sin(i*2*math.pi/p),0) for i in range(p)],True)
    sweep.inputs['Fill Caps'].default_value=bool(row['cap'])
    bpy.context.view_layer.update()
    result=path.evaluated_get(bpy.context.evaluated_depsgraph_get())
    mesh=result.to_mesh()
    assert len(mesh.vertices)==n*p,(n,p,len(mesh.vertices))
    corners=','.join(str(i) for face in mesh.polygons for i in face.vertices)
    assert hashlib.sha256(corners.encode()).hexdigest()==row['hash'],(row,corners[:150])
    total+=len(mesh.polygons)
    result.to_mesh_clear()
report=dict(blender=bpy.app.version_string,geometryNodes='Curve to Mesh',passed=len(data),faces=total)
print(report)
(here/'blender-check.json').write_text(json.dumps(report,indent=2))

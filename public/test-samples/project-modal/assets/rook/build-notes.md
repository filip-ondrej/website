# Rook — fictional build notebook

This example demonstrates a robotics case study. Photos are generated, the animation is simulated and the meshes are simplified display geometry. The sample CAD solids overlap; they are not ready-to-print manufacturing parts. No fabricated KiCad board file or real hardware trial is claimed.

The build combines an Arduino Nano (ATmega328P), four analogue reflectance channels, a TB6612FNG motor driver and two 6 V geared motors on a printed PETG base. A carrier PCB distributes power and connectors. The 2S battery feeds separately regulated motor and logic branches with a common ground. Final current ratings, fusing, connector pinouts and noise performance depend on the selected hardware.

## Firmware

`rook-controller.ino` contains the displayed PD function and a small hardware layer. It is an illustrative sketch, not flashed or hardware-validated here. Record sensor calibration for the actual surface before using its constants. Pin map: A0–A3 sensors; D5/D6 PWM; D4/D7 left direction; D8/D9 right direction; D10 standby. A missing line stops the motors. The short scheduling example in the story is a separate explanatory fragment.

## Practical workflow for actual CAD exports

1. Keep the parametric native CAD / STEP model as the editable source and offer it as a download. This viewer does not render STEP, IGES or native application files.
2. In your CAD application, export a separate display mesh: triangulated OBJ for a multi-part assembly, or STL for a single solid. Hide construction geometry, threads and internal detail that will not be seen. Start with a medium tessellation; aim for fewer than 100,000 triangles and a few MB, then inspect silhouettes.
3. Use millimeters consistently. Export Y-up when possible. For Z-up meshes set `upAxis:'Z'` on the CAD block. The loader centers and scales display geometry only; downloadable files keep their source coordinates and units. STL itself has no unit metadata.
4. Put the mesh, a 4:3 SVG/JPEG poster and optional source downloads under the sample's assets directory. Example: `{type:'cad', title:'Motor assembly', model:'assets/my-assembly.obj', poster:'assets/my-poster.jpg', upAxis:'Z', width:'wide'}`. Remove the block when no model is available.
5. OBJ support covers vertex positions, groups, polygon triangulation and positive/negative face indices. It intentionally ignores textures/material files, curves and normals, using neutral flat shading. ASCII and standard binary STL are supported. Export triangles from CAD for predictable concave faces. Missing/invalid/oversize models keep the poster and downloads available with an explanatory status.
6. Activate the preview and inspect orientation, silhouettes, clipping and mobile performance. The source loader limits files to 15 MB and meshes to 300,000 triangles; these are protective bounds, not recommended targets. No extra viewer dependency is required for this bounded prototype. For textured glTF, animations, measurement or a large model library, evaluate a maintained glTF viewer separately before expanding this renderer.

The included `assembly.json` is a compact colored-part visualization with explicit explode vectors, not a CAD exchange format. Imported OBJ/STL has no explode metadata, so its explode control is hidden. Orbit starts on explicit activation only. Rendering responds to input/resize, pauses offscreen and releases WebGL on close. The wheel always scrolls the case study; use the optional zoom buttons, keyboard +/- or pinch for zoom. Keyboard arrows rotate; Shift-drag or two fingers pan.

## Content options

All 18 body-block types remain independent and may appear in any chapter. Remove blocks/chapters or set `enabled:false`; empty chapters do not enter navigation. A hero is an explicit `hero:true` chapter, never an automatically inserted navigation entry. Photo, pair, gallery and CAD blocks may use `width:'wide'`. Photos may add `technical:true` to contain a drawing instead of cover-cropping it. Every photograph opens the same aspect-preserving fullscreen viewer with wheel/pinch zoom and drag pan. Caption and code filename are optional. Code supports `language`, `code`, `filename`, `previewLines`, `collapsible:false` and an optional `download` URL. C, C++/Arduino, Python and JSON are highlighted; other languages render escaped plain text. Download labels determine button width; rows wrap as space runs out. See the [complete configuration contract and three data-only examples](../../CONFIGURATION.md).

CAD fitting now uses projected part bounds in both dimensions, including exploded offsets. Reset, standard views and explode refit the assembly; model units and world center do not determine the initial apparent size. A soft fill complements the key light so dark printed faces remain readable. Existing controls, event-driven rendering and native story wheel scrolling are retained.

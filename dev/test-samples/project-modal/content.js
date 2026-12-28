// Fictional build. Remove any block/chapter or set enabled:false; navigation follows content.
const a='assets/rook/';
const photo=(name,alt,caption)=>({src:a+name,alt,caption});
const built=photo('rook-built.jpg','A black printed robot with amber wheel hubs and an Arduino carrier PCB.','Rook, revision B. Printed chassis, two geared motors and a removable electronics tray. Illustrative generated photograph.');
const pcb=photo('rook-pcb.jpg','The green carrier PCB and blue Arduino Nano on the bench.','The carrier board gathers power, motor drive and sensor connections in one accessible layer. Illustrative generated photograph.');
const parts=photo('rook-parts.jpg','Printed chassis, motor mounts and wheels laid out before assembly.','The chassis and motor clamps separate for replacement without disturbing sensor height. Illustrative generated photograph.');
export const controlCode=`// Rook: illustrative four-sensor PD line controller.
// A0..A3 report calibrated reflectance: 0 white, 1000 black.
constexpr uint8_t sensorPins[] = {A0, A1, A2, A3};
constexpr int weights[] = {-3, -1, 1, 3};
constexpr float kp = 0.045f;
constexpr float kd = 0.12f;
int previousError = 0;

int readLineError() {
  long weighted = 0;
  int total = 0;
  for (int i = 0; i < 4; ++i) {
    int value = calibratedReflectance(sensorPins[i]);
    weighted += long(value) * weights[i];
    total += value;
  }
  // A missing line requests a controlled stop in the caller.
  if (total < 120) return 32767;
  return int(weighted * 1000L / total);
}

void updateDrive() {
  int error = readLineError();
  if (error == 32767) {
    stopMotors();
    previousError = 0;
    return;
  }
  float correction = kp * error + kd * (error - previousError);
  previousError = error;
  setMotorPWM(constrain(110 + correction, 0, 220),
              constrain(110 - correction, 0, 220));
}

// Call at a fixed 10 ms interval. Hardware helpers and pin
// assignments are included in the downloadable sketch.
`;
export const project={title:'Rook — from sketch to motion.',hook:'An Arduino robot, built around a custom PCB, a printed chassis and a control loop you can understand.',meta:['PERSONAL BUILD','ROBOTICS / REV B','2026'],hero:[built,pcb,parts],chapters:[
 {id:'intro',nav:'INTRO',title:'Introduction',hero:true,blocks:[]},
 {id:'build',nav:'BUILD',title:'Making the machine',blocks:[
 {type:'overview',heading:'A robot built from the ground up.',paragraphs:['Rook follows a dark tape route across a tabletop. Four reflectance sensors read the line; an Arduino Nano turns their readings into left and right wheel speeds. Two geared motors do the work. Everything around them was designed to be opened, adjusted and built again.','The goal was a complete mechatronics build: mechanical CAD, a small carrier PCB and C++ firmware developed together. The interesting part was how those decisions shaped one another.']},
 {type:'facts',items:[['Built','Two-wheel line-following robot'],['My contribution','Mechanical design, PCB layout and firmware'],['Tools','Arduino / C++, KiCad, parametric CAD'],['Construction','PETG prints, FR-4 carrier board, M3 fasteners']]},
 {type:'photo',...built},
 {type:'story',subheading:'Make the parts easy to change.',paragraphs:['The first sketch placed the battery above the motor axle and the sensor bar ahead of it. That kept mass near the wheels while giving the controller time to respond before the chassis reached a bend.','A printed base carries two bolt-on motor clamps. The electronics tray lifts out with four screws; the sensor bar has slotted mounting holes so its height can be tuned without a new print. Heat-set inserts take repeated assembly cycles.']},
 {type:'pair',images:[parts,pcb],width:'wide'},
 {type:'cad',title:'The assembly, layer by layer.',text:'Orbit the simplified assembly to see the chassis, motor pair, sensor bar and removable electronics tray. The exploded view separates those layers without hiding their relationship.',model:a+'assembly.json',poster:a+'cad-poster.svg',width:'wide'},
 {type:'downloads',title:'Explore the mechanical design.',items:[{title:'ASSEMBLY OBJ',href:a+'rook-assembly.obj',meta:'Display mesh / Y-up'},{title:'ASSEMBLY STL',href:a+'rook-assembly.stl',meta:'Concept mesh / mm'},{title:'EDITABLE CAD',href:a+'rook-concept.scad',meta:'OpenSCAD concept / Z-up'}]}
 ]},
 {id:'electronics',nav:'CIRCUIT',title:'A board around the build',blocks:[
 {type:'story',heading:'Replace the wiring nest.',paragraphs:['The breadboard proved the circuit, but motor connections loosened whenever the chassis was opened. A two-layer carrier PCB gave each subsystem a connector and kept the Nano replaceable. The board is deliberately a carrier rather than a custom microcontroller design.','Motor power and logic power share a ground but have separate regulated branches. Bulk capacitance sits beside the motor driver; sensor returns stay away from the high-current route. These are layout decisions to investigate on the bench.']},
 {type:'photo',...pcb,width:'wide'},
 {type:'photo',...photo('power-routing.svg','Power and signal architecture of Rook.','System drawing. Separate motor and logic branches; four analogue channels feed the 100 Hz control loop.'),width:'wide',technical:true},
 {type:'specs',title:'The working hardware.',items:[['Controller','Arduino Nano / ATmega328P'],['Drive','Two 6 V geared DC motors; TB6612FNG'],['Sensing','Four analogue reflectance sensors / A0–A3'],['Power','2S pack, fuse, 6 V motor rail and 5 V logic regulator'],['Structure','PETG base and clamps; M3 heat-set inserts'],['PCB','Two-layer FR-4 carrier with socketed Nano']],note:'Illustrative selection. Supply and motor current ratings require validation against the actual hardware.'},
 {type:'downloads',title:'Board files & build notes.',items:[{title:'SYSTEM DRAWING',href:a+'power-routing.svg',meta:'SVG / architecture diagram'},{title:'BILL OF MATERIALS',href:a+'rook-bom.csv',meta:'CSV / illustrative parts list'},{title:'BUILD NOTES',href:a+'build-notes.md',meta:'Markdown / assembly and export workflow'}]}
 ]},
 {id:'software',nav:'CODE',title:'Turning readings into movement',blocks:[
 {type:'story',heading:'Four readings. One steering decision.',paragraphs:['Each sensor is calibrated over the light surface and dark tape before a run. Their normalized readings form a weighted line position. A proportional term steers toward the line, while a derivative term damps the correction as the error changes.','The controller runs every 10 ms. The hardware layer handles pins and motor direction; the steering function only asks for two bounded forward PWM values. A missing line stops both motors instead of letting the last command persist.']},
 {type:'code',filename:'line_control.cpp',language:'cpp',code:controlCode,previewLines:12,download:a+'rook-controller.ino'},
 {type:'story',subheading:'Keep timing visible.',paragraphs:['Logging every sample made the first sketch less predictable. In the next version, control kept its fixed interval and serial output ran at a slower rate. Recording error and motor demand together helped distinguish sensor noise from overcorrection.']},
 {type:'code',language:'cpp',collapsible:false,code:'// Keep control and logging on separate schedules.\nif (millis() - lastControl >= 10) {\n  lastControl += 10;\n  updateDrive();\n}\nif (millis() - lastLog >= 100) {\n  lastLog = millis();\n  logTelemetry();\n}'},
 {type:'video',src:a+'line-following.webm',poster:a+'line-poster.svg',captions:a+'line-following.vtt',caption:'Eight-second line-following animation showing sensor position and differential steering. An illustrative simulation, not hardware test footage.'},
 {type:'links',items:[{title:'ARDUINO LANGUAGE',href:'https://docs.arduino.cc/language-reference/',label:'Language reference'},{title:'KICAD DOCUMENTATION',href:'https://docs.kicad.org/',label:'PCB design tools'}]}
 ]},
 {id:'iteration',nav:'REFINE',title:'Build, observe, revise',blocks:[
 {type:'story',heading:'The second print mattered more than a faster motor.',paragraphs:['The first motor clamp flexed enough to change wheel alignment after assembly. A thicker rib and a more direct fastener path made the geometry repeatable. Moving the sensor connector to the edge of the board also removed a cable loop that caught the top tray.','Development alternated between a short straight, a broad curve and a tighter bend. Change one thing, record what happened, and return to the same route. That kept mechanical alignment and software tuning from becoming the same problem.']},
 {type:'gallery',images:[parts,pcb,built]},
 {type:'cards',items:[{label:'CHALLENGE',text:'Repeatable sensor height and wheel alignment after opening the chassis.'},{label:'OUTCOME',text:'Adjustable sensor slots, ribbed motor clamps and a removable electronics tray.'}]},
 {type:'metrics',items:[['2','revisions','printed chassis'],['4','channels','line sensing'],['100','Hz','control loop']],note:'Illustrative design configuration. Optional metrics describe the build, not a performance certification.'},
 {type:'results',title:'What changed between builds.',columns:['Area','First build','Revision B'],rows:[['Motor mount','Flat clamp','Ribbed clamp'],['Sensor height','Fixed holes','Slotted bracket'],['Electronics','Loose jumpers','Carrier PCB'],['Logging','Every loop','Separate schedule']]},
 {type:'quote',text:'The best improvement was being able to take it apart without losing the setup.',by:'From the fictional build notebook',role:'Mechanical and firmware review / revision B'},
 {type:'insight',heading:'Design for the next adjustment.',paragraphs:['Rook works as a system because its mechanical, electrical and software interfaces are easy to inspect. The next iteration would add encoder feedback and compare measured wheel speed with requested PWM. The architecture leaves room for that change.']},
 {type:'closing',text:'A small robot, with the whole engineering process inside it.',note:'Fictional portfolio case study. Generated photos, simplified geometry and simulated demonstration.'}
 ]}
]};

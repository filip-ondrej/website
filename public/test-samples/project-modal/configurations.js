// Data-only examples. The default robotics record remains in content.js.
import {project} from './content.js';
const find=type=>project.chapters.flatMap(c=>c.blocks).find(b=>b.type===type);
export const minimal={title:'Rook — the essentials',chapters:[{id:'one-build',nav:'BUILD',title:'A small machine, made understandable',blocks:[{type:'overview',heading:'Four sensors. Two motors.',paragraphs:['Rook follows a tape line using an Arduino Nano, a carrier PCB and a printed chassis. This minimal configuration needs only one chapter and one narrative block.']}]}]};
export const medium={title:'Rook — from parts to control',hook:project.hook,meta:project.meta,hero:project.hero.slice(0,1),chapters:[
 {id:'first-look',nav:'ASSEMBLE',title:'The assembled robot',hero:true,blocks:[{type:'overview',heading:'Start with the complete machine.',paragraphs:['The hero chapter can contain ordinary content blocks too. A removable tray connects the electronics to the printed chassis.']}]},
 {id:'control-first',nav:'CONTROL',title:'Put the control decisions first',blocks:[
  {type:'story',heading:'One signal path, two languages.',paragraphs:['C on the controller bounds the motor request. A separate Python script summarizes captured error samples on the development computer. These snippets illustrate a content template, not new hardware validation.']},
  {type:'code',filename:'motor_limit.c',language:'c',code:'#include <stdint.h>\n\n/* Bound an illustrative forward-only PWM request. */\nstatic uint8_t bounded_pwm(int demand) {\n  if (demand < 0) return 0;\n  if (demand > 220) return 220;\n  return (uint8_t)demand;\n}'},
  {type:'code',filename:'inspect_log.py',language:'python',previewLines:8,code:'"""Summarize an illustrative Rook line-error log."""\nfrom pathlib import Path\n\ndef mean_absolute_error(samples):\n    # Keep missing samples out of the calculation.\n    valid = [abs(value) for value in samples if value is not None]\n    if not valid:\n        return 0.0\n    return sum(valid) / len(valid)\n\nif __name__ == "__main__":\n    path = Path("rook_error.csv")\n    samples = [float(line) for line in path.read_text().splitlines()]\n    print(mean_absolute_error(samples))\n'}
 ]},
 {id:'hardware-second',nav:'CIRCUIT',title:'Then inspect the hardware',blocks:[find('specs'),project.chapters.flatMap(c=>c.blocks).find(b=>b.technical)]}
]};
export const comprehensive=project;
export const configurations={minimal,medium,comprehensive};

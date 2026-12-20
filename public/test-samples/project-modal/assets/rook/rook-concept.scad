// Fictional Rook concept. mm, Z-up. Overlapping visualization solids.
$fn=48;
color([.12,.13,.15])translate([0,0,32])cube([180,112,8],center=true);
for(s=[-1,1]){
 color([.12,.13,.15])translate([0,s*52,46])cube([180,8,25],center=true);
 color([.08,.08,.09])translate([15,s*77,35])rotate([90,0,0])cylinder(r=35,h=22,center=true);
 color([.87,.52,.06])translate([15,s*90,35])rotate([90,0,0])cylinder(r=24,h=3,center=true);
 color([.8,.61,.16])translate([15,s*42,35])cube([48,22,22],center=true);
}
color([.1,.38,.23])translate([0,0,67])cube([124,92,3],center=true);
color([.12,.3,.49])translate([-10,0,74])cube([54,20,4],center=true);
color([.11,.34,.23])translate([-100,0,24])cube([12,92,3],center=true);

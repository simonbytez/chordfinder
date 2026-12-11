// The Class A pre-trip inspection, area by area, in the order you walk it.
// Each item is a part and what to say about it on the skills test. Your
// examiner wants to hear you name the part and what a defect looks like.
// Exact wording and order vary by state; use your state's checklist on test day.

export type PreTripItem = { part: string; say: string };
export type PreTripArea = {
  id: string;
  n: number;
  title: string;
  where: string;
  tip?: string;
  items: PreTripItem[];
  /** Hotspot position on the truck drawing (viewBox 0 0 1000 300). */
  spot: { x: number; y: number };
};

export const PRETRIP: PreTripArea[] = [
  {
    id: "engine",
    n: 1,
    title: "Engine compartment",
    where: "Hood open, parking brake set, wheels chocked",
    tip: "Start by telling the examiner the parking brake is set and the wheels are chocked before you put your hands near the engine.",
    spot: { x: 862, y: 150 },
    items: [
      { part: "Leaks and puddles", say: "No fluid puddles under the engine, and no leaks on the engine or hoses." },
      { part: "Oil level", say: "Dipstick shows oil within the safe range, above the add mark." },
      { part: "Coolant level", say: "Coolant is above the minimum line in the sight glass or reservoir. I never open a hot radiator cap." },
      { part: "Power steering fluid", say: "Fluid is above the minimum mark, with no leaks at the pump or hoses." },
      { part: "Belts", say: "Water pump, alternator and compressor belts are not cracked or frayed, and have the right tension." },
      { part: "Hoses", say: "Coolant hoses are not cracked, cut, bulging or leaking, and the clamps are tight." },
      { part: "Alternator", say: "Securely mounted, wires connected and not damaged." },
      { part: "Water pump", say: "Securely mounted, not leaking." },
      { part: "Air compressor", say: "Securely mounted, not leaking; if belt-driven, the belt is in good shape." },
      { part: "Steering gear box", say: "Securely mounted, not leaking, no missing nuts, bolts or cotter keys." },
      { part: "Steering linkage", say: "Pitman arm, drag link and tie rod are not cracked, bent or worn, with tight joints and no missing nuts, bolts or cotter keys." },
      { part: "Wiring", say: "Wires are secure, with no cracked or frayed insulation." },
    ],
  },
  {
    id: "cab",
    n: 2,
    title: "In the cab",
    where: "Driver's seat, engine started",
    tip: "This is where the in-cab air brake check happens. Practice it on the air brake simulator until the steps are automatic.",
    spot: { x: 742, y: 92 },
    items: [
      { part: "Safe start", say: "Parking brake on, transmission in neutral, clutch pressed, then start the engine." },
      { part: "Oil pressure", say: "Gauge rises to normal within a few seconds of starting." },
      { part: "Air pressure", say: "Air builds up to the governor cut-out, around 120 to 130 psi." },
      { part: "Gauges and warning lights", say: "Voltmeter shows charging, coolant temperature is rising toward normal, and warning lights go out." },
      { part: "Steering play", say: "No more than 10 degrees of free play, about 2 inches at the rim of a 20-inch wheel." },
      { part: "Mirrors and windshield", say: "Mirrors are clean and adjusted; windshield is clean with no cracks or obstructions." },
      { part: "Wipers and washers", say: "Arms and blades are secure and work; washer fluid sprays." },
      { part: "Lights and signals", say: "Dash indicators, headlights high and low, turn signals, four-way flashers and clearance lights all work." },
      { part: "Horns", say: "Air horn and electric horn both work." },
      { part: "Heater and defroster", say: "Both work." },
      { part: "Seat belt", say: "Securely mounted, adjusts and latches properly." },
      { part: "Emergency equipment", say: "Three red reflective triangles, a charged and properly rated fire extinguisher, and spare fuses unless it has circuit breakers." },
      { part: "Air brake check", say: "Static leak, applied leak, low air warning by 60 psi, and the spring brakes pop out between 20 and 45 psi." },
      { part: "Parking brake test", say: "With the parking brake on, I gently pull against it in a low gear. It holds." },
      { part: "Service brake test", say: "At about 5 mph I brake firmly. The truck stops straight without pulling, with no unusual feel or delay." },
    ],
  },
  {
    id: "steer",
    n: 3,
    title: "Steer axle",
    where: "Front wheel, both sides",
    tip: "Wheels, brakes and suspension repeat at every axle. Learn this list once and you've learned most of the walkaround.",
    spot: { x: 812, y: 250 },
    items: [
      { part: "Tire", say: "At least 4/32 inch of tread in every major groove, evenly worn, no cuts, bulges or exposed cords, properly inflated." },
      { part: "Valve stem and cap", say: "Not cracked or leaking; cap is on." },
      { part: "Rim", say: "Not bent, cracked or damaged, and no welded repairs." },
      { part: "Lug nuts", say: "All there and tight, with no rust trails or shiny threads that would show they're loose." },
      { part: "Hub oil seal", say: "Not leaking, and the oil level is good if there's a sight glass." },
      { part: "Brake chamber", say: "Securely mounted, not cracked or dented, no air leaks." },
      { part: "Brake hose", say: "Not cracked, worn, frayed or leaking, and securely connected." },
      { part: "Slack adjuster and push rod", say: "Not broken, loose or missing; the push rod moves no more than about an inch when I pull the slack adjuster by hand." },
      { part: "Brake drum and linings", say: "Drum has no cracks longer than half the friction area; linings aren't too thin, loose, or soaked with oil or grease." },
      { part: "Leaf springs", say: "No missing, broken, cracked or shifted leaves." },
      { part: "Spring mounts", say: "Hangers, U-bolts and bushings are not cracked, broken or worn, and the springs are securely attached to the axle." },
      { part: "Shock absorber", say: "Securely mounted, not leaking." },
    ],
  },
  {
    id: "side",
    n: 4,
    title: "Side of the tractor",
    where: "Door, fuel tank, frame and drive shaft",
    spot: { x: 640, y: 210 },
    items: [
      { part: "Door and mirror", say: "Door opens and latches; mirror brackets are secure and the glass is clean and not cracked." },
      { part: "Fuel tank", say: "Securely mounted, not leaking, straps tight, cap tight with the gasket in place." },
      { part: "Battery box", say: "Secure with the cover on; batteries held down, connections tight, no corrosion." },
      { part: "Drive shaft", say: "Not bent or cracked, with secure couplings and U-joints." },
      { part: "Exhaust system", say: "Securely mounted, no cracks, holes or leaks, and no soot around the joints." },
      { part: "Frame and cross members", say: "No cracks, broken welds, holes or bends." },
      { part: "Steps and catwalk", say: "Solid, securely bolted, and clear of loose objects." },
    ],
  },
  {
    id: "drive",
    n: 5,
    title: "Drive axles",
    where: "Rear of the tractor, both sides",
    spot: { x: 560, y: 250 },
    items: [
      { part: "Tires", say: "At least 2/32 inch of tread, evenly worn, no cuts or bulges, properly inflated." },
      { part: "Dual spacing", say: "Duals aren't touching, with nothing stuck between them." },
      { part: "Rims and lug nuts", say: "Rims not bent or cracked; lug nuts all there and tight, no rust trails." },
      { part: "Axle seals", say: "Not leaking." },
      { part: "Brakes", say: "Chambers, hoses, slack adjusters, drums and linings: same checks as the steer axle." },
      { part: "Springs or air bags", say: "Leaves not missing or broken; air bags not leaking or damaged." },
      { part: "Torque arm and shocks", say: "Securely mounted, not cracked or leaking." },
      { part: "Mud flaps", say: "Securely mounted." },
    ],
  },
  {
    id: "coupling",
    n: 6,
    title: "Coupling system",
    where: "Between the tractor and trailer",
    tip: "Use a flashlight and look at the back of the fifth wheel. Say the three magic phrases: no gap, jaws around the shank, locking lever locked.",
    spot: { x: 520, y: 165 },
    items: [
      { part: "Air lines", say: "Service and emergency lines are connected at the glad hands with good seals and no leaks, with enough slack for turns and not dragging or tangled." },
      { part: "Electrical line", say: "Plug is firmly seated and secured; cord is not damaged and has enough slack." },
      { part: "Fifth wheel mounting", say: "Mounting bolts and brackets are secure with none missing, and the frame isn't cracked." },
      { part: "Fifth wheel plate", say: "Securely mounted, not cracked, and properly greased." },
      { part: "No gap", say: "No space between the trailer apron and the fifth wheel plate." },
      { part: "Locking jaws", say: "Closed around the shank of the kingpin, not the head." },
      { part: "Release arm", say: "In the locked position, with the safety latch in place." },
      { part: "Kingpin and apron", say: "Kingpin isn't bent or damaged; apron isn't cracked or bent." },
      { part: "Sliding fifth wheel", say: "Locking pins are in place and locked; slide isn't damaged." },
    ],
  },
  {
    id: "trailer",
    n: 7,
    title: "Trailer front and side",
    where: "Header board, landing gear, frame",
    spot: { x: 330, y: 205 },
    items: [
      { part: "Header board", say: "Securely mounted, not damaged." },
      { part: "Landing gear", say: "Fully raised, not bent or damaged, no missing parts; crank handle secured." },
      { part: "Frame and cross members", say: "Not cracked, bent, broken or missing." },
      { part: "Side panels and doors", say: "Not damaged; side doors closed and latched." },
      { part: "Lights and reflectors", say: "Clearance and marker lights work; reflectors are clean and the right color, amber on the side, red at the rear." },
    ],
  },
  {
    id: "tandems",
    n: 8,
    title: "Trailer axles",
    where: "The trailer tandems",
    spot: { x: 170, y: 250 },
    items: [
      { part: "Tires, rims and lug nuts", say: "Same checks as the drive axles: tread, inflation, damage, loose lugs." },
      { part: "Brakes", say: "Chambers, hoses, slack adjusters, drums and linings: same checks as the other axles." },
      { part: "Suspension", say: "Springs or air bags, hangers and U-bolts are not cracked, broken, missing or leaking." },
      { part: "Sliding tandem", say: "Locking pins are fully engaged and the release handle is locked." },
    ],
  },
  {
    id: "rear",
    n: 9,
    title: "Rear of the trailer",
    where: "Doors, lights and bumper",
    spot: { x: 34, y: 150 },
    items: [
      { part: "Doors and hinges", say: "Doors close and latch securely; hinges aren't cracked or broken." },
      { part: "Lights", say: "Tail, brake, turn signal and clearance lights work and the lenses aren't cracked." },
      { part: "Reflectors and tape", say: "Clean, red, not damaged." },
      { part: "License plate", say: "Clean, secure and lit." },
      { part: "Rear impact guard", say: "Securely mounted, not bent or damaged." },
      { part: "Mud flaps", say: "Securely mounted." },
    ],
  },
];

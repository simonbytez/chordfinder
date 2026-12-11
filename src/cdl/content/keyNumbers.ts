// The numbers that show up on the knowledge tests, in one place. They feed the
// "Key Numbers" flashcard deck and the printable cheat sheet, and every lesson
// that mentions one of these figures uses the same value.

export type KeyNumber = {
  value: string;
  label: string;
  detail?: string;
  group: "Licensing" | "Inspection" | "Driving" | "Conditions" | "Cargo" | "Air Brakes" | "Combination" | "Hours of Service";
};

export const KEY_NUMBERS: KeyNumber[] = [
  // Licensing
  { group: "Licensing", value: "26,001 lbs", label: "Weight that makes a vehicle commercial", detail: "Class A: a combination with a GCWR of 26,001+ lbs where the towed unit's GVWR is over 10,000 lbs. Class B: a single vehicle with a GVWR of 26,001+ lbs." },
  { group: "Licensing", value: "10,000 lbs", label: "Towed-unit line between Class A and Class B", detail: "Towing a trailer with a GVWR over 10,000 lbs (and a GCWR of 26,001+) takes a Class A." },
  { group: "Licensing", value: "80%", label: "Passing score on every knowledge test" },
  { group: "Licensing", value: "50 / 25 / 20", label: "Questions on General Knowledge / Air Brakes / Combination", detail: "So 40, 20 and 16 right to pass." },
  { group: "Licensing", value: "14 days", label: "Hold your CLP at least this long before the skills test" },
  { group: "Licensing", value: "1 year", label: "Most a commercial learner's permit (CLP) can be valid", detail: "Some states issue it for 180 days and allow one renewal." },
  { group: "Licensing", value: "21 / 18", label: "Minimum age interstate / intrastate", detail: "You must be 21 to drive across state lines or haul placarded hazmat." },
  { group: "Licensing", value: "24 months", label: "Longest a DOT medical card is good for", detail: "The examiner can certify you for less if a condition needs watching." },
  { group: "Licensing", value: "0.04%", label: "Blood alcohol level that's DUI in a commercial vehicle", detail: "Half the 0.08% limit for cars." },
  { group: "Licensing", value: "24 hours", label: "Out of service for any detectable alcohol", detail: "Even under 0.04%." },
  { group: "Licensing", value: "1 year", label: "Disqualification for a first major offense", detail: "3 years if you were hauling placarded hazmat; life for a second offense." },
  { group: "Licensing", value: "60 / 120 days", label: "Disqualification for 2 / 3 serious traffic violations in 3 years" },

  // Inspection
  { group: "Inspection", value: "4/32 inch", label: "Minimum tread depth on steering (front) tires", detail: "In every major groove." },
  { group: "Inspection", value: "2/32 inch", label: "Minimum tread depth on all other tires" },
  { group: "Inspection", value: "10 degrees", label: "Most steering wheel play allowed", detail: "About 2 inches of movement at the rim of a 20-inch wheel." },
  { group: "Inspection", value: "1 inch", label: "Slack adjuster travel that means brakes need adjusting", detail: "Pulled by hand, it shouldn't move more than about an inch where the push rod attaches." },
  { group: "Inspection", value: "½ the width", label: "Longest crack allowed in a brake drum", detail: "Cracks must be shorter than half the width of the friction area." },
  { group: "Inspection", value: "7 steps", label: "Steps in the vehicle inspection routine", detail: "Overview, engine compartment, start engine and inspect inside the cab, engine off and check lights, walkaround, check signal lights, start engine and check brakes." },

  // Driving
  { group: "Driving", value: "12–15 seconds", label: "How far ahead to look", detail: "About a block in town, about a quarter mile on the highway." },
  { group: "Driving", value: "1 sec per 10 ft", label: "Following distance below 40 mph", detail: "One second for each 10 feet of vehicle length." },
  { group: "Driving", value: "+1 second", label: "Add this to following distance above 40 mph", detail: "A 40-foot truck: 4 seconds under 40 mph, 5 seconds over." },
  { group: "Driving", value: "1¾ sec / 142 ft", label: "Perception time and distance at 55 mph" },
  { group: "Driving", value: "¾ sec / 61 ft", label: "Reaction time and distance at 55 mph" },
  { group: "Driving", value: "216 ft", label: "Braking distance at 55 mph", detail: "With good brakes on dry pavement." },
  { group: "Driving", value: "419 ft", label: "Total stopping distance at 55 mph", detail: "142 + 61 + 216. Longer than a football field." },
  { group: "Driving", value: "32 ft / 450+ ft", label: "Air brake lag at 55 mph, and total stopping distance with it", detail: "Air takes about half a second to reach the brakes." },
  { group: "Driving", value: "4×", label: "Braking distance when you double your speed" },
  { group: "Driving", value: "10 minutes", label: "Put out warning triangles within this long of stopping" },
  { group: "Driving", value: "10 / 100 / 100 ft", label: "Triangles on a two-lane or undivided road", detail: "10 ft from the vehicle on the traffic side, 100 ft behind, and 100 ft ahead." },
  { group: "Driving", value: "10 / 100 / 200 ft", label: "Triangles on a divided highway or one-way road", detail: "All three behind you, toward oncoming traffic." },
  { group: "Driving", value: "100–500 ft", label: "Move the rear triangle back this far for a hill or curve" },

  // Conditions
  { group: "Conditions", value: "⅓ slower", label: "Speed cut on a wet road", detail: "About 55 down to 35 mph." },
  { group: "Conditions", value: "½ or more", label: "Speed cut on packed snow", detail: "On ice, slow to a crawl and get off the road as soon as you safely can." },
  { group: "Conditions", value: "30 mph", label: "Hydroplaning can start as low as this" },
  { group: "Conditions", value: "500 ft", label: "Dim high beams within this distance of an oncoming vehicle", detail: "Also when following a vehicle within 500 ft." },
  { group: "Conditions", value: "2 hrs / 100 mi", label: "Check tires this often in very hot weather" },
  { group: "Conditions", value: "14 / 15+ sec", label: "Time for a tractor-trailer to clear a single / double track" },
  { group: "Conditions", value: "15–50 ft", label: "Where to stop before a railroad crossing when a stop is required", detail: "From the nearest rail." },

  // Cargo
  { group: "Cargo", value: "50 miles", label: "Check cargo and securement within the first 50 miles" },
  { group: "Cargo", value: "3 hrs / 150 mi", label: "Recheck cargo this often after that", detail: "Whichever comes first, and after every break." },
  { group: "Cargo", value: "1 per 10 ft", label: "Tiedowns per length of cargo", detail: "And never fewer than two, however small the cargo." },

  // Air Brakes
  { group: "Air Brakes", value: "~125 psi", label: "Governor cut-out: the compressor stops pumping" },
  { group: "Air Brakes", value: "~100 psi", label: "Governor cut-in: the compressor starts pumping again" },
  { group: "Air Brakes", value: "150 psi", label: "Safety relief valve opens", detail: "Keeps the tanks from over-pressurizing." },
  { group: "Air Brakes", value: "60 psi", label: "Low air warning must come on before pressure drops below this" },
  { group: "Air Brakes", value: "20–45 psi", label: "Spring brakes come on (the parking valve pops out)" },
  { group: "Air Brakes", value: "85→100 psi in 45 sec", label: "Air pressure buildup rate with the engine at operating rpm", detail: "For dual air systems." },
  { group: "Air Brakes", value: "2 psi / 3 psi", label: "Most leakage in 1 minute, brakes released", detail: "Single vehicle / combination vehicle." },
  { group: "Air Brakes", value: "3 psi / 4 psi", label: "Most leakage in 1 minute, brakes applied (after the first drop)", detail: "Single vehicle / combination vehicle, holding 90+ psi on the pedal." },
  { group: "Air Brakes", value: "5 mph", label: "Speed for the service brake test, and the snub-braking margin", detail: "On a downgrade, brake from your safe speed to about 5 mph below it, then release." },
  { group: "Air Brakes", value: "~3 seconds", label: "How long each snub-brake application lasts" },
  { group: "Air Brakes", value: "100 psi", label: "Let pressure build to at least this before driving", detail: "In both systems of a dual air brake system." },

  // Combination
  { group: "Combination", value: "Red / Blue", label: "Emergency (supply) line / service (control) line" },
  { group: "Combination", value: "10×", label: "How much likelier a fully loaded rig is to roll over in a crash than an empty one" },

  // Hours of Service
  { group: "Hours of Service", value: "11 hours", label: "Most driving after 10 consecutive hours off duty" },
  { group: "Hours of Service", value: "14 hours", label: "Driving window after coming on duty", detail: "No driving after the 14th hour; breaks don't extend it." },
  { group: "Hours of Service", value: "30 minutes", label: "Break required after 8 hours of driving" },
  { group: "Hours of Service", value: "10 hours", label: "Off duty before your clock resets" },
  { group: "Hours of Service", value: "60 / 70 hours", label: "On-duty limit in 7 / 8 days" },
  { group: "Hours of Service", value: "34 hours", label: "Off duty in a row to restart the 60/70-hour clock" },
];

import type { Module } from "../types";

const mod: Module = {
  slug: "combination",
  title: "Combination Vehicles",
  short: "Combinations",
  blurb:
    "Driving a tractor-trailer safely, how the trailer's air brakes work, coupling and uncoupling step by step, and what to add to your inspection.",
  exam: "combination",
  lessons: [
    // ─────────────────────────────────────────────────────────────
    {
      slug: "driving-combinations",
      title: "Driving Combinations Safely",
      minutes: 9,
      summary: "Rollovers, the crack-the-whip effect, braking early, trailer skids, turning wide and backing a trailer.",
      blocks: [
        {
          type: "p",
          text: "A combination vehicle (a tractor or truck pulling one or more trailers) is heavier and longer than a single truck, and it takes more skill to drive. Here's what changes once there's a trailer behind you.",
        },
        { type: "h", text: "Rollover risk" },
        {
          type: "p",
          text: "More than half of truck driver deaths in crashes come from rollovers. The more cargo you pile up in a truck, the higher its **center of gravity** (the balance point of the vehicle and its load) sits above the road, and the easier it tips. Fully loaded rigs are **10 times** more likely to roll over in a crash than empty ones.",
        },
        {
          type: "p",
          text: "Two things help most: keep the cargo as close to the ground as you can, and go slowly around turns. Keeping cargo low matters even more in a combination than in a straight truck. Keep the load centered and spread out, too. A load that sits to one side makes the trailer lean, and a leaning trailer rolls more easily.",
        },
        {
          type: "p",
          text: "Rollovers happen when you turn too fast. Drive slowly around corners and on on-ramps and off-ramps. Avoid quick lane changes, especially when you're fully loaded.",
        },
        {
          type: "numbers",
          items: [
            { value: "Over ½", label: "Share of truck driver crash deaths caused by rollovers" },
            { value: "10×", label: "How much likelier a fully loaded rig is to roll over than an empty one" },
          ],
        },
        { type: "h", text: "Steer gently" },
        {
          type: "p",
          text: "Trailers have a dangerous **crack-the-whip** effect. Make a quick lane change and the trailer swings harder than the tractor did, hard enough to turn it over. Plenty of crashes involve only the trailer overturning.",
        },
        {
          type: "p",
          text: "The cause is **rearward amplification**: a sudden steering movement gets bigger as it passes back through each trailer. The more trailers you pull, the worse it gets, and the last trailer is the one most likely to roll. You can roll the last trailer of a triple about 3.5 times as easily as a five-axle tractor.",
        },
        {
          type: "p",
          text: "So steer gently and smoothly. Leave enough following distance (at least one second for each 10 feet of vehicle length, plus one more second above 40 mph) and look far enough ahead that nothing surprises you into a sudden lane change. At night, drive slowly enough to see obstacles in your headlights in time to change lanes or stop gently. Slow to a safe speed before you go into a turn.",
        },
        {
          type: "check",
          question: {
            id: "cv-c1",
            lesson: "driving-combinations",
            q: "What is rearward amplification?",
            choices: [
              "The way rear trailer wheels follow a shorter path than the front wheels in a turn",
              "The crack-the-whip effect that makes trailers swing harder than the tractor in a quick lane change",
              "The extra stopping distance an empty trailer needs",
              "The way trailer brakes apply a split second after the tractor's",
            ],
            answer: 1,
            why: "A sudden steering move grows as it travels back through the rig. That's why a quick lane change can flip a trailer even when the tractor stays upright. The shorter path in turns is off-tracking.",
          },
        },
        { type: "h", text: "Brake early" },
        {
          type: "p",
          text: "Control your speed whether you're loaded or empty. An empty combination takes *longer* to stop than a loaded one. When it's lightly loaded, the very stiff suspension springs and strong brakes give poor traction, so the wheels lock up easily. Then the trailer can swing out and hit other vehicles, or the tractor can jackknife very quickly.",
        },
        {
          type: "p",
          text: "Be just as careful driving a **bobtail** (a tractor with no trailer). Tests show bobtails can be very hard to stop smoothly, and they take longer to stop than a tractor-semitrailer loaded to maximum gross weight.",
        },
        {
          type: "p",
          text: "In any combination, leave lots of following distance and look far ahead so you can brake early. Don't get caught having to make a panic stop.",
        },
        { type: "h", text: "Railroad crossings" },
        { type: "p", text: "Trailers with low ground clearance can get stuck on raised railroad crossings. Be careful with:" },
        {
          type: "list",
          items: [
            "Low-slung units: lowboys, car carriers, moving vans and possum-belly livestock trailers.",
            "A single-axle tractor pulling a long trailer whose landing gear is set for a tandem-axle tractor.",
          ],
        },
        {
          type: "p",
          text: "If you ever get stuck on the tracks, get out of the vehicle and away from the tracks. Then call 911 or the emergency number posted on the crossing's signpost or signal housing, and give the crossing's DOT number if it's posted.",
        },
        { type: "h", text: "Trailer skids and jackknifes" },
        {
          type: "p",
          text: "When a trailer's wheels lock up, the trailer tends to swing around. This **trailer jackknife** is most likely when the trailer is empty or lightly loaded. Here's how to stop it:",
        },
        {
          type: "steps",
          items: [
            {
              title: "Recognize the skid",
              text: "The earliest and best way to spot a trailer skid is in your mirrors. Any time you brake hard, check the mirrors to make sure the trailer is staying where it should. Once it swings out of your lane, a jackknife is very hard to prevent.",
            },
            {
              title: "Stop using the brake",
              text: "Release the brakes so the trailer wheels can grip the road again. Once they do, the trailer starts following the tractor and straightens out.",
            },
          ],
        },
        {
          type: "callout",
          tone: "warning",
          text: "Never use the trailer hand valve to straighten out the rig. Locked trailer wheels caused the skid in the first place, so more trailer braking only makes it worse.",
        },
        { type: "h", text: "Turning wide" },
        {
          type: "p",
          text: "When a vehicle turns, the rear wheels follow a different, shorter path than the front wheels. This is called **off-tracking** (or cheating). Longer vehicles off-track more. The tractor's rear wheels off-track some, the trailer's rear wheels more, and with more than one trailer, the last trailer's rear wheels off-track the most. Steer the front end wide enough that the rear end doesn't run over the curb, pedestrians or anything else.",
        },
        {
          type: "p",
          text: "**Right turns:** Turn slowly. If you can't make the turn without swinging into another lane, turn wide as you *finish* the turn, and keep the rear of the vehicle close to the curb so other drivers can't pass you on the right. Don't swing wide to the left before you start the turn (drivers call that a jughandle turn). A driver behind you may think you're turning left and try to pass on the right, and you'll hit them as you complete the turn.",
        },
        {
          type: "figure",
          figure: "right-turn",
          caption: "Right: keep the rear near the curb and swing wide as you finish. Wrong: the jughandle, swinging left first and leaving a gap on your right.",
        },
        {
          type: "p",
          text: "If you have to use the oncoming lane to make a turn, give oncoming traffic room to go by or stop, but don't back up for them; you could hit someone behind you.",
        },
        {
          type: "p",
          text: "**Left turns:** Make sure you've reached the center of the intersection before you start to turn. Turn too soon and off-tracking can swing the left side of your rig into another vehicle. If there are two left turn lanes, take the right-hand one. Starting in the inside lane may force you to swing right to make the turn, and drivers on your left are easier to see.",
        },
        {
          type: "check",
          question: {
            id: "cv-c2",
            lesson: "driving-combinations",
            q: "When should you start a left turn in a tractor-trailer?",
            choices: [
              "As soon as the tractor enters the intersection",
              "Before the intersection, so the trailer clears the corner",
              "After you reach the center of the intersection",
              "Whenever the oncoming lane is clear, wherever you are",
            ],
            answer: 2,
            why: "Off-tracking pulls the trailer inside the tractor's path. Wait until you reach the center of the intersection, or the left side of the rig can hit vehicles waiting at the corner.",
          },
        },
        { type: "h", text: "Backing with a trailer" },
        {
          type: "p",
          text: "Backing a car, straight truck or bus, you turn the top of the steering wheel toward the way you want to go. Backing a trailer, you turn the wheel the *opposite* way. Once the trailer starts to turn, turn the wheel back the other way to follow it.",
        },
        {
          type: "callout",
          tone: "tip",
          text: "A trick that makes this click: put one hand at the bottom of the steering wheel and move that hand in the direction you want the back of the trailer to go.",
        },
        {
          type: "p",
          text: "Whenever you can, set the rig up so you can back in a straight line. If you have to back on a curve, back toward the driver's side so you can see better.",
        },
        {
          type: "list",
          items: [
            "**Look at your path.** Before you start, get out and walk around. Check your clearance on the sides and overhead, in and near the path you'll take.",
            "**Use both mirrors.** Check the outside mirrors on both sides often. If you're unsure, get out and look again.",
            "**Back slowly.** Use the lowest reverse gear. It's easier to correct steering mistakes, and you can stop quickly.",
            "**Correct drift right away.** As soon as the trailer starts to leave your path, turn the top of the wheel toward the drift.",
            "**Pull up.** If it isn't working, pull forward to reposition. Pull-ups can cost points on the skills test, but a pull-up always beats hitting something.",
          ],
        },
        {
          type: "callout",
          tone: "test",
          text: "Expect questions on rollover facts (more than half of truck driver crash deaths; loaded rigs 10 times likelier to roll), the last trailer being the likeliest to tip, empty rigs and bobtails needing more room to stop, releasing the brakes in a trailer skid, turning wide at the end of a right turn, and which way to turn the wheel when backing.",
        },
      ],
    },

    // ─────────────────────────────────────────────────────────────
    {
      slug: "combination-air-brakes",
      title: "Combination Air Brakes",
      minutes: 9,
      summary: "The parts that control the trailer brakes: hand valve, tractor protection valve, air supply knob, the two air lines, glad hands and shut-off valves.",
      blocks: [
        {
          type: "p",
          text: "A combination's air brakes work like the ones in the Air Brakes module, plus a few parts that control the trailer brakes. Study that module first if you haven't yet.",
        },
        { type: "h", text: "The trailer hand valve" },
        {
          type: "p",
          text: "The **trailer hand valve** (also called the trolley valve or Johnson bar) works the trailer brakes by themselves. Use it *only* to test the trailer brakes. Don't use it while driving, because braking just the trailer can make it skid. The foot brake sends air to every brake on the rig, trailers included, and that's much less likely to cause a skid or jackknife.",
        },
        {
          type: "p",
          text: "Never use the hand valve for parking. All the air might leak out, and on a trailer without spring brakes that unlocks the brakes. Always use the parking brakes when you park. If the trailer doesn't have spring brakes, chock its wheels.",
        },
        { type: "h", text: "The tractor protection valve" },
        {
          type: "p",
          text: "The **tractor protection valve** keeps air in the tractor's brake system if the trailer breaks away or develops a bad leak. You control it with the trailer air supply control in the cab. It also closes by itself if air pressure gets low, somewhere in the **20 to 45 psi** range. When it closes, it stops any air from leaving the tractor and lets the air out of the trailer emergency line. That puts the trailer emergency brakes on, which can cost you some control.",
        },
        { type: "h", text: "The trailer air supply control" },
        {
          type: "p",
          text: "On newer vehicles, the **trailer air supply control** is a **red, eight-sided knob**. Push it in to supply the trailer with air. Pull it out to shut the air off and put on the trailer emergency brakes. It pops out by itself, closing the tractor protection valve, when air pressure drops into the 20 to 45 psi range. On older vehicles the control may be a lever with a 'normal' position (for pulling a trailer) and an 'emergency' position, and it may not work automatically.",
        },
        {
          type: "callout",
          tone: "remember",
          text: "The trailer air supply knob is red and eight-sided, like a stop sign. Pull it out and the trailer stops. The parking brake knob is the yellow diamond.",
        },
        {
          type: "numbers",
          items: [
            { value: "Red / Blue", label: "Emergency (supply) line / service (control) line" },
            { value: "20–45 psi", label: "Tractor protection valve closes and the air supply knob pops out" },
          ],
        },
        { type: "h", text: "The two trailer air lines" },
        {
          type: "p",
          text: "Every combination vehicle has two air lines running between each unit: tractor to trailer, trailer to dolly, dolly to second trailer, and so on.",
        },
        {
          type: "table",
          head: ["Line", "Also called", "Color", "What it does"],
          rows: [
            [
              "Service",
              "Control line, signal line",
              "Blue",
              "Carries air controlled by the foot brake or trailer hand valve. The harder you brake, the more pressure it carries. It connects to relay valves on the trailer.",
            ],
            [
              "Emergency",
              "Supply line",
              "Red",
              "Fills the trailer air tanks and controls the trailer emergency brakes. Losing its pressure puts the trailer emergency brakes on.",
            ],
          ],
        },
        {
          type: "p",
          text: "The emergency line loses pressure if the trailer breaks loose and tears the hose apart, or if a hose, metal tube or other part breaks and lets the air out. Either way, the trailer emergency brakes come on and the tractor protection valve closes (the air supply knob pops out).",
        },
        {
          type: "check",
          question: {
            id: "cv-c3",
            lesson: "combination-air-brakes",
            q: "A trailer breaks away and tears the emergency line apart. What happens?",
            choices: [
              "The trailer rolls freely until you apply the hand valve",
              "The trailer emergency brakes come on and the tractor protection valve closes",
              "The tractor's spring brakes release",
              "The service line takes over filling the trailer tanks",
            ],
            answer: 1,
            why: "Losing emergency line pressure sets the trailer emergency brakes, and the tractor protection valve closes to keep the tractor's air from rushing out the broken line.",
          },
        },
        { type: "h", text: "Glad hands" },
        {
          type: "p",
          text: "**Glad hands** are the couplers that connect the service and emergency lines from the tractor to the trailer. Each has a rubber seal that keeps air from escaping. Clean the couplers and seals before you connect them. To connect, press the two seals together with the couplers at a 90-degree angle to each other, then turn the glad hand on the hose to join and lock them.",
        },
        {
          type: "figure",
          figure: "glad-hands",
          caption: "The red emergency (supply) glad hand and the blue service (control) glad hand. Red goes to red, blue goes to blue.",
        },
        {
          type: "p",
          text: "Make sure you connect the right glad hands together. Colors help: blue for service and red for emergency. Some lines have metal tags stamped 'service' and 'emergency.'",
        },
        {
          type: "p",
          text: "If you cross the lines, supply air goes into the service line instead of charging the trailer tanks. What happens next depends on the trailer:",
        },
        {
          type: "list",
          items: [
            "**Trailer with spring brakes:** there's no air to release the trailer spring brakes. If they don't release when you push in the air supply knob, check your air line connections.",
            "**Older trailer without spring brakes:** if the air in the trailer tank has leaked away, the trailer has no emergency brakes and its wheels turn freely. With crossed lines you could drive away with *no trailer brakes at all*.",
          ],
        },
        {
          type: "callout",
          tone: "warning",
          text: "Always test the trailer brakes before you drive, with the hand valve or by pulling out the air supply control. Pull gently against them in a low gear to make sure they hold.",
        },
        {
          type: "p",
          text: "Some tractors have **dummy couplers** (dead-end couplers) to hook the glad hands to when they aren't connected to a trailer. They keep water and dirt out of the couplers and air lines. If there are no dummy couplers, you can sometimes lock the glad hands to each other. Keeping the air supply clean matters.",
        },
        { type: "h", text: "Trailer air tanks and relay valves" },
        {
          type: "p",
          text: "Each trailer and converter dolly has one or more air tanks. The emergency (supply) line fills them, and they supply the air that works the trailer brakes. **Relay valves** send air from those tanks to the brakes. The pressure in the service line tells the relay valves how much air to send. Because the air comes from tanks right on the trailer, the brakes apply faster than they could if it all had to travel from the tractor.",
        },
        {
          type: "p",
          text: "Water and oil build up in trailer tanks just like tractor tanks, and they can keep the brakes from working right. Drain each tank every day. Automatic drains keep most moisture out, but still open them to make sure.",
        },
        {
          type: "check",
          question: {
            id: "cv-c4",
            lesson: "combination-air-brakes",
            q: "What do the relay valves on a trailer do?",
            choices: [
              "Send air from the trailer tanks to the brakes, so the trailer brakes apply faster",
              "Keep air in the tractor if the trailer breaks away",
              "Close off the air lines at the back of the last trailer",
              "Drain water and oil from the trailer tanks",
            ],
            answer: 0,
            why: "The service line signals how hard to brake, and the relay valves send that much air from the trailer's own tanks. The other jobs belong to the tractor protection valve, shut-off valves and tank drains.",
          },
        },
        { type: "h", text: "Shut-off valves" },
        {
          type: "p",
          text: "**Shut-off valves** (also called cut-out cocks) sit in the service and supply lines at the back of trailers built to tow another trailer. They let you close off the lines when no trailer is hooked up behind. Every shut-off valve must be **open** except the ones at the back of the last trailer, which must be **closed**. A closed valve in the middle of the rig cuts off air to every brake behind it.",
        },
        { type: "h", text: "Trailers with and without spring brakes" },
        {
          type: "p",
          text: "Newer trailers have spring brakes just like trucks and tractors. But converter dollies and trailers built before 1975 aren't required to have them. Those have **emergency brakes** that work from the air stored in the trailer tank. The emergency brakes come on whenever emergency line pressure is lost: when you pull out the air supply knob, when the trailer is disconnected, or when a major leak closes the tractor protection valve.",
        },
        {
          type: "p",
          text: "The catch: those brakes hold only as long as there's air in the trailer tank. Eventually it leaks away, and then there are no brakes. These trailers have no parking brake, so always use wheel chocks when you park a trailer without spring brakes.",
        },
        {
          type: "p",
          text: "You may not notice a major leak in the service line until you put on the brakes. Then the leak drains trailer tank pressure fast. If it drops far enough, the trailer emergency brakes come on.",
        },
        {
          type: "callout",
          tone: "test",
          text: "Know what the trailer hand valve is for (testing only), what the tractor protection valve does, the red eight-sided air supply knob (push in to supply, pull out for trailer emergency brakes), what each air line does and its color, what crossed lines do with and without spring brakes, and where the shut-off valves should be closed.",
        },
      ],
    },

    // ─────────────────────────────────────────────────────────────
    {
      slug: "coupling-and-uncoupling",
      title: "Coupling & Uncoupling",
      minutes: 9,
      summary: "Hooking a tractor to a semitrailer and dropping it, step by step, plus how to check the coupling.",
      blocks: [
        {
          type: "p",
          text: "Knowing how to couple and uncouple correctly is basic to running a combination safely, and doing it wrong can be very dangerous. These are the general steps for a tractor and semitrailer. Rigs differ, so learn the details for the equipment you'll drive.",
        },
        {
          type: "figure",
          figure: "fifth-wheel",
          caption: "The fifth wheel: the locking jaws close around the kingpin's shank, the release handle locks, and there's no gap between the fifth wheel and the trailer.",
        },
        { type: "h", text: "Coupling a tractor to a semitrailer" },
        {
          type: "steps",
          items: [
            {
              title: "Inspect the fifth wheel",
              text: "Look for damaged or missing parts. Check that it's securely mounted to the tractor, with no cracks in the frame. Make sure the plate is greased as required; without grease, friction between tractor and trailer can cause steering problems. It should be ready to couple: tilted down toward the rear of the tractor, jaws open, and the safety unlocking handle in the automatic lock position. If it's a sliding fifth wheel, make sure it's locked. Check that the trailer kingpin isn't bent or broken.",
            },
            {
              title: "Inspect the area and chock the wheels",
              text: "Make sure the area around the vehicle is clear. Be sure the trailer wheels are chocked or its spring brakes are on. Check that any cargo is secured so it won't move when the tractor couples to the trailer.",
            },
            {
              title: "Position the tractor",
              text: "Put the tractor directly in front of the trailer. Never back under it at an angle: you could push the trailer sideways and break the landing gear. Check your position in the outside mirrors by looking down both sides of the trailer.",
            },
            { title: "Back slowly", text: "Back until the fifth wheel just touches the trailer. Don't hit it." },
            { title: "Secure the tractor", text: "Set the parking brake and put the transmission in neutral." },
            {
              title: "Check trailer height",
              text: "The trailer should be low enough that the tractor raises it slightly as it backs under. Raise or lower it as needed. Too low and the tractor can hit and damage the trailer's nose; too high and it may not couple correctly. Check that the kingpin and fifth wheel line up.",
            },
            {
              title: "Connect the air lines",
              text: "Check the glad hand seals and connect the tractor's emergency line to the trailer's emergency glad hand. Then check the seals and connect service to service. Make sure the lines are supported where they won't be crushed or caught as you back under.",
            },
            {
              title: "Supply air to the trailer",
              text: "In the cab, push in the air supply knob (or move the tractor protection valve control from 'emergency' to 'normal'). Wait for normal air pressure. Then check for crossed lines: shut the engine off so you can hear, apply and release the trailer brakes, and listen. You should hear the brakes move when applied and air escape when released. Watch the gauge for signs of major air loss. Once you're sure the trailer brakes work, start the engine and make sure pressure is back up to normal.",
            },
            {
              title: "Lock the trailer brakes",
              text: "Pull out the air supply knob (or move the control from 'normal' to 'emergency').",
            },
            {
              title: "Back under the trailer",
              text: "Use the lowest reverse gear. Back slowly so you don't hit the kingpin too hard. Stop when the kingpin locks into the fifth wheel.",
            },
            {
              title: "Check the connection",
              text: "Raise the landing gear slightly off the ground. Then pull the tractor gently forward with the trailer brakes still locked (the tug test) to make sure the trailer is locked onto the tractor.",
            },
            {
              title: "Secure the vehicle",
              text: "Put the transmission in neutral and set the parking brakes. Shut off the engine and take the key with you, so no one moves the truck while you're under it.",
            },
            {
              title: "Inspect the coupling",
              text: "Use a flashlight if you need one. There must be no space between the upper and lower fifth wheel. A gap means something is wrong: the kingpin may be sitting on top of closed jaws, and the trailer could come loose very easily. Go under the trailer and look into the back of the fifth wheel. The jaws must be closed around the shank of the kingpin. The locking lever must be in the lock position, with the safety catch in place over it (on some fifth wheels you set the catch by hand). If the coupling isn't right, don't drive it. Get it fixed.",
            },
            {
              title: "Connect the electrical cord and check the lines",
              text: "Plug the electrical cord into the trailer and fasten its safety catch. Check both air lines and the electrical line for damage, and make sure none of them will hit moving parts of the vehicle.",
            },
            {
              title: "Raise the landing gear",
              text: "Start cranking in low gear (if it has one), then switch to high gear once the weight is off. Raise it all the way up; never drive with the landing gear partway up, since it can catch on railroad tracks or other things. Secure the crank handle. With the trailer's full weight on the tractor, check clearances: the rear of the tractor frame must clear the landing gear in sharp turns, and the tractor tires must clear the nose of the trailer.",
            },
            { title: "Remove the wheel chocks", text: "Pull the chocks and store them somewhere safe." },
          ],
        },
        {
          type: "callout",
          tone: "remember",
          text: "The coupling inspection in four: no gap, jaws on the shank, lever locked, safety catch in place.",
        },
        {
          type: "check",
          question: {
            id: "cv-c5",
            lesson: "coupling-and-uncoupling",
            q: "Why do you take the key with you before going under the trailer to inspect the coupling?",
            choices: [
              "So the air pressure can bleed down",
              "So the electrical cord isn't live when you plug it in",
              "So the fifth wheel jaws can close fully",
              "So no one can move the truck while you're under it",
            ],
            answer: 3,
            why: "You'll be under the trailer near the tractor's wheels. Taking the key makes sure nobody starts the truck and moves it while you're there.",
          },
        },
        { type: "h", text: "Uncoupling a tractor from a semitrailer" },
        {
          type: "steps",
          items: [
            {
              title: "Position the rig",
              text: "Make sure the ground can support the trailer's weight. Line the tractor up with the trailer; pulling out at an angle can damage the landing gear.",
            },
            {
              title: "Ease pressure on the locking jaws",
              text: "Shut off the trailer air supply to lock the trailer brakes. Back up gently to ease pressure on the fifth wheel jaws, which makes the release handle easier to pull. Set the parking brakes while the tractor is pushing against the kingpin, so the rig holds with the pressure off the jaws.",
            },
            {
              title: "Chock the trailer wheels",
              text: "Chock them if the trailer doesn't have spring brakes or you're not sure. Air could leak out of the trailer tank and release its emergency brakes, and without chocks the trailer could roll.",
            },
            {
              title: "Lower the landing gear",
              text: "On an empty trailer, lower it until it makes firm contact with the ground. On a loaded trailer, once it touches, turn the crank a few extra turns in low gear. That lifts some weight off the tractor, which makes the fifth wheel easier to unlatch and the next coupling easier. Don't lift the trailer off the fifth wheel.",
            },
            {
              title: "Disconnect the air lines and electrical cable",
              text: "Disconnect the air lines and hook the glad hands to the dummy couplers at the back of the cab, or couple them together. Hang the electrical cable with the plug down so moisture can't get in. Support the lines so they won't be damaged while you drive the tractor.",
            },
            {
              title: "Unlock the fifth wheel",
              text: "Raise the release handle lock and pull the release handle to the open position. Keep your legs and feet clear of the rear tractor wheels in case the vehicle moves.",
            },
            {
              title: "Pull the tractor partly clear",
              text: "Pull forward until the fifth wheel comes out from under the trailer, then stop with the tractor frame still under the trailer. If the landing gear collapses or sinks, the trailer drops onto the frame instead of the ground.",
            },
            { title: "Secure the tractor", text: "Set the parking brake and put the transmission in neutral." },
            {
              title: "Inspect the trailer supports",
              text: "Make sure the ground is holding the trailer up and the landing gear isn't damaged.",
            },
            {
              title: "Pull clear",
              text: "Release the parking brakes, check the area, and drive forward until the tractor is clear of the trailer.",
            },
          ],
        },
        {
          type: "check",
          question: {
            id: "cv-c6",
            lesson: "coupling-and-uncoupling",
            q: "When uncoupling, why do you back up gently against the trailer and then set the parking brakes?",
            choices: [
              "To take pressure off the locking jaws so the release handle is easier to pull",
              "To check that the trailer brakes are holding",
              "To raise the trailer off the fifth wheel",
              "To line the glad hands up with the dummy couplers",
            ],
            answer: 0,
            why: "With the tractor pushing back against the kingpin, the jaws aren't pinched, so the release handle moves freely. The parking brakes hold the rig in that position.",
          },
        },
        {
          type: "callout",
          tone: "test",
          text: "The test asks about the fifth wheel's position before coupling, checking trailer height, listening for crossed lines, the tug test, the coupling inspection (no gap, jaws around the shank), never driving with the landing gear partway up, extra crank turns on a loaded trailer, and stopping with the tractor frame still under the trailer.",
        },
      ],
    },

    // ─────────────────────────────────────────────────────────────
    {
      slug: "inspecting-combinations",
      title: "Inspecting a Combination",
      minutes: 6,
      summary: "What a combination adds to the walkaround, and the four trailer air brake checks in order.",
      blocks: [
        {
          type: "p",
          text: "You inspect a combination with the same 7-step routine as any vehicle. A lot of it is simply more of the same: more tires, wheels, lights and reflectors. But the coupling system and the trailer brakes add some new checks.",
        },
        { type: "h", text: "Walkaround additions" },
        { type: "p", text: "Add these to step 5, the walkaround:" },
        {
          type: "list",
          items: [
            "**Lower fifth wheel:** securely mounted to the frame; no missing or damaged parts; enough grease; no visible space between the upper and lower fifth wheel; locking jaws around the shank of the kingpin, not the head; release arm properly seated and the safety latch or lock engaged.",
            "**Upper fifth wheel:** glide plate securely mounted to the trailer frame; kingpin not damaged.",
            "**Air and electrical lines to the trailer:** electrical cord firmly plugged in and secured; air lines properly connected to the glad hands, with no air leaks, properly secured, and enough slack for turns; all lines free of damage.",
            "**Sliding fifth wheel:** slide not damaged and no parts missing; properly greased; all locking pins present and locked in place; no air leaks if it's air-powered; not so far forward that the tractor frame will hit the landing gear, or the cab will hit the trailer, during turns.",
            "**Landing gear:** fully raised; no missing parts; not bent or otherwise damaged; crank handle in place and secured; no air or hydraulic leaks if it's power-operated.",
          ],
        },
        {
          type: "check",
          question: {
            id: "cv-c7",
            lesson: "inspecting-combinations",
            q: "During your walkaround, what should you find when you check the landing gear?",
            choices: [
              "Lowered just enough to touch the ground",
              "Fully raised, undamaged, with the crank handle secured",
              "Raised halfway so it's ready for the next drop",
              "Fully raised, with the crank handle left out where you can reach it",
            ],
            answer: 1,
            why: "Landing gear left partway down can catch on railroad tracks or other things. It should be fully raised and undamaged, with the crank handle in place and secured.",
          },
        },
        { type: "h", text: "Combination air brake checks" },
        {
          type: "p",
          text: "Do these in addition to the regular air brake checks from the Air Brakes module, in this order:",
        },
        {
          type: "steps",
          items: [
            {
              title: "Check that air flows to all trailers",
              text: "Hold the vehicle with the tractor parking brake, chocks or both. Wait for normal air pressure, then push in the red trailer air supply knob to send air down the emergency (supply) line. Use the trailer hand valve to put air in the service line. Walk to the back of the rig. Open the emergency line shut-off valve at the rear of the last trailer: you should hear air escaping, which shows the whole system is charged. Close it. Then open the service line valve to check that service pressure goes through all the trailers (the hand valve or brake pedal has to be applied for this), and close it. If you don't hear air from both lines, check that the shut-off valves on the trailers and dollies are open. You need air all the way to the back for all the brakes to work.",
            },
            {
              title: "Test the tractor protection valve",
              text: "Charge the trailer air brake system: build normal pressure and push in the air supply knob. Shut the engine off. Step on and off the brake pedal several times to lower the tank pressure. The trailer air supply control should pop out (or go from 'normal' to 'emergency') when pressure falls to the manufacturer's setting, usually somewhere in the **20 to 45 psi** range. If the valve doesn't work, a leaking hose or trailer brake could drain all the air from the tractor, and the emergency brakes would come on with possible loss of control.",
            },
            {
              title: "Test the trailer emergency brakes",
              text: "Charge the trailer air brake system and check that the trailer rolls freely. Then stop and pull out the trailer air supply control (or put it in 'emergency'). Pull gently against the trailer with the tractor to check that the trailer emergency brakes are on.",
            },
            {
              title: "Test the trailer service brakes",
              text: "Check for normal air pressure, release the parking brakes, move forward slowly, and apply the trailer brakes with the hand valve. You should feel them come on, which tells you the trailer brakes are connected and working. Test the trailer brakes with the hand valve, but in normal driving control them with the foot brake, which applies the service brakes at every wheel.",
            },
          ],
        },
        {
          type: "check",
          question: {
            id: "cv-c8",
            lesson: "inspecting-combinations",
            q: "During the air flow check, you open the emergency line valve at the rear of your second trailer and hear nothing. What should you check first?",
            choices: [
              "That a shut-off valve somewhere up the line isn't closed",
              "That the safety relief valve isn't stuck open",
              "That the trailer ABS lamp is working",
              "That the landing gear is fully raised",
            ],
            answer: 0,
            why: "No air at the back usually means a shut-off valve on a trailer or dolly ahead of it is closed. All of them must be open except at the rear of the last trailer.",
          },
        },
        {
          type: "callout",
          tone: "test",
          text: "Know the walkaround items for the fifth wheel (no gap, jaws around the shank, safety latch engaged), why a sliding fifth wheel can't sit too far forward, and the four combination brake checks in order: air to all trailers, tractor protection valve (pops out at 20–45 psi), trailer emergency brakes, and trailer service brakes with the hand valve.",
        },
      ],
    },
  ],

  questions: [
    // ── Driving Combinations Safely ──
    {
      id: "cv-1",
      lesson: "driving-combinations",
      q: "More than half of truck driver deaths in crashes are caused by:",
      choices: ["Rollovers", "Jackknifes", "Rear-end collisions", "Railroad crossing crashes"],
      answer: 0,
      why: "Rollovers are the biggest killer of truck drivers. Keeping cargo low and slowing down for turns are the two best defenses.",
    },
    {
      id: "cv-2",
      lesson: "driving-combinations",
      q: "Compared with an empty rig, how much more likely is a fully loaded rig to roll over in a crash?",
      choices: ["2 times", "10 times", "5 times", "20 times"],
      answer: 1,
      why: "A full load raises the center of gravity, making a loaded rig about 10 times more likely to roll over in a crash than an empty one.",
    },
    {
      id: "cv-3",
      lesson: "driving-combinations",
      q: "Which two things help most to prevent a rollover?",
      choices: [
        "Take ramps at the posted speed limit and keep the load centered",
        "Keep the fifth wheel well greased and the tires fully inflated",
        "Keep the cargo as close to the ground as possible and go slowly around turns",
        "Load the heaviest cargo at the rear and brake hard before turns",
      ],
      answer: 2,
      why: "Low cargo keeps the center of gravity down, and slow turns keep the rig from tipping. Posted ramp speeds can be too fast for a loaded truck.",
    },
    {
      id: "cv-4",
      lesson: "driving-combinations",
      q: "Which habit best protects you from the crack-the-whip effect?",
      choices: [
        "Using the trailer hand valve during lane changes",
        "Changing lanes quickly to spend less time between lanes",
        "Sliding the fifth wheel all the way forward",
        "Steering gently and looking far enough ahead to avoid sudden lane changes",
      ],
      answer: 3,
      why: "Rearward amplification turns a sudden steering move into a big trailer swing. Smooth steering and planning ahead keep you from making that move.",
    },
    {
      id: "cv-5",
      lesson: "driving-combinations",
      q: "In a quick lane change with doubles or triples, which unit is most likely to turn over?",
      choices: ["The last trailer", "The tractor", "The first trailer", "The converter dolly"],
      answer: 0,
      why: "Rearward amplification grows toward the back of the rig. The last trailer of a triple can roll about 3.5 times as easily as a five-axle tractor.",
    },
    {
      id: "cv-6",
      lesson: "driving-combinations",
      q: "Why does an empty or lightly loaded combination take longer to stop than a loaded one?",
      choices: [
        "Its brakes get less air pressure",
        "The stiff suspension and strong brakes give poor traction, so the wheels lock up easily",
        "Its ABS shuts off when the trailer is empty",
        "Empty trailers don't have working brakes",
      ],
      answer: 1,
      why: "Without weight pressing the tires down, the strong brakes lock the wheels easily. Then the trailer can swing out or the tractor can jackknife.",
    },
    {
      id: "cv-7",
      lesson: "driving-combinations",
      q: "Compared with a tractor-semitrailer loaded to maximum gross weight, a bobtail tractor:",
      choices: [
        "Stops in a much shorter distance because it's lighter",
        "Stops in about the same distance",
        "Takes longer to stop",
      ],
      answer: 2,
      why: "Tests show bobtails are hard to stop smoothly and take longer to stop than a fully loaded tractor-semitrailer.",
    },
    {
      id: "cv-8",
      lesson: "driving-combinations",
      q: "Which of these is most likely to get stuck on a raised railroad crossing?",
      choices: [
        "A tandem-axle tractor pulling a short flatbed",
        "A straight truck with a high cab",
        "A fully loaded tanker",
        "A single-axle tractor pulling a long trailer with its landing gear set for a tandem-axle tractor",
      ],
      answer: 3,
      why: "With that setup the trailer and its landing gear ride low, like lowboys, car carriers, moving vans and possum-belly trailers, so it can hang up on a raised crossing.",
    },
    {
      id: "cv-9",
      lesson: "driving-combinations",
      q: "What's the earliest and best way to recognize that your trailer has started to skid?",
      choices: ["Seeing it in your mirrors", "Feeling the steering wheel pull", "Hearing the tires squeal", "The ABS lamp coming on"],
      answer: 0,
      why: "Check your mirrors any time you brake hard. Once the trailer swings out of your lane, a jackknife is very hard to prevent.",
    },
    {
      id: "cv-10",
      lesson: "driving-combinations",
      q: "Your trailer starts to skid. What should you do?",
      choices: [
        "Use the trailer hand valve to straighten out the rig",
        "Release the brakes so the trailer wheels can get traction again",
        "Brake harder to stop before the trailer swings out",
        "Accelerate hard to pull the trailer straight",
      ],
      answer: 1,
      why: "Locked trailer wheels caused the skid. Once they roll and grip again, the trailer follows the tractor and straightens out. The hand valve would only add more trailer braking.",
    },
    {
      id: "cv-11",
      lesson: "driving-combinations",
      q: "When a tractor pulling two trailers turns a corner, which wheels off-track the most?",
      choices: [
        "The tractor's front wheels",
        "The tractor's rear wheels",
        "The rear wheels of the last trailer",
        "The rear wheels of the first trailer",
      ],
      answer: 2,
      why: "Each unit's rear wheels cut farther inside the turn than the ones before, so the last trailer's rear wheels off-track the most.",
    },
    {
      id: "cv-12",
      lesson: "driving-combinations",
      q: "You can't make a right turn without swinging into another lane. What should you do?",
      choices: [
        "Swing wide to the left before you start the turn",
        "Make the turn from the left lane",
        "Back up and try again",
        "Keep the rear close to the curb and turn wide as you finish the turn",
      ],
      answer: 3,
      why: "Swinging left first (a jughandle turn) invites drivers to pass you on the right, and you can hit them as you complete the turn.",
    },
    {
      id: "cv-13",
      lesson: "driving-combinations",
      q: "When backing a tractor-trailer, which way do you turn the steering wheel?",
      choices: [
        "Opposite to the way you want the trailer to go, then follow the trailer once it starts to turn",
        "The same way you want the trailer to go, like backing a car",
        "Opposite to the way you want the trailer to go, and hold it there until you're done",
      ],
      answer: 0,
      why: "Turn the wheel opposite to start the trailer turning, then turn back the other way to follow it. Holding the first turn would jackknife the rig.",
    },

    // ── Combination Air Brakes ──
    {
      id: "cv-14",
      lesson: "combination-air-brakes",
      q: "What should the trailer hand valve be used for?",
      choices: [
        "To slow down on long downgrades",
        "Only to test the trailer brakes",
        "To park the trailer",
        "To straighten out a trailer skid",
      ],
      answer: 1,
      why: "Braking only the trailer while driving can make it skid. The foot brake works all the brakes on the rig and is much safer.",
    },
    {
      id: "cv-15",
      lesson: "combination-air-brakes",
      q: "Why should you never use the trailer hand valve to park?",
      choices: [
        "It can overheat the trailer brakes",
        "It sets the tractor brakes too hard",
        "All the air might leak out, unlocking the brakes on a trailer without spring brakes",
        "It drains the tractor's air tanks",
      ],
      answer: 2,
      why: "The hand valve holds the brakes with air, and air leaks away. Always use the parking brakes, and chock a trailer that has no spring brakes.",
    },
    {
      id: "cv-16",
      lesson: "combination-air-brakes",
      q: "What does the tractor protection valve do?",
      choices: [
        "Releases the trailer spring brakes",
        "Keeps the tractor's air tanks from overfilling",
        "Keeps the trailer brakes from locking in a skid",
        "Keeps air in the tractor's brake system if the trailer breaks away or develops a bad leak",
      ],
      answer: 3,
      why: "When it closes, it stops air from leaving the tractor and sets the trailer emergency brakes. It closes on its own at 20–45 psi.",
    },
    {
      id: "cv-17",
      lesson: "combination-air-brakes",
      q: "On newer vehicles, what does the trailer air supply control look like?",
      choices: ["A red, eight-sided knob", "A yellow, diamond-shaped knob", "A blue, round knob", "A black T-handle"],
      answer: 0,
      why: "The red, eight-sided knob controls the tractor protection valve. The yellow diamond is the parking brake control.",
    },
    {
      id: "cv-18",
      lesson: "combination-air-brakes",
      q: "What happens when you pull out the trailer air supply knob?",
      choices: [
        "Air flows to charge the trailer tanks",
        "The trailer air is shut off and the trailer emergency brakes come on",
        "Only the tractor's spring brakes come on",
        "The trailer brakes release",
      ],
      answer: 1,
      why: "Push it in to supply air to the trailer; pull it out to shut off the air and set the trailer emergency brakes.",
    },
    {
      id: "cv-19",
      lesson: "combination-air-brakes",
      q: "What does the service (control) line do?",
      choices: [
        "Fills the trailer air tanks",
        "Controls the trailer emergency brakes",
        "Carries air controlled by the foot brake or trailer hand valve to the trailer's relay valves",
        "Releases the trailer spring brakes when you push in the air supply knob",
      ],
      answer: 2,
      why: "The harder you brake, the more pressure the service line carries, and the relay valves apply the trailer brakes to match. The other jobs belong to the emergency line.",
    },
    {
      id: "cv-20",
      lesson: "combination-air-brakes",
      q: "What are the two jobs of the emergency (supply) line?",
      choices: [
        "It applies the trailer service brakes and powers the trailer lights",
        "It carries the brake pedal signal and fills the tractor tanks",
        "It vents air from the trailer tanks and releases the parking brakes",
        "It fills the trailer air tanks and controls the trailer emergency brakes",
      ],
      answer: 3,
      why: "The emergency line supplies the trailer's air and, if it loses pressure, sets the trailer emergency brakes. It's usually coded red.",
    },
    {
      id: "cv-21",
      lesson: "combination-air-brakes",
      q: "How do you connect a pair of glad hands?",
      choices: [
        "Clean the seals, press them together with the couplers at a 90-degree angle, then turn to lock",
        "Push them straight together until they click",
        "Screw them together like a garden hose",
        "Line them up side by side and fasten them with a clip",
      ],
      answer: 0,
      why: "The rubber seals keep air from escaping, so clean them first. A turn of the glad hand on the hose joins and locks the pair.",
    },
    {
      id: "cv-22",
      lesson: "combination-air-brakes",
      q: "You crossed the air lines while coupling a trailer that has spring brakes. What will you notice when you push in the trailer air supply knob?",
      choices: [
        "The trailer brakes release but feel weak",
        "The trailer spring brakes won't release",
        "The tractor protection valve won't open",
        "Air blows out of the dummy couplers",
      ],
      answer: 1,
      why: "With crossed lines, supply air goes into the service line instead of the trailer tanks, so there's no air to release the spring brakes.",
    },
    {
      id: "cv-23",
      lesson: "combination-air-brakes",
      q: "Why are crossed air lines especially dangerous on an older trailer without spring brakes?",
      choices: [
        "The trailer air tanks can burst",
        "The tractor's spring brakes will lock up",
        "You could drive away with no trailer brakes",
        "The trailer lights won't work",
      ],
      answer: 2,
      why: "If the trailer tank has leaked down, those wheels turn freely and nothing stops you from pulling away. Always test the trailer brakes before you drive.",
    },
    {
      id: "cv-24",
      lesson: "combination-air-brakes",
      q: "You're pulling doubles. Which shut-off valves should be closed?",
      choices: [
        "The ones at the rear of the first trailer",
        "Every shut-off valve, until you need to brake",
        "No shut-off valve should ever be closed",
        "Only the ones at the rear of the last trailer",
      ],
      answer: 3,
      why: "Every valve must be open so air reaches all the brakes, except at the very back, where closed valves keep air from escaping.",
    },
    {
      id: "cv-25",
      lesson: "combination-air-brakes",
      q: "You're parking a trailer that has emergency brakes but no spring brakes. What should you do?",
      choices: [
        "Chock the wheels",
        "Rely on the trailer emergency brakes",
        "Set the trailer hand valve",
        "Leave the trailer air supply knob pushed in",
      ],
      answer: 0,
      why: "Those emergency brakes hold only while there's air in the trailer tank. When it leaks away, there are no brakes, so chocks are the only sure way to hold it.",
    },

    // ── Coupling & Uncoupling ──
    {
      id: "cv-26",
      lesson: "coupling-and-uncoupling",
      q: "Before coupling, the fifth wheel should be:",
      choices: [
        "Level, with the jaws closed and locked",
        "Tilted down toward the rear of the tractor, with the jaws open and the safety unlocking handle in the automatic lock position",
        "Tilted up toward the cab, with the jaws open",
        "Tilted down toward the rear, with the jaws closed so the kingpin can push them open",
      ],
      answer: 1,
      why: "Tilted down at the rear lets the trailer's plate ride up onto it, and open jaws with the handle in automatic lock let the kingpin lock in.",
    },
    {
      id: "cv-27",
      lesson: "coupling-and-uncoupling",
      q: "Why should you never back under a trailer at an angle?",
      choices: [
        "The glad hands may disconnect",
        "The kingpin will lock on top of the jaws",
        "You might push the trailer sideways and break the landing gear",
        "The trailer brakes will release",
      ],
      answer: 2,
      why: "Line the tractor up directly in front of the trailer and check down both sides in your mirrors before backing.",
    },
    {
      id: "cv-28",
      lesson: "coupling-and-uncoupling",
      q: "When you back under a trailer to couple, how high should the trailer be?",
      choices: [
        "High enough that the fifth wheel doesn't touch it until the kingpin locks",
        "Exactly level with the top of the fifth wheel",
        "Resting on the tractor frame",
        "Low enough that the tractor raises it slightly as it backs under",
      ],
      answer: 3,
      why: "Too low and the tractor can hit and damage the trailer's nose. Too high and it may not couple correctly.",
    },
    {
      id: "cv-29",
      lesson: "coupling-and-uncoupling",
      q: "After connecting the air lines and supplying air to the trailer, how do you check for crossed lines?",
      choices: [
        "Shut the engine off, apply and release the trailer brakes, and listen for them",
        "Watch for the trailer ABS lamp to come on",
        "Pull forward and stab the brakes",
        "Push and pull the air supply knob with the engine running",
      ],
      answer: 0,
      why: "With the engine off you can hear the brakes move when applied and air escape when released. Also watch the gauge for major air loss.",
    },
    {
      id: "cv-30",
      lesson: "coupling-and-uncoupling",
      q: "After the kingpin locks into the fifth wheel, how do you check that the trailer is locked on?",
      choices: [
        "Back up hard against the trailer",
        "With the landing gear slightly raised and the trailer brakes locked, pull the tractor gently forward",
        "Release the trailer brakes and drive forward 20 feet",
        "Raise the landing gear all the way and bounce the trailer",
      ],
      answer: 1,
      why: "That's the tug test. If the trailer isn't locked on, a gentle pull against its locked brakes will show it before you're on the road.",
    },
    {
      id: "cv-31",
      lesson: "coupling-and-uncoupling",
      q: "Inspecting the coupling, you see a gap between the upper and lower fifth wheel. What does that mean?",
      choices: [
        "That's normal clearance for turning",
        "The fifth wheel needs more grease",
        "Something is wrong: the kingpin may be on top of the closed jaws, and the trailer could come loose",
        "The trailer is loaded too heavily at the front",
      ],
      answer: 2,
      why: "There should be no space at all. Don't drive the rig until the coupling is fixed.",
    },
    {
      id: "cv-32",
      lesson: "coupling-and-uncoupling",
      q: "When you look into the back of the fifth wheel, the locking jaws should be closed around:",
      choices: ["The head of the kingpin", "The glide plate", "The release handle", "The shank of the kingpin"],
      answer: 3,
      why: "Jaws around the shank (the narrow part) hold the kingpin. Jaws on the head mean the kingpin isn't locked in.",
    },
    {
      id: "cv-33",
      lesson: "coupling-and-uncoupling",
      q: "Why must you raise the landing gear all the way before driving?",
      choices: [
        "Landing gear left partway up can catch on railroad tracks or other things",
        "It's the only way to release the trailer brakes",
        "The trailer won't sit level enough to haul cargo",
        "The fifth wheel won't lock until it's fully raised",
      ],
      answer: 0,
      why: "Raise it fully, secure the crank handle, and then check that the tractor frame clears the landing gear in sharp turns.",
    },
    {
      id: "cv-34",
      lesson: "coupling-and-uncoupling",
      q: "When uncoupling a loaded trailer, what should you do after the landing gear makes firm contact with the ground?",
      choices: [
        "Stop cranking as soon as it touches",
        "Turn the crank a few extra turns in low gear to take some weight off the tractor",
        "Crank until the trailer lifts off the fifth wheel",
        "Pull the tractor forward to let the trailer settle onto the gear",
      ],
      answer: 1,
      why: "A few extra turns make the fifth wheel easier to unlatch and the next coupling easier. Don't lift the trailer off the fifth wheel.",
    },
    {
      id: "cv-35",
      lesson: "coupling-and-uncoupling",
      q: "When you first pull out from under a trailer, why do you stop with the tractor frame still under it?",
      choices: [
        "So you can reconnect the air lines if needed",
        "To check that the trailer brakes are holding",
        "So the trailer won't fall to the ground if the landing gear collapses or sinks",
        "So the fifth wheel jaws can close",
      ],
      answer: 2,
      why: "Stop, secure the tractor, and check that the landing gear and ground are holding the trailer before you pull all the way clear.",
    },

    // ── Inspecting a Combination ──
    {
      id: "cv-36",
      lesson: "inspecting-combinations",
      q: "Which of these is part of checking the lower fifth wheel during a walkaround?",
      choices: [
        "Glide plate securely mounted to the trailer frame",
        "Landing gear crank handle secured",
        "Electrical cord firmly plugged in",
        "Release arm properly seated and safety latch engaged",
      ],
      answer: 3,
      why: "The lower fifth wheel checks include mounting, grease, no gap, jaws around the kingpin shank, and the release arm and safety latch. The glide plate belongs to the upper fifth wheel.",
    },
    {
      id: "cv-37",
      lesson: "inspecting-combinations",
      q: "What do you check on the upper fifth wheel?",
      choices: [
        "That the glide plate is securely mounted to the trailer frame and the kingpin isn't damaged",
        "That all the locking pins are in place",
        "That the jaws are open",
        "That the slide is properly greased",
      ],
      answer: 0,
      why: "The upper fifth wheel is the trailer's half: its glide plate and kingpin. Locking pins and the slide belong to a sliding fifth wheel.",
    },
    {
      id: "cv-38",
      lesson: "inspecting-combinations",
      q: "Why do you check that a sliding fifth wheel isn't too far forward?",
      choices: [
        "It would put too much weight on the drive axles",
        "It would make the trailer brakes lock up",
        "The air lines would be stretched too tight",
        "The tractor frame could hit the landing gear, or the cab could hit the trailer, in turns",
      ],
      answer: 3,
      why: "Also check that the slide isn't damaged, it's greased, and all locking pins are present and locked.",
    },
    {
      id: "cv-39",
      lesson: "inspecting-combinations",
      q: "To check that air reaches all the trailers, you open the emergency line shut-off valve at the rear of the last trailer. What should happen?",
      choices: [
        "Nothing, because that valve should stay closed",
        "You should hear air escaping, showing the whole system is charged",
        "The trailer emergency brakes should release",
        "The tractor protection valve should pop out",
      ],
      answer: 1,
      why: "Air escaping at the very back proves air is getting through every unit. Then close it and do the same with the service line valve.",
    },
    {
      id: "cv-40",
      lesson: "inspecting-combinations",
      q: "How do you test the tractor protection valve?",
      choices: [
        "Charge the trailer system, shut off the engine and fan the brake pedal; the air supply knob should pop out at about 20–45 psi",
        "Pull the air supply knob out with the engine running and listen for air",
        "Disconnect the emergency line and see if the trailer rolls",
        "Apply the trailer hand valve while moving at 5 mph",
      ],
      answer: 0,
      why: "If the valve doesn't close at low pressure, a trailer leak could drain all the air from the tractor and set the emergency brakes, with possible loss of control.",
    },
    {
      id: "cv-41",
      lesson: "inspecting-combinations",
      q: "How do you test the trailer emergency brakes?",
      choices: [
        "Apply the trailer hand valve while moving slowly",
        "Fan the brake pedal until the knob pops out",
        "Charge the trailer system, check that it rolls freely, then stop, pull out the air supply knob and pull gently against the trailer",
        "Disconnect the service line and back into the trailer",
      ],
      answer: 2,
      why: "Pulling the air supply knob sets the trailer emergency brakes. A gentle tug with the tractor shows whether they hold.",
    },
    {
      id: "cv-42",
      lesson: "inspecting-combinations",
      q: "How do you test the trailer service brakes?",
      choices: [
        "Pull out the air supply knob and tug against the trailer",
        "Move forward slowly and apply the trailer brakes with the hand valve",
        "Fan the brake pedal with the engine off",
        "Set the parking brake and pull against it in a low gear",
      ],
      answer: 1,
      why: "Feeling the trailer brakes come on tells you they're connected and working. Use the hand valve only for this test; brake with the foot pedal when driving.",
    },
  ],

  cards: [
    { front: "Share of truck driver crash deaths from rollovers", back: "More than half." },
    { front: "Loaded vs. empty rollover risk", back: "A fully loaded rig is 10 times likelier to roll over in a crash." },
    { front: "Rearward amplification", back: "The crack-the-whip effect; the last trailer is the most likely to roll in a quick lane change." },
    { front: "Fixing a trailer skid", back: "Release the brakes. Never use the trailer hand valve to straighten the rig." },
    { front: "Off-tracking", back: "Rear wheels follow a shorter path than the front wheels in a turn; the last trailer's wheels cut in the most." },
    { front: "Backing a trailer", back: "Turn the wheel opposite to where you want the trailer to go, then follow it once it turns." },
    { front: "Trailer hand valve (trolley valve, Johnson bar)", back: "Use it only to test the trailer brakes. Never for driving or parking." },
    { front: "Tractor protection valve", back: "Keeps air in the tractor if the trailer breaks away or leaks badly; closes at 20–45 psi." },
    { front: "Trailer air supply knob", back: "Red and eight-sided. Push in to supply air; pull out to set the trailer emergency brakes." },
    { front: "Emergency (supply) line", back: "Red. Fills the trailer air tanks and controls the trailer emergency brakes." },
    { front: "Service (control) line", back: "Blue. Carries air from the foot brake or hand valve to the trailer's relay valves." },
    { front: "Glad hands", back: "Air line couplers. Clean the seals, join them at 90 degrees, turn to lock." },
    { front: "Shut-off valves (cut-out cocks)", back: "Open everywhere except at the rear of the last trailer." },
    { front: "Coupling inspection", back: "No gap, jaws around the kingpin shank, locking lever locked, safety catch in place." },
    { front: "Pulling out from under a trailer", back: "Stop with the tractor frame still under it in case the landing gear collapses." },
  ],
};

export default mod;

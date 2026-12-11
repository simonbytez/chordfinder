import type { Module } from "../types";

const mod: Module = {
  slug: "emergencies",
  title: "Emergencies & Skids",
  short: "Emergencies",
  blurb:
    "What to do in the few seconds that decide how an emergency ends: steering around trouble, stopping straight, handling brake and tire failures, catching skids, and dealing with crashes and fires.",
  exam: "general",
  lessons: [
    // ─────────────────────────────────────────────────────────────
    {
      slug: "emergency-maneuvers",
      title: "Emergency Maneuvers",
      minutes: 10,
      summary: "Steering around trouble, leaving the road safely, stopping straight, and handling brake failure, blowouts and ABS.",
      blocks: [
        {
          type: "p",
          text: "A **traffic emergency** is when two vehicles are about to collide. A **vehicle emergency** is when tires, brakes or another critical part fails. When one happens, what you do in the next few seconds decides how it ends, and the right moves aren't always the ones your instincts pick.",
        },
        { type: "h", text: "Steer, don't just stop" },
        {
          type: "p",
          text: "Slamming on the brakes isn't always the safest thing to do. When there isn't room to stop, you may have to steer around whatever's ahead. **You can almost always turn to miss an obstacle more quickly than you can stop.** The exception: top-heavy vehicles and tractors pulling more than one trailer can flip over in a hard swerve.",
        },
        { type: "h", text: "How to turn quickly and safely" },
        {
          type: "list",
          items: [
            "**Keep both hands on the wheel.** You need a firm grip to turn quickly. The best way to have both hands on the wheel in an emergency is to keep them there all the time.",
            "**Don't brake while you're turning.** It's very easy to lock the wheels in a turn, and then you can skid out of control.",
            "**Don't turn any more than you need to** to clear what's in your way. The sharper you turn, the greater the chance of a skid or rollover.",
            "**Be ready to countersteer.** Once you're past the obstacle, turn the wheel back the other way to straighten out. If you aren't ready for it, you won't do it fast enough. Think of steering and countersteering as one move.",
          ],
        },
        {
          type: "callout",
          tone: "remember",
          title: "Brake, then steer",
          text: "If you need to slow down *and* swerve, do the braking before the turn. While the wheel is turned, stay off the brake.",
        },
        { type: "h", text: "Which way to steer" },
        {
          type: "list",
          items: [
            "**An oncoming driver drifts into your lane:** move to your right. If that driver realizes what's happening, their natural reaction is to swerve back into their own lane, right where you'd be if you went left.",
            "**Something blocks your path:** it depends. If you've been checking your mirrors, you already know which lane is open. Use it.",
            "**The shoulder is clear:** going right may be best. No one should be driving on the shoulder, but someone may be passing you on the left.",
            "**You're blocked on both sides:** a move to the right may still be best. At least you won't force anyone into oncoming traffic and a possible head-on crash.",
          ],
        },
        {
          type: "check",
          question: {
            id: "em-c1",
            lesson: "emergency-maneuvers",
            q: "An oncoming car drifts across the center line into your lane. Which way should you usually steer?",
            choices: ["Left, into the oncoming lane", "Right, toward the shoulder", "Straight, while braking as hard as you can", "Whichever way the other driver is looking"],
            answer: 1,
            why: "Move right. If the other driver snaps out of it, they'll swerve back into their own lane, which is exactly where you'd end up if you went left.",
          },
        },
        { type: "h", text: "Leaving the road" },
        {
          type: "p",
          text: "Sometimes driving off the road is less risky than a collision. Most shoulders are strong enough to hold a heavy truck. If you have to go off:",
        },
        {
          type: "list",
          items: [
            "**Avoid braking** until your speed drops to about **20 mph**, then brake very gently so you don't skid on the loose surface.",
            "**Keep one set of wheels on the pavement** if you can. It helps you keep control.",
            "**Stay on the shoulder** until you've stopped, if it's clear. Then signal and check your mirrors before pulling back onto the road.",
          ],
        },
        {
          type: "p",
          text: "If you're forced back onto the road before you can stop, hold the wheel tightly and turn sharply enough to get right back on. Don't try to ease back on gradually. Your tires can catch the pavement edge unexpectedly and you can lose control. As soon as both front tires are on the pavement, countersteer. The two turns should be one steer-countersteer move.",
        },
        { type: "h", text: "Stopping quickly" },
        {
          type: "p",
          text: "When someone pulls out in front of you, your instinct is to stomp on the brake. Braking is fine if you have room, but stomping isn't. Pushing the pedal as hard as you can locks the wheels, and a skidding truck can't be steered. Brake in a way that keeps the truck going straight and lets you turn if you need to:",
        },
        {
          type: "table",
          head: ["Method", "How it works", "When to use it"],
          rows: [
            ["Controlled braking", "Brake as hard as you can *without* locking the wheels. Keep steering movements very small. If you need a bigger steering correction, or the wheels lock, release the brakes, then reapply as soon as you can.", "Any vehicle"],
            ["Stab braking", "Brake all the way. Release when the wheels lock. As soon as they start rolling again, brake fully again. It can take up to a second for the wheels to start rolling after you let off.", "Only vehicles without ABS"],
          ],
        },
        { type: "h", text: "Brake failure" },
        {
          type: "p",
          text: "Brakes that are kept in good shape rarely fail. Most hydraulic brake failures come from one of two things: loss of hydraulic pressure, or brake fade on long hills. (Air brake failures are covered in the Air Brakes module.) When hydraulic pressure is lost, the pedal feels spongy or goes all the way to the floor. Then:",
        },
        {
          type: "steps",
          items: [
            { title: "Downshift", text: "A lower gear uses the engine to slow you down." },
            { title: "Pump the brakes", text: "Pumping the pedal can sometimes build enough hydraulic pressure to stop." },
            { title: "Use the parking brake", text: "It's separate from the hydraulic system, so it still works. Hold the release button or lever while you apply it so you can control the pressure and keep the wheels from locking." },
            { title: "Find an escape route", text: "While you slow down, look for an open field, side street or escape ramp. Turning uphill is a good way to slow and stop. Once stopped, make sure you don't roll back: put it in a low gear, set the parking brake, and if you have to, roll back into something that will hold you." },
          ],
        },
        {
          type: "p",
          text: "**On a downgrade,** going slow enough and braking properly will almost always prevent brake failure. If the brakes do fail, your best hope is an **escape ramp**, usually a few miles from the top of the grade, with signs telling you it's coming. Use it. If there's no ramp, take the least dangerous way out, like an open field or a side road that flattens out or turns uphill. Make the move as soon as you know the brakes are gone. Every second you wait, the truck goes faster.",
        },
        { type: "h", text: "Tire failure" },
        {
          type: "p",
          text: "The sooner you know a tire has failed, the more time you have to react. The signs:",
        },
        {
          type: "list",
          items: [
            "**Sound.** A loud bang. It can take a few seconds for the truck to react, so you might think it was someone else's tire. Assume it's yours.",
            "**Vibration.** Heavy thumping or shaking can mean a tire has gone flat. With a rear tire, that may be the only sign you get.",
            "**Feel.** If the steering suddenly feels heavy, a front tire has probably failed. A failed rear tire can make the truck slide back and forth, or fishtail, though dual tires usually prevent this.",
          ],
        },
        {
          type: "steps",
          items: [
            { title: "Hold the wheel firmly", text: "A front tire failure can twist the steering wheel right out of your hands. The only way to prevent that is a firm two-handed grip at all times." },
            { title: "Stay off the brake", text: "Braking with a failed tire can make you lose control. Unless you're about to hit something, stay off the brake until the truck has slowed down. Then brake very gently, pull off the road and stop." },
            { title: "Check all the tires", text: "Get out and look at every tire, even if the truck seems to be handling fine. When one of a pair of duals fails, looking may be the only way you'll know." },
          ],
        },
        {
          type: "check",
          question: {
            id: "em-c2",
            lesson: "emergency-maneuvers",
            q: "At highway speed, the steering suddenly feels heavy and pulls. What has most likely happened?",
            choices: ["A front tire has failed", "The trailer brakes have locked", "A rear dual tire has gone flat", "The power steering fluid is a little low"],
            answer: 0,
            why: "Heavy steering is the classic sign of a front tire failure. Hold the wheel firmly and stay off the brake until you've slowed down.",
          },
        },
        { type: "h", text: "Antilock brakes (ABS)" },
        {
          type: "p",
          text: "An **antilock braking system (ABS)** is a computerized system that keeps your wheels from locking up when you brake hard. Sensors watch each wheel's speed. When one is about to lock, an electronic control unit (ECU) cuts the brake pressure to that wheel just enough to keep it turning, giving you as much braking as possible without a lockup. It reacts far faster than any driver could. The rest of the time, your brakes work normally.",
        },
        {
          type: "table",
          head: ["Vehicle", "ABS required if built on or after"],
          rows: [
            ["Truck tractors with air brakes", "March 1, 1997"],
            ["Other air-braked vehicles (trucks, buses, trailers, converter dollies)", "March 1, 1998"],
            ["Hydraulic-braked trucks and buses with a GVWR over 10,000 lbs", "March 1, 1999"],
          ],
        },
        {
          type: "p",
          text: "Tractors, trucks and buses have a **yellow ABS malfunction lamp** on the instrument panel; trailers have a yellow lamp on the left side, at the front or rear corner. On newer vehicles the lamp comes on at startup for a bulb check, then goes out (some older systems keep it lit until you pass 5 mph). If it stays on after the bulb check, or comes on while you're driving, you may have lost ABS at one or more wheels.",
        },
        { type: "h", text: "Braking with ABS" },
        {
          type: "list",
          items: [
            "**Brake normally.** Use only the braking force you need to stop safely and stay in control.",
            "**Brake the same way** whether the ABS is on the tractor, the trailer, or both. As you slow down, watch the tractor and trailer, and back off the brakes (if it's safe) if either starts to get away from you.",
            "**One exception:** if you always drive a straight truck or combination with working ABS on *all* axles, you can brake fully in an emergency stop.",
            "**If the ABS fails, you still have your normal brakes.** Drive and brake as you always do, and get the ABS fixed as soon as possible.",
          ],
        },
        {
          type: "table",
          head: ["ABS does", "ABS doesn't"],
          rows: [
            ["Keep wheels from locking when you over-brake", "Let you drive faster, follow closer or drive less carefully"],
            ["Help you keep steering control while braking hard", "Prevent skids from spinning the drive wheels or taking a turn too fast"],
            ["Give you more control even if it's only on the tractor, the trailer or one axle", "Necessarily shorten your stopping distance"],
            ["Work on top of your normal brakes", "Add stopping power or make up for bad brakes or poor maintenance"],
          ],
        },
        {
          type: "callout",
          tone: "remember",
          text: "The best safety feature is still a safe driver. Drive so you never need your ABS, and if you ever do, it can help prevent a serious crash.",
        },
        {
          type: "callout",
          tone: "test",
          text: "Expect: steering beats stopping; no braking while turning; countersteer; go right; no brakes until about 20 mph off-road; stab braking only without ABS; downshift, pump and parking brake when hydraulics fail; escape ramps; grip the wheel and stay off the brake after a blowout; and what ABS does and doesn't do.",
        },
      ],
    },

    // ─────────────────────────────────────────────────────────────
    {
      slug: "skids",
      title: "Skids",
      minutes: 6,
      summary: "What causes skids, how drive-wheel and front-wheel skids feel, and how to steer out of them.",
      blocks: [
        {
          type: "p",
          text: "A **skid** happens when your tires lose their grip on the road. Almost every skid comes from asking the tires for more than they can give. Four things cause nearly all of them:",
        },
        {
          type: "list",
          items: [
            "**Over-braking:** braking too hard and locking the wheels. Using the speed retarder on a slippery road can do it too.",
            "**Over-steering:** turning the wheels more sharply than the vehicle can turn.",
            "**Over-accelerating:** giving the drive wheels too much power, so they spin.",
            "**Driving too fast:** most serious skids come from driving too fast for road conditions. Drivers who match their speed to conditions don't over-accelerate, and they don't have to over-brake or over-steer to make up for too much speed.",
          ],
        },
        {
          type: "callout",
          tone: "remember",
          title: "Three overs and a too",
          text: "Over-braking, over-steering, over-accelerating, and going too fast. Fix the last one and you rarely have to deal with the other three.",
        },
        { type: "h", text: "Drive-wheel skids" },
        {
          type: "p",
          text: "By far the most common skid is the **drive-wheel skid**, where the rear drive wheels lose traction from too much braking or too much acceleration.",
        },
        {
          type: "p",
          text: "**Acceleration skids** usually happen on ice or snow. The fix is easy: take your foot off the accelerator. If it's very slippery, push in the clutch too. Otherwise the engine can keep the wheels from rolling freely and getting their grip back.",
        },
        {
          type: "check",
          question: {
            id: "em-c3",
            lesson: "skids",
            q: "Pulling away from a stop on an icy road, your drive wheels start spinning and the rear end slides. What should you do first?",
            choices: ["Give it more throttle to power through", "Apply the trailer brake", "Take your foot off the accelerator", "Turn the wheel sharply away from the slide"],
            answer: 2,
            why: "An acceleration skid stops when you take away the power. If it's very slippery, push in the clutch too so the wheels can roll freely and regain traction.",
          },
        },
        {
          type: "p",
          text: "**Braking skids** happen when the drive wheels lock. Locked wheels have less traction than rolling wheels, so the rear of the truck tends to slide sideways, as if trying to catch up with the front. In a straight truck or bus, that's a spin-out. In a tractor-trailer, the trailer can push the tractor sideways and cause a sudden **jackknife**.",
        },
        { type: "h", text: "Getting out of a drive-wheel braking skid" },
        {
          type: "steps",
          items: [
            { title: "Stop braking", text: "That lets the rear wheels roll again and keeps them from sliding any farther. On ice, push in the clutch so the wheels turn freely." },
            { title: "Turn quickly", text: "As the truck starts sliding sideways, quickly steer the way you want to go: down the road." },
            { title: "Countersteer", text: "As the truck swings back on course, it tends to keep right on turning. Turn the wheel quickly back the other way, or you'll find yourself skidding in the opposite direction." },
          ],
        },
        {
          type: "p",
          text: "Staying off the brake, steering quickly, pushing in the clutch and countersteering all at once takes practice. The best place to get it is on a large driving range or a **skid pad**, not on a highway.",
        },
        { type: "h", text: "Front-wheel skids" },
        {
          type: "p",
          text: "In a **front-wheel skid**, the front end keeps going straight no matter how much you turn the wheel. On a very slippery surface, you may not be able to steer around a curve or make a turn at all.",
        },
        {
          type: "p",
          text: "Most front-wheel skids come from driving too fast for conditions. Other causes are not enough tread on the front tires, and cargo loaded so there's not enough weight on the front axle. The only way to stop a front-wheel skid is to let the truck slow down. Stop turning and braking so hard, and slow down as quickly as you can without skidding. Once the front tires are rolling at a speed they can handle, they'll grip and steer again.",
        },
        {
          type: "table",
          head: ["Skid", "What you'll notice", "Main causes", "What to do"],
          rows: [
            ["Drive-wheel (acceleration)", "Wheels spin, rear end slips, usually on ice or snow", "Too much power", "Foot off the accelerator; clutch in if very slippery"],
            ["Drive-wheel (braking)", "Rear slides sideways; a trailer can jackknife", "Locked drive wheels", "Stop braking, turn quickly, countersteer"],
            ["Front-wheel", "Truck keeps going straight even though you're steering", "Too fast, worn front tires, too little weight on the front axle", "Slow down; stop turning and braking so hard"],
          ],
        },
        {
          type: "check",
          question: {
            id: "em-c4",
            lesson: "skids",
            q: "Coming into a snowy curve, you turn the wheel but the truck keeps plowing straight ahead. What should you do?",
            choices: [
              "Turn the wheel even farther into the curve",
              "Brake as hard as you can",
              "Accelerate to pull the front end around",
              "Ease off on the turning and braking and let the truck slow down",
            ],
            answer: 3,
            why: "That's a front-wheel skid. The only fix is to slow down. Turning harder or braking harder just asks even more of front tires that have already lost their grip.",
          },
        },
        {
          type: "callout",
          tone: "tip",
          title: "Skids you never have",
          text: "Most skids are prevented long before they start: match your speed to the road, be smooth on the pedals and the wheel, turn the retarder off on slick roads, keep good tread on your steering tires, and make sure your load puts enough weight on the front axle.",
        },
        {
          type: "callout",
          tone: "test",
          text: "Know the four causes, that drive-wheel skids are the most common, that driving too fast causes most serious skids, the three-step fix for a braking skid (stop braking, turn quickly, countersteer), and that the only cure for a front-wheel skid is to slow down.",
        },
      ],
    },

    // ─────────────────────────────────────────────────────────────
    {
      slug: "crashes-and-fires",
      title: "Crashes & Fires",
      minutes: 7,
      summary: "Protecting a crash scene, helping the injured, and preventing and fighting truck fires.",
      blocks: [
        {
          type: "p",
          text: "If you're in a crash and you aren't badly hurt, your first job is to keep things from getting worse. At any crash scene, there are three basic steps: **protect the area, notify the authorities, and care for the injured.**",
        },
        {
          type: "steps",
          items: [
            { title: "Protect the area", text: "Keep a second crash from happening in the same spot. If your truck was in the crash, try to get it to the side of the road; that helps prevent another crash and lets traffic move. If you're stopping to help, park away from the crash, because the space right around it is needed for emergency vehicles. Turn on your four-way flashers, and set out your reflective warning triangles (within 10 minutes of stopping) where other drivers will see them in time to avoid the scene." },
            { title: "Notify the authorities", text: "If you have a cell phone or CB, call for help before you get out of the cab. If not, wait until the scene is protected, then call or send someone to call the police. Figure out exactly where you are so you can give the location." },
            { title: "Care for the injured", text: "If a qualified person is already helping, stay out of the way unless they ask for your help. Otherwise, do the best you can." },
          ],
        },
        {
          type: "p",
          text: "When you're helping someone who's hurt:",
        },
        {
          type: "list",
          items: [
            "**Don't move a badly injured person** unless there's danger from fire or passing traffic. Moving them can make injuries worse.",
            "**Stop heavy bleeding** by pressing directly on the wound.",
            "**Keep the injured person warm.**",
          ],
        },
        {
          type: "check",
          question: {
            id: "em-c5",
            lesson: "crashes-and-fires",
            q: "You come upon a fresh crash and stop to help. Where should you park?",
            choices: [
              "Right beside the wrecked vehicles so you can shield them",
              "Away from the crash, leaving room for emergency vehicles",
              "In the nearest travel lane to block traffic",
              "Anywhere, as long as your headlights point at the scene",
            ],
            answer: 1,
            why: "Emergency vehicles need the space right around a crash. Park away from it, turn on your flashers, and set out triangles to warn traffic.",
          },
        },
        { type: "h", text: "What causes truck fires" },
        {
          type: "table",
          head: ["Source", "Common causes"],
          rows: [
            ["After a crash", "Spilled fuel; using flares the wrong way"],
            ["Tires", "Underinflated tires; dual tires that touch each other"],
            ["Electrical system", "Short circuits from damaged insulation; loose connections"],
            ["Fuel", "Driver smoking; improper fueling; loose fuel connections"],
            ["Cargo", "Flammable cargo; cargo that's improperly sealed or loaded; poor ventilation"],
          ],
        },
        { type: "h", text: "Preventing fires" },
        {
          type: "list",
          items: [
            "**Pre-trip:** inspect the electrical, fuel and exhaust systems, tires and cargo. Make sure your fire extinguisher is charged.",
            "**En route:** whenever you stop, check the tires, wheels and truck body for signs of heat.",
            "**Follow safe procedures** for fueling, braking, handling flares, and anything else that can start a fire.",
            "**Monitor** your gauges for signs of overheating, and use your mirrors to watch for smoke from the tires or the truck.",
            "**Use normal caution** with anything flammable.",
          ],
        },
        { type: "h", text: "Fighting a fire" },
        {
          type: "p",
          text: "Fires have been made worse by drivers who didn't know what to do. Read the instructions on your extinguisher now, not when something's burning.",
        },
        {
          type: "steps",
          items: [
            { title: "Pull off the road", text: "Stop in an open area, away from buildings, trees, brush, other vehicles, or anything else that could catch fire. Never pull into a service station, where the fuel can turn a truck fire into a disaster." },
            { title: "Call for help", text: "Call 911 and tell them what's burning and exactly where you are." },
            { title: "Keep it from spreading", text: "Engine fire: shut off the engine as soon as you can, and don't open the hood if you can avoid it. Opening it feeds the fire air. Spray the extinguisher through the louvers or radiator, or from under the truck. Cargo fire in a van or box trailer: keep the doors shut, especially if you're hauling hazardous materials. Opening them gives the fire oxygen and can make it burn very fast." },
            { title: "Use the right extinguisher", text: "Match the extinguisher to what's burning (see below)." },
            { title: "Put it out", text: "Stay as far from the fire as you can. Stand upwind, so the wind carries the extinguisher to the fire instead of the flames to you. Aim at the base or source of the fire, not up into the flames. Keep going until whatever was burning has cooled. No smoke or flame doesn't mean the fire can't start again." },
          ],
        },
        { type: "h", text: "Extinguisher classes" },
        {
          type: "table",
          head: ["Class", "What's burning", "Examples"],
          rows: [
            ["A", "Ordinary combustibles", "Wood, paper, cloth"],
            ["B", "Flammable liquids", "Gasoline, diesel, oil, grease"],
            ["C", "Electrical", "Wiring and other electrical equipment"],
          ],
        },
        {
          type: "p",
          text: "A **B:C** extinguisher is made for electrical fires and burning liquids. An **A:B:C** extinguisher works on those plus burning wood, paper and cloth. Water is fine on wood, paper or cloth, but **never use water on an electrical fire** (you could get shocked) **or a gasoline fire** (it just spreads the flames). A burning tire is the exception you *do* hit with water: it has to be cooled, and that can take a lot of water.",
        },
        {
          type: "check",
          question: {
            id: "em-c6",
            lesson: "crashes-and-fires",
            q: "Smoke is pouring from a wiring harness under your dash. Which of these would be dangerous to use on it?",
            choices: ["A B:C extinguisher", "An A:B:C extinguisher", "A bucket of water"],
            answer: 2,
            why: "Water conducts electricity, so using it on an electrical fire can shock you. B:C and A:B:C extinguishers are made for electrical fires.",
          },
        },
        {
          type: "callout",
          tone: "warning",
          title: "Know when to back off",
          text: "Before you fight a cargo fire, check your shipping papers for hazardous materials. If you aren't sure what to use, especially on hazmat, wait for the firefighters. Only try to put out a fire if you know what you're doing and it's safe. The truck and the load can be replaced. You can't.",
        },
        {
          type: "callout",
          tone: "test",
          text: "Know the three crash-scene steps in order (protect, notify, care), not moving the badly injured unless there's danger, direct pressure for bleeding, pulling over away from anything flammable (never a service station), keeping the hood and cargo doors shut, B:C vs. A:B:C, no water on electrical or gasoline fires, and aiming at the base from upwind.",
        },
      ],
    },
  ],

  questions: [
    // Emergency maneuvers
    {
      id: "em-1",
      lesson: "emergency-maneuvers",
      q: "A car stops suddenly in front of you and you don't have room to stop. Why is steering around it often the better choice?",
      choices: [
        "Steering puts less wear on the brakes",
        "You can almost always turn to miss an obstacle faster than you can stop",
        "Hard braking is illegal in a commercial vehicle",
        "Large trucks are less likely to roll over when swerving than when braking",
      ],
      answer: 1,
      why: "A quick turn usually takes less distance than a stop. The exception is top-heavy vehicles and multiple-trailer rigs, which can flip in a hard swerve.",
    },
    {
      id: "em-2",
      lesson: "emergency-maneuvers",
      q: "When making a quick emergency turn to avoid a crash, you should:",
      choices: [
        "Brake hard while you turn so you slow down faster",
        "Turn as sharply as the wheel allows",
        "Avoid braking while you're turning",
        "Take one hand off the wheel to signal",
      ],
      answer: 2,
      why: "It's easy to lock the wheels while turning, which can send you into a skid. Turn only as much as you need to, with both hands on the wheel, and stay off the brake during the turn.",
    },
    {
      id: "em-3",
      lesson: "emergency-maneuvers",
      q: "You have to drive onto the shoulder to avoid a crash. What should you do with the brakes?",
      choices: [
        "Brake hard as soon as you leave the pavement",
        "Pump the brakes rapidly the whole way",
        "Use only the trailer hand valve",
        "Avoid braking until you've slowed to about 20 mph, then brake gently",
      ],
      answer: 3,
      why: "Braking hard on a loose shoulder can throw you into a skid. Let speed come down to about 20 mph first, keep one set of wheels on the pavement if you can, then brake very gently.",
    },
    {
      id: "em-4",
      lesson: "emergency-maneuvers",
      q: "What is controlled braking?",
      choices: [
        "Applying the brakes as hard as you can without locking the wheels",
        "Pressing the brakes all the way and releasing when the wheels lock",
        "Using only the engine brake to stop",
        "Braking lightly and steadily over a long distance",
      ],
      answer: 0,
      why: "In controlled braking you brake hard but just short of lockup, keeping steering movements small. If the wheels lock or you need a bigger steering correction, release and reapply.",
    },
    {
      id: "em-5",
      lesson: "emergency-maneuvers",
      q: "Stab braking should be used only:",
      choices: [
        "On vehicles with antilock brakes",
        "On vehicles without antilock brakes",
        "On dry pavement",
        "When pulling double trailers",
      ],
      answer: 1,
      why: "Stab braking (brake fully, release when the wheels lock, reapply when they roll) is for vehicles without ABS. With ABS, the system already prevents lockup, so you brake normally.",
    },
    {
      id: "em-6",
      lesson: "emergency-maneuvers",
      q: "Your hydraulic brake pedal suddenly goes to the floor. Which response is correct?",
      choices: [
        "Shift into neutral and coast to a stop",
        "Shut off the engine to slow the truck",
        "Downshift and pump the brake pedal",
        "Swerve back and forth to scrub off speed",
      ],
      answer: 2,
      why: "A lower gear slows you, and pumping can rebuild enough pressure to stop. You can also use the parking brake (holding the release so the wheels don't lock) and look for an escape route.",
    },
    {
      id: "em-7",
      lesson: "emergency-maneuvers",
      q: "Your brakes fail on a long downgrade and a sign shows an escape ramp ahead. What should you do?",
      choices: [
        "Use the escape ramp",
        "Skip the ramp and try to make it to the bottom",
        "Use the ramp only if you can't get the truck below 60 mph",
        "Pull onto the shoulder and drag the trailer against the guardrail",
      ],
      answer: 0,
      why: "Escape ramps are built to stop runaway trucks safely. If you lose your brakes on a downgrade and a ramp is there, use it. Waiting only lets the truck go faster.",
    },
    {
      id: "em-8",
      lesson: "emergency-maneuvers",
      q: "A front tire blows out at highway speed. What should you do?",
      choices: [
        "Brake hard right away to stop as fast as possible",
        "Hold the wheel firmly and stay off the brake until you've slowed",
        "Steer sharply onto the shoulder",
        "Speed up slightly to keep the truck stable",
      ],
      answer: 1,
      why: "A front blowout can twist the wheel out of your hands, and braking can make you lose control. Grip the wheel, let the truck slow, then brake gently and pull off.",
    },
    {
      id: "em-9",
      lesson: "emergency-maneuvers",
      q: "ABS is required on truck tractors with air brakes built on or after:",
      choices: ["March 1, 1999", "March 1, 1998", "March 1, 1995", "March 1, 1997"],
      answer: 3,
      why: "Air-braked tractors built on or after March 1, 1997 must have ABS. Other air-braked vehicles, including trailers and dollies, followed on March 1, 1998.",
    },
    {
      id: "em-10",
      lesson: "emergency-maneuvers",
      q: "The yellow ABS lamp on your trailer stays on after the startup bulb check. What does it mean?",
      choices: [
        "The trailer has no brakes at all and can't be moved",
        "The ABS is working and ready",
        "ABS may not be working at one or more wheels, but your normal brakes still work",
        "You must use stab braking until it's fixed",
      ],
      answer: 2,
      why: "A lamp that stays on means you may have lost ABS at one or more wheels. You still have normal braking; drive and brake as usual and get the ABS serviced soon.",
    },
    {
      id: "em-11",
      lesson: "emergency-maneuvers",
      q: "Which statement about antilock brakes is true?",
      choices: [
        "ABS lets you safely follow more closely",
        "ABS always shortens your stopping distance",
        "ABS prevents skids caused by spinning the drive wheels",
        "ABS helps you keep steering control when you brake hard",
      ],
      answer: 3,
      why: "ABS keeps wheels from locking, so you can steer while braking hard. It doesn't necessarily shorten stopping distance, doesn't prevent power or turning skids, and is no excuse for following closer.",
    },

    // Skids
    {
      id: "em-12",
      lesson: "skids",
      q: "Most serious skids are caused by:",
      choices: [
        "Worn brake linings",
        "Driving too fast for road conditions",
        "Underinflated trailer tires",
        "Using the clutch on ice",
      ],
      answer: 1,
      why: "Drivers who match their speed to conditions rarely have to over-brake or over-steer. Too much speed is behind most serious skids.",
    },
    {
      id: "em-13",
      lesson: "skids",
      q: "What is the most common type of skid?",
      choices: [
        "A drive-wheel skid, where the rear wheels lose traction",
        "A front-wheel skid",
        "A trailer-only skid",
        "A skid caused by a tire blowout",
      ],
      answer: 0,
      why: "By far the most common skid is when the rear drive wheels lose traction from too much braking or acceleration.",
    },
    {
      id: "em-14",
      lesson: "skids",
      q: "What does over-steering mean?",
      choices: [
        "Steering with one hand",
        "Holding the wheel too tightly",
        "Turning the wheels more sharply than the vehicle can turn",
        "Correcting your lane position too often",
      ],
      answer: 2,
      why: "Over-steering asks the tires to turn harder than they can grip, which can start a skid. It's one of the four skid causes, along with over-braking, over-accelerating and driving too fast.",
    },
    {
      id: "em-15",
      lesson: "skids",
      q: "Your drive wheels lock under hard braking and the rear of the tractor starts sliding sideways. What's the first thing to do?",
      choices: ["Brake harder", "Downshift", "Turn the wheel away from the slide", "Stop braking"],
      answer: 3,
      why: "Releasing the brakes lets the rear wheels roll and regain traction. Then turn quickly the way you want to go and be ready to countersteer.",
    },
    {
      id: "em-16",
      lesson: "skids",
      q: "While recovering from a skid, why do you need to countersteer as the truck comes back on course?",
      choices: [
        "To keep the truck from continuing to turn and skidding the other way",
        "To keep the trailer brakes from locking",
        "To shift weight onto the drive axle",
        "To keep the engine from stalling",
      ],
      answer: 0,
      why: "As the truck straightens out, it tends to keep right on turning. Unless you quickly turn the wheel back the other way, you'll skid in the opposite direction.",
    },
    {
      id: "em-17",
      lesson: "skids",
      q: "Which of these can cause a front-wheel skid?",
      choices: [
        "Too much weight on the front axle",
        "Using the clutch on ice",
        "Too little weight on the front axle",
        "New tires on the drive axle",
      ],
      answer: 2,
      why: "Front-wheel skids come mostly from driving too fast for conditions, but also from worn front tires and cargo loaded so there isn't enough weight on the front axle.",
    },
    {
      id: "em-18",
      lesson: "skids",
      q: "In a tractor-trailer, a drive-wheel braking skid can lead to:",
      choices: [
        "A front-wheel skid",
        "A jackknife",
        "Hydroplaning",
        "Brake fade",
      ],
      answer: 1,
      why: "When the tractor's drive wheels lock and slide, the trailer can push the tractor sideways, causing a sudden jackknife.",
    },

    // Crashes & fires
    {
      id: "em-19",
      lesson: "crashes-and-fires",
      q: "You're in a crash and aren't hurt. What should you do first?",
      choices: [
        "Take photos of the damage for your company",
        "Check the other driver's license and insurance",
        "Protect the area so another crash doesn't happen",
        "Start moving the injured away from the vehicles",
      ],
      answer: 2,
      why: "The first step is keeping a second crash from happening: get your truck off the road if you can, turn on flashers, and set out triangles. Then notify the authorities and care for the injured.",
    },
    {
      id: "em-20",
      lesson: "crashes-and-fires",
      q: "When should you move a badly injured person at a crash scene?",
      choices: [
        "Only if there's danger from fire or passing traffic",
        "Always, so they can lie flat",
        "Whenever they ask to be moved",
        "After you've called 911",
      ],
      answer: 0,
      why: "Moving a badly hurt person can make injuries worse. Do it only when staying put is more dangerous, such as from fire or traffic.",
    },
    {
      id: "em-21",
      lesson: "crashes-and-fires",
      q: "What's the right way to stop heavy bleeding?",
      choices: [
        "Pour water over the wound",
        "Raise the person's feet",
        "Wait for paramedics before touching the wound",
        "Press directly on the wound",
      ],
      answer: 3,
      why: "Direct pressure on the wound is the basic way to stop heavy bleeding. Also keep the injured person warm.",
    },
    {
      id: "em-22",
      lesson: "crashes-and-fires",
      q: "You see smoke from under your truck and need to pull over. Where should you stop?",
      choices: [
        "At the nearest truck stop fuel island",
        "In an open area away from buildings, trees, brush and other vehicles",
        "Under an overpass for shelter",
        "Next to a building so firefighters can find you",
      ],
      answer: 1,
      why: "Stop where the fire can't spread to anything else. Never pull into a service station.",
    },
    {
      id: "em-23",
      lesson: "crashes-and-fires",
      q: "You have an engine fire. What should you do?",
      choices: [
        "Turn off the engine and avoid opening the hood if you can",
        "Open the hood wide so you can reach the fire",
        "Keep the engine running so the fan blows the fire out",
        "Pour water on the engine",
      ],
      answer: 0,
      why: "Opening the hood feeds the fire air. Shut the engine off and spray the extinguisher through the louvers or radiator, or from under the truck.",
    },
    {
      id: "em-24",
      lesson: "crashes-and-fires",
      q: "There's a fire in the cargo of your box trailer. What should you do with the trailer doors?",
      choices: [
        "Open them so the smoke can escape",
        "Open them so you can see what's burning",
        "Open one door only, standing behind it",
        "Keep them shut",
      ],
      answer: 3,
      why: "Opening the doors gives the fire oxygen and can make it burn very fast, especially with hazardous materials. Keep them closed and call for help.",
    },
    {
      id: "em-25",
      lesson: "crashes-and-fires",
      q: "A B:C fire extinguisher is designed for:",
      choices: [
        "Wood, paper and cloth only",
        "Electrical fires and burning liquids",
        "Burning metals",
        "Every kind of fire",
      ],
      answer: 1,
      why: "B covers flammable liquids and C covers electrical fires. An A:B:C extinguisher also handles wood, paper and cloth.",
    },
    {
      id: "em-26",
      lesson: "crashes-and-fires",
      q: "When you use a fire extinguisher, you should:",
      choices: [
        "Stand downwind and aim at the top of the flames",
        "Get as close as possible and aim at the smoke",
        "Stand upwind and aim at the base of the fire",
        "Stop as soon as you can't see flames",
      ],
      answer: 2,
      why: "Standing upwind lets the wind carry the extinguisher to the fire instead of the flames to you. Aim at the base or source, and keep going until it's cooled, because a fire can restart.",
    },
  ],

  cards: [
    { front: "Steer or stop in an emergency?", back: "Steering is usually faster: you can almost always turn to miss something quicker than you can stop." },
    { front: "Countersteer", back: "Turning the wheel back the other way once you're past an obstacle (or as a skid straightens out)." },
    { front: "Leaving the road: when to brake", back: "Not until you're down to about 20 mph, then very gently. Keep one set of wheels on the pavement if you can." },
    { front: "Controlled braking", back: "Brake as hard as you can without locking the wheels, with small steering movements." },
    { front: "Stab braking", back: "Brake fully, release when the wheels lock, reapply when they roll. Only on vehicles without ABS." },
    { front: "Hydraulic brakes fail", back: "Downshift, pump the brakes, use the parking brake (holding the release), and find an escape route." },
    { front: "Tire blowout: what to do", back: "Hold the wheel firmly and stay off the brake until you've slowed; then brake gently and pull off." },
    { front: "ABS required dates (air brakes)", back: "Tractors built on or after March 1, 1997; other air-braked vehicles, including trailers and dollies, on or after March 1, 1998." },
    { front: "If your ABS fails", back: "You still have normal brakes. Brake as usual and get it serviced soon." },
    { front: "Four causes of skids", back: "Over-braking, over-steering, over-accelerating, and driving too fast." },
    { front: "Drive-wheel braking skid: the fix", back: "Stop braking, turn quickly the way you want to go, and countersteer." },
    { front: "Front-wheel skid: the fix", back: "Slow down. Stop turning and braking so hard." },
    { front: "Three steps at a crash scene", back: "Protect the area, notify the authorities, care for the injured." },
    { front: "B:C vs. A:B:C extinguisher", back: "B:C: electrical fires and burning liquids. A:B:C: those plus wood, paper and cloth." },
    { front: "How to aim a fire extinguisher", back: "Stand upwind and aim at the base of the fire, not the flames." },
  ],
};

export default mod;

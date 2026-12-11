import type { Module } from "../types";

const mod: Module = {
  slug: "tough-conditions",
  title: "Night, Weather & Mountains",
  short: "Conditions",
  blurb:
    "Darkness, ice, heat, fog, long downgrades and railroad crossings: how each one changes the way a truck sees, grips, stops and gets across.",
  exam: "general",
  lessons: [
    // ─────────────────────────────────────────────────────────────
    {
      slug: "night-driving",
      title: "Night Driving",
      minutes: 6,
      summary: "Why the dark is riskier, how far your headlights really reach, and how to see and be seen.",
      blocks: [
        {
          type: "p",
          text: "The road is the same at night. You aren't. Your eyes, the other drivers and even your truck all work worse in the dark, so the same trip carries more risk. Most of night driving comes down to three jobs: see as well as you can, make sure others see you, and stay awake.",
        },
        { type: "h", text: "Why night driving is riskier" },
        {
          type: "list",
          items: [
            "**Vision.** People can't see as sharply in dim light, and your eyes need time to adjust when you go from bright light to dark.",
            "**Glare.** Bright lights can blind you for a moment, and it takes time to recover. Older drivers are bothered by glare even more.",
            "**Fatigue.** Your body expects to sleep at night, so you're less alert. So are many of the drivers around you.",
            "**Impaired drivers.** More drunk and drugged drivers are out at night. Be extra alert around bar closing times, and watch for drivers who weave, can't hold a steady speed, or stop for no reason.",
            "**Poor lighting.** On most roads your headlights are your only light. Pedestrians, joggers, cyclists and animals are hard to see. In town, signals and hazards can get lost against a busy background of signs, shop windows and other lights.",
          ],
        },
        { type: "h", text: "How far your headlights reach" },
        {
          type: "p",
          text: "With low beams you can see ahead about **250 feet**. With high beams, about **350 to 500 feet**. Now compare that with stopping. A truck going 55 mph on dry pavement needs about 419 feet to stop, and more than 450 feet with air brake lag.",
        },
        {
          type: "numbers",
          items: [
            { value: "250 ft", label: "How far low beams let you see" },
            { value: "350–500 ft", label: "How far high beams let you see" },
            { value: "500 ft", label: "Dim your high beams within this distance" },
          ],
        },
        {
          type: "p",
          text: "That gap is the core problem of night driving. If a hazard shows up at the edge of your low beams and you need 400-plus feet to stop, you're going to hit it. So slow down until your stopping distance fits inside your sight distance. You should always be able to stop within the distance your lights show you.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Don't outdrive your headlights",
          text: "Going faster than you can stop within your headlight range is called overdriving your headlights. By the time something appears in your lights, there's no room left to stop. Slow down, especially on dark roads with low beams.",
        },
        {
          type: "check",
          question: {
            id: "tc-c1",
            lesson: "night-driving",
            q: "You're on an unlit road with your low beams on. About how far ahead can you see?",
            choices: ["100 feet", "250 feet", "500 feet", "1,000 feet"],
            answer: 1,
            why: "Low beams light up about 250 feet of road; high beams about 350 to 500 feet. That's less than a loaded truck needs to stop from highway speed, which is why you slow down at night.",
          },
        },
        { type: "h", text: "Clean, working lights and glass" },
        {
          type: "p",
          text: "Your lights do two jobs: they let you see, and they let others see you. **Dirty headlights may give only half the light they should.** Headlights that are out of adjustment won't light the road properly and can blind other drivers, so have a qualified person adjust them.",
        },
        {
          type: "p",
          text: "Other drivers judge your size, position and plans by your lights. These must all be clean and working:",
        },
        {
          type: "list",
          items: [
            "Reflectors",
            "Marker lights and clearance lights",
            "Taillights and identification lights",
            "Turn signals and brake lights (even more important at night, because they're how other drivers learn what you're about to do)",
          ],
        },
        {
          type: "p",
          text: "Clean glass matters more at night than in daylight. Bright lights turn dirt on your windshield or mirrors into glare of its own. You've probably driven toward a low sun and found you could barely see through a windshield that looked fine at noon. Night headlights do the same thing. Clean the windshield inside and out, and keep your mirrors clean.",
        },
        { type: "h", text: "Before you go" },
        {
          type: "list",
          items: [
            "Get rested before you drive.",
            "Have your eyes checked by an eye doctor every year or two.",
            "Never wear sunglasses at night.",
            "Do a full pre-trip inspection, paying special attention to lights and reflectors. Clean the ones you can reach.",
          ],
        },
        { type: "h", text: "Using your lights on the road" },
        {
          type: "list",
          items: [
            "**Use high beams when it's safe and legal.** Some drivers leave their low beams on all the time, which seriously cuts how far they can see.",
            "**Dim within 500 feet of an oncoming vehicle.** Your high beams can blind the driver coming toward you.",
            "**Dim when following within 500 feet.** High beams shining into the mirrors of the vehicle ahead blind that driver too.",
            "**Don't look into oncoming lights.** Look toward the right side of the road and watch the edge until the vehicle passes.",
            "**Don't fight glare with glare.** Flashing your own high beams back at a driver just makes it harder for both of you to see and raises the odds of a crash.",
            "**Keep the cab dark.** Turn off the interior light and dim the instrument lights as low as you can while still reading the gauges. A bright cab makes it harder to see outside.",
          ],
        },
        {
          type: "callout",
          tone: "remember",
          title: "500 feet, both ways",
          text: "Dim for a vehicle coming toward you within 500 feet, and for a vehicle you're following within 500 feet. Same number both times.",
        },
        {
          type: "check",
          question: {
            id: "tc-c2",
            lesson: "night-driving",
            q: "An oncoming driver keeps their high beams on and the glare is blinding you. What should you do?",
            choices: [
              "Flash your high beams until they dim theirs",
              "Watch their headlights so you can track where they are",
              "Look toward the right side of the road until they pass",
              "Turn on your dome light to help your eyes adjust",
            ],
            answer: 2,
            why: "Looking toward the right edge keeps you in your lane without staring into the glare. Flashing your own high beams only blinds the other driver too, and a lit cab makes it harder to see out.",
          },
        },
        { type: "h", text: "If you get sleepy" },
        {
          type: "p",
          text: "Stop at the nearest safe place. People often don't realize how close they are to falling asleep, even when their eyelids are drooping. Night is when your body most wants to sleep, so this is when the danger is greatest. The Fatigue & Health lesson goes deeper.",
        },
        {
          type: "callout",
          tone: "test",
          text: "Know the headlight distances (about 250 feet on low beams, 350 to 500 on high), dimming within 500 feet of oncoming traffic *and* when following, looking to the right side of the road to avoid glare, keeping the cab dark, and driving slowly enough to stop within the range of your lights.",
        },
      ],
    },

    // ─────────────────────────────────────────────────────────────
    {
      slug: "winter-and-hot-weather",
      title: "Winter, Heat & Fog",
      minutes: 10,
      summary: "Getting the truck ready for cold, driving on slick roads, hydroplaning, wet brakes, hot-weather checks and fog.",
      blocks: [
        {
          type: "p",
          text: "Cold makes roads slick. Rain makes tires float. Heat cooks tires and engines. Fog takes away your eyes. Each one needs its own checks and its own driving habits.",
        },
        { type: "h", text: "Winter pre-trip" },
        {
          type: "p",
          text: "In cold weather, do your normal inspection with extra care, and add these checks:",
        },
        {
          type: "table",
          head: ["Check", "What you're looking for", "Why"],
          rows: [
            ["Coolant and antifreeze", "Cooling system full, with enough antifreeze to protect against freezing (a coolant tester will tell you)", "So the coolant doesn't freeze"],
            ["Defroster and heater", "Both work, and you know how to run them. Check mirror, battery box and fuel tank heaters if you have them", "You can't drive safely if you can't see"],
            ["Wipers and washer", "Blades in good shape and pressing hard enough to wipe clean; washer works; reservoir full of fluid with antifreeze", "Weak blades won't sweep off snow, and plain washer fluid freezes"],
            ["Tires", "Enough tread: at least 4/32 inch in every major groove on steering tires, 2/32 inch on the rest. More is better", "Drive tires push you through snow; steering tires need grip to steer"],
            ["Tire chains", "The right number of chains, sized to fit your drive tires, plus extra cross-links. No broken hooks, worn or broken cross-links, or bent or broken side chains", "Some roads can't be driven without chains, even to reach a safe place"],
            ["Lights and reflectors", "Clean and working. Recheck them often during bad weather", "Snow and road spray cover them fast"],
            ["Windows and mirrors", "Clear of ice and snow before you start. Use a scraper, snow brush and the defroster", "You need your full view"],
            ["Handholds, steps, deck plates", "Free of ice and snow", "So you don't slip climbing in or moving around the truck"],
            ["Radiator shutters and winterfront", "Shutters free of ice; winterfront not closed too tightly", "Otherwise the engine can overheat and stop"],
            ["Exhaust system", "No loose parts, and no sounds or signs of leaks", "A leak can let carbon monoxide into a closed-up cab"],
          ],
        },
        {
          type: "callout",
          tone: "warning",
          title: "Carbon monoxide",
          text: "Exhaust leaks are most dangerous in winter, when the windows are rolled up. Carbon monoxide is a poisonous gas you can't see or smell. It makes you sleepy first, and enough of it can kill you.",
        },
        {
          type: "callout",
          tone: "tip",
          title: "Learn chains in the yard",
          text: "Practice putting your chains on before you need them: in a dry yard in daylight, not on a dark, icy shoulder with traffic going by.",
        },
        { type: "h", text: "Driving on slippery roads" },
        {
          type: "p",
          text: "On a slippery road it takes longer to stop and it's harder to turn without skidding. Wet roads can double your stopping distance. So you drive slower to be able to stop in the same distance you would on a dry road:",
        },
        {
          type: "numbers",
          items: [
            { value: "⅓ slower", label: "Wet road: about 55 down to 35 mph" },
            { value: "½ or more", label: "Packed snow" },
            { value: "Crawl", label: "Ice: slow way down and get off the road as soon as you safely can" },
          ],
        },
        {
          type: "list",
          items: [
            "**Start gently and slowly.** Get the feel of the road before you build up speed.",
            "**Turn as gently as you can,** and don't brake any harder than you need to.",
            "**Turn off the engine brake or speed retarder.** On a slick road it can make your drive wheels skid.",
            "**Keep a steady speed.** Look far enough ahead that you don't have to keep speeding up and slowing down. Don't pass unless you have to.",
            "**Take curves slower,** and don't brake while you're in them.",
            "**Leave more room.** Keep a longer following distance, don't drive alongside other vehicles, and give snowplows and salt and sand trucks plenty of space.",
            "**If it's very slippery, don't drive at all.** Stop at the first safe place.",
          ],
        },
        { type: "h", text: "Where the slick spots hide" },
        {
          type: "list",
          items: [
            "**Shaded areas** stay icy long after the sunny parts of the road have melted.",
            "**Bridges** freeze before the road does. Be extra careful when it's near 32°F.",
            "**Melting ice.** Slight melting makes ice wet, and wet ice is much more slippery than dry ice. When the temperature rises to the point where ice starts to melt, slow down even more.",
            "**Black ice** is a thin layer clear enough that you can see the road through it, so the road just looks wet. Any time it's below freezing and the road looks wet, watch out for black ice.",
            "**Vehicle icing.** Open the window and feel the front of your mirror, mirror support or antenna. If there's ice on them, the road is probably starting to ice up too.",
            "**The first minutes of rain.** New rain mixes with oil left on the road and makes it very slippery. If the rain keeps up, it washes the oil away.",
          ],
        },
        {
          type: "check",
          question: {
            id: "tc-c3",
            lesson: "winter-and-hot-weather",
            q: "It's 26°F and the road ahead looks wet and shiny. What should you suspect?",
            choices: ["Bleeding tar", "Black ice", "Plain rainwater", "Fresh oil from the first minutes of rain"],
            answer: 1,
            why: "Black ice is clear enough to see the road through, so it just looks wet. Below freezing, a wet-looking road should be treated as ice.",
          },
        },
        { type: "h", text: "Hydroplaning" },
        {
          type: "p",
          text: "When water or slush collects on the road, your tires can ride up on top of it, like water skis, and lose contact with the pavement. That's **hydroplaning**. You may not be able to steer or brake. It doesn't take much water, and it can happen at speeds as low as **30 mph** when there's a lot of it. It's more likely when tire pressure is low or tread is worn, because tread grooves carry water away and shallow grooves can't keep up.",
        },
        {
          type: "steps",
          items: [
            { title: "Ease off the accelerator", text: "Let the truck start slowing on its own." },
            { title: "Push in the clutch", text: "This lets the wheels turn freely so they can regain contact with the road. If the drive wheels start to skid, the clutch lets them roll again." },
            { title: "Don't brake", text: "Braking while hydroplaning can lock the wheels and throw you into a skid. Wait until the tires grip again." },
          ],
        },
        {
          type: "p",
          text: "Watch for signs of standing water before you're in it: clear reflections on the road, splashes from other vehicles' tires, and raindrops hitting the road surface.",
        },
        { type: "h", text: "Wet brakes" },
        {
          type: "p",
          text: "Heavy rain or deep standing water can soak your brakes. Wet brakes may be weak, apply unevenly, or grab. That can mean little braking power, locked wheels, pulling to one side, or a jackknife if you're pulling a trailer. Avoid deep puddles and flowing water when you can. When you can't:",
        },
        {
          type: "steps",
          items: [
            { title: "Slow down and pick a low gear", text: "Do it before you reach the water." },
            { title: "Brake gently as you go through", text: "Light pressure keeps the linings against the drums or discs so mud, sand and water can't get in. Raise the engine rpm and cross while holding that light pressure." },
            { title: "Dry them out", text: "Once you're out of the water, keep light pressure on the brakes for a short distance. The friction heats them up and dries them." },
            { title: "Make a test stop", text: "When it's safe, check that no one is behind you and test the brakes. If they still aren't right, dry them some more." },
          ],
        },
        {
          type: "callout",
          tone: "warning",
          text: "Don't press hard on the brake and the accelerator at the same time. You can overheat the brake drums and linings.",
        },
        { type: "h", text: "Hot weather" },
        {
          type: "list",
          items: [
            "**Tires.** Check mounting and air pressure. In very hot weather, inspect your tires every **2 hours or 100 miles**. Air pressure rises as tires heat up, and that's normal, so don't let air out. If you do, the pressure will be too low once they cool. If a tire is too hot to touch, stay stopped until it cools, or it may blow out or catch fire.",
            "**Engine oil** keeps the engine cool as well as lubricated. Make sure you have enough, and if you have an oil temperature gauge, make sure it stays in the normal range.",
            "**Coolant.** Start with enough water and antifreeze (antifreeze helps in heat as well as cold). Glance at the coolant temperature gauge as you drive. If it goes above the safe range, something may be wrong that could lead to engine failure or even fire. Stop as soon as you safely can and find out why.",
            "**Belts.** Learn how to check V-belt tightness by pressing on the belts. A loose belt won't turn the water pump or fan properly, and the engine overheats. Look for cracks and wear too.",
            "**Hoses.** A coolant hose that breaks while you're driving can lead to engine failure and even fire.",
          ],
        },
        {
          type: "callout",
          tone: "warning",
          title: "Never open a hot radiator cap",
          text: "Don't remove the radiator cap or any part of the pressurized cooling system until it cools. Steam and boiling water can spray out under pressure and cause severe burns. If you can touch the cap with your bare hand, it's probably cool enough to open. Some trucks have a see-through overflow or recovery container you can check while hot. If that container isn't part of the pressurized system, its cap can come off safely.",
        },
        {
          type: "p",
          text: "To add coolant to a system without a recovery tank: shut the engine off and let it cool, protect your hands with gloves or a thick cloth, and turn the cap slowly to the first stop to release the pressure. Step back while it lets off, then press down and turn the cap the rest of the way off. Top it up and close the cap all the way.",
        },
        {
          type: "p",
          text: "On the road, watch for **bleeding tar**: tar that rises to the surface of the pavement in very hot weather. Those spots are very slippery. And drive slowly enough to keep from overheating. High speed adds heat to tires and the engine, and in desert heat that can build to tire failure, engine failure or fire.",
        },
        {
          type: "check",
          question: {
            id: "tc-c4",
            lesson: "winter-and-hot-weather",
            q: "On a very hot afternoon you find your tire pressures are well above the cold numbers. What should you do?",
            choices: [
              "Let air out until they're back to normal",
              "Leave the pressure alone",
              "Add air to the other tires so they all match",
              "Keep driving faster so airflow cools them",
            ],
            answer: 1,
            why: "Heat raises tire pressure, and it drops again as the tires cool. Letting air out now would leave them underinflated later. If a tire is too hot to touch, stay stopped until it cools.",
          },
        },
        { type: "h", text: "Fog" },
        {
          type: "p",
          text: "Fog can roll in without warning, and visibility can drop fast. Don't assume it will thin out once you're in it. The best advice for driving in fog is simple: *don't*. Pull into a rest area or truck stop until visibility improves. If you must drive:",
        },
        {
          type: "list",
          items: [
            "Obey fog warning signs, and slow down *before* you enter the fog.",
            "Turn on all your lights, with headlights on low beam. High beams bounce off the fog and glare back at you.",
            "Be ready to brake hard, and don't pass.",
            "Don't stop on the side of the road unless you absolutely have to. A stopped truck in fog is hard to see.",
            "Use roadside reflectors as guides, listen for traffic you can't see, and keep the glass clear with wipers and defroster.",
          ],
        },
        {
          type: "callout",
          tone: "test",
          text: "Expect: ⅓ slower on wet roads, ½ or more on packed snow; hydroplaning from 30 mph (off the gas, clutch in, no brakes); bridges freeze first; black ice looks wet; tires every 2 hours or 100 miles in heat, never letting air out; no hot radiator caps; low beams in fog.",
        },
      ],
    },

    // ─────────────────────────────────────────────────────────────
    {
      slug: "mountains-and-railroads",
      title: "Mountains & Railroad Crossings",
      minutes: 10,
      summary: "Controlling speed on long downgrades with gears and snub braking, and crossing railroad tracks without ever getting caught on them.",
      blocks: [
        {
          type: "p",
          text: "On a long downgrade or a railroad crossing, a mistake can't be fixed halfway through. Both are safe when you plan ahead.",
        },
        { type: "h", text: "Gravity works both ways" },
        {
          type: "p",
          text: "On an upgrade, gravity slows you down. The steeper the grade, the longer it is and the heavier your load, the lower the gears you'll need to climb. On a downgrade, gravity speeds you up, and your job is to keep it from winning. Choose a safe speed, get in a low gear, and brake the right way.",
        },
        {
          type: "p",
          text: "A safe speed on a downgrade depends on the total weight of your vehicle and cargo, the length and steepness of the grade, road conditions and weather. Never go faster than a posted speed limit or a \"Maximum Safe Speed\" sign, and heed signs that warn how long and steep a grade is. Plan ahead: find out about steep grades on your route, and if you can, ask drivers who know them what speeds are safe.",
        },
        { type: "h", text: "Get in gear before you start down" },
        {
          type: "p",
          text: "On a downgrade your engine is your main brake. **Engine braking** is strongest when the engine is near its governed rpm and the transmission is in a lower gear. Let the engine hold you back so your service brakes stay cool and ready for when traffic makes you slow or stop.",
        },
        {
          type: "p",
          text: "Shift down to a low gear *before* you start down the grade. Don't try to downshift after your speed has built up. You may not be able to get into the lower gear, and you may not get back into any gear at all, which leaves you with no engine braking. Forcing an automatic transmission into a lower gear at high speed can damage it and also cost you your engine braking.",
        },
        {
          type: "callout",
          tone: "remember",
          title: "Lower than you'd climb in",
          text: "The old rule was to go down a hill in the same gear you'd need to climb it. Modern trucks have low-friction parts, streamlined shapes and often more powerful engines. They climb in higher gears and have less drag holding them back on the way down. So in a modern truck, you may need a *lower* gear going down than going up. Know what's right for your truck.",
        },
        {
          type: "p",
          text: "**Retarders** help on long grades too. They slow the truck without using the service brakes. But they work only on the drive wheels, so turn the retarder off when the road is wet, icy or snow-covered. On a slick road it can make the drive wheels skid.",
        },
        { type: "h", text: "Brake fade" },
        {
          type: "p",
          text: "Brakes slow you by rubbing the shoes or pads against drums or discs, which turns your speed into heat. They're built to take a lot of heat, but not unlimited heat. Lean on them too much, instead of on engine braking, and they get too hot and start to **fade**. You have to push harder and harder to get the same stopping power. Keep it up and they can fade until you can't slow down or stop at all.",
        },
        {
          type: "p",
          text: "Adjustment matters as much as heat. Every brake has to do its share of the work. Brakes that are out of adjustment stop doing their share first, which leaves the other brakes to overheat and fade, until there isn't enough braking left to control the truck. Brakes can get out of adjustment quickly, especially when they're hot, so check adjustment often.",
        },
        {
          type: "check",
          question: {
            id: "tc-c5",
            lesson: "mountains-and-railroads",
            q: "Partway down a long grade you notice you have to push the brake pedal harder to get the same slowdown. What's happening?",
            choices: ["The air compressor is failing", "The brakes are fading from heat", "The retarder has switched off", "The tires are hydroplaning"],
            answer: 1,
            why: "Needing more and more pedal for the same stopping power is brake fade, caused by overheated brakes. Use a lower gear and less braking so the brakes can do their job.",
          },
        },
        { type: "h", text: "Snub braking" },
        {
          type: "p",
          text: "Once you're in the right low gear, the brakes are only a supplement to engine braking. The right way to use them on a long or steep downgrade is called **snub braking**:",
        },
        {
          type: "steps",
          items: [
            { title: "Apply the brakes", text: "Press just hard enough to feel a definite slowdown." },
            { title: "Release at 5 mph under", text: "When your speed drops to about 5 mph below your safe speed, let off. That application should last about 3 seconds." },
            { title: "Repeat", text: "When your speed climbs back to your safe speed, do it again. Keep going until you reach the bottom of the grade." },
          ],
        },
        {
          type: "figure",
          figure: "snub-braking",
          caption: "Speed creeps up to the safe speed, a firm brake application brings it down about 5 mph, and the cycle repeats all the way down the grade.",
        },
        {
          type: "p",
          text: "Say your safe speed is 40 mph. You let the truck roll until it reaches 40, then brake hard enough to bring it down to 35 over about 3 seconds, then release. When it's back to 40, you do it again. The brakes get short breaks between snubs instead of a constant load of heat.",
        },
        { type: "h", text: "Escape ramps" },
        {
          type: "p",
          text: "Many steep grades have **escape ramps** for runaway trucks: a long bed of loose, soft material, sometimes combined with an upgrade, that stops a vehicle safely. Signs show where they are. Know the ramps on your route, and if your brakes fail on a downgrade, use one. (More on brake failure in the Emergencies module.)",
        },

        { type: "h", text: "Railroad crossings" },
        {
          type: "p",
          text: "A train can't swerve, and a heavy freight train can need a mile or more to stop. At a crossing, avoiding a collision is entirely up to you. There are two kinds of crossings:",
        },
        {
          type: "table",
          head: ["Type", "What's there", "What it means for you"],
          rows: [
            ["Passive", "No traffic control device. A round yellow advance warning sign, pavement markings and a crossbuck help you spot it", "The decision is all yours: recognize the crossing, look for trains, and judge whether there's room to cross safely"],
            ["Active", "Flashing red lights, with or without bells, or flashing lights with bells and gates", "The device warns you when a train is coming, but you still look and listen"],
          ],
        },
        { type: "h", text: "Signs and signals" },
        {
          type: "list",
          items: [
            "**Advance warning sign:** round, black on yellow, placed ahead of a public crossing. It means slow down, look and listen for a train, and be ready to stop.",
            "**Pavement markings:** an X with the letters RR, plus a no-passing marking on two-lane roads (often with a no-passing zone sign too). There may be a white stop line painted before the tracks.",
            "**Crossbuck:** the X-shaped sign at the crossing itself. It means yield to trains. When there's more than one track, a sign below the crossbuck shows how many.",
            "**Flashing red lights:** stop when they start flashing, because a train is coming. If there's more than one track, make sure all of them are clear before you cross.",
            "**Gates:** stop when the lights start flashing, before the gate comes down. Stay stopped until the gates go up and the lights stop flashing. If a gate stays down after the train passes, don't drive around it. Call your dispatcher or the railroad.",
          ],
        },
        { type: "h", text: "How to cross" },
        {
          type: "list",
          items: [
            "**Never race a train to a crossing.** It's extremely hard to judge a train's speed and distance.",
            "**Slow down** enough to see trains coming from any direction and to stop short of the tracks if you need to.",
            "**Expect a train on any track at any time,** in town or out in the country. Freight trains don't run on fixed schedules, and you may not hear one over your own engine.",
            "**Don't rely only on signals, gates or flaggers.** Equipment can fail.",
            "**Double tracks need a double check.** A train on one track can hide a train on the other. After one train clears, look again before you go.",
            "**Don't start across unless you can get all the way across without stopping.** A typical tractor-trailer needs at least **14 seconds** to clear a single track and more than **15 seconds** to clear a double track.",
            "**Never shift gears on the tracks.** Pick your gear before you start across. A missed shift can leave you stalled in the train's path.",
            "**Never stop with any part of your vehicle on the tracks,** and don't let traffic trap you there.",
          ],
        },
        {
          type: "numbers",
          items: [
            { value: "15–50 ft", label: "Where to stop from the nearest rail when a stop is required" },
            { value: "14 sec", label: "Time for a tractor-trailer to clear a single track (at least)" },
            { value: "15+ sec", label: "Time to clear a double track" },
          ],
        },
        { type: "h", text: "Required stops" },
        {
          type: "p",
          text: "Some vehicles must stop at every crossing, train or no train. If you're required to stop, stop **between 15 and 50 feet** from the nearest rail. That's close enough to see down the tracks and far enough back that a passing train can't clip you (trains are wider than the rails). Required stops include:",
        },
        {
          type: "list",
          items: [
            "Buses carrying passengers",
            "Vehicles displaying hazardous materials placards",
            "Vehicles carrying any amount of chlorine",
            "Cargo tanks used for hazardous materials, loaded or empty",
          ],
        },
        {
          type: "p",
          text: "State law or your company can require more. When you stop, check for traffic behind you and slow down gradually, use a pullout lane if there is one, and turn on your four-way flashers. Then look and listen both ways before you go.",
        },
        {
          type: "check",
          question: {
            id: "tc-c6",
            lesson: "mountains-and-railroads",
            q: "You're driving an empty cargo tank that hauls gasoline. You come to a crossing with no train in sight. What must you do?",
            choices: [
              "Slow down, look both ways, and cross without stopping",
              "Stop 15 to 50 feet from the nearest rail, then cross when it's clear",
              "Stop with your front bumper right at the first rail so you can see",
              "Stop only if the lights are flashing",
            ],
            answer: 1,
            why: "Cargo tanks used for hazardous materials must stop at crossings whether they're loaded or empty. The stop goes 15 to 50 feet from the nearest rail.",
          },
        },
        {
          type: "callout",
          tone: "warning",
          title: "Crossing violations cost your CDL",
          text: "Railroad crossing violations carry their own disqualification: at least 60 days for a first offense, 120 days for a second within 3 years, and a year for a third within 3 years. That covers things like not stopping when required, not leaving room to get all the way across, and getting hung up for lack of ground clearance.",
        },
        { type: "h", text: "Low-slung trailers" },
        {
          type: "p",
          text: "Crossings with a steep hump can catch the underside of a truck and hang it up on the tracks. Watch out if you're pulling a low-slung unit, such as a lowboy, car carrier, moving van or possum-belly livestock trailer, or driving a single-axle tractor pulling a long trailer whose landing gear is set for a tandem-axle tractor. If a crossing looks too humped for your rig, find another route.",
        },
        { type: "h", text: "If you're stuck on the tracks" },
        {
          type: "steps",
          items: [
            { title: "Get out", text: "Get yourself and anyone with you out of the vehicle right away. Don't stay to try to save the truck." },
            { title: "Get away", text: "Move well away from the tracks. If a train is coming, head toward it and away from the tracks at an angle, so you aren't hit by flying debris." },
            { title: "Call", text: "Look for the blue Emergency Notification System (ENS) sign posted at the crossing. Call the number on it, and give the crossing's DOT number from the sign and your location. If there's no sign, call 911." },
          ],
        },
        {
          type: "callout",
          tone: "test",
          text: "Know: low gear *before* the downgrade (maybe lower than you'd climb in); snub braking from 40 to 35; brake fade and adjustment; the round advance warning sign; passive vs. active crossings; 14 seconds to clear one track; who must stop, 15 to 50 feet back; no shifting on the tracks; and get out and away if you're stuck.",
        },
      ],
    },
  ],

  questions: [
    // Night driving
    {
      id: "tc-1",
      lesson: "night-driving",
      q: "When should you switch from high beams to low beams for an oncoming vehicle?",
      choices: ["Within 500 feet of it", "Within 200 feet of it", "Within 1,000 feet of it", "Only if the other driver flashes their lights"],
      answer: 0,
      why: "Dim within 500 feet of an oncoming vehicle so you don't blind its driver. Waiting until 200 feet is too late.",
    },
    {
      id: "tc-2",
      lesson: "night-driving",
      q: "At night you're catching up to a slower car on a two-lane road. Why should you switch to low beams once you're within 500 feet?",
      choices: [
        "Low beams light up the road farther ahead",
        "It's only required when passing",
        "Your high beams will glare in the other driver's mirrors",
        "High beams make your following distance harder to judge",
      ],
      answer: 2,
      why: "High beams shining into the mirrors of the vehicle ahead can blind that driver. The 500-foot rule applies to vehicles you're following as well as oncoming ones.",
    },
    {
      id: "tc-3",
      lesson: "night-driving",
      q: "Some drivers use their low beams all night, even on empty roads. What's the problem with that?",
      choices: [
        "It wears out the low-beam bulbs faster",
        "It seriously cuts down how far ahead they can see",
        "Low beams are illegal outside city limits",
        "There's no problem; low beams are always safest",
      ],
      answer: 1,
      why: "Low beams reach about 250 feet; high beams about 350 to 500. Use high beams whenever it's safe and legal so you can see hazards sooner.",
    },
    {
      id: "tc-4",
      lesson: "night-driving",
      q: "How much light can dirty headlights give compared with clean ones?",
      choices: ["About 90%", "About 75%", "As little as half", "Dirt doesn't affect headlight output"],
      answer: 2,
      why: "Dirty headlights may give only half the light they should, which cuts how far you can see and makes it harder for others to see you.",
    },
    {
      id: "tc-5",
      lesson: "night-driving",
      q: "What's the best way to set up your cab for night driving?",
      choices: [
        "Interior light off and instrument lights as low as you can still read",
        "Dome light on low so you can find things quickly",
        "Instrument lights on full so you can read gauges at a glance",
        "A small reading light on so your eyes don't fully adjust to the dark",
      ],
      answer: 0,
      why: "A bright cab makes it harder to see outside. Keep the interior light off and dim the gauges as far as you can while still reading them.",
    },
    {
      id: "tc-6",
      lesson: "night-driving",
      q: "How fast should you drive at night?",
      choices: [
        "The posted limit, since it's set for all conditions",
        "About 10 mph under the limit",
        "Fast enough to keep up with other traffic",
        "Slowly enough that you can stop within the distance your headlights let you see",
      ],
      answer: 3,
      why: "If your stopping distance is longer than your sight distance, a hazard can appear in your lights when it's already too late to stop.",
    },
    {
      id: "tc-7",
      lesson: "night-driving",
      q: "Which of these is a good night-driving habit?",
      choices: [
        "Wearing tinted glasses to cut headlight glare",
        "Flashing your high beams at drivers who don't dim theirs",
        "Watching oncoming headlights to judge their distance",
        "Cleaning your windshield inside and out before you leave",
      ],
      answer: 3,
      why: "At night, dirt on the glass turns oncoming lights into glare. Never wear sunglasses or tinted lenses at night, don't flash back at other drivers, and look to the right edge of the road instead of into headlights.",
    },

    // Winter, heat & fog
    {
      id: "tc-8",
      lesson: "winter-and-hot-weather",
      q: "On a wet road, you should reduce your speed by about:",
      choices: ["One-tenth", "One-third", "One-half", "Two-thirds"],
      answer: 1,
      why: "Wet roads can double stopping distance. Cut speed about one-third, for example from 55 to about 35 mph. On packed snow, cut it by half or more.",
    },
    {
      id: "tc-9",
      lesson: "winter-and-hot-weather",
      q: "Hydroplaning can happen at speeds as low as:",
      choices: ["20 mph", "45 mph", "30 mph", "55 mph"],
      answer: 2,
      why: "With enough water on the road, tires can lose contact with the pavement at speeds as low as 30 mph, especially if tread is worn or pressure is low.",
    },
    {
      id: "tc-10",
      lesson: "winter-and-hot-weather",
      q: "Your truck starts to hydroplane in heavy rain. What should you do?",
      choices: [
        "Brake firmly until the tires grip again",
        "Downshift to slow the drive wheels",
        "Steer sharply toward the shoulder",
        "Release the accelerator and push in the clutch",
      ],
      answer: 3,
      why: "Letting off the gas and pushing in the clutch slows you and lets the wheels turn freely so they can regain grip. Braking can lock the wheels and start a skid.",
    },
    {
      id: "tc-11",
      lesson: "winter-and-hot-weather",
      q: "The temperature is dropping toward freezing. Which part of the road is likely to ice up first?",
      choices: ["A bridge", "A sunny stretch of highway", "A freshly sanded intersection", "An uphill grade"],
      answer: 0,
      why: "Bridges freeze before the rest of the road, so be especially careful on them when it's near 32°F. Shaded areas also stay icy longer.",
    },
    {
      id: "tc-12",
      lesson: "winter-and-hot-weather",
      q: "When is a road usually most slippery during a rain?",
      choices: [
        "After it has rained steadily for an hour",
        "Just after the rain begins",
        "Right after the rain stops",
        "Rain makes a road equally slippery the whole time",
      ],
      answer: 1,
      why: "New rain mixes with oil left on the road and makes it very slippery. If the rain keeps up, it washes the oil away.",
    },
    {
      id: "tc-13",
      lesson: "winter-and-hot-weather",
      q: "In very hot weather, how often should you inspect your tires?",
      choices: ["Every 2 hours or 100 miles", "Every 4 hours or 200 miles", "Once at the start of each day", "Every 3 hours or 150 miles"],
      answer: 0,
      why: "Heat raises the risk of blowouts and tire fires. Check tires every 2 hours or 100 miles. (3 hours or 150 miles is the cargo recheck interval.)",
    },
    {
      id: "tc-14",
      lesson: "winter-and-hot-weather",
      q: "Your engine is hot and you think the coolant is low. The system has no overflow or recovery tank. When can you safely take off the radiator cap?",
      choices: [
        "Right away, if you turn it slowly",
        "As soon as the temperature gauge drops out of the red",
        "After the engine has cooled enough that you can touch the cap with your bare hand",
        "Any time, as long as the engine is running",
      ],
      answer: 2,
      why: "Steam and boiling coolant can spray out under pressure and burn you. Wait until the system has cooled; if you can touch the cap barehanded, it's probably cool enough. Then turn it slowly to the first stop to release pressure.",
    },
    {
      id: "tc-15",
      lesson: "winter-and-hot-weather",
      q: "You just drove through deep standing water. What's the best way to dry your brakes?",
      choices: [
        "Pump the brakes hard several times at highway speed",
        "Keep light pressure on the brakes for a short distance in a low gear",
        "Stop and let the brakes air-dry for 30 minutes",
        "Drive normally; brakes dry on their own within a few stops",
      ],
      answer: 1,
      why: "Light pressure while driving slowly heats the brakes and dries them out. Then make a test stop when it's safe. Wet brakes can be weak, grab or pull to one side.",
    },
    {
      id: "tc-16",
      lesson: "winter-and-hot-weather",
      q: "If you must drive in fog, which is correct?",
      choices: [
        "Use high beams so you can see farther",
        "Speed up to get through the fog bank quickly",
        "Pull onto the shoulder and wait whenever visibility drops",
        "Slow down before you enter the fog and use low beams",
      ],
      answer: 3,
      why: "High beams reflect off fog and make it harder to see. Slow down before you're in it, turn on all your lights with headlights on low, and avoid stopping on the shoulder unless you absolutely must. The best choice is to pull into a rest area or truck stop.",
    },

    // Mountains & railroads
    {
      id: "tc-17",
      lesson: "mountains-and-railroads",
      q: "When should you shift into a low gear for a long, steep downgrade?",
      choices: [
        "Before you start down the grade",
        "When your speed reaches the posted limit",
        "Halfway down, once you can judge the slope",
        "Only if the brakes start to fade",
      ],
      answer: 0,
      why: "Once speed builds up, you may not be able to downshift, and you could lose all engine braking. Get into the low gear before the grade starts.",
    },
    {
      id: "tc-18",
      lesson: "mountains-and-railroads",
      q: "Why might a modern truck need a lower gear going down a hill than it needed going up?",
      choices: [
        "Modern transmissions can't hold higher gears on downgrades",
        "Low-friction parts and streamlined shapes give less drag to hold it back",
        "Modern brakes are weaker than older ones",
        "Federal rules require it",
      ],
      answer: 1,
      why: "Modern trucks are built to save fuel, with less friction and air drag and often more powerful engines. They climb in higher gears but have less holding them back on the way down.",
    },
    {
      id: "tc-19",
      lesson: "mountains-and-railroads",
      q: "Your safe speed on a downgrade is 40 mph, and you're in the right gear. Which is the correct braking method?",
      choices: [
        "Keep light, steady pressure on the brakes all the way down",
        "Wait until you reach 50 mph, then brake hard down to 30",
        "Let the truck reach 40 mph, brake firmly down to about 35, release, and repeat",
        "Fan the brakes on and off every few seconds no matter your speed",
      ],
      answer: 2,
      why: "This is snub braking: at your safe speed, brake hard enough to feel a definite slowdown, release about 5 mph below it (roughly a 3-second application), and repeat when speed comes back up.",
    },
    {
      id: "tc-20",
      lesson: "mountains-and-railroads",
      q: "Why does brake adjustment matter so much on a long downgrade?",
      choices: [
        "Brakes out of adjustment stop doing their share, so the others overheat and fade",
        "Adjustment only affects parking brakes",
        "Well-adjusted brakes don't produce heat",
        "Adjustment matters only on trucks with ABS",
      ],
      answer: 0,
      why: "Every brake has to do its share. When some are out of adjustment, the rest take the load, overheat and fade. Brakes can go out of adjustment quickly when they're hot, so check them often.",
    },
    {
      id: "tc-21",
      lesson: "mountains-and-railroads",
      q: "What does a round, black-on-yellow sign ahead of a railroad crossing tell you?",
      choices: [
        "The crossing is closed",
        "You must stop at the tracks",
        "The crossing has gates and lights",
        "Slow down, look and listen for a train, and be ready to stop",
      ],
      answer: 3,
      why: "The round advance warning sign comes before a public crossing. It's a heads-up to slow down and be ready to stop, not a stop sign.",
    },
    {
      id: "tc-22",
      lesson: "mountains-and-railroads",
      q: "At a passive railroad crossing, who decides whether it's safe to cross?",
      choices: [
        "The crossing's automatic signals",
        "A railroad flagger",
        "You, the driver, entirely",
        "The train engineer, by sounding the horn",
      ],
      answer: 2,
      why: "A passive crossing has no traffic control device. You have to recognize it, search for trains, and judge whether there's enough room to cross safely.",
    },
    {
      id: "tc-23",
      lesson: "mountains-and-railroads",
      q: "About how long does it take a typical tractor-trailer to clear a single railroad track?",
      choices: ["At least 6 seconds", "At least 14 seconds", "At least 10 seconds", "At least 30 seconds"],
      answer: 1,
      why: "A typical tractor-trailer needs at least 14 seconds to clear a single track and more than 15 seconds for a double track. Don't start across unless you can make it all the way.",
    },
    {
      id: "tc-24",
      lesson: "mountains-and-railroads",
      q: "A long freight train has just cleared a double-track crossing and the road ahead looks open. What should you do?",
      choices: [
        "Go right away before the next train comes",
        "Look again both ways for a second train before crossing",
        "Follow closely behind the car ahead of you across the tracks",
        "Shift to a higher gear on the tracks so you clear them faster",
      ],
      answer: 1,
      why: "A train on one track can hide a train on the other. After one passes, check again before you go. And never shift gears while you're on the tracks.",
    },
    {
      id: "tc-25",
      lesson: "mountains-and-railroads",
      q: "Which vehicle is required to stop before every railroad crossing?",
      choices: [
        "Any truck with a GVWR over 26,000 lbs",
        "Any tractor pulling a refrigerated trailer",
        "Any vehicle with air brakes",
        "A cargo tank used for hazardous materials, even when empty",
      ],
      answer: 3,
      why: "Required stops include placarded vehicles, vehicles carrying any amount of chlorine, cargo tanks used for hazmat (loaded or empty), and buses carrying passengers. They stop 15 to 50 feet from the nearest rail.",
    },
    {
      id: "tc-26",
      lesson: "mountains-and-railroads",
      q: "Your truck is hung up on a raised crossing and won't move. What should you do first?",
      choices: [
        "Get out and move well away from the tracks",
        "Keep trying to rock the truck free",
        "Climb out and walk down the tracks to warn the train",
        "Stay in the cab and call your dispatcher",
      ],
      answer: 0,
      why: "Your life comes first. Get out and away from the tracks, then call the number on the blue Emergency Notification System sign (or 911) with the crossing's DOT number and location.",
    },
  ],

  cards: [
    { front: "How far can you see with low beams? With high beams?", back: "About 250 feet on low beams; about 350–500 feet on high beams." },
    { front: "When do you dim your high beams?", back: "Within 500 feet of an oncoming vehicle, and when following a vehicle within 500 feet." },
    { front: "Where do you look when oncoming headlights are blinding?", back: "Toward the right side of the road, not into the lights." },
    { front: "Speed cut on a wet road", back: "About one-third (for example, 55 down to 35 mph)." },
    { front: "Speed cut on packed snow, and on ice", back: "Half or more on packed snow. On ice, slow to a crawl and get off the road as soon as you safely can." },
    { front: "Hydroplaning: lowest speed, and what to do", back: "As low as 30 mph. Ease off the accelerator and push in the clutch; don't brake." },
    { front: "Black ice", back: "A thin layer of clear ice that makes the road look wet. Below freezing plus a wet-looking road means suspect ice." },
    { front: "Tire checks in very hot weather", back: "Every 2 hours or 100 miles. Don't let air out of hot tires." },
    { front: "When can you open a radiator cap?", back: "Only after the system cools, when you can touch the cap with your bare hand. Turn it slowly to the first stop." },
    { front: "Snub braking", back: "In a low gear, brake to about 5 mph below your safe speed (about 3 seconds), release, and repeat when you're back at safe speed." },
    { front: "Brake fade", back: "Overheated brakes need more and more pressure for the same stopping power, and can stop working altogether." },
    { front: "Where do you stop when a stop at a railroad crossing is required?", back: "Between 15 and 50 feet from the nearest rail." },
    { front: "Time for a tractor-trailer to clear railroad tracks", back: "At least 14 seconds for a single track; more than 15 seconds for a double track." },
    { front: "Stuck on the railroad tracks?", back: "Get out, get away from the tracks, and call the number on the blue Emergency Notification System sign." },
  ],
};

export default mod;

import type { Module } from "../types";

const mod: Module = {
  slug: "cargo",
  title: "Cargo",
  short: "Cargo",
  blurb:
    "Your load is your responsibility, even when someone else loaded it. When to inspect it, what the weight terms mean, how to balance and secure cargo, and how to handle loads that like to move.",
  exam: "general",
  lessons: [
    // ─────────────────────────────────────────────────────────────
    {
      slug: "inspecting-and-weight",
      title: "Inspecting Cargo, Weight & Balance",
      minutes: 7,
      summary: "Your responsibility for the load, when to check it, what the weight ratings mean, and how weight placement changes handling.",
      blocks: [
        {
          type: "p",
          text: "Cargo that shifts, falls off or overloads an axle can cause a crash, a rollover or a hefty ticket. And it's on you. **Whether or not you loaded and secured the cargo yourself, you're responsible for it.**",
        },
        { type: "h", text: "What you're responsible for" },
        {
          type: "list",
          items: [
            "Inspecting your cargo",
            "Recognizing overloads and poorly balanced weight",
            "Knowing your cargo is properly secured and doesn't block your view ahead or to the sides",
            "Knowing your cargo doesn't block your access to emergency equipment",
          ],
        },
        {
          type: "p",
          text: "**Sealed loads** are the exception you might expect, but they aren't really one. You can't open a sealed trailer to inspect the cargo, but you're still responsible for making sure you don't go over gross weight and axle weight limits. If you haul hazardous materials, extra rules apply (see the HazMat module).",
        },
        {
          type: "p",
          text: "Rules on weight, securement, covering and truck routes vary a lot from place to place, at the federal, state and local levels. Know the rules where you'll be driving.",
        },
        { type: "h", text: "When to inspect" },
        {
          type: "steps",
          items: [
            { title: "Before you leave", text: "As part of your pre-trip inspection, make sure the truck isn't overloaded and the cargo is balanced and secured." },
            { title: "Within the first 50 miles", text: "Stop and inspect the cargo and its securing devices again. Loads settle and tiedowns loosen in the first miles. Make any adjustments you need." },
            { title: "Every 3 hours or 150 miles", text: "Recheck after you've driven 3 hours or 150 miles, whichever comes first, and as often as you need to keep the load secure." },
            { title: "After every break", text: "Any time you stop for a break during driving, check the cargo before you pull out." },
          ],
        },
        {
          type: "numbers",
          items: [
            { value: "50 miles", label: "Check cargo and securement within the first 50 miles" },
            { value: "3 hrs / 150 mi", label: "Recheck this often after that, whichever comes first, and after every break" },
          ],
        },
        {
          type: "check",
          question: {
            id: "cg-c1",
            lesson: "inspecting-and-weight",
            q: "You've just pulled out with a flatbed load of lumber. When should you first stop to recheck the load?",
            choices: ["Within the first 50 miles", "After 3 hours of driving", "At your first fuel stop, whenever that is", "Only if you notice the load moving"],
            answer: 0,
            why: "Loads settle and tiedowns loosen early, so check the cargo and its securement within the first 50 miles. After that, recheck every 3 hours or 150 miles and after every break.",
          },
        },
        { type: "h", text: "Weight terms" },
        {
          type: "table",
          head: ["Term", "What it means"],
          rows: [
            ["Gross Vehicle Weight (GVW)", "The total weight of a single vehicle plus its load"],
            ["Gross Combination Weight (GCW)", "The total weight of a power unit plus its trailer(s) plus the cargo"],
            ["Gross Vehicle Weight Rating (GVWR)", "The most a single vehicle and its load may weigh, as set by the manufacturer"],
            ["Gross Combination Weight Rating (GCWR)", "The most a specific combination of vehicles and its load may weigh, as set by the manufacturer"],
            ["Axle weight", "The weight one axle or one set of axles puts on the ground"],
            ["Tire load", "The most weight a tire can safely carry at a specified air pressure. It's printed on the side of each tire"],
            ["Suspension systems", "Suspensions have a weight capacity rating from the manufacturer"],
            ["Coupling device capacity", "Couplings are rated for the most weight they can pull and/or carry"],
          ],
        },
        {
          type: "callout",
          tone: "remember",
          title: "R is for Rating",
          text: "GVW and GCW are what you weigh right now. Add an R (GVWR, GCWR) and it's the manufacturer's maximum. Your actual weight must stay at or under the rating.",
        },
        { type: "h", text: "Legal weight limits" },
        {
          type: "p",
          text: "Besides staying under the manufacturer's ratings, you must stay within legal limits. States set maximum GVWs, GCWs and axle weights. Maximum axle weights are often set by a **bridge formula**, which allows *less* weight on axles that are closer together. Weight bunched over a short distance is harder on bridges and pavement than the same weight spread out, so the formula keeps trucks from overloading them.",
        },
        {
          type: "callout",
          tone: "tip",
          title: "The Interstate numbers",
          text: "On the Interstate highway system, federal law sets the limits at 80,000 lbs gross weight, 20,000 lbs on a single axle and 34,000 lbs on a tandem axle group, along with the bridge formula. Off the Interstate, states set their own limits, and permits can allow more. Your company and your state's CDL manual will tell you what applies on your routes.",
        },
        { type: "h", text: "Why overloading is dangerous" },
        {
          type: "list",
          items: [
            "It hurts steering, braking and speed control.",
            "An overloaded truck has to crawl up upgrades, and worse, it can gain too much speed on downgrades.",
            "Stopping distance gets longer.",
            "Brakes can fail when they're forced to work too hard.",
          ],
        },
        {
          type: "p",
          text: "Legal isn't always safe, either. In bad weather or in the mountains, it may not be safe to run at the legal maximum weight. Take that into account before you go.",
        },
        { type: "h", text: "Balance" },
        {
          type: "p",
          text: "The height of your **center of gravity** (the balance point of the truck and its load) matters a lot. A high center of gravity, from cargo piled high or heavy cargo on top, makes you more likely to tip over, especially on curves or when you swerve. Load the cargo so it sits as low as possible, with the heaviest parts under the lightest parts.",
        },
        {
          type: "table",
          head: ["Problem", "What happens"],
          rows: [
            ["Too much weight on the steering axle", "Hard steering, and possible damage to the steering axle and tires"],
            ["Too little weight on the steering axle (weight shifted too far back)", "The front end is too light to steer safely"],
            ["Too little weight on the drive axles", "Poor traction. The drive wheels spin easily, and in bad weather the truck may not be able to keep going"],
            ["High center of gravity", "Greater chance of a rollover. On a flatbed, the load is also more likely to shift to the side or fall off"],
          ],
        },
        {
          type: "check",
          question: {
            id: "cg-c2",
            lesson: "inspecting-and-weight",
            q: "On a wet, gentle upgrade, your drive wheels keep spinning even though you're easy on the throttle. What loading problem could cause this?",
            choices: [
              "Too much weight on the steering axle",
              "Too little weight on the drive axles",
              "Cargo loaded too low",
              "Too many tiedowns",
            ],
            answer: 1,
            why: "Drive wheels need weight on them to get traction. With too little weight on the drive axles, they spin easily, and in bad weather the truck may not be able to keep going.",
          },
        },
        {
          type: "callout",
          tone: "test",
          text: "Know the inspection schedule (pre-trip, within 50 miles, every 3 hours or 150 miles, after every break), every weight term (especially GVWR vs. GVW), what the bridge formula does, the effects of overloading, and what too much or too little weight on each axle does.",
        },
      ],
    },

    // ─────────────────────────────────────────────────────────────
    {
      slug: "securing-cargo",
      title: "Securing Cargo",
      minutes: 6,
      summary: "Blocking, bracing, tiedowns and working load limits, header boards, tarps, and sealed or containerized loads.",
      blocks: [
        {
          type: "p",
          text: "When you brake hard, the truck stops but the cargo wants to keep going. Securing it is about giving that cargo nowhere to go: not forward into the cab, not off the side, and not sliding around in a way that upsets the truck's balance.",
        },
        { type: "h", text: "Blocking and bracing" },
        {
          type: "p",
          text: "**Blocking** goes against the front, back and/or sides of a piece of cargo to keep it from sliding. It's shaped to fit snugly against the cargo and is fastened to the cargo deck so it can't move.",
        },
        {
          type: "p",
          text: "**Bracing** also keeps cargo from moving, but it runs from the upper part of the cargo down to the floor and/or the walls of the cargo compartment.",
        },
        {
          type: "check",
          question: {
            id: "cg-c3",
            lesson: "securing-cargo",
            q: "Which one runs from the upper part of the cargo down to the floor or walls of the trailer?",
            choices: ["Blocking", "Bracing", "A header board", "A tarp"],
            answer: 1,
            why: "Bracing runs from high on the cargo to the floor or walls. Blocking sits snugly against the front, back or sides of the cargo and is fastened to the deck.",
          },
        },
        { type: "h", text: "Tiedowns" },
        {
          type: "p",
          text: "On flatbeds and trailers without sides, cargo must be tied down so it can't shift or fall off. In closed vans, tiedowns can also matter, because cargo that shifts can affect how the truck handles.",
        },
        {
          type: "list",
          items: [
            "**Use the right type and strength.** Tiedown equipment includes ropes, straps and chains, plus tensioning devices like winches, ratchets and clinching components.",
            "**Attach them correctly** to the vehicle's hooks, bolts, rails or rings.",
            "**Mind the working load limit.** A tiedown's **working load limit (WLL)** is the most weight it's rated to handle in normal use. The combined working load limit of all the tiedowns must be at least **half the weight** of the cargo they're holding.",
            "**Use enough of them.** Cargo should have at least **one tiedown for every 10 feet** of length, and never fewer than **two**, no matter how small it is.",
          ],
        },
        {
          type: "numbers",
          items: [
            { value: "1 per 10 ft", label: "Tiedowns per length of cargo" },
            { value: "2", label: "Fewest tiedowns, however small the cargo" },
            { value: "½", label: "Combined working load limit must be at least half the cargo's weight" },
          ],
        },
        {
          type: "p",
          text: "Here's how the math works. A 24-foot load needs at least 3 tiedowns, because 2 would only cover 20 feet. A 4,000-pound machine needs tiedowns with a combined working load limit of at least 2,000 pounds. Some heavy metal loads, like coils and large machinery, have their own special securement requirements. Learn them before you haul them.",
        },
        {
          type: "callout",
          tone: "test",
          text: "The CDL manual's rule is one tiedown per 10 feet of cargo, at least two. That's the answer on the test. The full federal securement rules (49 CFR 393) use a more detailed count based on length and weight, and your company will train you on them for real-world loads.",
        },
        {
          type: "check",
          question: {
            id: "cg-c4",
            lesson: "securing-cargo",
            q: "You're hauling a single 4-foot crate on a flatbed. What's the fewest tiedowns it should have?",
            choices: ["One, since it's under 10 feet", "Two", "None, if it's heavy enough not to slide", "Four, one at each corner"],
            answer: 1,
            why: "No matter how small the cargo, it should have at least two tiedowns. The one-per-10-feet rule adds more as cargo gets longer.",
          },
        },
        { type: "h", text: "Header boards" },
        {
          type: "p",
          text: "A front-end **header board**, also called a **headache rack**, protects you from your own cargo in a crash or emergency stop. Make sure the front-end structure is in good shape. It should block any cargo you carry from moving forward.",
        },
        {
          type: "callout",
          tone: "warning",
          text: "In a hard stop, a load of steel or lumber slides forward with enormous force. The header board is what stands between that load and the back of your cab. Never haul with a damaged one.",
        },
        { type: "h", text: "Covering cargo" },
        {
          type: "p",
          text: "There are two basic reasons to cover cargo:",
        },
        {
          type: "list",
          items: [
            "**To protect people from spilled cargo,** like gravel, sand or debris flying off the load. Many states require it, so know the laws where you drive.",
            "**To protect the cargo from weather.**",
          ],
        },
        {
          type: "p",
          text: "Check your tarps and covers in the mirrors from time to time as you drive. A flapping cover can tear loose, uncover the cargo, and block your view or another driver's.",
        },
        { type: "h", text: "Sealed and containerized loads" },
        {
          type: "p",
          text: "**Containerized loads** are used when freight travels part of the way by rail or ship, with trucks handling the start and/or end of the trip. Some containers have their own tiedown devices or locks that attach directly to a special frame. Others are loaded onto flatbed trailers and must be secured just like any other cargo.",
        },
        {
          type: "p",
          text: "With a **sealed load**, you can't inspect the cargo, but you still have to make sure you don't exceed gross weight and axle weight limits.",
        },
        {
          type: "callout",
          tone: "test",
          text: "Know the difference between blocking and bracing, one tiedown per 10 feet with at least two, the half-the-weight working load limit rule, what a header board is for, the two reasons to cover cargo, and that you're still responsible for weight on sealed loads.",
        },
      ],
    },

    // ─────────────────────────────────────────────────────────────
    {
      slug: "special-cargo",
      title: "Special Cargo",
      minutes: 4,
      summary: "Dry bulk, hanging meat, livestock and oversize loads: cargo that moves, sways or needs permits.",
      blocks: [
        {
          type: "p",
          text: "Most cargo sits still once it's secured. Some doesn't. These loads sit high, shift or even move on their own, and they need slower, smoother driving and sometimes special paperwork.",
        },
        {
          type: "p",
          text: "The common thread is the **center of gravity**. On a curve, the load's weight gets thrown toward the outside. The higher the center of gravity, the less of that sideways push it takes to tip the truck over, and cargo that slides or swings toward the outside adds to the push. That's why the advice for nearly every load below is the same: slow down before curves, turn smoothly, and avoid sudden moves.",
        },
        { type: "h", text: "Dry bulk tanks" },
        {
          type: "p",
          text: "**Dry bulk tanks** carry loose products that pour, like cement, flour or plastic pellets. They have a high center of gravity, and the load can shift. Be extra careful, and go slowly, on curves and sharp turns.",
        },
        { type: "h", text: "Hanging meat" },
        {
          type: "p",
          text: "**Hanging meat** (sides of beef, pork or lamb hung from rails in a refrigerated trailer) can be a very unstable load with a high center of gravity. Once it starts to swing, it pushes the trailer with it. Take particular care on sharp curves, like on-ramps and off-ramps, and go slowly.",
        },
        { type: "h", text: "Livestock" },
        {
          type: "p",
          text: "**Livestock** can move around in a trailer, which can make the truck handle unsafely. With less than a full load, use **false bulkheads** (movable partitions) to keep the animals bunched together. Even then, take special care: livestock can lean into curves, which shifts the center of gravity and makes a rollover more likely.",
        },
        {
          type: "check",
          question: {
            id: "cg-c5",
            lesson: "special-cargo",
            q: "You're hauling a partial load of cattle. How do you keep them from moving around in the trailer?",
            choices: ["Tie each animal to the trailer wall", "Use false bulkheads to keep them bunched together", "Spread them evenly through the whole trailer", "Load extra weight in the nose of the trailer"],
            answer: 1,
            why: "False bulkheads keep a partial load bunched together so it can't slosh around. Even then, livestock can lean on curves, so take them slowly.",
          },
        },
        { type: "h", text: "Oversize loads" },
        {
          type: "p",
          text: "Loads that are over-length, over-width and/or overweight need special handling:",
        },
        {
          type: "list",
          items: [
            "**Permits.** Oversize loads need special transit permits.",
            "**Time limits.** Driving is usually limited to certain times.",
            "**Special equipment.** You may need \"wide load\" signs, flashing lights, flags and similar warnings.",
            "**Escorts.** Some loads need a police escort or pilot vehicles carrying warning signs and/or flashing lights.",
          ],
        },
        {
          type: "p",
          text: "These loads take special driving care. A wider or longer load needs more room to turn and more space around it in traffic. A taller one needs you to watch overhead clearance at bridges, signs and wires. A heavier one takes longer to stop and works the brakes harder on downgrades.",
        },
        {
          type: "callout",
          tone: "tip",
          title: "Read the permit, every time",
          text: "An oversize permit spells out your route, your travel times and the equipment you need, and the rules change from state to state. Read it before you roll, and keep it with you.",
        },
        {
          type: "table",
          head: ["Load", "The danger", "What to do"],
          rows: [
            ["Dry bulk", "High center of gravity; load can shift", "Slow down for curves and sharp turns"],
            ["Hanging meat", "Unstable, high center of gravity", "Go slowly, especially on sharp curves and ramps"],
            ["Livestock", "Animals move and lean on curves", "False bulkheads for partial loads; take curves slowly"],
            ["Oversize", "Size and weight beyond normal limits", "Permits, time limits, signs, lights, flags, escorts"],
          ],
        },
        {
          type: "callout",
          tone: "test",
          text: "Expect a question on each: dry bulk and hanging meat have a high center of gravity, livestock need false bulkheads and can lean on curves, and oversize loads need permits and are limited to certain travel times.",
        },
      ],
    },
  ],

  questions: [
    // Inspecting, weight & balance
    {
      id: "cg-1",
      lesson: "inspecting-and-weight",
      q: "You're pulling a sealed trailer that you aren't allowed to open. What are you still responsible for?",
      choices: [
        "Nothing; the shipper is responsible for sealed loads",
        "Making sure you don't exceed gross weight and axle weight limits",
        "Breaking the seal to inspect the cargo at your first stop",
        "Only the trailer's lights and tires",
      ],
      answer: 1,
      why: "You can't inspect inside a sealed load, but you're still responsible for not going over gross and axle weight limits.",
    },
    {
      id: "cg-2",
      lesson: "inspecting-and-weight",
      q: "After your first cargo check, how often should you recheck the load?",
      choices: [
        "Every 3 hours or 150 miles, and after every break",
        "Every 2 hours or 100 miles",
        "Once a day",
        "Every 5 hours or 250 miles",
      ],
      answer: 0,
      why: "Recheck every 3 hours or 150 miles, whichever comes first, and after every break. (2 hours or 100 miles is the hot-weather tire check.)",
    },
    {
      id: "cg-3",
      lesson: "inspecting-and-weight",
      q: "You checked your load an hour ago, then stopped for a 30-minute meal break. Should you check the cargo before pulling out?",
      choices: [
        "No, it's only been an hour",
        "No, unless you hit a pothole",
        "Yes, you should check the cargo after every break",
        "Only if you're hauling hazmat",
      ],
      answer: 2,
      why: "The rule is to inspect cargo and securing devices after every break you take during driving, on top of the 3-hour or 150-mile rechecks.",
    },
    {
      id: "cg-4",
      lesson: "inspecting-and-weight",
      q: "What is the Gross Vehicle Weight Rating (GVWR)?",
      choices: [
        "What the vehicle and load weigh on a scale right now",
        "The weight on the drive axles",
        "The total weight of a tractor, trailer and cargo",
        "The maximum weight of a single vehicle plus its load, as set by the manufacturer",
      ],
      answer: 3,
      why: "The \"R\" means rating: the manufacturer's maximum. GVW is the actual weight of a single vehicle and its load, and GCW is the total for a combination.",
    },
    {
      id: "cg-5",
      lesson: "inspecting-and-weight",
      q: "Gross Combination Weight (GCW) is:",
      choices: [
        "The total weight of the power unit, trailer(s) and cargo",
        "The weight of the cargo only",
        "The most a single vehicle may weigh",
        "The weight on the fifth wheel",
      ],
      answer: 0,
      why: "GCW is the whole combination: power unit plus trailer(s) plus cargo. GCWR is the manufacturer's maximum for that combination.",
    },
    {
      id: "cg-6",
      lesson: "inspecting-and-weight",
      q: "What does a tire's load rating tell you?",
      choices: [
        "How many miles the tire can run",
        "The most weight the tire can safely carry at a specified pressure",
        "The highest speed the tire is built for",
        "How much tread the tire has left",
      ],
      answer: 1,
      why: "Tire load is the maximum safe weight a tire can carry at a specified air pressure. It's printed on the side of each tire.",
    },
    {
      id: "cg-7",
      lesson: "inspecting-and-weight",
      q: "What does a bridge formula do?",
      choices: [
        "Sets a single weight limit for every bridge",
        "Allows more weight on axles that are closer together",
        "Allows less weight on axles that are closer together",
        "Applies only to trucks crossing toll bridges",
      ],
      answer: 2,
      why: "Weight bunched over a short distance is harder on bridges and roads, so the bridge formula permits less maximum axle weight for axles that are closer together.",
    },
    {
      id: "cg-8",
      lesson: "inspecting-and-weight",
      q: "Which is an effect of overloading a truck?",
      choices: [
        "Shorter stopping distances",
        "Better traction in snow",
        "Less strain on the brakes",
        "Gaining too much speed on downgrades",
      ],
      answer: 3,
      why: "An overloaded truck crawls up hills and can gain too much speed going down. It also hurts steering and braking, lengthens stopping distance, and can make the brakes fail.",
    },
    {
      id: "cg-9",
      lesson: "inspecting-and-weight",
      q: "How should you load cargo to keep the center of gravity low?",
      choices: [
        "Put the heaviest items on the bottom, under the lightest",
        "Put the heaviest items on top so they hold the load down",
        "Stack everything as high as possible at the front",
        "Spread the heaviest items along one side",
      ],
      answer: 0,
      why: "A high center of gravity makes rollovers more likely, especially on curves and when swerving. Keep the load as low as you can, with heavy items under light ones.",
    },
    {
      id: "cg-10",
      lesson: "inspecting-and-weight",
      q: "Too much weight on the steering axle can cause:",
      choices: [
        "The drive wheels to spin",
        "Hard steering and damage to the steering axle and tires",
        "The front end to be too light to steer",
        "The trailer to sway",
      ],
      answer: 1,
      why: "Overloading the steering axle makes steering hard and can damage the axle and tires. Too little weight there makes the front too light to steer safely.",
    },
    {
      id: "cg-11",
      lesson: "inspecting-and-weight",
      q: "Someone else loaded and secured your trailer. Which of these is still your responsibility?",
      choices: [
        "Nothing, since the loader is responsible",
        "Only the paperwork",
        "Making sure the cargo doesn't block your view or your access to emergency equipment",
        "Only the cargo's value",
      ],
      answer: 2,
      why: "Whether or not you loaded it, you're responsible for inspecting the cargo, spotting overloads and poor balance, and making sure it's secured and doesn't block your view or emergency equipment.",
    },

    // Securing cargo
    {
      id: "cg-12",
      lesson: "securing-cargo",
      q: "What is blocking?",
      choices: [
        "A tarp that covers the load",
        "Supports that run from the top of the cargo to the trailer walls",
        "Straps that go over the top of the load",
        "Pieces placed snugly against the front, back or sides of cargo and fastened to the deck to keep it from sliding",
      ],
      answer: 3,
      why: "Blocking fits snugly against the cargo and is secured to the deck. Bracing is what runs from the upper part of the cargo to the floor or walls.",
    },
    {
      id: "cg-13",
      lesson: "securing-cargo",
      q: "Why might you use tiedowns inside a closed van trailer?",
      choices: [
        "To keep the cargo from shifting and affecting how the truck handles",
        "Because tiedowns are only allowed in closed vans",
        "To reduce the trailer's GVWR",
        "Tiedowns are never needed in closed vans",
      ],
      answer: 0,
      why: "Walls keep cargo from falling off, but it can still slide around inside. Shifting cargo can change the truck's balance and handling.",
    },
    {
      id: "cg-14",
      lesson: "securing-cargo",
      q: "Using the one-per-10-feet rule, how many tiedowns does a 30-foot load of pipe need at minimum?",
      choices: ["2", "4", "3", "6"],
      answer: 2,
      why: "One tiedown for each 10 feet of cargo means at least 3 for 30 feet. And never fewer than two, however short the load.",
    },
    {
      id: "cg-15",
      lesson: "securing-cargo",
      q: "The combined working load limit of your tiedowns must be at least:",
      choices: [
        "Equal to the weight of the cargo",
        "Half the weight of the cargo",
        "One-quarter of the weight of the cargo",
        "Twice the weight of the cargo",
      ],
      answer: 1,
      why: "Add up the working load limits of all the tiedowns on a piece of cargo; the total must be at least half the cargo's weight.",
    },
    {
      id: "cg-16",
      lesson: "securing-cargo",
      q: "What does a header board (headache rack) do?",
      choices: [
        "Keeps rain off the cargo",
        "Holds the trailer's ID lights",
        "Protects you from cargo shifting forward in a crash or emergency stop",
        "Supports the fifth wheel",
      ],
      answer: 2,
      why: "The front-end header board blocks cargo from sliding forward into the cab. Make sure it's in good condition.",
    },
    {
      id: "cg-17",
      lesson: "securing-cargo",
      q: "What are the two basic reasons for covering cargo?",
      choices: [
        "To hide the cargo from thieves and to reduce wind drag",
        "To protect people from spilled cargo and to protect the cargo from weather",
        "To meet insurance rules and to keep the trailer clean",
        "To keep the load cool and to reduce weight",
      ],
      answer: 1,
      why: "Covers keep cargo from flying off onto other vehicles and keep weather off the load. Spill protection is required in many states.",
    },
    {
      id: "cg-18",
      lesson: "securing-cargo",
      q: "While driving, you see in your mirror that your tarp has started flapping. Why does it matter?",
      choices: [
        "It can tear loose, uncover the cargo, and block your view or other drivers' view",
        "It only matters if the cargo is hazardous",
        "It affects fuel mileage but isn't a safety issue",
        "It doesn't matter as long as the tiedowns are tight",
      ],
      answer: 0,
      why: "A flapping cover can tear loose and become a hazard. Check covers in your mirrors from time to time and fix problems at the next safe stop.",
    },
    {
      id: "cg-19",
      lesson: "securing-cargo",
      q: "Which statement about containerized loads is true?",
      choices: [
        "They never need to be secured",
        "They're used only for refrigerated freight",
        "Truckers may open and inspect them at any time",
        "They're often carried part of the way by rail or ship, and some lock directly to a special frame",
      ],
      answer: 3,
      why: "Containers move between ships, trains and trucks. Some have their own locks that attach to a special frame; others ride on flatbeds and must be secured like any other cargo.",
    },

    // Special cargo
    {
      id: "cg-20",
      lesson: "special-cargo",
      q: "Why do dry bulk tanks need extra care on curves and sharp turns?",
      choices: [
        "They have a high center of gravity and the load can shift",
        "They have weaker brakes than other trailers",
        "They're usually overweight",
        "Their tires are smaller",
      ],
      answer: 0,
      why: "A high center of gravity plus a load that can shift makes rollovers more likely. Slow down for curves and sharp turns.",
    },
    {
      id: "cg-21",
      lesson: "special-cargo",
      q: "You're hauling hanging meat in a refrigerated trailer. Where do you need to be most careful?",
      choices: [
        "On long straight highways",
        "On sharp curves such as on-ramps and off-ramps",
        "When parking on level ground",
        "When the trailer is fully loaded only",
      ],
      answer: 1,
      why: "Hanging meat is an unstable load with a high center of gravity. Go slowly, especially on sharp curves like ramps.",
    },
    {
      id: "cg-22",
      lesson: "special-cargo",
      q: "Why are curves riskier when you're hauling livestock?",
      choices: [
        "Livestock make the trailer heavier on curves",
        "Livestock can lean on curves, shifting the center of gravity and making rollover more likely",
        "Livestock trailers have no suspension",
        "Livestock can only be hauled at night",
      ],
      answer: 1,
      why: "Animals lean into curves, which shifts the center of gravity. Even with false bulkheads, take curves slowly.",
    },
    {
      id: "cg-23",
      lesson: "special-cargo",
      q: "What do over-length, over-width or overweight loads require?",
      choices: [
        "A tanker endorsement",
        "A second driver",
        "Special transit permits",
        "A sealed trailer",
      ],
      answer: 2,
      why: "Oversize loads need special transit permits, and they may also need signs, lights, flags and escort vehicles.",
    },
    {
      id: "cg-24",
      lesson: "special-cargo",
      q: "Which equipment may an oversize load need?",
      choices: [
        "Extra fuel tanks",
        "Snow chains year-round",
        "A hazmat placard",
        "\"Wide load\" signs, flashing lights and flags",
      ],
      answer: 3,
      why: "Oversize loads often need warning signs, flashing lights and flags, and some need a police escort or pilot vehicles.",
    },
    {
      id: "cg-25",
      lesson: "special-cargo",
      q: "When can you usually drive an oversize load?",
      choices: [
        "Any time, once you have the permit",
        "Only at night, when traffic is light",
        "Only during certain times set by the rules and your permit",
        "Only on weekends",
      ],
      answer: 2,
      why: "Driving oversize loads is usually limited to certain times. Your permit spells out when and where you can travel.",
    },
  ],

  cards: [
    { front: "First cargo check after starting a trip", back: "Within the first 50 miles." },
    { front: "How often to recheck cargo after that", back: "Every 3 hours or 150 miles, whichever comes first, and after every break." },
    { front: "GVW vs. GVWR", back: "GVW is a single vehicle's actual weight with its load; GVWR is the manufacturer's maximum." },
    { front: "GCWR", back: "The manufacturer's maximum weight for a specific combination of vehicles plus its load." },
    { front: "Bridge formula", back: "Allows less maximum axle weight for axles that are closer together, to protect bridges and roads." },
    { front: "Too little weight on the drive axles", back: "Poor traction; the drive wheels spin easily." },
    { front: "Too little weight on the steering axle", back: "The front is too light to steer safely." },
    { front: "Blocking vs. bracing", back: "Blocking fits against the cargo's front, back or sides and is fastened to the deck; bracing runs from high on the cargo to the floor or walls." },
    { front: "How many tiedowns?", back: "At least one per 10 feet of cargo, and never fewer than two." },
    { front: "Working load limit rule", back: "The tiedowns' combined working load limit must be at least half the cargo's weight." },
    { front: "Header board (headache rack)", back: "Protects you from cargo sliding forward in a crash or emergency stop." },
    { front: "Two reasons to cover cargo", back: "Protect people from spilled cargo, and protect the cargo from weather." },
    { front: "Dry bulk and hanging meat", back: "High center of gravity: go slowly on curves and sharp turns." },
    { front: "False bulkheads", back: "Keep a partial load of livestock bunched together." },
    { front: "Oversize loads need", back: "Special permits, limited travel times, and sometimes signs, lights, flags and escorts." },
  ],
};

export default mod;

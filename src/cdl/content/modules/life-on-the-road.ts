import type { Module } from "../types";

const mod: Module = {
  slug: "life-on-the-road",
  title: "Life on the Road",
  short: "On the Job",
  blurb:
    "The federal rules you'll live by once you're driving: hours of service, logs and paperwork, roadside inspections, scales, and the Drug & Alcohol Clearinghouse.",
  lessons: [
    // ─────────────────────────────────────────────────────────────
    {
      slug: "hours-of-service",
      title: "Hours of Service",
      minutes: 10,
      summary: "The 11-hour, 14-hour, 30-minute and 60/70-hour rules, the sleeper berth split, and the exceptions you'll actually use.",
      blocks: [
        {
          type: "p",
          text: "Tired drivers crash. **Hours of service** (HOS) rules, found in 49 CFR Part 395, cap how long you can drive and work before you have to rest. These are the rules for drivers of property-carrying trucks, which is what you'll drive with a Class A. Bus drivers follow a different set.",
        },
        {
          type: "numbers",
          items: [
            { value: "11 hours", label: "Most driving after 10 consecutive hours off duty" },
            { value: "14 hours", label: "Driving window after coming on duty" },
            { value: "30 minutes", label: "Break required after 8 hours of driving" },
            { value: "10 hours", label: "Off duty before your clock resets" },
          ],
        },
        { type: "h", text: "The daily limits" },
        {
          type: "p",
          text: "Everything starts with **10 consecutive hours off duty**. That resets your daily clocks.",
        },
        {
          type: "p",
          text: "The moment you start any kind of work, your **14-hour window** opens. You can't drive after the 14th hour. Breaks don't stop the window: lunch, a fuel stop and three hours waiting at a dock all count against it. You can still do non-driving work after the 14th hour, like paperwork, but you can't drive again until you've had another 10 hours off.",
        },
        {
          type: "p",
          text: "Inside that window, you can drive a total of **11 hours**. Once you've driven 11 hours, you're done driving for the day, even if the window has time left.",
        },
        {
          type: "callout",
          tone: "remember",
          title: "10, 14, 11",
          text: "Rest 10 hours, and you get a 14-hour window. Up to 11 of those hours can be behind the wheel.",
        },
        { type: "h", text: "The 30-minute break" },
        {
          type: "p",
          text: "You can't drive once you've had **8 hours of driving** time without a break of at least 30 minutes in a row. It's 8 hours of driving, not 8 hours on duty. The break can be any non-driving status: off duty, sleeper berth, on duty not driving (like fueling, or waiting while you're unloaded), or a mix, as long as the 30 minutes are consecutive. The break doesn't pause your 14-hour window.",
        },
        {
          type: "check",
          question: {
            id: "lr-c1",
            lesson: "hours-of-service",
            q: "You've driven 8 hours since your last break. You then spend 30 minutes in a row at a receiver, watching them unload, with the truck parked. Can you drive again?",
            choices: [
              "No, the break has to be off duty",
              "Yes, 30 straight minutes of on-duty, not-driving time counts as the break",
              "Only after 10 hours off",
              "Only after a 34-hour restart",
            ],
            answer: 1,
            why: "Any 30 consecutive minutes not driving satisfies the break, including on-duty, not-driving time like watching an unload.",
          },
        },
        { type: "h", text: "The weekly limits" },
        {
          type: "p",
          text: "On top of the daily limits, you can't drive after being on duty **60 hours in 7 days** or **70 hours in 8 days**. Which one applies depends on your carrier: 60 hours in 7 days if it doesn't run trucks every day of the week, 70 hours in 8 days if it does.",
        },
        {
          type: "p",
          text: "This limit counts all on-duty time, not just driving, and it rolls. Each day, the oldest day drops off the total. If you've been on duty 68 hours in the last 8 days, you have 2 hours available today, and more free up as old days drop off.",
        },
        {
          type: "p",
          text: "The **34-hour restart** is the shortcut. Take 34 or more consecutive hours off duty, and your 60/70-hour total starts over at zero. It's optional; you can also just let old days roll off.",
        },
        { type: "h", text: "A worked example" },
        {
          type: "p",
          text: "Here's a normal day for a driver who just had 10 hours off. Follow the clocks.",
        },
        {
          type: "table",
          head: ["Time", "Status", "What's happening", "The clocks"],
          rows: [
            ["6:00–6:30 a.m.", "On duty", "Pre-trip inspection", "14-hour window opens: no driving after 8:00 p.m."],
            ["6:30–10:30 a.m.", "Driving", "4 hours on the road", "4 of 11 driving hours used"],
            ["10:30–10:45 a.m.", "On duty", "Fuel stop", "Only 15 minutes, so it isn't the 30-minute break"],
            ["10:45 a.m.–2:45 p.m.", "Driving", "4 more hours", "8 of 11 used, and 8 hours of driving with no break: must stop"],
            ["2:45–3:15 p.m.", "Off duty", "Lunch", "Break done; the window keeps running"],
            ["3:15–6:15 p.m.", "Driving", "3 more hours", "11 of 11 used: done driving for today"],
            ["6:15–6:45 p.m.", "On duty", "Post-trip inspection and DVIR", "Fine: it's work, not driving"],
            ["6:45 p.m.", "Off duty", "10 hours off begins", "Can drive again at 4:45 a.m."],
          ],
        },
        {
          type: "p",
          text: "That day puts 12¼ hours on duty toward the 60/70-hour limit: 11 hours of driving plus 1¼ hours of other work. Now imagine the same driver had waited three hours at a shipper that morning. The window would still close at 8:00 p.m., and they'd run out of window before using all 11 driving hours.",
        },
        {
          type: "check",
          question: {
            id: "lr-c2",
            lesson: "hours-of-service",
            q: "You come on duty at 7:00 a.m. and wait 3 hours at a shipper before you start driving. When does your 14-hour window close?",
            choices: ["7:00 p.m.", "9:00 p.m.", "10:00 p.m.", "Midnight"],
            answer: 1,
            why: "The window opens when you come on duty, not when you start driving. Waiting at the shipper counts against it, so it closes 14 hours after 7:00 a.m.",
          },
        },
        { type: "h", text: "Splitting your rest in the sleeper berth" },
        {
          type: "p",
          text: "If your truck has a sleeper berth, you don't have to take your 10 hours off all at once. You can split them into two periods:",
        },
        {
          type: "list",
          items: [
            "One period of at least **7 consecutive hours** in the sleeper berth.",
            "Another of at least **2 consecutive hours**, off duty, in the sleeper berth, or both.",
            "Together they must add up to at least 10 hours.",
          ],
        },
        {
          type: "p",
          text: "So 7 and 3 works, and so does 8 and 2. A 6 and 4 split doesn't, because neither period reaches 7 hours. The two periods can come in either order.",
        },
        {
          type: "p",
          text: "The payoff: when they're paired, *neither* rest period counts against your 14-hour window. After you finish the second period, you figure your available driving time and window from the end of the first one. Say you drive 6 hours, take 3 hours off duty, drive 5 more, then take 7 hours in the sleeper. When you wake up, your clocks count from the end of that 3-hour break. You've used 5 driving hours and 5 hours of window since then, so you have 6 hours of driving and 9 hours of window left.",
        },
        {
          type: "callout",
          tone: "tip",
          text: "Your ELD shows your available hours, but know the split rule well enough to plan stops around it.",
        },
        { type: "h", text: "Adverse driving conditions" },
        {
          type: "p",
          text: "Sometimes the weather or the road turns bad in a way nobody could have known about when you started: snow, sleet, fog, or unusual road or traffic conditions, like a crash that closes the highway. When that happens, you may extend your 11-hour driving limit and your 14-hour window by up to **2 hours** each to reach safety or finish the run. The key is \"couldn't have known.\" A storm that was in the forecast when you were dispatched doesn't count, and normal rush-hour traffic isn't unusual. The exception doesn't change your 10 hours off or your 60/70-hour limit.",
        },
        { type: "h", text: "The short-haul exception" },
        {
          type: "p",
          text: "Many local drivers don't keep logs at all. You qualify for the short-haul exception if you:",
        },
        {
          type: "list",
          items: [
            "Stay within **150 air miles** of your normal work reporting location (an air mile is a straight-line nautical mile, so that's about 172.6 regular miles), and",
            "Return to that location and are released from work within **14 consecutive hours**.",
          ],
        },
        {
          type: "p",
          text: "Instead of logs, your carrier keeps time records showing when you started, when you were released, and your total hours each day, and holds them for 6 months. Short-haul drivers also don't need the 30-minute break. Everything else still applies: 10 hours off, 11 hours of driving, and the 60/70-hour limit.",
        },
        { type: "h", text: "Personal conveyance and yard moves" },
        {
          type: "p",
          text: "**Personal conveyance** means driving the truck for your own reasons while you're off duty, loaded or empty: from the truck stop to a restaurant, say, or to the nearest safe place to rest when a shipper sends you off the lot after you've run out of hours. It's logged as off duty. The catch is that it can't benefit your carrier, so moving the load closer to the receiver, driving to the terminal or taking the truck to the shop doesn't qualify. Your carrier can limit personal conveyance or forbid it.",
        },
        {
          type: "p",
          text: "A **yard move** is moving a truck around a terminal or a shipper's lot, like shuffling trailers. It's logged as on duty, not driving, and ELDs have a setting for it.",
        },
        {
          type: "callout",
          tone: "warning",
          text: "Never fudge your hours. A false log is a federal violation and can get you put out of service on the spot. Worse, it means a tired driver is behind the wheel of a loaded truck.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      slug: "logs-and-paperwork",
      title: "Logs & Paperwork",
      minutes: 9,
      summary: "Duty statuses, ELDs and who's exempt, what to do when the ELD breaks, the DVIR, bills of lading, and the papers you carry.",
      blocks: [
        {
          type: "p",
          text: "Your **record of duty status** (RODS), usually just called your log, shows what you were doing every minute of every day. It's how you, your carrier and inspectors prove you followed the hours-of-service rules.",
        },
        { type: "h", text: "The four duty statuses" },
        {
          type: "table",
          head: ["Status", "What it means", "Examples"],
          rows: [
            ["Off duty (OFF)", "Free of all work and of responsibility for the truck and load", "Meals, time at home, a night in a motel, personal conveyance"],
            ["Sleeper berth (SB)", "Resting in the truck's sleeper berth", "Sleeping in the bunk on a long run"],
            ["Driving (D)", "Time at the controls of a moving truck", "All time on the road, including sitting in traffic"],
            ["On duty, not driving (ON)", "Working, but not driving", "Inspections, fueling, loading and unloading, waiting at a dock (unless your carrier has released you from all duty), paperwork, drug tests, repairs"],
          ],
        },
        {
          type: "callout",
          tone: "remember",
          text: "If you're working, you're on duty. If the wheels are turning with you at the controls, you're driving. Off duty means free of all responsibility.",
        },
        {
          type: "check",
          question: {
            id: "lr-c3",
            lesson: "logs-and-paperwork",
            q: "You spend two hours at a shipper while they load you, and you have to stay with the truck. How do you log it?",
            choices: ["Off duty", "Sleeper berth", "On duty, not driving", "Driving"],
            answer: 2,
            why: "Waiting at a shipper while you're still responsible for the truck is work. It's on duty, not driving, unless your carrier has relieved you of all duty.",
          },
        },
        { type: "h", text: "Electronic logging devices" },
        {
          type: "p",
          text: "Most drivers who need logs must use an **electronic logging device** (ELD). It connects to the truck's engine and records driving time automatically whenever the truck moves. You log in, pick your other statuses, and certify your log at the end of each day. At an inspection, you show the officer your log on the screen or send it to them electronically.",
        },
        {
          type: "p",
          text: "Some drivers are exempt from the ELD requirement:",
        },
        {
          type: "list",
          items: [
            "Short-haul drivers who qualify for the exception and don't need logs at all.",
            "Drivers who need logs on no more than 8 days in any 30-day period. They can use paper logs.",
            "Driveaway-towaway drivers, when the vehicle being driven is itself the shipment being delivered.",
            "Drivers of older trucks, generally those with an engine built before model year 2000.",
          ],
        },
        {
          type: "p",
          text: "Being exempt from the ELD doesn't always mean you're exempt from logs. Paper logs follow the same hours rules.",
        },
        { type: "h", text: "What to keep in the truck" },
        {
          type: "p",
          text: "If you use an ELD, you must have these on board:",
        },
        {
          type: "list",
          items: [
            "An instruction sheet explaining how to transfer your records to a safety official.",
            "An instruction sheet explaining what to do when the ELD malfunctions.",
            "Enough blank paper log grids for at least **8 days**.",
          ],
        },
        {
          type: "p",
          text: "The instruction sheets can be kept electronically. Since July 2026, you no longer need a copy of the ELD's user manual in the truck (most devices have one built in), but you still have to know how to run the device and pull up your records.",
        },
        { type: "h", text: "When the ELD breaks" },
        {
          type: "steps",
          items: [
            { title: "Note it and tell your carrier", text: "Note the malfunction and give your carrier written notice within **24 hours**." },
            { title: "Rebuild your recent logs", text: "Reconstruct your log on paper for the current 24 hours and the previous 7 days, unless you can get those records off the ELD." },
            { title: "Keep paper logs", text: "Use paper logs (that's what the blank grids are for) until the ELD is fixed." },
            { title: "Carrier fixes it", text: "Your carrier must repair or replace the ELD within 8 days of finding out about the problem." },
          ],
        },
        {
          type: "check",
          question: {
            id: "lr-c4",
            lesson: "logs-and-paperwork",
            q: "Your ELD quits in the middle of a trip. Which records do you rebuild on paper?",
            choices: ["Only today's", "Today's plus the previous 7 days", "The last 30 days", "None; the carrier handles it"],
            answer: 1,
            why: "Reconstruct the current 24 hours and the previous 7 days (unless you can retrieve them), so an officer can still see your last 8 days.",
          },
        },
        { type: "h", text: "The DVIR" },
        {
          type: "p",
          text: "The **driver vehicle inspection report** (DVIR) is your written report on the truck's condition at the end of each day's work. If you drove more than one truck, you write one for each. It covers at least the service brakes (including trailer brake connections), parking brake, steering, lights and reflectors, tires, horn, wipers, mirrors, coupling devices, wheels and rims, and emergency equipment.",
        },
        {
          type: "steps",
          items: [
            { title: "Inspect and report", text: "At the end of the day, list any defect you found or were told about. If you drive a property-carrying truck and found no defects, you don't have to turn in a DVIR." },
            { title: "Carrier repairs", text: "Before the truck runs again, the carrier must repair any defect that affects safety, then certify on the report that it was fixed, or that a repair wasn't needed." },
            { title: "Next driver reviews", text: "Before driving, the next driver reviews the last DVIR. If defects were listed, they sign it to show they've seen that the repairs were certified." },
          ],
        },
        {
          type: "p",
          text: "Carriers keep DVIRs for three months. And no matter what the last report says, you have to be satisfied the truck is safe before you drive it, which is what your pre-trip inspection is for.",
        },
        { type: "h", text: "Shipping papers and bills of lading" },
        {
          type: "p",
          text: "The **bill of lading** (BOL) is the main shipping paper for a load. It's the receipt and the contract between the shipper and the carrier, and it lists the shipper, the receiver (called the consignee), what's being shipped, how many pieces and how much it weighs, plus any special instructions.",
        },
        {
          type: "list",
          items: [
            "At pickup, check the count and the condition of the freight before you sign. Write any shortage or damage on the BOL, because your signature says you received what it lists.",
            "If the trailer is sealed, make sure the seal number on the trailer matches the one on the paperwork.",
            "At delivery, the receiver signs the BOL. That signed copy is your proof of delivery, so keep it and turn it in.",
          ],
        },
        {
          type: "p",
          text: "Hazardous materials have their own shipping paper rules. When you're at the wheel, the papers must be within your reach with your seat belt on, and either easy to see or in a pouch on the driver's door. When you leave the cab, they go on the driver's seat or in that door pouch, where emergency responders will look first.",
        },
        { type: "h", text: "Documents in the cab" },
        {
          type: "p",
          text: "Your carrier sets you up with most of these, but you're the one an officer will ask. Typically you'll carry:",
        },
        {
          type: "table",
          head: ["Document", "Notes"],
          rows: [
            ["Your CDL", "With the right class and endorsements for the load"],
            ["Medical certification", "See below"],
            ["Logs", "The ELD with its instruction sheets and blank paper logs, or paper logs if you're exempt"],
            ["Shipping papers", "Bills of lading, plus hazmat papers and emergency response information when required"],
            ["Registration and permits", "The truck's registration (cab card), fuel tax credentials, and any special permits, such as for an oversize load"],
            ["Annual inspection proof", "A decal or a copy of the truck's most recent periodic inspection report"],
            ["Lease and insurance papers", "Whatever your carrier and state require, such as a copy of the lease if the truck is leased"],
          ],
        },
        {
          type: "p",
          text: "**Medical cards are changing.** Since June 23, 2025, medical examiners send your exam results electronically to FMCSA, which passes them to your state. Your state's driver record is now the official proof that you're medically certified, and you usually won't get a paper card unless you ask for one. During the switch, FMCSA has let drivers use a paper copy as backup proof for a limited time, and states haven't all moved at the same pace. Follow what your carrier and your state tell you, and keep a copy of your certificate until you're sure you don't need it.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      slug: "inspections-and-clearinghouse",
      title: "Inspections, Scales & the Clearinghouse",
      minutes: 10,
      summary: "Roadside inspection levels, out-of-service orders, weigh stations and weight limits, CSA scores, drug and alcohol rules, and English proficiency.",
      blocks: [
        {
          type: "p",
          text: "Out on the road, officers will check you at weigh stations, at inspection sites and sometimes right on the shoulder. Here's what to expect, and what can follow you from one job to the next.",
        },
        { type: "h", text: "Roadside inspections" },
        {
          type: "p",
          text: "Roadside inspections follow standards set by the **Commercial Vehicle Safety Alliance** (CVSA), a group of U.S., Canadian and Mexican enforcement agencies. CVSA defines several inspection levels:",
        },
        {
          type: "table",
          head: ["Level", "Name", "What's checked"],
          rows: [
            ["I", "North American Standard Inspection", "The full inspection: the driver (license, medical certification, logs and hours, seat belt, signs of alcohol or drugs) and the whole vehicle, including underneath it"],
            ["II", "Walk-around driver/vehicle inspection", "The driver checks, plus everything on the vehicle that can be checked without getting under it"],
            ["III", "Driver/credential/administrative inspection", "The driver and paperwork only: license, medical certification, logs, hours and other documents"],
            ["IV", "Special inspection", "A one-time look at one item, usually for a study"],
            ["V", "Vehicle-only inspection", "The full vehicle inspection with no driver present, such as at a terminal"],
            ["VI–VIII", "Special-purpose levels", "An enhanced inspection for certain radioactive shipments (VI), state-mandated programs (VII), and electronic inspections done wirelessly while the truck is moving (VIII)"],
          ],
        },
        {
          type: "p",
          text: "Pass a Level I or Level V inspection with no critical violations and the truck gets a **CVSA decal**. It's good for up to three months, and officers generally won't re-inspect a truck with a current decal unless they spot a problem.",
        },
        {
          type: "callout",
          tone: "tip",
          text: "Keep your paperwork together, know how to send your ELD records, and stay polite. A thorough pre-trip is the best inspection prep there is.",
        },
        { type: "h", text: "Out-of-service orders" },
        {
          type: "p",
          text: "If an inspector finds a serious problem, they can put you or the truck **out of service** (OOS). A vehicle might go out of service for bad brakes, a flat or badly worn tire, or an unsecured load. A driver might go out of service for being over hours, driving without a valid CDL, or showing any sign of alcohol. Out of service means the truck doesn't move until the problem is fixed, whether that takes repairs on the spot, a tow, or waiting out your hours.",
        },
        {
          type: "p",
          text: "Driving while under an out-of-service order is one of the fastest ways to lose your CDL. A first violation brings a disqualification of **at least 180 days** and up to a year, or up to two years if you were hauling placarded hazmat or driving a vehicle built for 16 or more passengers. A second violation within 10 years brings at least 2 years, and up to 5. You and your carrier can also face heavy fines. The penalty is harsh because the order means the truck or the driver is unsafe right now.",
        },
        {
          type: "check",
          question: {
            id: "lr-c5",
            lesson: "inspections-and-clearinghouse",
            q: "An inspector puts your truck out of service for a brake problem late at night. The mechanic can't come until morning, and your load is due at 6 a.m. What do you do?",
            choices: [
              "Drive slowly to the receiver and fix it there",
              "Wait; the truck can't move until the problem is repaired",
              "Drive it if your dispatcher approves",
              "Drive it as long as you stay off the Interstate",
            ],
            answer: 1,
            why: "An out-of-service order means the truck stays put until it's fixed or towed. Ignoring it brings at least a 180-day disqualification for a first offense.",
          },
        },
        { type: "h", text: "Weigh stations and bypass systems" },
        {
          type: "p",
          text: "Weigh stations (scales) check that trucks are within legal weight, and they're a common place for inspections. When a station is open, follow the signs. In general, trucks must pull in unless they've been cleared to bypass, but which vehicles have to stop varies by state.",
        },
        {
          type: "p",
          text: "Many stations weigh you on the ramp with a weigh-in-motion scale, then a sign or light sends you back to the highway or onto the main scale. **Bypass systems** such as PrePass and Drivewyze use a transponder or phone app to check your carrier's credentials and safety record (and sometimes your weight) as you approach. Green means bypass; red means pull in. Running a scale you were told to enter is a violation, and officers do chase trucks that do it.",
        },
        { type: "h", text: "Federal weight limits" },
        {
          type: "numbers",
          items: [
            { value: "80,000 lbs", label: "Most gross vehicle weight on the Interstate" },
            { value: "20,000 lbs", label: "Most on a single axle" },
            { value: "34,000 lbs", label: "Most on a tandem axle" },
          ],
        },
        {
          type: "p",
          text: "These are the federal limits on the Interstate Highway System. A formula based on the number of axles and the distance between them, called the **bridge formula**, can lower your allowed gross weight. It makes sure a heavy truck's weight is spread out enough not to overstress bridges. States can allow different weights on other roads or under older rules, and heavier loads need special permits.",
        },
        {
          type: "p",
          text: "If you're legal on gross weight but heavy on one axle group, you can often fix it by sliding the trailer tandems or the fifth wheel to shift weight. Too heavy overall means cargo has to come off. If you're not sure of your weight, weigh the loaded truck on a certified scale before you get on the highway.",
        },
        {
          type: "check",
          question: {
            id: "lr-c6",
            lesson: "inspections-and-clearinghouse",
            q: "Your rig weighs 78,000 lbs, but the scale shows 36,000 lbs on the drive tandem. Are you legal on the Interstate?",
            choices: [
              "Yes, you're under 80,000 lbs",
              "No, the tandem is over its 34,000-lb limit",
              "Yes, a tandem can carry up to 40,000 lbs",
              "No, you're over the gross limit",
            ],
            answer: 1,
            why: "You have to be legal on every limit at once. The gross is fine, but 36,000 lbs on a tandem is over 34,000, so shift weight by sliding the fifth wheel or the trailer tandems before you go on.",
          },
        },
        { type: "h", text: "CSA scores" },
        {
          type: "p",
          text: "FMCSA's **Compliance, Safety, Accountability** (CSA) program turns inspection violations and crashes into safety scores for each carrier, in categories like Unsafe Driving, Hours-of-Service Compliance and Vehicle Maintenance. Bad scores bring warning letters, more inspections and investigations. Your own record follows you too: employers can see your last 5 years of crashes and 3 years of inspections through FMCSA's Pre-Employment Screening Program.",
        },
        { type: "h", text: "The Drug & Alcohol Clearinghouse" },
        {
          type: "p",
          text: "The **Clearinghouse** is FMCSA's online database of drug and alcohol program violations by CDL and CLP holders: positive tests, refusals to test and other violations, plus each driver's progress through the return-to-duty process. Employers must check it:",
        },
        {
          type: "list",
          items: [
            "Before hiring you, with a full query. You have to register in the Clearinghouse and give your consent electronically.",
            "At least once a year for every driver they employ.",
          ],
        },
        {
          type: "p",
          text: "A violation stays in the Clearinghouse for 5 years, or until you've finished the return-to-duty process and all follow-up testing, whichever is later.",
        },
        {
          type: "p",
          text: "Since **November 18, 2024**, the stakes are higher. If your Clearinghouse status is \"prohibited\" (you have a violation and haven't finished return-to-duty), your state must remove the commercial driving privileges from your license. That's not just losing a job. You lose the CDL itself until your status changes.",
        },
        { type: "h", text: "Getting back: return to duty" },
        {
          type: "steps",
          items: [
            { title: "See a SAP", text: "A **substance abuse professional** (SAP) evaluates you and prescribes education or treatment." },
            { title: "Complete the program", text: "Finish everything the SAP prescribed. The SAP then does a follow-up evaluation." },
            { title: "Pass a return-to-duty test", text: "Take a return-to-duty test (drug tests are directly observed). Once your employer reports the negative result, your status changes to \"not prohibited\" and your state can restore your commercial privileges." },
            { title: "Follow-up testing", text: "Expect unannounced follow-up tests: at least 6 in your first 12 months back, and possibly for up to 5 years." },
          ],
        },
        { type: "h", text: "Drug and alcohol testing" },
        {
          type: "p",
          text: "As a CDL driver, you're tested before you're hired (you need a negative drug test before you drive), at random, after certain crashes, when a trained supervisor has reasonable suspicion, and during return-to-duty and follow-up. Random means picked by chance from all drivers, so you can be picked twice in a row or not at all. When you're told to test, go straight to the collection site.",
        },
        {
          type: "p",
          text: "Refusing a test counts the same as testing positive, and so do tampering with a sample and failing to show up. On alcohol, any detectable amount takes you out of service for **24 hours**, and 0.04% or more is a violation that sends you through return-to-duty.",
        },
        {
          type: "callout",
          tone: "warning",
          text: "A refusal is not a way out. It's treated as a positive, it stays in the Clearinghouse for at least five years, and it stops your driving career until you complete return-to-duty.",
        },
        { type: "h", text: "English proficiency" },
        {
          type: "p",
          text: "Federal rules have long required that a commercial driver can read and speak English well enough to talk with the public, understand road signs, answer an officer's questions and fill out reports and records. Since June 2025, inspectors have been putting drivers who can't meet that standard out of service at roadside, and FMCSA has proposed writing that enforcement into the regulations. The details are still changing, so check current FMCSA guidance before you rely on anything specific.",
        },
      ],
    },
  ],
  questions: [
    // hours-of-service
    {
      id: "lr-1",
      lesson: "hours-of-service",
      q: "After 10 consecutive hours off duty, how many hours can a property-carrying driver drive?",
      choices: ["8", "10", "14", "11"],
      answer: 3,
      why: "You get up to 11 hours of driving, and all of it has to fit inside the 14-hour window that starts when you come on duty.",
    },
    {
      id: "lr-2",
      lesson: "hours-of-service",
      q: "You take a one-hour lunch break off duty in the middle of your day. What does that do to your 14-hour window?",
      choices: [
        "It pauses the window for an hour",
        "Nothing; the window keeps running",
        "It resets the window",
        "It adds an hour to your driving limit",
      ],
      answer: 1,
      why: "Ordinary breaks don't stop the 14-hour window. Only 10 hours off resets it, and only a qualifying sleeper berth split is left out of it.",
    },
    {
      id: "lr-3",
      lesson: "hours-of-service",
      q: "Which of these satisfies the 30-minute break requirement?",
      choices: [
        "30 minutes of driving at reduced speed",
        "Two 15-minute stops an hour apart",
        "30 consecutive minutes of fueling and paperwork with the truck parked",
        "A 20-minute nap in the sleeper berth",
      ],
      answer: 2,
      why: "The break must be at least 30 minutes in a row not driving. On-duty work like fueling counts, but two short stops don't add together.",
    },
    {
      id: "lr-4",
      lesson: "hours-of-service",
      q: "Your carrier runs trucks every day of the week. What's your on-duty limit?",
      choices: ["60 hours in 7 days", "70 hours in 8 days", "70 hours in 7 days", "80 hours in 8 days"],
      answer: 1,
      why: "Carriers that operate every day use the 70-hours-in-8-days limit. Carriers that don't use 60 hours in 7 days.",
    },
    {
      id: "lr-5",
      lesson: "hours-of-service",
      q: "What does a 34-hour restart do?",
      choices: [
        "Resets your 60/70-hour total to zero",
        "Gives you 2 extra hours of driving",
        "Lets you skip the 30-minute break for a week",
        "Extends your 14-hour window to 16 hours",
      ],
      answer: 0,
      why: "Taking 34 or more consecutive hours off duty starts a new 7- or 8-day period, so your on-duty total goes back to zero.",
    },
    {
      id: "lr-6",
      lesson: "hours-of-service",
      q: "Which split of your 10 hours off qualifies under the sleeper berth rule?",
      choices: [
        "6 hours in the sleeper and 4 off duty",
        "5 hours in the sleeper and 5 off duty",
        "7 hours in the sleeper and 1 off duty",
        "8 hours in the sleeper and 2 off duty",
      ],
      answer: 3,
      why: "One period must be at least 7 hours in the sleeper berth and the other at least 2 hours, totaling at least 10. That allows 7/3 and 8/2.",
    },
    {
      id: "lr-7",
      lesson: "hours-of-service",
      q: "A snowstorm that wasn't in the forecast when you were dispatched slows you down. How much can you extend your driving limit and 14-hour window?",
      choices: ["Up to 2 hours", "Not at all", "Up to 1 hour", "Up to 4 hours"],
      answer: 0,
      why: "Adverse driving conditions that couldn't have been known at dispatch let you extend both the 11-hour and 14-hour limits by up to 2 hours.",
    },
    {
      id: "lr-8",
      lesson: "hours-of-service",
      q: "To use the short-haul exception, a driver must stay within what distance of the work reporting location and be released within how long?",
      choices: ["100 air miles; 12 hours", "150 air miles; 14 hours", "150 air miles; 16 hours", "250 air miles; 14 hours"],
      answer: 1,
      why: "Short-haul drivers stay within 150 air miles and are released within 14 hours. In exchange, they keep time records instead of logs.",
    },
    {
      id: "lr-9",
      lesson: "hours-of-service",
      q: "Which of these counts as personal conveyance?",
      choices: [
        "Driving to the terminal after a delivery",
        "Taking the truck to the shop for repairs",
        "Moving the load closer to the receiver overnight",
        "Driving off duty from a truck stop to a restaurant",
      ],
      answer: 3,
      why: "Personal conveyance is off-duty driving for your own reasons. Anything that helps the carrier, like advancing the load or going to the shop, doesn't qualify.",
    },
    // logs-and-paperwork
    {
      id: "lr-10",
      lesson: "logs-and-paperwork",
      q: "Which of these is NOT one of the four duty statuses?",
      choices: ["Off duty", "Sleeper berth", "On duty, not driving", "Waiting time"],
      answer: 3,
      why: "The four statuses are off duty, sleeper berth, driving, and on duty not driving. Waiting at a dock is usually logged as on duty, not driving.",
    },
    {
      id: "lr-11",
      lesson: "logs-and-paperwork",
      q: "Which driver is generally exempt from using an ELD?",
      choices: [
        "A long-haul driver in a 2015 truck",
        "A driver whose truck has a 1998 engine",
        "A driver who keeps logs 20 days a month",
        "Any driver hauling hazmat",
      ],
      answer: 1,
      why: "Trucks with engines built before model year 2000 are generally exempt. Drivers who need logs more than 8 days in 30 must use an ELD.",
    },
    {
      id: "lr-12",
      lesson: "logs-and-paperwork",
      q: "When an ELD malfunctions, how soon must you give your carrier written notice?",
      choices: ["Within 1 hour", "Within 8 days", "Within 24 hours", "At the end of the trip"],
      answer: 2,
      why: "You have 24 hours to notify the carrier in writing. The carrier then has 8 days to repair or replace the ELD.",
    },
    {
      id: "lr-13",
      lesson: "logs-and-paperwork",
      q: "How many days of blank paper logs must you carry along with an ELD?",
      choices: ["At least 8", "At least 3", "At least 7", "At least 30"],
      answer: 0,
      why: "You need blank log grids for at least 8 days, so you can keep legal records if the ELD fails mid-trip.",
    },
    {
      id: "lr-14",
      lesson: "logs-and-paperwork",
      q: "The driver before you listed a brake defect on the DVIR, and the carrier certified the repair. What must you do before driving?",
      choices: [
        "Nothing; the carrier handled it",
        "Write a new DVIR first",
        "Call the state to report the defect",
        "Review the report and sign it to acknowledge the repair",
      ],
      answer: 3,
      why: "The next driver must review the last DVIR and, when defects were listed, sign it to show the repairs were certified.",
    },
    {
      id: "lr-15",
      lesson: "logs-and-paperwork",
      q: "What is a bill of lading?",
      choices: [
        "A permit for an oversize load",
        "The receipt and contract describing a shipment between shipper and carrier",
        "Your record of duty status",
        "The truck's registration",
      ],
      answer: 1,
      why: "The bill of lading lists the shipper, receiver, freight, piece count and weight. Your signature says you received what it lists.",
    },
    // inspections-and-clearinghouse
    {
      id: "lr-16",
      lesson: "inspections-and-clearinghouse",
      q: "Which CVSA inspection level is the full inspection of both the driver and the vehicle?",
      choices: ["Level III", "Level V", "Level I", "Level VIII"],
      answer: 2,
      why: "Level I, the North American Standard Inspection, covers the driver's credentials and hours and the whole vehicle, including underneath.",
    },
    {
      id: "lr-17",
      lesson: "inspections-and-clearinghouse",
      q: "What's the minimum disqualification for a first conviction of driving under an out-of-service order, when you weren't hauling hazmat or passengers?",
      choices: ["180 days", "30 days", "60 days", "3 years"],
      answer: 0,
      why: "A first violation brings at least 180 days and up to a year. An out-of-service order means the truck or driver is unsafe right now.",
    },
    {
      id: "lr-18",
      lesson: "inspections-and-clearinghouse",
      q: "What's the federal weight limit for a single axle on the Interstate?",
      choices: ["12,000 lbs", "20,000 lbs", "34,000 lbs", "40,000 lbs"],
      answer: 1,
      why: "The federal Interstate limits are 20,000 lbs on a single axle, 34,000 lbs on a tandem and 80,000 lbs gross.",
    },
    {
      id: "lr-19",
      lesson: "inspections-and-clearinghouse",
      q: "Since November 18, 2024, what happens when a driver's Clearinghouse status is \"prohibited\"?",
      choices: [
        "The state removes the commercial privileges from the driver's license",
        "Nothing until the employer's next annual query",
        "The driver gets a warning letter",
        "The driver may keep driving within the state",
      ],
      answer: 0,
      why: "Under the second Clearinghouse rule, states must downgrade the license of any driver in prohibited status until return-to-duty is complete.",
    },
    {
      id: "lr-20",
      lesson: "inspections-and-clearinghouse",
      q: "After a drug test violation, what's the first step back to driving?",
      choices: [
        "Wait 30 days",
        "Retake the CDL road test",
        "Pass a drug test at any clinic",
        "Be evaluated by a substance abuse professional (SAP)",
      ],
      answer: 3,
      why: "Return-to-duty starts with a SAP evaluation, then education or treatment, a follow-up evaluation and a negative return-to-duty test.",
    },
    {
      id: "lr-21",
      lesson: "inspections-and-clearinghouse",
      q: "You're selected for a random drug test and refuse. How is that treated?",
      choices: [
        "As a warning",
        "As a missed appointment you can reschedule",
        "The same as a positive test",
        "As a matter between you and your carrier only",
      ],
      answer: 2,
      why: "A refusal counts the same as a positive test. It goes in the Clearinghouse and you can't drive until you complete return-to-duty.",
    },
  ],
  cards: [
    { front: "Daily driving limit", back: "11 hours, after 10 consecutive hours off duty." },
    { front: "The 14-hour window", back: "No driving after the 14th hour since coming on duty; breaks don't stop it." },
    { front: "30-minute break", back: "Required after 8 hours of driving; any 30 straight minutes not driving counts." },
    { front: "Weekly on-duty limits", back: "60 hours in 7 days, or 70 hours in 8 days if the carrier runs every day." },
    { front: "34-hour restart", back: "34 or more consecutive hours off duty resets the 60/70-hour total to zero." },
    { front: "Sleeper berth split", back: "At least 7 hours in the sleeper plus at least 2 more, totaling 10; paired, neither counts against the 14." },
    { front: "Adverse driving conditions", back: "Unforeseeable bad weather or road conditions: up to 2 extra hours of driving and window." },
    { front: "Short-haul exception", back: "Within 150 air miles and released within 14 hours: time records instead of logs, no 30-minute break." },
    { front: "The four duty statuses", back: "Off duty, sleeper berth, driving, on duty not driving." },
    { front: "When the ELD malfunctions", back: "Tell the carrier in writing within 24 hours; paper logs for today and the past 7 days; carrier fixes it within 8 days." },
    { front: "Federal Interstate weight limits", back: "80,000 lbs gross, 20,000 lbs single axle, 34,000 lbs tandem." },
    { front: "Driving under an out-of-service order", back: "At least 180 days' disqualification for a first offense." },
    { front: "Clearinghouse \"prohibited\" status", back: "Your state removes your CDL privileges until you finish return-to-duty." },
  ],
};

export default mod;

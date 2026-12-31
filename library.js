const DEFAULT_LIBRARY = [
  {
    "id": 0,
    "region": "U",
    "name": "Bench press",
    "equipment": [
      "free"
    ],
    "muscles": [
      "Chest",
      "Front deltoids",
      "Triceps"
    ],
    "variants": [
      "Flat",
      "Incline"
    ],
    "requires": "bench"
  },
  {
    "id": 1,
    "region": "U",
    "name": "Chest press",
    "equipment": [
      "machine"
    ],
    "muscles": [
      "Chest",
      "Front deltoids",
      "Triceps"
    ],
    "variants": []
  },
  {
    "id": 2,
    "region": "U",
    "name": "Push-ups",
    "equipment": [
      "body"
    ],
    "muscles": [
      "Chest",
      "Triceps",
      "Front deltoids"
    ],
    "variants": [
      "Incline"
    ],
    "requires": "bench"
  },
  {
    "id": 3,
    "region": "U",
    "name": "Shoulder press",
    "equipment": [
      "free"
    ],
    "muscles": [
      "Front deltoids",
      "Lateral deltoids",
      "Triceps"
    ],
    "variants": [
      "Dumbbell",
      "Barbell"
    ],
    "primaryCount": 2
  },
  {
    "id": 4,
    "region": "U",
    "name": "Lateral raises",
    "equipment": [
      "free"
    ],
    "muscles": [
      "Lateral deltoids"
    ],
    "variants": []
  },
  {
    "id": 5,
    "region": "U",
    "name": "Prone swimmers",
    "equipment": [
      "body"
    ],
    "muscles": [
      "Rear deltoids",
      "Rotator cuff",
      "Middle back"
    ],
    "variants": [
      "Bench-supported"
    ],
    "requires": "bench"
  },
  {
    "id": 6,
    "region": "U",
    "name": "Shoulder external rotation",
    "equipment": [
      "free"
    ],
    "muscles": [
      "Rotator cuff"
    ],
    "variants": [
      "Knee-supported partial ROM"
    ]
  },
  {
    "id": 7,
    "region": "U",
    "name": "Dumbbell row",
    "equipment": [
      "free"
    ],
    "muscles": [
      "Middle back",
      "Lats",
      "Rear deltoids",
      "Biceps"
    ],
    "variants": [
      "Single-arm, standing bench-supported; both feet on floor"
    ],
    "requires": "bench",
    "primaryCount": 2
  },
  {
    "id": 8,
    "region": "U",
    "name": "TRX row",
    "equipment": [
      "trx"
    ],
    "muscles": [
      "Middle back",
      "Lats",
      "Biceps",
      "Rear deltoids"
    ],
    "variants": [],
    "primaryCount": 2
  },
  {
    "id": 9,
    "region": "U",
    "name": "Seated cable row",
    "equipment": [
      "machine"
    ],
    "muscles": [
      "Middle back",
      "Lats",
      "Biceps",
      "Rear deltoids"
    ],
    "variants": [],
    "primaryCount": 2
  },
  {
    "id": 10,
    "region": "U",
    "name": "Inverted row",
    "equipment": [
      "body"
    ],
    "muscles": [
      "Middle back",
      "Lats",
      "Biceps",
      "Rear deltoids"
    ],
    "variants": [
      "Bar-supported"
    ],
    "requires": "bar",
    "primaryCount": 2
  },
  {
    "id": 11,
    "region": "U",
    "name": "Lat pulldown",
    "equipment": [
      "machine"
    ],
    "muscles": [
      "Lats",
      "Biceps"
    ],
    "variants": []
  },
  {
    "id": 12,
    "region": "U",
    "name": "Assisted pull-ups",
    "equipment": [
      "machine"
    ],
    "muscles": [
      "Lats",
      "Biceps"
    ],
    "variants": []
  },
  {
    "id": 13,
    "region": "U",
    "name": "Farmer's carry",
    "equipment": [
      "free"
    ],
    "muscles": [
      "Traps & grip",
      "Forearms"
    ],
    "variants": [
      "Dumbbells"
    ],
    "primaryCount": 1
  },
  {
    "id": 14,
    "region": "U",
    "name": "Wrist extensions",
    "equipment": [
      "free"
    ],
    "muscles": [
      "Forearms"
    ],
    "variants": []
  },
  {
    "id": 15,
    "region": "U",
    "name": "Bicep curls",
    "equipment": [
      "free"
    ],
    "muscles": [
      "Biceps"
    ],
    "variants": [
      "Regular",
      "Hammer"
    ]
  },
  {
    "id": 16,
    "region": "U",
    "name": "Cable bicep curls",
    "equipment": [
      "machine"
    ],
    "muscles": [
      "Biceps"
    ],
    "variants": [
      "Straight bar"
    ]
  },
  {
    "id": 17,
    "region": "U",
    "name": "Overhead tricep extensions",
    "equipment": [
      "free"
    ],
    "muscles": [
      "Triceps"
    ],
    "variants": [
      "Dumbbells"
    ]
  },
  {
    "id": 18,
    "region": "U",
    "name": "Tricep extensions",
    "equipment": [
      "machine"
    ],
    "muscles": [
      "Triceps"
    ],
    "variants": []
  },
  {
    "id": 19,
    "region": "U",
    "name": "Tricep pushdowns",
    "equipment": [
      "machine"
    ],
    "muscles": [
      "Triceps"
    ],
    "variants": []
  },
  {
    "id": 20,
    "region": "L",
    "name": "Leg extensions",
    "equipment": [
      "machine"
    ],
    "muscles": [
      "Quads"
    ],
    "variants": []
  },
  {
    "id": 21,
    "region": "L",
    "name": "Squats",
    "equipment": [
      "body",
      "free"
    ],
    "muscles": [
      "Quads",
      "Glutes",
      "Inner thighs"
    ],
    "variants": [
      "Bodyweight",
      "Kettlebell"
    ],
    "primaryCount": 2
  },
  {
    "id": 22,
    "region": "L",
    "name": "Lunges",
    "equipment": [
      "body",
      "free"
    ],
    "muscles": [
      "Quads",
      "Glutes",
      "Outer glutes"
    ],
    "variants": [
      "Forward",
      "Walking",
      "Stationary"
    ],
    "extraVariation": {
      "label": "Step length",
      "options": [
        "Short step (quads)",
        "Long step (glutes)"
      ]
    },
    "primaryCount": 2
  },
  {
    "id": 23,
    "region": "L",
    "name": "Leg press",
    "equipment": [
      "machine"
    ],
    "muscles": [
      "Quads",
      "Glutes"
    ],
    "variants": [
      "Both legs"
    ],
    "primaryCount": 2
  },
  {
    "id": 24,
    "region": "L",
    "name": "Bulgarian split squats",
    "equipment": [
      "free"
    ],
    "muscles": [
      "Quads",
      "Glutes",
      "Outer glutes",
      "Inner thighs"
    ],
    "variants": [
      "Close stance (quads)",
      "Medium stance (balanced)",
      "Far stance (glutes)"
    ],
    "extraVariation": {
      "label": "Weight placement",
      "options": [
        "Both hands",
        "One hand (opposite working leg)"
      ]
    },
    "requires": "bench",
    "primaryCount": 2
  },
  {
    "id": 25,
    "region": "L",
    "name": "Hamstring curls",
    "equipment": [
      "machine"
    ],
    "muscles": [
      "Hamstrings"
    ],
    "variants": [
      "Lying",
      "Standing single-leg"
    ]
  },
  {
    "id": 26,
    "region": "L",
    "name": "Kettlebell swings",
    "equipment": [
      "free"
    ],
    "muscles": [
      "Hamstrings",
      "Glutes"
    ],
    "variants": [],
    "primaryCount": 2
  },
  {
    "id": 27,
    "region": "L",
    "name": "Glute extensions",
    "equipment": [
      "body"
    ],
    "muscles": [
      "Glutes",
      "Hamstrings",
      "Lower back"
    ],
    "variants": [
      "Roman chair, glute-focused"
    ],
    "requires": "roman"
  },
  {
    "id": 28,
    "region": "L",
    "name": "Glute bridges",
    "equipment": [
      "body"
    ],
    "muscles": [
      "Glutes"
    ],
    "variants": [
      "Single-leg",
      "Alternating legs"
    ]
  },
  {
    "id": 29,
    "region": "L",
    "name": "Copenhagen plank",
    "equipment": [
      "body"
    ],
    "muscles": [
      "Inner thighs",
      "Lateral stability"
    ],
    "variants": [],
    "requires": "bench",
    "primaryCount": 2
  },
  {
    "id": 30,
    "region": "L",
    "name": "Hip flexion",
    "equipment": [
      "machine"
    ],
    "muscles": [
      "Hip flexors"
    ],
    "variants": [
      "Standing, single-leg resistance"
    ]
  },
  {
    "id": 31,
    "region": "L",
    "name": "90/90 hip switches",
    "equipment": [
      "body"
    ],
    "muscles": [
      "Hip rotators"
    ],
    "variants": [
      "Alternating sides"
    ]
  },
  {
    "id": 32,
    "region": "L",
    "name": "Calf raises",
    "equipment": [
      "body"
    ],
    "muscles": [
      "Calves"
    ],
    "variants": [
      "Both legs, elevated platform, full ROM"
    ],
    "requires": "platform"
  },
  {
    "id": 33,
    "region": "L",
    "name": "Box jumps",
    "equipment": [
      "body"
    ],
    "muscles": [
      "Quads",
      "Glutes",
      "Calves"
    ],
    "variants": [],
    "requires": "box"
  },
  {
    "id": 34,
    "region": "L",
    "name": "Vertical jumps",
    "equipment": [
      "body"
    ],
    "muscles": [
      "Quads",
      "Glutes",
      "Calves"
    ],
    "variants": [
      "In place"
    ]
  },
  {
    "id": 35,
    "region": "C",
    "name": "Crunches",
    "equipment": [
      "body"
    ],
    "muscles": [
      "Abdominals"
    ],
    "variants": [
      "Regular",
      "Toe-touch"
    ]
  },
  {
    "id": 36,
    "region": "C",
    "name": "Knee raises",
    "equipment": [
      "body"
    ],
    "muscles": [
      "Abdominals",
      "Hip flexors"
    ],
    "variants": [
      "Hanging"
    ],
    "requires": "bar"
  },
  {
    "id": 37,
    "region": "C",
    "name": "Heel touches",
    "equipment": [
      "body"
    ],
    "muscles": [
      "Obliques"
    ],
    "variants": [
      "Alternating"
    ]
  },
  {
    "id": 38,
    "region": "C",
    "name": "Planks",
    "equipment": [
      "body"
    ],
    "muscles": [
      "Deep core",
      "Anti-extension"
    ],
    "variants": [
      "High plank (hands)",
      "Forearm plank"
    ],
    "primaryCount": 2
  },
  {
    "id": 39,
    "region": "C",
    "name": "Superman planks",
    "equipment": [
      "body"
    ],
    "muscles": [
      "Deep core"
    ],
    "variants": [],
    "primaryCount": 1
  },
  {
    "id": 40,
    "region": "C",
    "name": "Ab roller rollouts",
    "equipment": [
      "wheel"
    ],
    "muscles": [
      "Anti-extension",
      "Abdominals"
    ],
    "variants": [],
    "primaryCount": 2
  },
  {
    "id": 41,
    "region": "C",
    "name": "Hollow body hold",
    "equipment": [
      "body"
    ],
    "muscles": [
      "Anti-extension",
      "Abdominals"
    ],
    "variants": [],
    "primaryCount": 2
  },
  {
    "id": 42,
    "region": "C",
    "name": "Side planks",
    "equipment": [
      "body"
    ],
    "muscles": [
      "Lateral stability",
      "Obliques"
    ],
    "variants": [],
    "primaryCount": 2
  },
  {
    "id": 43,
    "region": "C",
    "name": "Suitcase carry",
    "equipment": [
      "free"
    ],
    "muscles": [
      "Lateral stability",
      "Obliques",
      "Traps & grip",
      "Anti-rotation"
    ],
    "variants": [
      "Single dumbbell"
    ],
    "primaryCount": 2
  }
];

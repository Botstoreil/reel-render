export default {
 "s1": {
  "scene": "chain",
  "title": [
   "NEVER PAY FOR",
   "A NEW CHAIN"
  ],
  "flash": [
   "never"
  ],
  "state": {
   "rust": 0.8,
   "wear": 0.9,
   "sag": 55
  },
  "tags": [
   [
    "worn",
    "WORN OUT EARLY"
   ]
  ],
  "stamp": [
   "twice",
   "x"
  ],
  "cam": [
   [
    0,
    -40,
    -110,
    1.9
   ],
   [
    1.0,
    -20,
    -60,
    1.6
   ],
   [
    2.4,
    260,
    40,
    1.1
   ]
  ]
 },
 "s2": {
  "scene": "chain",
  "title": [
   "COSTS",
   "FAR MORE"
  ],
  "state": {
   "rust": 0.8,
   "wear": 0.9,
   "sag": 55
  },
  "tags": [
   [
    "new",
    "NEW CHAIN + SPROCKETS"
   ],
   [
    "more",
    "COSTS FAR MORE"
   ]
  ]
 },
 "s3": {
  "scene": "chain",
  "title": [
   "GRIT +",
   "DRY CHAIN"
  ],
  "state": {
   "rust": 0.6,
   "paste": [
    0,
    1,
    "grit"
   ],
   "noise": [
    0,
    1,
    "dry"
   ]
  },
  "tags": [
   [
    "grit",
    "GRIT"
   ],
   [
    "dry",
    "DRY CHAIN"
   ]
  ]
 },
 "s4": {
  "scene": "chain",
  "title": [
   "SPRAY, BRUSH,",
   "RINSE"
  ],
  "state": {
   "good": 1,
   "paste": [
    1,
    0,
    "rinse",
    0.8
   ],
   "rust": [
    0.5,
    0,
    "rinse",
    0.8
   ]
  },
  "props": [
   {
    "p": "clean",
    "from": "spray",
    "to": "brush"
   },
   {
    "p": "brush",
    "from": "brush",
    "to": "rinse"
   },
   {
    "p": "rinse",
    "from": "rinse"
   }
  ],
  "tags": [
   [
    "spray",
    "SPRAY"
   ],
   [
    "brush",
    "BRUSH"
   ],
   [
    "rinse",
    "RINSE"
   ]
  ],
  "cam": [
   [
    0,
    280,
    -200,
    1.35
   ],
   [
    2.5,
    290,
    -195,
    1.3
   ]
  ]
 },
 "s5": {
  "scene": "chain",
  "title": [
   "ONE DROP",
   "PER ROLLER"
  ],
  "state": {
   "good": 1,
   "slow": 1,
   "shine": [
    0.1,
    0.8,
    "drop",
    1.0
   ]
  },
  "props": [
   {
    "p": "wax"
   }
  ],
  "tags": [
   [
    "drop",
    "LINK WAX"
   ]
  ],
  "cam": [
   [
    0,
    285,
    -205,
    1.45
   ],
   [
    1.8,
    300,
    -200,
    1.55
   ]
  ]
 },
 "s6": {
  "scene": "kit",
  "title": [
   "ABOUT 10",
   "MINUTES"
  ],
  "tags": [
   [
    "minutes",
    "START TO FINISH"
   ]
  ]
 },
 "s7": {
  "scene": "kit",
  "end": [
   "10 MINUTES NOW.",
   "NOT A NEW CHAIN."
  ],
  "endAt": "not"
 },
 "s8": {
  "img": "full"
 }
};

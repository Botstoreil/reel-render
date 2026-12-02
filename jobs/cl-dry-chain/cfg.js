export default {
 "s1": {
  "scene": "chain",
  "title": [
   "NEVER RIDE",
   "A DRY CHAIN"
  ],
  "flash": [
   "never",
   "dry"
  ],
  "state": {
   "rust": 0.35,
   "noise": [
    0,
    1,
    "squeak"
   ]
  },
  "tags": [
   [
    "squeak",
    "SQUEAK SQUEAK"
   ],
   [
    "dry",
    "DRY CHAIN"
   ]
  ],
  "cam": [
   [
    0,
    160,
    -150,
    2.2
   ],
   [
    3,
    240,
    -140,
    2.0
   ]
  ]
 },
 "s2": {
  "scene": "chain",
  "title": [
   "METAL ON",
   "METAL"
  ],
  "state": {
   "rust": 0.4,
   "noise": 1
  },
  "tags": [
   [
    "grinds",
    "GRINDING"
   ],
   [
    "wheel",
    "EVERY TURN"
   ]
  ]
 },
 "s3": {
  "scene": "chain",
  "title": [
   "WORN OUT",
   "FAST"
  ],
  "state": {
   "rust": 0.5,
   "noise": 0.6,
   "wear": [
    0,
    1,
    "sprockets",
    0.6
   ],
   "sag": [
    16,
    60,
    "stretches"
   ]
  },
  "tags": [
   [
    "rollers",
    "WORN ROLLERS"
   ],
   [
    "stretches",
    "STRETCHED"
   ],
   [
    "sprockets",
    "WORN SPROCKETS"
   ]
  ],
  "stamp": [
   "sprockets",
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
 "s4": {
  "scene": "chain",
  "title": [
   "START",
   "CLEAN"
  ],
  "state": {
   "good": 1,
   "shine": 0.1
  },
  "tags": [
   [
    "clean",
    "CLEAN CHAIN"
   ],
   [
    "warm",
    "WARM IT UP"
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
    1.2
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
   ],
   [
    "inside",
    "INSIDE RUN"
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
  "scene": "chain",
  "title": [
   "LET IT",
   "SET"
  ],
  "state": {
   "good": 1,
   "shine": 0.8
  },
  "tags": [
   [
    "set",
    "LET IT SET"
   ],
   [
    "stays",
    "STAYS ON"
   ]
  ]
 },
 "s7": {
  "scene": "chain",
  "end": [
   "QUIET CHAIN.",
   "HAPPY SPROCKETS."
  ],
  "endAt": "happy",
  "state": {
   "good": 1,
   "shine": 0.8
  }
 },
 "s8": {
  "img": "wax"
 }
};

export default {
 "s1": {
  "scene": "chain",
  "title": [
   "NEVER RIDE",
   "RIGHT AWAY"
  ],
  "flash": [
   "never"
  ],
  "state": {
   "good": 1,
   "shine": 1,
   "sling": [
    0,
    0.5,
    "ride",
    1.0
   ]
  },
  "tags": [
   [
    "waxed",
    "JUST WAXED"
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
  "scene": "wheel",
  "title": [
   "IT FLINGS",
   "OFF"
  ],
  "state": {
   "sling": [
    0.1,
    0.8,
    "flings",
    1.2
   ]
  },
  "tags": [
   [
    "wet",
    "WET WAX"
   ],
   [
    "flings",
    "FLUNG OFF"
   ]
  ]
 },
 "s3": {
  "scene": "chain",
  "title": [
   "DRY",
   "AGAIN"
  ],
  "state": {
   "sling": 0.2,
   "shine": [
    0.8,
    0,
    "dry",
    1.0
   ],
   "noise": [
    0,
    0.6,
    "dry"
   ]
  },
  "tags": [
   [
    "wheel",
    "ON THE WHEEL"
   ],
   [
    "dry",
    "DRY AGAIN"
   ]
  ]
 },
 "s4": {
  "scene": "chain",
  "title": [
   "WAX IT",
   "WARM"
  ],
  "state": {
   "good": 1
  },
  "tags": [
   [
    "warm",
    "WARM CHAIN"
   ],
   [
    "ride",
    "AFTER A RIDE"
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
    "1 DROP PER ROLLER"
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
   "slow": 1,
   "shine": 0.8
  },
  "tags": [
   [
    "set",
    "LET IT SET"
   ],
   [
    "ride",
    "THEN RIDE"
   ]
  ]
 },
 "s7": {
  "scene": "chain",
  "end": [
   "WAX IT WARM.",
   "LET IT SET."
  ],
  "endAt": "let",
  "state": {
   "good": 1,
   "shine": 0.8
  }
 },
 "s8": {
  "img": "wax"
 }
};

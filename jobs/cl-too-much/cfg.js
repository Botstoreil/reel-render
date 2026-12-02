export default {
 "s1": {
  "scene": "chain",
  "title": [
   "NEVER DROWN",
   "YOUR CHAIN"
  ],
  "flash": [
   "never"
  ],
  "state": {
   "shine": 1,
   "sling": [
    0,
    0.6,
    "drown"
   ]
  },
  "tags": [
   [
    "more",
    "MORE IS BETTER?"
   ],
   [
    "drown",
    "TOO MUCH"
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
    0.9,
    "flings",
    1.5
   ]
  },
  "tags": [
   [
    "flings",
    "FLUNG OFF"
   ],
   [
    "spots",
    "BLACK SPOTS"
   ]
  ]
 },
 "s3": {
  "scene": "chain",
  "title": [
   "STICKY",
   "GRIT TRAP"
  ],
  "state": {
   "shine": 0.6,
   "paste": [
    0,
    1,
    "grabs",
    0.8
   ]
  },
  "tags": [
   [
    "sticky",
    "STICKY"
   ],
   [
    "grit",
    "GRABS GRIT"
   ]
  ],
  "stamp": [
   "grit",
   "x"
  ]
 },
 "s4": {
  "scene": "chain",
  "title": [
   "IT WORKS",
   "INSIDE"
  ],
  "state": {
   "good": 1,
   "inside": [
    0,
    1,
    "inside"
   ]
  },
  "tags": [
   [
    "inside",
    "INSIDE THE ROLLERS"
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
   "WIPE THE",
   "OUTSIDE"
  ],
  "state": {
   "good": 1,
   "shine": 0.7
  },
  "props": [
   {
    "p": "rag",
    "from": "wipe"
   }
  ],
  "tags": [
   [
    "set",
    "LET IT SET"
   ],
   [
    "wipe",
    "WIPE THE PLATES"
   ]
  ]
 },
 "s7": {
  "scene": "chain",
  "end": [
   "LESS OUTSIDE.",
   "MORE INSIDE."
  ],
  "endAt": "more",
  "state": {
   "good": 1,
   "shine": 0.8,
   "inside": 1
  }
 },
 "s8": {
  "img": "wax"
 }
};

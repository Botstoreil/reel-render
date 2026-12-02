export default {
 "s1": {
  "scene": "chain",
  "title": [
   "NEVER PARK",
   "IT WET"
  ],
  "flash": [
   "never"
  ],
  "state": {
   "rain": 1,
   "wet": 1,
   "rust": 0.2
  },
  "tags": [
   [
    "rain",
    "RAIN RIDE"
   ],
   [
    "wet",
    "WET CHAIN"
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
   "GRIT IN",
   "EVERY LINK"
  ],
  "state": {
   "rain": 0.6,
   "wet": 1,
   "paste": [
    0,
    0.9,
    "grit"
   ]
  },
  "tags": [
   [
    "grit",
    "GRIT + GRIME"
   ]
  ]
 },
 "s3": {
  "scene": "chain",
  "title": [
   "RUST",
   "OVERNIGHT"
  ],
  "state": {
   "wet": 0.5,
   "paste": 0.9,
   "rust": [
    0.2,
    1,
    "rust",
    0.8
   ]
  },
  "tags": [
   [
    "overnight",
    "OVERNIGHT"
   ],
   [
    "rust",
    "RUST"
   ]
  ],
  "stamp": [
   "rust",
   "x"
  ]
 },
 "s4": {
  "scene": "chain",
  "title": [
   "RINSE",
   "AND DRY"
  ],
  "state": {
   "good": 1,
   "rust": [
    0.6,
    0.2,
    "dirt"
   ],
   "paste": [
    0.9,
    0,
    "dirt",
    0.8
   ],
   "wet": [
    1,
    0,
    "dry"
   ]
  },
  "props": [
   {
    "p": "rinse",
    "from": "rinse",
    "to": "dry"
   },
   {
    "p": "rag",
    "from": "dry"
   }
  ],
  "tags": [
   [
    "rinse",
    "RINSE THE ROAD DIRT"
   ],
   [
    "dry",
    "DRY IT"
   ]
  ]
 },
 "s5": {
  "scene": "chain",
  "title": [
   "GET THE",
   "WATER OUT"
  ],
  "state": {
   "good": 1,
   "rust": 0.15,
   "wet": [
    0.6,
    0,
    "water",
    1.2
   ]
  },
  "props": [
   {
    "p": "rag",
    "from": "rag"
   }
  ],
  "tags": [
   [
    "ride",
    "SHORT RIDE"
   ],
   [
    "rag",
    "OR A RAG"
   ]
  ]
 },
 "s6": {
  "scene": "chain",
  "title": [
   "THEN",
   "WAX"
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
 "s7": {
  "scene": "chain",
  "end": [
   "RINSE. DRY.",
   "WAX."
  ],
  "endAt": "wax",
  "state": {
   "good": 1,
   "shine": 0.8
  }
 },
 "s8": {
  "img": "kit"
 }
};

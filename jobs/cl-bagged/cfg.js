export default {
 "s1": {
  "scene": "helmet",
  "title": [
   "NEVER BAG",
   "IT SWEATY"
  ],
  "flash": [
   "never"
  ],
  "state": {
   "bag": [
    0,
    1,
    "zip"
   ],
   "damp": 1
  },
  "tags": [
   [
    "sweaty",
    "SWEATY HELMET"
   ]
  ]
 },
 "s2": {
  "scene": "helmet",
  "title": [
   "NO AIR,",
   "STAYS DAMP"
  ],
  "state": {
   "bag": 1,
   "damp": 1
  },
  "tags": [
   [
    "air",
    "NO AIR"
   ],
   [
    "hours",
    "DAMP FOR HOURS"
   ]
  ]
 },
 "s3": {
  "scene": "helmet",
  "title": [
   "THAT'S THE",
   "SMELL"
  ],
  "state": {
   "bag": [
    1,
    0.5,
    "smell"
   ],
   "smell": [
    0,
    1,
    "smell"
   ],
   "damp": 1
  },
  "tags": [
   [
    "smell",
    "THE SMELL"
   ]
  ],
  "stamp": [
   "smell",
   "x"
  ]
 },
 "s4": {
  "scene": "helmet",
  "title": [
   "OUT OF",
   "THE BAG"
  ],
  "state": {
   "bag": [
    1,
    0,
    "take",
    0.8
   ],
   "damp": 1,
   "air": [
    0,
    1,
    "visor"
   ]
  },
  "tags": [
   [
    "bag",
    "OUT OF THE BAG"
   ],
   [
    "visor",
    "VISOR UP"
   ]
  ]
 },
 "s5": {
  "scene": "helmet",
  "title": [
   "MIST",
   "LIGHTLY"
  ],
  "state": {
   "damp": 0.8,
   "smell": [
    0.6,
    0.2,
    "lightly"
   ],
   "fresh": [
    0,
    0.6,
    "fresh"
   ]
  },
  "props": [
   {
    "p": "lid",
    "from": "mist"
   }
  ],
  "tags": [
   [
    "fresh",
    "FRESH LID"
   ]
  ]
 },
 "s6": {
  "scene": "helmet",
  "title": [
   "AIR",
   "DRY"
  ],
  "state": {
   "air": 1,
   "damp": [
    0.8,
    0,
    "dry",
    1.2
   ],
   "fresh": 1
  },
  "tags": [
   [
    "air",
    "AIR DRY"
   ],
   [
    "next",
    "BEFORE THE NEXT RIDE"
   ]
  ]
 },
 "s7": {
  "scene": "helmet",
  "end": [
   "OPEN IT UP.",
   "LET IT DRY."
  ],
  "endAt": "let",
  "state": {
   "air": 1,
   "fresh": 1
  }
 },
 "s8": {
  "img": "lid"
 }
};

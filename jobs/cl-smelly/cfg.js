export default {
 "s1": {
  "scene": "helmet",
  "title": [
   "NEVER LIVE",
   "WITH IT"
  ],
  "flash": [
   "never"
  ],
  "state": {
   "smell": 1,
   "damp": 0.6
  },
  "tags": [
   [
    "smells",
    "IT SMELLS"
   ]
  ]
 },
 "s2": {
  "scene": "helmet",
  "title": [
   "SWEAT",
   "SOAKED"
  ],
  "state": {
   "smell": 0.7,
   "damp": [
    0.3,
    1,
    "sweat"
   ]
  },
  "tags": [
   [
    "hot",
    "HOT RIDE"
   ],
   [
    "sweat",
    "SWEAT"
   ]
  ]
 },
 "s3": {
  "scene": "helmet",
  "title": [
   "THE SMELL",
   "BUILDS"
  ],
  "state": {
   "smell": [
    0.7,
    1,
    "builds"
   ],
   "damp": 1
  },
  "tags": [
   [
    "damp",
    "CLOSED + DAMP"
   ],
   [
    "builds",
    "RIDE AFTER RIDE"
   ]
  ],
  "stamp": [
   "builds",
   "x"
  ]
 },
 "s4": {
  "scene": "helmet",
  "title": [
   "MIST",
   "THE LINER"
  ],
  "state": {
   "smell": [
    1,
    0.4,
    "pads",
    1.0
   ],
   "damp": 0.8,
   "fresh": [
    0,
    0.5,
    "pads"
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
    "mist",
    "FRESH LID"
   ],
   [
    "cheek",
    "LINER + PADS"
   ]
  ]
 },
 "s5": {
  "scene": "helmet",
  "title": [
   "KEEP IT",
   "LIGHT"
  ],
  "state": {
   "smell": 0.3,
   "fresh": 0.6,
   "damp": 0.6
  },
  "props": [
   {
    "p": "lid",
    "to": "need"
   }
  ],
  "tags": [
   [
    "light",
    "LIGHT MIST"
   ],
   [
    "soak",
    "DON'T SOAK IT"
   ]
  ]
 },
 "s6": {
  "scene": "helmet",
  "title": [
   "LET IT",
   "DRY"
  ],
  "state": {
   "fresh": 1,
   "damp": [
    0.6,
    0,
    "dry",
    1.2
   ],
   "air": [
    0,
    1,
    "open"
   ]
  },
  "tags": [
   [
    "open",
    "LEAVE IT OPEN"
   ],
   [
    "dry",
    "LET IT DRY"
   ]
  ]
 },
 "s7": {
  "scene": "helmet",
  "end": [
   "MIST IT.",
   "LET IT BREATHE."
  ],
  "endAt": "let",
  "state": {
   "fresh": 1,
   "air": 1
  }
 },
 "s8": {
  "img": "lid"
 }
};

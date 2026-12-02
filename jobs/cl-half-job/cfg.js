export default {
 "s1": {
  "scene": "helmet",
  "title": [
   "NEVER SKIP",
   "THE HELMET"
  ],
  "flash": [
   "never"
  ],
  "state": {
   "smell": 0.8,
   "damp": 0.5
  },
  "tags": [
   [
    "bike",
    "BIKE: DONE"
   ],
   [
    "helmet",
    "HELMET: NOT"
   ]
  ]
 },
 "s2": {
  "scene": "visor",
  "title": [
   "SMELL",
   "+ FOG"
  ],
  "state": {
   "fog": [
    0,
    0.9,
    "foggy"
   ]
  },
  "tags": [
   [
    "smelly",
    "SMELLY LINER"
   ],
   [
    "foggy",
    "FOGGY VISOR"
   ]
  ]
 },
 "s3": {
  "scene": "visor",
  "title": [
   "CLOSEST TO",
   "YOUR FACE"
  ],
  "state": {
   "fog": 0.9
  },
  "tags": [
   [
    "face",
    "CLOSEST TO YOUR FACE"
   ]
  ]
 },
 "s4": {
  "scene": "chain",
  "title": [
   "CHAIN",
   "CARE"
  ],
  "state": {
   "good": 1,
   "rust": [
    0.4,
    0,
    "brush",
    0.8
   ],
   "shine": [
    0,
    0.6,
    "wax"
   ]
  },
  "props": [
   {
    "p": "clean",
    "from": "clean",
    "to": "brush"
   },
   {
    "p": "brush",
    "from": "brush",
    "to": "wax"
   },
   {
    "p": "wax",
    "from": "wax"
   }
  ],
  "tags": [
   [
    "clean",
    "CLEAN"
   ],
   [
    "brush",
    "BRUSH"
   ],
   [
    "wax",
    "WAX"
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
  "scene": "visor",
  "title": [
   "HELMET",
   "CARE"
  ],
  "state": {
   "fog": [
    0.8,
    0,
    "visor",
    1.0
   ],
   "clear": [
    0,
    1,
    "visor"
   ]
  },
  "props": [
   {
    "p": "shot",
    "from": "clear",
    "to": "refresh"
   }
  ],
  "tags": [
   [
    "visor",
    "CLEAR THE VISOR"
   ],
   [
    "refresh",
    "REFRESH THE LINER"
   ]
  ]
 },
 "s6": {
  "scene": "kit",
  "title": [
   "ONE",
   "BOX"
  ],
  "tags": [
   [
    "bottles",
    "4 BOTTLES"
   ],
   [
    "brush",
    "+ BRUSH"
   ],
   [
    "cloths",
    "+ 2 CLOTHS"
   ]
  ]
 },
 "s7": {
  "scene": "kit",
  "end": [
   "CARE FOR THE BIKE.",
   "AND THE HELMET."
  ],
  "endAt": "and"
 },
 "s8": {
  "img": "full"
 }
};

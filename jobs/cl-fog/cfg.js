export default {
 "s1": {
  "scene": "visor",
  "title": [
   "NEVER RIDE",
   "HALF BLIND"
  ],
  "flash": [
   "never"
  ],
  "state": {
   "fog": [
    0.2,
    0.95,
    "fogging",
    1.0
   ]
  },
  "tags": [
   [
    "red",
    "RED LIGHT"
   ],
   [
    "blind",
    "HALF BLIND"
   ]
  ]
 },
 "s2": {
  "scene": "visor",
  "title": [
   "60 MPH =",
   "88 FT A SECOND"
  ],
  "state": {
   "fog": 0.9
  },
  "tags": [
   [
    "miles",
    "60 MPH"
   ],
   [
    "second",
    "88 FEET BLIND"
   ]
  ]
 },
 "s3": {
  "scene": "visor",
  "title": [
   "VISOR UP?",
   "RAIN + BUGS"
  ],
  "state": {
   "fog": [
    0.9,
    0.2,
    "cracking"
   ],
   "rainv": [
    0,
    1,
    "rain"
   ],
   "dirt": [
    0,
    0.6,
    "bugs"
   ]
  },
  "tags": [
   [
    "rain",
    "RAIN"
   ],
   [
    "cold",
    "COLD"
   ],
   [
    "bugs",
    "BUGS"
   ]
  ]
 },
 "s4": {
  "scene": "visor",
  "title": [
   "SPRAY THE",
   "VISOR"
  ],
  "state": {
   "fog": 0.4,
   "dirt": 0.3
  },
  "props": [
   {
    "p": "shot",
    "from": "spray"
   }
  ],
  "tags": [
   [
    "clear",
    "CLEAR SHOT"
   ]
  ]
 },
 "s5": {
  "scene": "visor",
  "title": [
   "WIPE IT",
   "CLEAR"
  ],
  "state": {
   "fog": [
    0.4,
    0,
    "wipe",
    1.4
   ],
   "dirt": [
    0.3,
    0,
    "wipe",
    1.4
   ],
   "clear": [
    0,
    1,
    "clear"
   ]
  },
  "props": [
   {
    "p": "cloth",
    "from": "wipe",
    "wipe": [
     "wipe",
     "clear"
    ]
   }
  ],
  "tags": [
   [
    "microfiber",
    "MICROFIBER"
   ],
   [
    "clear",
    "DRY AND CLEAR"
   ]
  ]
 },
 "s6": {
  "scene": "visor",
  "title": [
   "ANTI-FOG",
   "LAYER"
  ],
  "state": {
   "clear": 1
  },
  "tags": [
   [
    "cleans",
    "CLEANS"
   ],
   [
    "anti",
    "ANTI-FOG LAYER"
   ]
  ]
 },
 "s7": {
  "scene": "visor",
  "end": [
   "CLEAR VISOR.",
   "CLEAR ROAD."
  ],
  "endAt": [
   "clear",
   2
  ],
  "state": {
   "clear": 1
  }
 },
 "s8": {
  "img": "shot"
 }
};

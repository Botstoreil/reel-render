export default {
 "s1": {
  "scene": "visor",
  "title": [
   "NEVER RIDE",
   "DIRTY AT NIGHT"
  ],
  "flash": [
   "never"
  ],
  "state": {
   "night": 1,
   "dirt": 0.8,
   "lights": 0.4
  },
  "tags": [
   [
    "dark",
    "AFTER DARK"
   ]
  ]
 },
 "s2": {
  "scene": "visor",
  "title": [
   "SMEARS",
   "LIGHT UP"
  ],
  "state": {
   "night": 1,
   "dirt": 0.8,
   "lights": [
    0.3,
    1,
    "car"
   ],
   "glare": [
    0,
    0.6,
    "lights"
   ]
  },
  "tags": [
   [
    "smear",
    "EVERY SMEAR"
   ],
   [
    "car",
    "ONCOMING CAR"
   ]
  ]
 },
 "s3": {
  "scene": "visor",
  "title": [
   "BLINDING",
   "GLARE"
  ],
  "state": {
   "night": 1,
   "dirt": 0.8,
   "lights": 1,
   "glare": [
    0.6,
    1,
    "blinding"
   ],
   "scratch": 0.3
  },
  "tags": [
   [
    "glare",
    "BLINDING GLARE"
   ]
  ],
  "stamp": [
   "glare",
   "x"
  ]
 },
 "s4": {
  "scene": "visor",
  "title": [
   "CLEAN IT",
   "BEFORE"
  ],
  "state": {
   "dirt": 0.8
  },
  "tags": [
   [
    "before",
    "BEFORE YOU LEAVE"
   ],
   [
    "side",
    "NOT ON THE ROAD"
   ]
  ]
 },
 "s5": {
  "scene": "visor",
  "title": [
   "SPRAY",
   "+ WIPE"
  ],
  "state": {
   "dirt": [
    0.8,
    0,
    "wipe",
    1.2
   ],
   "clear": [
    0,
    1,
    "microfiber"
   ]
  },
  "props": [
   {
    "p": "shot",
    "from": "spray",
    "to": "wipe"
   },
   {
    "p": "cloth",
    "from": "wipe",
    "wipe": [
     "wipe",
     2.4
    ]
   }
  ],
  "tags": [
   [
    "spray",
    "CLEAR SHOT"
   ],
   [
    "microfiber",
    "MICROFIBER"
   ]
  ]
 },
 "s6": {
  "scene": "visor",
  "title": [
   "SHARP,",
   "NOT SMEARED"
  ],
  "state": {
   "night": 1,
   "lights": 1,
   "glare": 0.05,
   "clear": 1
  },
  "tags": [
   [
    "sharp",
    "SHARP LIGHTS"
   ]
  ]
 },
 "s7": {
  "scene": "visor",
  "end": [
   "CLEAN VISOR.",
   "CLEAR NIGHT."
  ],
  "endAt": "clear",
  "state": {
   "night": 1,
   "lights": 1,
   "clear": 1
  }
 },
 "s8": {
  "img": "shot"
 }
};

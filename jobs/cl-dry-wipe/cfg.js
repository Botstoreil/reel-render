export default {
 "s1": {
  "scene": "visor",
  "title": [
   "NEVER WIPE",
   "IT DRY"
  ],
  "flash": [
   "never"
  ],
  "state": {
   "dirt": 0.9
  },
  "tags": [
   [
    "bugs",
    "BUGS + DUST"
   ]
  ]
 },
 "s2": {
  "scene": "visor",
  "title": [
   "LIKE",
   "SANDPAPER"
  ],
  "state": {
   "dirt": 0.9,
   "scratch": [
    0,
    0.7,
    "drags",
    1.2
   ]
  },
  "props": [
   {
    "p": "cloth",
    "wipe": [
     0,
     2.2
    ]
   }
  ],
  "tags": [
   [
    "grit",
    "GRIT"
   ],
   [
    "sandpaper",
    "LIKE SANDPAPER"
   ]
  ],
  "stamp": [
   "sandpaper",
   "x"
  ]
 },
 "s3": {
  "scene": "visor",
  "title": [
   "SCRATCHES",
   "GLARE"
  ],
  "state": {
   "night": 1,
   "scratch": 1,
   "lights": 1,
   "glare": [
    0,
    1,
    "glare"
   ],
   "dirt": 0.4
  },
  "tags": [
   [
    "scratches",
    "TINY SCRATCHES"
   ],
   [
    "glare",
    "GLARE AT NIGHT"
   ]
  ]
 },
 "s4": {
  "scene": "visor",
  "title": [
   "WET IT",
   "FIRST"
  ],
  "state": {
   "dirt": 0.9
  },
  "props": [
   {
    "p": "shot",
    "from": "wet"
   }
  ],
  "tags": [
   [
    "sprays",
    "2 SPRAYS"
   ]
  ]
 },
 "s5": {
  "scene": "visor",
  "title": [
   "GIVE IT",
   "A MOMENT"
  ],
  "state": {
   "dirt": [
    0.9,
    0.6,
    "soften",
    1.2
   ],
   "rainv": 0.5
  },
  "tags": [
   [
    "moment",
    "GIVE IT A MOMENT"
   ],
   [
    "soften",
    "SOFTENS THE BUGS"
   ]
  ]
 },
 "s6": {
  "scene": "visor",
  "title": [
   "WIPE",
   "GENTLY"
  ],
  "state": {
   "dirt": [
    0.6,
    0,
    "wipe",
    1.4
   ],
   "clear": [
    0,
    1,
    "direction"
   ]
  },
  "props": [
   {
    "p": "cloth",
    "from": "wipe",
    "wipe": [
     "wipe",
     "direction"
    ]
   }
  ],
  "tags": [
   [
    "microfiber",
    "MICROFIBER"
   ],
   [
    "direction",
    "ONE DIRECTION"
   ]
  ]
 },
 "s7": {
  "scene": "visor",
  "end": [
   "SPRAY FIRST.",
   "THEN WIPE."
  ],
  "endAt": "then",
  "state": {
   "clear": 1
  }
 },
 "s8": {
  "img": "shot"
 }
};

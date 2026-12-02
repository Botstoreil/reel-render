export default {
 "s1": {
  "scene": "wheel",
  "title": [
   "NEVER SPRAY",
   "NEAR THE DISC"
  ],
  "flash": [
   "never"
  ],
  "state": {
   "discHi": [
    0,
    1,
    "brake"
   ]
  },
  "cam": [
   [
    0,
    60,
    -110,
    1.2
   ],
   [
    2.5,
    80,
    -110,
    1.35
   ]
  ]
 },
 "s2": {
  "scene": "wheel",
  "title": [
   "LESS",
   "GRIP"
  ],
  "state": {
   "discHi": 1,
   "sling": [
    0,
    0.4,
    "disc"
   ]
  },
  "tags": [
   [
    "degreaser",
    "DEGREASER OR LUBE"
   ],
   [
    "grip",
    "LESS BRAKING GRIP"
   ]
  ],
  "stamp": [
   "grip",
   "x"
  ],
  "cam": [
   [
    0,
    60,
    -110,
    1.2
   ],
   [
    2.5,
    80,
    -110,
    1.35
   ]
  ]
 },
 "s3": {
  "scene": "wheel",
  "title": [
   "AEROSOL",
   "DRIFTS"
  ],
  "state": {
   "discHi": 1,
   "sling": [
    0.4,
    0.9,
    "drifts",
    1.2
   ]
  },
  "props": [
   {
    "p": "can"
   }
  ],
  "tags": [
   [
    "drifts",
    "IT DRIFTS"
   ]
  ]
 },
 "s4": {
  "scene": "chain",
  "title": [
   "AIM AT",
   "THE CHAIN"
  ],
  "state": {
   "good": 1,
   "rust": 0.3,
   "paste": [
    0.6,
    0.2,
    "close"
   ]
  },
  "props": [
   {
    "p": "clean",
    "from": "trigger"
   }
  ],
  "tags": [
   [
    "trigger",
    "TRIGGER SPRAY"
   ],
   [
    "close",
    "UP CLOSE"
   ]
  ],
  "cam": [
   [
    0,
    270,
    -150,
    1.5
   ],
   [
    2.2,
    285,
    -140,
    1.45
   ]
  ]
 },
 "s5": {
  "scene": "chain",
  "title": [
   "RAG",
   "BEHIND"
  ],
  "state": {
   "good": 1,
   "rust": 0.2,
   "ragBehind": 1
  },
  "props": [
   {
    "p": "clean"
   },
   {
    "p": "rag",
    "from": "rag"
   }
  ],
  "tags": [
   [
    "rag",
    "CATCH THE DRIPS"
   ]
  ],
  "cam": [
   [
    0,
    270,
    -150,
    1.5
   ],
   [
    2.2,
    285,
    -140,
    1.45
   ]
  ]
 },
 "s6": {
  "scene": "wheel",
  "title": [
   "CHECK",
   "THE DISC"
  ],
  "state": {
   "discOk": [
    0,
    1,
    "clean"
   ]
  },
  "tags": [
   [
    "disc",
    "CHECK THE DISC"
   ],
   [
    "clean",
    "CLEAN IT FIRST"
   ]
  ],
  "cam": [
   [
    0,
    60,
    -110,
    1.2
   ],
   [
    2.5,
    80,
    -110,
    1.35
   ]
  ]
 },
 "s7": {
  "scene": "wheel",
  "end": [
   "AIM AT THE CHAIN.",
   "KEEP THE DISC CLEAN."
  ],
  "endAt": "keep",
  "state": {
   "discOk": 1
  }
 },
 "s8": {
  "img": "clean"
 }
};

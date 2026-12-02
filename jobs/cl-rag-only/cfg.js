export default {
 "s1": {
  "scene": "chain",
  "title": [
   "NEVER STOP",
   "AT A RAG"
  ],
  "flash": [
   "never"
  ],
  "state": {
   "rust": 0.5,
   "paste": 0.8
  },
  "props": [
   {
    "p": "rag"
   }
  ],
  "tags": [
   [
    "wiping",
    "JUST A RAG?"
   ]
  ]
 },
 "s2": {
  "scene": "chain",
  "title": [
   "ONLY THE",
   "OUTSIDE"
  ],
  "state": {
   "rust": 0.5,
   "paste": 0.8,
   "outside": [
    0,
    1,
    "outside"
   ]
  },
  "props": [
   {
    "p": "rag"
   }
  ],
  "tags": [
   [
    "outside",
    "OUTSIDE PLATES ONLY"
   ]
  ]
 },
 "s3": {
  "scene": "chain",
  "title": [
   "GRIME",
   "STAYS"
  ],
  "state": {
   "rust": 0.5,
   "paste": 1,
   "noise": 0.4
  },
  "tags": [
   [
    "grime",
    "GRIME BETWEEN ROLLERS"
   ]
  ],
  "stamp": [
   "stays",
   "x"
  ]
 },
 "s4": {
  "scene": "chain",
  "title": [
   "SPRAY",
   "FIRST"
  ],
  "state": {
   "good": [
    0,
    1,
    "spray"
   ],
   "paste": [
    0.8,
    0.4,
    "chain"
   ],
   "rust": [
    0.5,
    0.2,
    "chain"
   ]
  },
  "props": [
   {
    "p": "clean",
    "from": "spray"
   }
  ],
  "tags": [
   [
    "degreaser",
    "LINK CLEAN"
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
   "BRUSH ALL",
   "3 SIDES"
  ],
  "state": {
   "good": 1,
   "paste": [
    0.4,
    0,
    "scrubs",
    1.2
   ],
   "rust": [
    0.2,
    0,
    "scrubs",
    1.2
   ]
  },
  "props": [
   {
    "p": "brush",
    "from": "brush"
   }
  ],
  "tags": [
   [
    "three",
    "3 SIDES"
   ],
   [
    "pass",
    "ONE PASS"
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
 "s6": {
  "scene": "chain",
  "title": [
   "RINSE, DRY",
   "THEN WAX"
  ],
  "state": {
   "good": 1,
   "shine": [
    0,
    0.8,
    "wax",
    0.8
   ]
  },
  "props": [
   {
    "p": "rinse",
    "from": "rinse",
    "to": "dry"
   },
   {
    "p": "wax",
    "from": "wax"
   }
  ],
  "tags": [
   [
    "rinse",
    "RINSE"
   ],
   [
    "dry",
    "DRY"
   ],
   [
    "wax",
    "THEN WAX"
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
   "BRUSH ALL 3 SIDES.",
   "THEN WAX."
  ],
  "endAt": "then",
  "state": {
   "good": 1,
   "shine": 0.8
  }
 },
 "s8": {
  "img": "kit"
 }
};

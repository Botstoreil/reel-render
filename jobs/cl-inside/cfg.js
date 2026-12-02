export default {
 "s1": {
  "scene": "chain",
  "title": [
   "NEVER MISS",
   "THE INSIDE"
  ],
  "flash": [
   "never"
  ],
  "state": {
   "good": 1,
   "outside": [
    0,
    1,
    "outer"
   ]
  },
  "tags": [
   [
    "outer",
    "OUTER PLATES"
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
   "NOT THE",
   "OUTSIDE"
  ],
  "state": {
   "good": 1,
   "outside": 1
  },
  "tags": [
   [
    "outside",
    "NO LUBE NEEDED"
   ]
  ],
  "stamp": [
   "need",
   "x"
  ]
 },
 "s3": {
  "scene": "chain",
  "title": [
   "WEAR IS",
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
   ],
   [
    "pins",
    "PINS + ROLLERS"
   ]
  ]
 },
 "s4": {
  "scene": "chain",
  "title": [
   "INSIDE",
   "RUN"
  ],
  "state": {
   "good": 1,
   "slow": 1,
   "inside": 0.6
  },
  "props": [
   {
    "p": "wax"
   }
  ],
  "tags": [
   [
    "inside",
    "INSIDE RUN"
   ],
   [
    "sprocket",
    "WHERE IT MEETS"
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
 "s5": {
  "scene": "chain",
  "title": [
   "TURN IT",
   "SLOWLY"
  ],
  "state": {
   "good": 1,
   "slow": 1,
   "shine": [
    0.1,
    0.6,
    "slowly",
    1.2
   ]
  },
  "props": [
   {
    "p": "wax"
   }
  ],
  "tags": [
   [
    "slowly",
    "ONE ROLLER AT A TIME"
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
   "WAX GOES",
   "IN"
  ],
  "state": {
   "good": 1,
   "shine": 0.8,
   "inside": [
    0,
    1,
    "rollers"
   ]
  },
  "tags": [
   [
    "works",
    "IT WORKS IN"
   ]
  ]
 },
 "s7": {
  "scene": "chain",
  "end": [
   "INSIDE, NOT OUTSIDE.",
   "ONE DROP EACH."
  ],
  "endAt": "one",
  "state": {
   "good": 1,
   "shine": 0.8
  }
 },
 "s8": {
  "img": "wax"
 }
};

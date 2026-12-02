export default {
 "s1": {
  "scene": "wheel",
  "title": [
   "NEVER SPRAY",
   "AT THE WHEEL"
  ],
  "flash": [
   "never"
  ],
  "props": [
   {
    "p": "can",
    "from": "spray"
   }
  ],
  "state": {
   "sling": [
    0,
    0.3,
    "never",
    1.5
   ]
  }
 },
 "s2": {
  "scene": "wheel",
  "title": [
   "IT GOES",
   "EVERYWHERE"
  ],
  "props": [
   {
    "p": "can"
   }
  ],
  "state": {
   "sling": [
    0.3,
    0.8,
    "everywhere",
    1.2
   ]
  },
  "tags": [
   [
    "rim",
    "ON THE RIM"
   ],
   [
    "tire",
    "ON THE TIRE"
   ],
   [
    "swingarm",
    "ON THE SWINGARM"
   ]
  ]
 },
 "s3": {
  "scene": "wheel",
  "title": [
   "ON THE",
   "BRAKE DISC"
  ],
  "state": {
   "sling": 0.9,
   "discHi": [
    0,
    1,
    "brake"
   ]
  },
  "tags": [
   [
    "brake",
    "ON THE BRAKE DISC"
   ],
   [
    "grip",
    "LESS GRIP"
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
 "s4": {
  "scene": "chain",
  "title": [
   "DRIP IT",
   "INSTEAD"
  ],
  "state": {
   "good": 1,
   "slow": 1
  },
  "props": [
   {
    "p": "wax",
    "from": "drip"
   }
  ],
  "tags": [
   [
    "drip",
    "DRIP, DON'T SPRAY"
   ],
   [
    "chain",
    "ONLY ON THE CHAIN"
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
   "ONE DROP",
   "PER ROLLER"
  ],
  "state": {
   "good": 1,
   "slow": 1,
   "shine": [
    0.1,
    0.8,
    "drop",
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
    "drop",
    "1 DROP PER ROLLER"
   ],
   [
    "inside",
    "INSIDE THE CHAIN"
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
   "WIPE THE",
   "EXTRA"
  ],
  "state": {
   "good": 1,
   "shine": 0.8
  },
  "props": [
   {
    "p": "rag",
    "from": "wipe"
   }
  ],
  "tags": [
   [
    "wipe",
    "WIPE THE PLATES"
   ]
  ]
 },
 "s7": {
  "scene": "wheel",
  "end": [
   "DRIP, DON'T SPRAY.",
   "KEEP BRAKES DRY."
  ],
  "endAt": "keep",
  "state": {
   "discOk": 1
  }
 },
 "s8": {
  "img": "wax"
 }
};

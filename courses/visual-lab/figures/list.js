/* Anatomy-style machine figures in the Visual Lab. Built by figures/<slug>/build.mjs. */
window.VFIGURES = [
  { slug: 'card-catalog', fig: 1, title: 'Indexes: one drawer instead of all of them', object: 'A library card catalog', summary: 'Twelve drawers of 100 cards. With an index you pull one drawer and read about seven cards; a full scan pulls drawers until the key turns up.', lab: 'index' },
  { slug: 'circuit-breaker', fig: 2, title: 'Circuit breaker: stop calling a sick service', object: 'A breaker on a DIN rail', summary: 'Requests run along real cables. Five failures trip the handle open, a timer counts down, then one probe decides whether it closes again.', lab: 'circuit' },
  { slug: 'hash-ring', fig: 3, title: 'Consistent hashing: add a server, move a few keys', object: 'A sorting turntable', summary: 'Servers are posts on a hash-ruled rim, keys are beads. Add a post and only one arc of beads changes owner; compare with mod N.', lab: 'ring' },
];

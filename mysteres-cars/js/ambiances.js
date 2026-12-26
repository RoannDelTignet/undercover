// Trois ambiances par circuit. La première est celle d'origine ; les autres remplacent quelques réglages du circuit.
// Clés particulières : pluie, neige, eclairs (effets), mouille, blanc (sol trempé ou enneigé), phares, grip (adhérence),
// mer, eau (teintes des nuages et de l'océan), chaud, rose (lumières de la grotte), fin, voute (retouches des roches).
const NUIT={night:1,phares:1};
export const AMB={
 plage:[{a:'Coucher de soleil'},
  {a:'Plein soleil',sun:[.35,.8,-.45],sunC:0xfff2d8,sunI:4.1,top:0x1c78d2,hor:0xbce3f2,hemi:[0xcfeaff,0xb0a070,1.9],fog:.0012,cloud:.3},
  {a:'Orage tropical',sun:[.3,.62,-.6],sunC:0xa9b8c8,sunI:1.2,top:0x263442,hor:0x75868f,hemi:[0xa3b6c6,0x4f5548,1.9],fog:.0042,cloud:.92,pluie:1,eclairs:1,nuage:.38,mouille:1,grip:.9,phares:1,poussiere:0xaab4ba}],
 chateau:[{a:'Matin de printemps'},
  {a:'Neige et glace',sun:[-.55,.4,.55],sunC:0xffe6d2,sunI:2.4,top:0x7fa3c8,hor:0xdfe8f0,hemi:[0xdbe8f8,0xb4bccb,1.9],fog:.0032,cloud:.6,neige:1,blanc:1,grip:.84,monts:0xb9c6d4,poussiere:0xf2f6fb},
  {a:'Nuit étoilée',...NUIT,sun:[-.5,.55,.45],sunC:0xa9bcff,sunI:1.9,top:0x0a1033,hor:0x323b72,hemi:[0x93a5ee,0x3a4258,2.7],fog:.0022,cloud:.24,monts:0x181d38,poussiere:0x6c6a80,env:1}],
 grotte:[{a:'Filons d\'or'},
  {a:'Grotte de glace',top:0x0b1a26,hor:0x1a3442,hemi:[0xcfeaff,0x56788a,2.1],sunC:0xc4e8ff,chaud:[.5,.82,1],rose:[.45,.6,1],grip:.86,poussiere:0xcfe6f2,bordC:0xb8d2e2,glace:1,pierre:[.62,.95,1.3],
   fin:'{float gl=dot(c,vec3(.33));c=mix(vec3(gl)*vec3(.62,1.05,1.45)+vec3(.0,.02,.05),vec3(.72,.9,1.05)*(.35+gl*1.5),smoothstep(.55,.9,N.y+m2*.3-.15));gO*=.35;}',
   voute:'{float gl=dot(cc,vec3(.33));cc=vec3(gl)*vec3(.6,1.08,1.5)*1.25+vec3(0.,.012,.03);gO*=.35;}',route:{map:'sable',k:.12,teinte:[.62,1.45,2.9],trace:.12,bande:.8,sol:'c*=.82+.36*texture2D(tA,vec2(x*.55,y*.018)).r;'}},
  {a:'Cristaux violets',top:0x12081f,hor:0x24123a,hemi:[0xb9a4e8,0x3c2c5a,1.5],sunC:0xc9a4ff,chaud:[.75,.35,1],rose:[.15,.85,.9],poussiere:0x9a86b8,cristal:1,pierre:[.8,.55,1.25],
   fin:'{float gl=dot(c,vec3(.33));c=mix(vec3(gl)*vec3(1.,.82,1.35),vec3(.75,.2,1.),gO);}',voute:'{float gl=dot(cc,vec3(.33));cc=mix(vec3(gl)*vec3(1.,.8,1.35),vec3(.62,.16,1.),gO);}'}],
 ciel:[{a:'Aube rose'},
  {a:'Nuit étoilée',...NUIT,sun:[.5,.5,-.6],sunC:0xaab8ff,sunI:1.3,top:0x050720,hor:0x2c2a66,hemi:[0x7f8cf0,0x4a3a78,1.6],fog:.0007,cloud:.2,mer:[.2,.22,.5],poussiere:0x8f8fb8,env:1.1},
  {a:'Orage',sun:[.4,.5,-.6],sunC:0xaab4c6,sunI:1.3,top:0x222a3a,hor:0x6a7285,hemi:[0xa2aec6,0x565a70,1.7],fog:.0024,cloud:.95,mer:[.24,.33,.46],pluie:1,eclairs:1,nuage:.38,mouille:1,grip:.9,phares:1,poussiere:0xaab0be}],
 ocean:[{a:'Lagon ensoleillé'},
  {a:'Soleil couchant',sunC:0xffc79a,sunI:2.6,hor:0x5a5a80,hemi:[0xffc4a8,0x5a5f88,1.6],eau:[2.3,.74,.72],lueurCiel:[.62,.2,.1],env:.95},
  {a:'Nuit lumineuse',phares:1,sunC:0x7fa0ff,sunI:.7,hor:0x07183a,hemi:[0x5f8cff,0x1a2a58,1.25],eau:[.2,.26,.5],lueur:3.4,env:.8}],
 jungle:[{a:'Nuit enchantée'},
  {a:'Aube brumeuse',night:0,sun:[.6,.34,-.5],sunC:0xffc9a0,sunI:3,top:0x5b7fc0,hor:0xe8b7b0,hemi:[0xffe0d8,0x5a6a48,3],fog:.0095,cloud:.35,env:.9,chev:['#3a2350','#ffb7ea'],monts:0x8a7f98,poussiere:0xb09a8a},
  {a:'Orage de nuit',sunC:0x8fa8d8,sunI:1.1,top:0x05070f,hor:0x161a38,hemi:[0x7f8fe0,0x2a2448,3],fog:.0135,cloud:.9,pluie:1,eclairs:1,nuage:.12,mouille:1,grip:.88}],
 tokyo:[{a:'Néons sous la pluie',pluie:.5},
  {a:'Neige sur Tokyo',top:0x0d1024,hor:0x4a3c66,hemi:[0xa6a4e0,0x3a3450,2.1],fog:.0036,cloud:.7,neige:1,blanc:1,grip:.84,poussiere:0xe8ecf6,facade:[.05,.045,.075],toit:[.55,.56,.68]},
  {a:'Crépuscule rose',night:0,sun:[-.6,.22,.55],sunC:0xff9f7a,sunI:2.4,top:0x3a3f8c,hor:0xf08a8c,hemi:[0xffb7c0,0x4a3a58,2],fog:.0016,cloud:.42,nuage:.8,facade:[.13,.075,.1],toit:[.25,.14,.17]}]
};

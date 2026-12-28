// Les sept pilotes kitsune : caractère, couleur et voiture quand elles sont rivales
// ch : goût pour les raccourcis (1 = normal) ; portraits : tex/pilote-<id>.jpg et tex/tete-<id>.jpg
export const PILOTES={
 plage:{n:'Nalani',t:'Solaire et détendue',c:'#f0563c',ch:.8,p:'Elle sourit dans tous les virages, même les plus serrés.',v:'Facile, comme une vague !',d:'On s\'est bien amusées !',
  auto:{body:'cabrio',c1:'#ff5a45',f1:'brillant',c2:'#fff1e6',motif:'bandes',jante:'jante2',cs:'#1fa7a0',ce:'#1fa7a0'}},
 chateau:{n:'Rosalie',t:'Élégante',c:'#e24f8b',ch:.6,p:'Précise et soignée, elle ne quitte jamais la bonne trajectoire.',v:'Une victoire tout en élégance.',d:'Je garde la tête haute.',
  auto:{body:'limousine',c1:'#f7a8c8',f1:'nacre',c2:'#fffaf2',motif:'biton',jante:'jante4',cj:'#e6bd6a',ce:'#e6bd6a'}},
 grotte:{n:'Pépita',t:'Courageuse',c:'#e88a12',ch:1.3,p:'Elle fonce dans le noir sans jamais lever le pied.',v:'Rien ne m\'arrête !',d:'Je reviendrai plus forte !',
  auto:{body:'buggy',c1:'#f29a1a',f1:'metal',c2:'#4a2a16',motif:'course',jante:'jante3',pneu:'pneu3',cs:'#4a2a16'}},
 ciel:{n:'Céleste',t:'Rêveuse',c:'#5b93e6',ch:1,p:'La tête dans les nuages, mais le pied sur l\'accélérateur.',v:'C\'était comme dans un rêve !',d:'Oh… la course est déjà finie ?',
  auto:{body:'berline',c1:'#a9cbff',f1:'nacre',c2:'#ffd3e4',motif:'degrade',jante:'jante2',cj:'#ffffff'}},
 ocean:{n:'Marina',t:'Calme et sereine',c:'#0b9c9c',ch:.8,p:'Elle se faufile entre les voitures sans faire de vagues.',v:'Il suffisait de rester calme.',d:'La marée finira par tourner.',
  auto:{body:'supercar',c1:'#0fb5b8',f1:'metal',c2:'#0b3f78',motif:'degrade',jante:'jante1',aileron:'aileron2',avant:'avant2'}},
 jungle:{n:'Lyra',t:'Mystérieuse',c:'#9a35c4',ch:1.8,p:'Elle connaît tous les raccourcis, et n\'en parle à personne.',v:'Chut… c\'est mon secret.',d:'Tu n\'as pas encore tout vu.',
  auto:{body:'suv',c1:'#6a22a8',f1:'metal',c2:'#2fc79a',motif:'bande',jante:'jante3',toit:'toit2',ailes:'ailes1'}},
 tokyo:{n:'Yumi',t:'Espiègle',c:'#f0187c',ch:1.2,p:'Toujours en musique, elle adore doubler au dernier moment.',v:'Trop rapide pour vous !',d:'Encore une ! Encore une !',
  auto:{body:'gt',c1:'#ff2d8e',f1:'metal',c2:'#17171c',motif:'course',jante:'jante1',cj:'#1a1a1c',aileron:'aileron3',echap:'echap3',ce:'#19d3f3'}}};
for(const k in PILOTES)PILOTES[k].auto.name=PILOTES[k].n;

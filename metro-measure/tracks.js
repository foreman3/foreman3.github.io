/* Original miniature arrangements. Classic titles describe stylistic influences,
   not licensed covers or reproduced melodies. Agent Yoda, 2026-12-17. */
(function(root){
  'use strict';
  const rows=[
    ['Velvet Platform','Easy','1960s','Stand by Me','Warm doo-wop soul',78,60,'soul', [0,-3,5,7],[0,4,7,4,2,5,9,7,4,2,0,7,5,2,4,0]],
    ['Golden Window','Easy','1970s','Dreams','Breezy soft rock',88,62,'soft', [0,5,0,5],[7,4,2,4,9,7,5,2,4,0,2,7,4,5,2,0]],
    ['Sunday Ticket','Easy','1990s','Wonderwall','Acoustic guitar pop',84,62,'acoustic', [0,-3,5,2],[2,7,4,9,7,2,5,4,0,4,7,2,9,5,4,2]],
    ['Cavern Express','Medium','1960s','Twist and Shout','Handclaps and beat-group guitars',112,62,'beat', [0,5,7,5],[0,7,4,2,5,9,7,4,7,2,4,9,5,7,2,0]],
    ['Boardwalk Radio','Medium','1960s','Good Vibrations','Sunshine harmonies and wavering lead',102,65,'sunshine',[0,-3,5,7],[7,9,4,7,2,5,9,4,12,7,5,2,9,4,7,0]],
    ['Mirrorball Local','Medium','1970s',"Stayin’ Alive",'Four-on-the-floor disco strings',108,65,'disco', [0,0,5,7],[0,3,7,10,5,7,3,0,10,7,5,3,7,12,10,7]],
    ['Midnight Pavement','Medium','1980s','Billie Jean','Dry drum machine and pulsing bass',116,67,'pop', [0,-3,5,7],[0,7,3,5,10,7,12,5,3,7,10,0,5,3,7,0]],
    ['Uptown Transfer','Medium','1990s','No Diggity','Laid-back R&B with swung keys',92,65,'rnb', [0,5,-3,7],[3,7,10,5,0,3,7,5,10,12,7,3,5,0,7,3]],
    ['Motor City Line','Hard','1960s','My Girl','Tambourine soul and bright brass',118,70,'motown', [0,5,2,7],[4,0,7,2,9,5,12,7,2,4,9,7,5,0,2,7]],
    ['Clavinet Crossing','Hard','1970s','Superstition','Clipped funk keys and syncopated bass',104,73,'funk', [0,5,0,7],[0,3,10,7,3,5,0,10,7,12,5,3,10,0,7,5]],
    ['Silver Ballroom','Hard','1970s','Dancing Queen','Piano disco and sweeping harmony',122,74,'piano', [0,5,-3,7],[7,4,12,9,5,7,2,9,4,0,7,12,9,5,2,4]],
    ['Glass After Dark','Hard','1980s','Sweet Dreams','Minor-key analog sequencers',124,76,'synth', [0,-4,-2,5],[0,7,3,10,5,12,7,3,10,5,0,7,12,3,5,10]],
    ['Warehouse Sunrise','Hard','1990s','Rhythm Is a Dancer','House piano, organ and open hats',128,76,'house', [0,-3,5,7],[0,7,10,3,12,5,7,10,3,0,5,12,7,3,10,5]],
    ['Skyline Cassette','Very hard','1980s','Take On Me','Bright octave synth-pop',142,88,'bright', [0,5,-3,7],[12,4,9,2,7,14,5,12,4,9,0,7,14,5,12,2]],
    ['Stadium Departure','Very hard','1980s',"Don’t Stop Believin’",'Arena piano and overdriven guitar',136,90,'arena', [0,7,-3,5],[0,7,4,12,2,9,5,14,7,4,12,9,2,5,14,7]],
    ['Static Terminal','Very hard','1990s','Smells Like Teen Spirit','Loud-quiet grunge and power chords',148,92,'grunge', [0,5,-3,-5],[0,7,3,10,5,0,12,7,3,10,0,5,7,12,3,0]]
  ];
  const tracks=rows.map((r,i)=>{const [name,difficulty,decade,influence,style,bpm,root,voice,chords,motif]=r,tier=['Easy','Medium','Hard','Very hard'].indexOf(difficulty);return {id:i+1,name,difficulty,decade,influence,style,bpm,root,voice,chords,motif,tier,beats:[64,80,96,112][tier],window:[.230,.195,.155,.115][tier],goal:[50,65,78,92][tier],look:[2.8,2.6,2.35,2.1][tier],lesson:style+'. '+['Spacious singles, with long rests to recover.','Alternating lanes, short holds and occasional pairs.','Syncopation, paired notes and longer holds.','Fast mixed patterns and tight timing.'][tier]};});
  if(typeof module==='object')module.exports=tracks;else root.MetroTracks=tracks;
})(typeof window==='object'?window:globalThis);

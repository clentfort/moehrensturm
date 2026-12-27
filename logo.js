// Layered arcade lettering, drawn at the same scale as the sprites.
const alphabet = {
  M: [ '110000011','111000111','111101111','111111111','110111011','110010011','110000011','110000011','110000011' ],
  Ö: [ '0111110','1111111','1100011','1100011','1100011','1100011','1100011','1111111','0111110' ],
  H: [ '1100011','1100011','1100011','1111111','1111111','1100011','1100011','1100011','1100011' ],
  R: [ '1111110','1111111','1100011','1100011','1111110','1111100','1101110','1100111','1100011' ],
  E: [ '111111','111111','110000','111110','111110','110000','110000','111111','111111' ],
  N: [ '1100011','1110011','1110011','1111011','1111111','1101111','1100111','1100111','1100011' ],
  S: [ '0111111','1111111','1100000','1111110','0111111','0000011','0000011','1111111','1111110' ],
  T: [ '11111111','11111111','00011000','00011000','00011000','00011000','00011000','00011000','00011000' ],
  U: [ '1100011','1100011','1100011','1100011','1100011','1100011','1100011','1111111','0111110' ]
}

export function logo(c) {
  const ink = '#231731'
  function rect(x,y,w,h,color) { c.fillStyle=color; c.fillRect(x,y,w,h) }
  function word(str,top,colors,depth) {
    const pixels = []
    let x = 63 - [...str].reduce((n,k)=>n+alphabet[k][0].length+1,0)
    for (const k of str) {
      const glyph = alphabet[k]
      glyph.forEach((row,j)=> {
        for (let i=0;i<row.length;i++) if (row[i]==='1') pixels.push([x+i*2, j*2])
      })
      if(k==='Ö') for(const i of [1,2,4,5]) pixels.push([x+i*2,-6],[x+i*2,-4])
      x += glyph[0].length*2+2
    }
    function layer(pad,offset,fill) {
      for(const [x,y] of pixels) for(let j=0;j<2;j++) {
        const line=y+j, skew=Math.round((8-line-offset)/6)
        rect(x+skew-pad,top+line+offset-pad,2+2*pad,1+2*pad,fill ?? colors[Math.max(0,Math.floor(line/3))])
      }
    }
    layer(2,5,ink);layer(2,2,ink);layer(2,0,ink)
    layer(0,3,depth);layer(0,2,depth);layer(0,1,depth);layer(0,0)
  }
  // Two outward-facing carrot crests.
  for (const side of [0,1]) {
    c.save(); if(side){c.translate(124,0);c.scale(-1,1)}
    const shape=['...##','..#gg#..##','..#Ggg##gg#','.##GGggGg#','#gggGGGG#','#GGGgGG##','.###GG#oo##','...##ooyyoo#','...#oyyyrooo#','...#oyyoooroo#','....#ooooooro#','.....#rroooooo#','......#oorrooo#','.......##ooooor#','.........#rroor#','..........##rrr#','............####']
    shape.forEach((r,j)=>[...r].forEach((a,i)=>{if(a!=='.')rect(1+i,30+j,1,1,({'#':ink,g:'#c5f548',G:'#52b745',o:'#ff882d',y:'#ffdb5f',r:'#d44925'})[a])}))
    c.restore()
  }
  word('MÖHREN',9,['#fffef1','#fffdf1','#fff7d5','#ffedb9','#ffde90','#ffca68'],'#b45b32')
  word('STURM',31,['#ffef7a','#ffca38','#ffa326','#ff8525','#ff6b22','#f44a1c'],'#9f2b29')
  for (const [x,y] of [[5,19],[117,12],[103,53],[22,52]]) {
    rect(x-1,y-4,2,9,'#ffec6e');rect(x-4,y,8,1,'#ffec6e');rect(x-2,y-1,4,3,'#fffbea')
  }
}

// The outlines are also the pointer targets. Both specimens use a 760 x 620 plate.
const specimenArt = (() => {
 const mirror = content => content + '<g transform="translate(760) scale(-1 1)">'+content+'</g>'
 const shape = (d,style='')=>'<path class="tissue '+style+'" d="'+d+'"/>'
 const line = (d,style='')=>'<path class="detail '+style+'" d="'+d+'"/>'
 const region = (id,content)=>'<g data-part="'+id+'">'+content+'</g>'
 const repeat = (n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const disc = (x,y,r,style='')=>'<circle class="'+style+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>'
 const defs = `<defs>
  <linearGradient id="porcelain" x1=".15" y1="0" x2=".65" y2="1">
   <stop stop-color="#fcffff"/><stop offset=".5" stop-color="#e2f1fb"/><stop offset="1" stop-color="#b9d6e9"/>
  </linearGradient>
  <radialGradient id="shell" cx=".49" cy=".26" r=".76">
   <stop stop-color="#ffffff"/><stop offset=".62" stop-color="#dcecf8"/><stop offset=".9" stop-color="#bfd9ed"/><stop offset="1" stop-color="#9bbfd7"/>
  </radialGradient>
  <linearGradient id="organ" x2=".25" y2="1">
   <stop stop-color="#efffff"/><stop offset="1" stop-color="#80c8d3"/>
  </linearGradient>
  <linearGradient id="blue" x2=".2" y2="1">
   <stop stop-color="#d3faff"/><stop offset=".55" stop-color="#79d6fc"/><stop offset="1" stop-color="#2d96ef"/>
  </linearGradient>
  <radialGradient id="iris" cx=".6" cy=".4">
   <stop stop-color="#113e65"/><stop offset=".64" stop-color="#163754"/><stop offset=".7" stop-color="#538cac"/><stop offset="1" stop-color="#87c6d7"/>
  </radialGradient>
  <pattern id="freckles" width="21" height="20" patternUnits="userSpaceOnUse">
   <g fill="#245b88" stroke="none" opacity=".45">
    <circle cx="3" cy="2" r="1.1"/><circle cx="7" cy="12" r="1.6"/><circle cx="15" cy="6" r="1"/>
    <circle cx="18" cy="14" r=".65"/><circle cx="2" cy="17" r=".65"/><circle cx="10" cy="5" r=".5"/>
   </g>
  </pattern>
 </defs>`
 function leg(points,thickness){
  // Each pair of points describes one jointed segment, with a tapered terminal claw.
  return points.slice(1).map(([x,y],i)=>{
   const [x0,y0]=points[i], length=Math.hypot(x-x0,y-y0)
   const a=Math.atan2(y-y0,x-x0)*180/Math.PI, w=thickness[i]
   const tip=i===points.length-2
   const d=tip
    ? `M0 -${w} Q${length*.5} -${w*1.25} ${length} 5 Q${length*.48} ${w*.45} 0 ${w} Q-${w} 0 0 -${w}Z`
    : `M0 -${w*.65} Q${length*.45} -${w*1.48} ${length} -${w*.72} q${w*.9} ${w*.6} 0 ${1.4*w} Q${length*.57} ${w*1.27} 0 ${w*.68} Q-${w} 0 0 -${w*.65}Z`
   const ridge=line('M5 -'+w*.42+' Q'+length*.45+' -'+w*.8+' '+(length-5)+' '+(tip?2:-w*.4),'glint')
   const joints=tip?'':line(`M${length-5} -${w*.65} q-3 ${w*.6} 0 ${w*1.22} M7 -${w*.68}q4 ${w*.51} 1 ${w*1.27}`)
   const hair=repeat(Math.floor(length/8)-1,j=>line(`M${j*8+8} ${w*(tip?.64:.86)}l-3 4`,'fine'))
   return `<g transform="translate(${x0} ${y0}) rotate(${a})">${shape(d)}${ridge}${joints}${hair}</g>`
  }).join('')
 }
 function crab(swimmer=false){
  const legs=region('legs',mirror([
   [[ [291,367],[226,438],[179,471],[151,524],[145,586] ],[15,12,10,7]],
   [[ [266,339],[167,384],[126,416],[88,469],[75,526] ],[18,14,11,7]],
   [[ [259,306],[148,321],[97,350],[57,399],[36,449] ],[20,15,12,8]],
   [[ [260,272],[155,249],[101,259],[54,295],[22,348] ],[19,14,11,7]]
  ].map(([p,w])=>leg(p,w)).join('')))
  const claws=region('claw',mirror(
   leg([[275,253],[192,222],[153,186],[177,154]],[22,24,19])+
   shape('M168 164C138 149 144 115 163 91C181 70 210 60 239 61C257 61 283 52 304 48Q294 70 265 79L257 76L254 84L244 84L241 91L231 90Q218 99 229 107L242 107L247 101L254 105L266 94L272 96Q291 89 300 77Q297 100 276 117L245 145Q214 182 168 164Z','soft')+
   shape('M231 90C231 81 227 72 219 68C233 57 251 59 267 57L304 48Q295 70 265 79L257 76L254 84L244 84L241 91Z')+
   line('M158 124Q170 90 208 79M177 158Q205 166 227 140M243 66L286 57M255 127Q273 114 288 95','glint')+
   line('M163 151Q156 117 180 94M172 158Q194 166 211 157M220 105Q217 88 209 89M225 115Q249 119 264 111')+
   '<path class="stipples" d="M160 132Q161 86 210 78L222 118L205 154Q182 165 160 132"/> '+
   repeat(21,i=>{const t=i/20,x=156+57*t,y=124+32*t-13*Math.sin(t*Math.PI);return line(`M${x} ${y} q-9 -8 -4 -${14+6*Math.cos(i*9)}m5 19l-4 9`,'hair')})
  ))
  const border=swimmer?'M380 211l-16 -10 -10 10 -16 -7 -16 13 -28 -9 -9 16 -28 1 8 12 -26 1 9 14 -28 2 12 15 -57 6 57 34 Q257 368 297 394Q380 437 463 394Q503 368 528 309L585 275L528 269L540 254L512 252L521 238L495 237L503 225L475 224L466 208L438 217L422 204L406 211L396 201Z':'M380 211L368 200L360 209L349 202L342 215Q320 224 301 210L284 207L285 224L263 217L267 240L248 237L257 265L242 261Q245 286 252 302Q254 360 286 395Q305 423 342 426L380 427L418 426Q455 423 474 395Q506 360 508 302Q515 286 518 261L503 265L512 237L493 240L497 217L475 224L476 207L459 210Q440 224 418 215L411 202L400 209L392 200Z'
  const shell=region('shell',mirror(
   line('M353 220Q347 192 329 170M366 213Q369 193 361 188','rim')+
   shape('M332 225Q313 202 308 190Q300 183 294 194Q296 217 309 232Z')+
   disc(303,194,10,'eye')+disc(300,191,3.3,'white')
  )+shape(border,'soft')+
   mirror(
    line('M379 230Q347 229 339 249Q304 244 293 262M379 245Q377 266 355 270L333 258M355 270Q352 286 370 295M266 269Q266 304 275 330M268 340Q285 390 309 400Q343 415 380 413M285 235Q306 237 328 229')+
    line('M282 264Q308 216 368 227M269 312Q267 327 278 347M320 403Q340 410 365 409','glint')+
    '<path class="stipples" d="M284 240Q300 229 339 226Q276 257 275 328Q255 311 264 270ZM284 356Q320 403 380 395L380 414Q302 413 284 356"/> '+
    repeat(16,i=>line(`M${258+i*1.15} ${289+5.3*i}l${i*.4+3} -3`,'fine'))
   )+line('M366 309Q380 303 394 309M360 325Q380 332 400 325M352 389Q380 396 408 389'))
  const gland=region('liver',mirror(
   shape('M342 280C336 256 319 266 315 279C305 265 294 274 296 288C283 287 280 301 290 310C276 320 288 338 301 335C299 352 316 358 322 346C337 359 348 341 342 326C354 317 351 305 344 300C354 290 354 283 342 280Z','organ')+
   line('M300 287Q307 293 306 305M293 311Q314 310 315 327M324 277Q325 294 339 300M324 347Q332 334 328 314M305 338L310 329M317 290L329 308')+
   line('M290 302Q291 293 297 296M325 276Q332 267 338 280M302 320Q296 317 291 323','glint')
  ))
  const ovary=region('ovary',shape('M380 343Q356 335 357 313C357 288 324 281 317 293Q310 304 332 311Q344 316 340 339C338 356 306 353 310 371C314 392 356 375 370 363Q380 356 390 363C404 375 446 392 450 371C454 353 422 356 420 339Q416 316 428 311Q450 304 443 293C436 281 403 288 403 313Q404 335 380 343Z','roe')+
   mirror(line('M320 367Q337 368 354 352M328 298Q348 301 349 316','glint')+
   repeat(12,i=>disc(318+i*3.5,372-13*(i/12)**2+3*Math.sin(i*6.9),1.6,'speck'))))
  const fins=mirror(shape('M151 513Q110 520 132 592Q176 572 159 518Z')+line('M151 525L135 583M152 531L145 572','glint'))
  return (swimmer?legs.replace('>', '>'+fins)+claws.replace(/<path class="detail hair"[^>]+>/g,''):legs+claws)+shell+gland+ovary
 }

 function squid(){
  const fins=region('fin',mirror(
   shape('M380 1Q363 34 309 65Q251 99 222 148C239 185 288 204 334 186L380 101Z','soft')+
   line('M233 147Q275 95 333 65M246 166Q280 187 313 174','glint')+
   repeat(13,i=>line(`M325 ${66+9*i}Q${281+2*i} ${90+i*8} ${230+Math.abs(7-i)*8} ${145+4*(i-7)}`,'fine'))+
   '<path class="stipples" d="M256 155Q298 132 319 102L328 166Q283 179 256 155"/>'
  ))
  // Four pairs of short arms, two elongated feeding tentacles, with flexible distal clubs.
  const longArm=shape('M328 369C329 429 255 441 266 512C272 550 332 562 327 604Q325 624 340 647Q356 623 346 596C333 555 278 546 276 509C271 447 340 453 353 382Z')+
   line('M341 393C324 442 262 449 272 512C277 543 320 557 338 587M339 599Q345 621 340 635')+
   repeat(8,i=>disc(332+Math.sin(i/3)*7,596+i*5,2.7-i*.18,'cup'))
  const arms=[
   'M331 361C305 413 284 384 236 416C209 433 214 469 171 471C218 485 228 436 246 430C288 415 335 432 355 383Z',
   'M342 369C320 426 315 454 273 471C243 484 229 472 209 512C239 480 262 502 293 480C336 456 353 417 366 380Z',
   'M350 376C352 425 361 446 335 488C317 515 285 503 282 552C296 514 322 531 351 493C378 458 377 419 378 382Z',
   'M363 378C369 437 389 459 367 501C355 523 345 537 355 571C351 522 384 526 392 466C397 433 391 399 384 376Z'
  ]
  const armLines=[
   'M331 384C293 423 271 390 228 437',
   'M347 399Q328 461 274 477',
   'M360 396Q378 480 319 506',
   'M375 403Q401 478 365 518'
  ]
  const head=region('arms',mirror(longArm)+mirror(
   arms.map((d,i)=>shape(d)+line(armLines[i],'suckers')).join(''))+
   shape('M319 287Q336 307 326 324Q310 355 333 370Q334 392 355 391Q378 403 405 391Q426 392 427 370Q450 355 434 324Q424 307 441 287Z','soft')+
   mirror(
    shape('M325 319Q353 312 355 343Q365 376 334 368Q305 361 325 319Z')+
    disc(337,344,18,'eye')+disc(336,345,11,'pupil')+disc(332,337,4.6,'white')+disc(343,347,2,'white')+
    line('M354 317Q371 328 361 352M343 370Q350 376 358 376M365 381Q372 373 368 363')+
    '<path class="stipples" d="M342 313L371 323L367 365Q366 328 342 313"/>'
   ))
  const mantle=region('mantle',
   shape('M380 1C354 40 320 85 310 164C302 223 324 254 306 295Q343 318 380 302Q417 318 454 295C436 254 458 223 450 164C440 85 406 40 380 1Z','soft')+
   mirror(
    line('M375 27Q322 125 327 204L333 268M349 299Q363 299 372 294','glint')+
    line('M380 17L380 115M320 233Q330 270 315 291Q342 305 380 291M377 27Q312 142 320 208')+
    '<path class="stipples" d="M377 13C323 95 299 173 321 258L316 289L343 296Q309 209 377 13"/> '+
    repeat(22,i=>line(`M${318+Math.pow((i-12)/4,2)} ${138+6*i}l${i%4+8} -4`,'fine'))
   ))
  const digestive=region('digestive',
   shape('M368 130C341 157 334 206 348 241Q357 270 378 253Q409 266 417 225C429 174 408 128 390 123Q377 119 368 130Z','organ')+
   line('M373 133Q336 189 360 240M393 142Q421 200 401 238','glint')+
   line('M382 132Q381 148 391 162M351 183Q351 214 366 226M405 189Q410 214 400 228'))
  const ink=region('ink',shape('M386 281Q377 242 367 226C346 197 362 159 378 159C402 159 406 199 393 229Q386 242 391 279Z','ink')+
    line('M370 174Q359 195 371 217','glint'))
  return '<g transform="rotate(32 380 310)">'+fins+head+mantle+digestive+ink+'</g>'
 }


 function shrimp(){
  const feelers=line('M209 252C-90 179 132 6 464 61M210 254C-50 260 144 360 62 456M199 250Q98 270 69 232','rim')
  const legs=repeat(5,i=>leg([[220+i*26,276],[180+i*27,348],[165+i*22,404],[119+i*22,441]],[6,4,3]))
  const fan=region('tail',repeat(5,i=>'<g transform="rotate('+(i*22-34)+' 512 428)">'+shape('M510 419Q383 434 373 500Q458 523 523 443Z')+line('M501 439Q433 462 388 493M480 459L404 490')+'</g>'))
  const abdomen=region('abdomen',
   repeat(5,i=>'<g transform="rotate('+(i*21)+' 419 317)">'+shape('M407 250Q395 274 423 299Q421 263 438 245Z')+'</g>')+
   repeat(6,i=>'<g transform="rotate('+(i*21)+' 419 317)">'+shape('M365 146Q399 117 454 138Q465 197 445 264Q416 243 380 259Q345 231 365 146Z','soft')+line('M374 157Q412 139 447 148','glint')+line('M380 249Q410 230 435 244M375 176Q400 160 439 169','fine')+'</g>'))
  const carapace=region('head',feelers+legs+shape('M376 133Q292 100 193 202L81 179L133 204L126 210L151 216L147 223L185 226L163 252L200 251L174 274L219 268Q284 321 389 261Q409 186 376 133Z','soft')+
   line('M201 215Q292 132 360 149M214 240Q271 282 365 240','glint')+
   '<path class="stipples" d="M209 219Q317 117 364 161L385 239Q249 267 209 219"/>'+disc(204,223,16,'eye')+disc(199,218,5,'white'))
  const joint=shape('M466 368Q503 361 563 393Q556 433 518 448L487 434Q490 407 466 368Z')+line('M492 381Q506 404 500 425','glint')
  return fan+abdomen.replace('>', '>'+joint)+carapace+region('liver',shape('M260 212Q279 180 335 181Q371 181 350 208Q335 242 276 236Q246 235 260 212Z','organ')+line('M270 214Q308 181 338 191','glint'))
 }
 function octopus(){
  const arms=mirror([
   'M343 309C229 364 118 215 57 342Q40 420 119 396Q59 389 82 344C136 289 205 433 335 369Z',
   'M337 335C228 441 71 359 95 484Q117 548 177 482Q109 523 126 464C148 423 270 490 358 379Z',
   'M340 350C320 449 168 441 205 548Q234 604 277 541Q226 576 231 523C235 483 361 480 380 377Z',
   'M361 359C371 448 247 540 326 589Q368 601 366 553Q341 603 321 552C307 512 401 449 385 354Z'
  ].map(d=>shape(d)+line(d.split('Q')[0],'suckers')).join(''))
  return region('arms',arms)+region('mantle',shape('M307 277C154 26 606 26 453 277Q380 329 307 277Z','soft')+line('M289 197Q279 134 362 108','glint')+'<path class="stipples" d="M290 199Q369 267 471 178L448 249L317 265Z"/>')+
   region('head',shape('M296 304Q280 244 338 246Q380 259 422 246Q480 245 464 304Q459 365 380 384Q301 365 296 304Z')+mirror(disc(324,287,23,'eye')+disc(320,280,6,'white')+line('M301 256Q320 233 347 255M318 331Q336 353 358 351')))+
   region('digestive',shape('M340 193Q345 140 377 149Q427 151 412 214Q362 260 340 193Z','organ')+line('M350 186Q352 159 375 161','glint'))
 }
 function cuttle(){
  const ribbons=mirror(shape('M380 40C267 24 214 127 241 187Q213 234 253 270Q232 326 316 355L380 173Z','soft')+repeat(11,i=>line('M310 '+(71+i*24)+'l-'+(36+18*Math.sin(i*.32))+' 21','fine')))
  const arms=mirror(repeat(4,i=>'<g transform="rotate('+(i*12)+' 380 390)">'+shape('M345 388C309 481 390 517 313 569Q397 542 375 408Z')+line('M352 412Q337 459 354 506','suckers')+'</g>')+shape('M335 406Q188 496 210 555L199 595Q170 566 193 538Q198 470 320 391Z'))
  return region('fin',ribbons)+region('arms',arms+shape('M302 300Q270 413 380 432Q490 413 458 300Z')+mirror(disc(322,375,23,'eye')+disc(317,367,6,'white')))+
   region('mantle',shape('M380 45C219 65 268 306 298 341Q380 362 462 341C492 306 541 65 380 45Z','soft')+mirror(repeat(12,i=>line('M'+(319-24*Math.sin(i*.27))+' '+(96+i*20)+'q12 14 32 11','rim'))))+
   region('bone',shape('M380 72Q303 148 380 321Q457 148 380 72Z','organ')+repeat(12,i=>line('M355 '+(119+i*12)+'q25 10 50 0','fine')))+
   region('ink',shape('M427 215Q450 206 449 257L424 324Q404 235 427 215Z','ink'))
 }
 return {defs,crab,squid,shrimp,octopus,cuttle}
})()

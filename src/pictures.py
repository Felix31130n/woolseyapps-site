"""Small drawings for the question pages. Plain SVG, same look in light and dark."""
F='font-family="Inter,sans-serif" font-weight="700"'
def t(x,y,s,c="#fff",z=17,a="middle"): return f'<text x="{x}" y="{y}" fill="{c}" font-size="{z}" text-anchor="{a}" {F}>{s}</text>'
def dot(x,y,c,l=""): return f'<circle cx="{x}" cy="{y}" r="15" fill="{c}" stroke="#fff" stroke-width="3"/>'+(t(x,y+6,l,z=15) if l else "")
def wrap(w,hh,alt,body): return f'<svg viewBox="0 0 {w} {hh}" role="img" aria-label="{alt}">{body}</svg>'
SVG={}
SVG["pickleball"]=wrap(800,400,"A pickleball court from above. The kitchen is the 7-foot strip on each side of the net.",
 '<rect width="800" height="400" fill="#1f6f54"/><rect x="40" y="50" width="720" height="300" fill="#2b62a8"/>'
 '<rect x="285" y="50" width="230" height="300" fill="#d1642d"/>'
 '<g stroke="#fff" stroke-width="4" fill="none"><rect x="40" y="50" width="720" height="300"/><path d="M285 50V350M515 50V350M40 200H285M515 200H760"/></g>'
 '<path d="M400 34V366" stroke="#111" stroke-width="6"/>'
 +t(400,26,"Net","#fff",17)+t(342,195,"Kitchen")+t(342,218,"7 feet",z=15)+t(458,195,"Kitchen")+t(458,218,"7 feet",z=15)
 +t(162,130,"Service box")+t(162,285,"Service box")+t(638,130,"Service box")+t(638,285,"Service box")
 +t(400,390,"No volleys while you touch the orange area or its lines",z=17))
SVG["offside"]=wrap(800,430,"The goal is on the right. Attacker A is level with the second-last defender and is onside. Attacker B is closer to the goal line and is offside.",
 '<rect width="800" height="430" fill="#2f7d3b"/><g stroke="#fff" stroke-width="4" fill="none"><path d="M20 20H760V410H20M760 120H640V310H760M760 165H710V265H760"/></g>'
 '<rect x="760" y="180" width="26" height="70" fill="none" stroke="#fff" stroke-width="4"/>'
 '<path d="M560 20V410" stroke="#ffe14d" stroke-width="4" stroke-dasharray="12 9"/>'
 +dot(740,215,"#333","GK")+dot(560,120,"#1d4ed8","D")+dot(470,300,"#1d4ed8","D")
 +dot(560,215,"#c62828","A")+dot(655,345,"#c62828","B")+dot(250,215,"#c62828")
 +'<circle cx="280" cy="222" r="9" fill="#fff" stroke="#111" stroke-width="2"/><path d="M296 222H520" stroke="#fff" stroke-width="3" stroke-dasharray="6 7"/>'
 +t(250,262,"Passes now")+t(545,258,"Onside: level",a="end")+t(655,384,"Offside")+t(560,46,"Second-last defender","#ffe14d",17))
SVG["rink"]=wrap(800,400,"A hockey rink. The puck is shot from the left side of the center red line past the far goal line, which is icing.",
 '<rect width="800" height="400" fill="#dfe7ee"/><rect x="20" y="40" width="760" height="290" rx="80" fill="#fff" stroke="#333" stroke-width="5"/>'
 '<path d="M400 42V328" stroke="#c62828" stroke-width="8"/><path d="M290 42V328M510 42V328" stroke="#1d4ed8" stroke-width="8"/><path d="M90 52V318M710 52V318" stroke="#c62828" stroke-width="4"/>'
 '<path d="M230 240L735 130" stroke="#111" stroke-width="4" stroke-dasharray="10 8"/><path d="M748 127l-20-5 6 18z" fill="#111"/>'
 '<circle cx="222" cy="242" r="16" fill="#1f6f54"/><ellipse cx="246" cy="237" rx="9" ry="6" fill="#111"/>'
 +t(180,282,"Shot from here","#111")+t(400,30,"Center red line","#a51f1f",16)+t(710,30,"Goal line","#a51f1f",16)+t(400,362,"Nobody touches it, all the way here: icing","#111",17)+t(290,386,"Blue line","#1d4ed8",15)+t(510,386,"Blue line","#1d4ed8",15))
SVG["hoops"]=wrap(800,470,"Half a basketball court with the five positions where they often start.",
 '<rect width="800" height="470" fill="#d9a35f"/><g stroke="#fff" stroke-width="4" fill="none"><rect x="50" y="20" width="700" height="430"/><rect x="310" y="20" width="180" height="200"/><circle cx="400" cy="220" r="60"/><path d="M95 20V130A320 320 0 0 0 705 130V20"/><path d="M360 42H440"/><circle cx="400" cy="58" r="14" stroke="#c62828"/></g>'
 +dot(400,410,"#1d4ed8","1")+t(400,446,"Point guard","#111",16)+dot(185,330,"#1d4ed8","2")+t(185,366,"Shooting guard","#111",16)
 +dot(640,310,"#1d4ed8","3")+t(640,346,"Small forward","#111",16)+dot(535,190,"#1d4ed8","4")+t(560,226,"Power forward","#111",16)+dot(285,120,"#1d4ed8","5")+t(270,156,"Center","#111",16))

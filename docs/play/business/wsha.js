function WSHA(s){if(window.crypto&&crypto.subtle&&window.isSecureContext!==false)return crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)).then(b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')).catch(()=>WSHA.js(s));return Promise.resolve(WSHA.js(s));}
WSHA.js=function(s){const K=[],H=[];let n=2,c=0;const P=x=>{for(let d=2;d*d<=x;d++)if(x%d===0)return false;return true;},F=x=>(x-Math.floor(x))*4294967296|0;while(c<64){if(P(n)){if(c<8)H[c]=F(Math.pow(n,1/2));K[c++]=F(Math.pow(n,1/3));}n++;}
const b=[...new TextEncoder().encode(s)],l=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let i=7;i>=0;i--)b.push(i>3?0:(l>>>(i*8))&255);
const R=(x,y)=>(x>>>y)|(x<<(32-y)),W=new Array(64);for(let o=0;o<b.length;o+=64){for(let i=0;i<16;i++)W[i]=(b[o+i*4]<<24)|(b[o+i*4+1]<<16)|(b[o+i*4+2]<<8)|b[o+i*4+3];
for(let i=16;i<64;i++){const s0=R(W[i-15],7)^R(W[i-15],18)^(W[i-15]>>>3),s1=R(W[i-2],17)^R(W[i-2],19)^(W[i-2]>>>10);W[i]=(W[i-16]+s0+W[i-7]+s1)|0;}
let [a,bb,cc,d,e,f,g,h]=H;for(let i=0;i<64;i++){const t1=(h+(R(e,6)^R(e,11)^R(e,25))+((e&f)^(~e&g))+K[i]+W[i])|0,t2=((R(a,2)^R(a,13)^R(a,22))+((a&bb)^(a&cc)^(bb&cc)))|0;h=g;g=f;f=e;e=(d+t1)|0;d=cc;cc=bb;bb=a;a=(t1+t2)|0;}
H[0]=(H[0]+a)|0;H[1]=(H[1]+bb)|0;H[2]=(H[2]+cc)|0;H[3]=(H[3]+d)|0;H[4]=(H[4]+e)|0;H[5]=(H[5]+f)|0;H[6]=(H[6]+g)|0;H[7]=(H[7]+h)|0;}
return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('');};

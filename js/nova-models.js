const rd=d=>d*Math.PI/180;
const part=(P,N,Ix,o={})=>({P,N,Ix,at:[0,0,0],rot:[0,0,0],col:"F",gl:.35,em:0,orbit:0,spin:false,...o});
function L(pr,o){const P=[],N=[],Ix=[],n=pr.length;
 const en=[];for(let i=0;i<n-1;i++){const dr=pr[i+1][0]-pr[i][0],dy=pr[i+1][1]-pr[i][1],l=Math.hypot(dr,dy)||1;en.push([dy/l,-dr/l])}
 const sm=(a,b)=>{if(!b)return a;if(a[0]*b[0]+a[1]*b[1]<Math.cos(rd(40)))return a;const x=a[0]+b[0],y=a[1]+b[1],l=Math.hypot(x,y);return[x/l,y/l]};
 for(let i=0;i<n-1;i++){const b=P.length/3;for(const[k,nb]of[[i,en[i-1]],[i+1,en[i+1]]]){const nn=sm(en[i],nb);for(let s=0;s<=64;s++){const t=s/64*2*Math.PI;P.push(pr[k][0]*Math.sin(t),pr[k][1],pr[k][0]*Math.cos(t));N.push(nn[0]*Math.sin(t),nn[1],nn[0]*Math.cos(t))}}
  for(let s=0;s<64;s++){const a=b+s,c=b+65+s;Ix.push(a,a+1,c,a+1,c+1,c)}}
 return part(P,N,Ix,o)}
const C=(r,h,o)=>{const e=Math.min(.025,h/4);return L([[0,-h/2],[r-e,-h/2],[r,-h/2+e],[r,h/2-e],[r-e,h/2],[0,h/2]],o)};
const S=(r,o)=>L(Array.from({length:25},(_,i)=>{const a=rd(-90+i*7.5);return[r*Math.cos(a),r*Math.sin(a)]}),o);
const T=(R,q,o)=>L(Array.from({length:17},(_,i)=>{const a=rd(-90+i*22.5);return[R+q*Math.cos(a),q*Math.sin(a)]}),o);
function B(w,h,d,rad,o){const P=[],N=[],Ix=[],H=[w/2,h/2,d/2];
 const co=a=>{const v=[];for(let k=0;k<=6;k++)v.push(-H[a]+rad*k/6,H[a]-rad*k/6);return v.sort((x,y)=>x-y)};
 for(let ax=0;ax<3;ax++)for(const sg of[-1,1]){const u=(ax+1)%3,v=(ax+2)%3,U=co(u),V=co(v),b=P.length/3;
  for(const y of V)for(const x of U){const p=[0,0,0];p[ax]=sg*H[ax];p[u]=x;p[v]=y;const inn=p.map((q,i)=>Math.max(-(H[i]-rad),Math.min(H[i]-rad,q)));const d=p.map((q,i)=>q-inn[i]),l=Math.hypot(...d)||1,n=d.map(q=>q/l);P.push(...inn.map((q,i)=>q+n[i]*rad));N.push(...n)}
  for(let j=0;j<V.length-1;j++)for(let i=0;i<U.length-1;i++){const a=b+j*U.length+i,c=a+U.length;Ix.push(a,a+1,c,a+1,c+1,c)}}
 return part(P,N,Ix,o)}
const DK="#17181b", SV="#c9ccd1", GB="#0d1117", BL="#5fb8ff", FL=[90,0,0];

const SEG={A:[0,.14,1],G:[0,0,1],D:[0,-.14,1],F:[-.07,.07,0],B:[.07,.07,0],E:[-.07,-.07,0],C:[.07,-.07,0]};
const digit=(x,keys)=>[...keys].map(k=>{const [dx,dy,h]=SEG[k];
  return B(h?.12:.035, h?.035:.12, .02, .008, {at:[x+dx,dy,.20],col:"#ffffff",em:1});});

export const MODELS=[
 // 0 Glow
 ()=>[
  L([[0,-.30],[.24,-.30],[.255,-.20],[.30,-.10],[.37,.01],[.45,.12],[.52,.24],[.555,.36],[.565,.46],[.55,.57],[.51,.67],[.45,.76],[.36,.84],[.25,.89],[.13,.915],[0,.92]],{col:"F",em:.65,gl:.6}),
  C(.27,.14,{at:[0,-.36,0],col:"#f2f2f2"}),
  C(.23,.34,{at:[0,-.60,0],col:SV,gl:.9}),
  ...[-.50,-.59,-.68].map(y=>T(.23,.022,{at:[0,y,0],col:SV,gl:.9})),
  C(.10,.08,{at:[0,-.81,0],col:DK}),
 ],
 // 1 Vision
 ()=>[
  C(.46,.10,{at:[0,-.82,0],col:"F"}),
  C(.09,.46,{at:[0,-.55,0],col:"F"}),
  S(.52,{at:[0,.12,0],col:"F",gl:.5}),
  C(.30,.14,{at:[0,.12,.46],rot:FL,col:DK,gl:.8}),
  S(.15,{at:[0,.12,.47],col:GB,gl:1}),
  T(.22,.014,{at:[0,.12,.535],rot:FL,col:"#3a3f47"}),
  S(.028,{at:[0,.50,.37],col:BL,em:1}),
 ],
 // 2 Secure
 ()=>[
  B(.78,1.72,.26,.12,{col:"F",gl:.6}),
  B(.60,.78,.04,.018,{at:[0,.36,.135],col:GB,gl:.9}),
  ...[.60,.44,.28,.12].flatMap(y=>[-.16,0,.16].map(x=>S(.035,{at:[x,y,.15],col:"#dfe8f5",em:.6}))),
  C(.19,.12,{at:[0,-.36,.18],rot:FL,col:SV,gl:.9}),
  B(.62,.13,.11,.05,{at:[.18,-.36,.29],col:SV,gl:.9}),
  T(.07,.012,{at:[0,-.66,.135],rot:FL,col:BL,em:1}),
 ],
 // 3 Connect
 ()=>[
  B(1.15,1.15,.72,.30,{col:"F",gl:.5}),
  C(.42,.08,{at:[0,0,.35],rot:FL,col:"#e7e8ea"}),
  ...[-.17,.17].map(x=>C(.065,.02,{at:[x,0,.392],rot:FL,col:DK})),
  C(.045,.02,{at:[0,-.20,.392],rot:FL,col:DK}),
  C(.09,.06,{at:[.585,0,0],rot:[0,0,90],col:SV,gl:.9}),
  S(.03,{at:[0,.27,.39],col:"#6ee7a8",em:1}),
  ...[-.18,.18].map(x=>B(.08,.20,.34,.03,{at:[x,0,-.50],col:SV,gl:.9})),
 ],
 // 4 Climate
 ()=>[
  C(.88,.08,{at:[0,0,-.16],rot:FL,col:"#eceae6"}),
  C(.76,.30,{at:[0,0,.02],rot:FL,col:"F",gl:.9}),
  C(.62,.05,{at:[0,0,.17],rot:FL,col:GB,gl:.6}),
  ...Array.from({length:21},(_,i)=>{const a=(-135+i*13.5)*Math.PI/180;
    return S(.022,{at:[.5*Math.sin(a),.5*Math.cos(a),.20],col:i<14?"#ffb27a":"#4a505a",em:1});}),
  ...digit(-.13,"ABGED"), ...digit(.13,"BC"),
  T(.025,.008,{at:[.27,.13,.20],rot:FL,col:"#ffffff",em:1}),
 ],
 // 5 Pure
 ()=>[
  L([[0,-.92],[.44,-.92],[.48,-.86],[.48,.72],[.44,.82],[.36,.86],[0,.86]],{col:"F",gl:.4}),
  ...[-.72,-.62,-.52,-.42,-.32,-.22].map(y=>T(.482,.008,{at:[0,y,0],col:"#8b9096"})),
  C(.34,.06,{at:[0,.88,0],col:DK}),
  ...[.24,.13].map(R=>T(R,.012,{at:[0,.915,0],col:SV,gl:.9})),
  T(.38,.018,{at:[0,.855,0],col:"#6ee7a8",em:1}),
  S(.05,{at:[0,.52,.47],col:BL,em:1}),
 ],
 // 6 Sense
 ()=>[
  C(.74,.34,{at:[0,0,-.12],rot:FL,col:"F",gl:.5}),
  L([[0,0],...Array.from({length:13},(_,i)=>{const a=i*Math.PI/24; return [.46*Math.cos(a), .38*Math.sin(a)];})],
    {at:[0,0,.05],rot:FL,col:"#e8edf2",gl:.9}),
  T(.428,.007,{at:[0,0,.19],rot:FL,col:"#c3c9d1"}),
  T(.324,.007,{at:[0,0,.32],rot:FL,col:"#c3c9d1"}),
  T(.52,.02,{at:[0,0,.06],rot:FL,col:SV,gl:.9}),
  S(.03,{at:[0,.62,.06],col:"#ff6b6b",em:1}),
 ],
 // 7 DoorView
 ()=>[
  B(.66,1.76,.32,.15,{col:"F",gl:.6}),
  B(.52,.62,.04,.018,{at:[0,.45,.165],col:GB,gl:1}),
  C(.17,.08,{at:[0,.48,.20],rot:FL,col:DK,gl:.8}),
  S(.09,{at:[0,.48,.22],col:"#1b2a44",gl:1}),
  ...[-.06,0,.06].map(x=>S(.018,{at:[x,-.02,.16],col:DK})),
  T(.17,.025,{at:[0,-.45,.165],rot:FL,col:BL,em:1}),
  C(.13,.07,{at:[0,-.45,.17],rot:FL,col:SV,gl:.9}),
 ],
 // 8 Breeze
 ()=>[
  C(.16,.10,{at:[0,.50,0],col:"F"}),
  C(.045,.34,{at:[0,.30,0],col:SV,gl:.9}),
  C(.30,.22,{at:[0,.02,0],col:"F",gl:.6}),
  L([[0,-.24],[.12,-.225],[.19,-.18],[.22,-.09],[0,-.09]],{col:"#fff1cf",em:.9}),
  ...[0,120,240].flatMap(orbit=>[
    B(.74,.035,.24,.015,{at:[.64,0,0],rot:[8,0,0],orbit,spin:true,col:"F",gl:.5}),
    B(.18,.03,.08,.012,{at:[.31,0,0],orbit,spin:true,col:SV,gl:.9}),
  ]),
 ],
 // 9 Hub
 ()=>[
  L([[0,-.34],[.80,-.34],[.88,-.28],[.90,.10],[.82,.24],[.66,.29],[0,.29]],{col:"F",gl:.3}),
  ...[-.18,-.10,-.02].map(y=>T(.89,.008,{at:[0,y,0],col:"#8b9096"})),
  C(.60,.04,{at:[0,.30,0],col:GB,gl:.6}),
  T(.46,.018,{at:[0,.325,0],col:BL,em:1}),
  ...[-.18,0,.18].map(x=>C(.055,.03,{at:[x,.325,0],col:SV,gl:.9})),
 ],
];

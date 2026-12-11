(() => {
    'use strict';
    const $ = (id) => document.getElementById(id);
    const W = 400, H = 224;
    function surface() {
        const canvas = document.createElement('canvas');
        canvas.width = W; canvas.height = H;
        return canvas.getContext('2d');
    }
    const base = surface(), dressed = surface(), reflectionSource = surface();
    const shot = surface(), previous = surface(), optics = surface(), opaque = surface();
    const view = $('view').getContext('2d');
    const stageNames = ['도트 원화', '바닥 블렌딩 · 풀', '태양광 · 그림자 · AO', '노멀 기반 재질', '수면 반사 · 안개 · DOF', '창문 불빛 · 연기'];
    const stageText = [
        '같은 장면의 기준판. 광원과 후처리 없이 도트 배치만 본다.',
        '흙길 모서리를 픽셀 단위로 풀고, 접경에 풀과 돌을 심는다.',
        '태양 각도로 바뀌는 투사 그림자와 발밑 접촉 음영을 분리한다.',
        '지붕과 목재의 높이 데이터에서 노멀을 구해 주광에 반응시킨다.',
        '수면에 반사된 장면을 굴절시키고, 원경에만 초점 흐림과 안개를 넣는다.',
        '가까운 바닥의 등불빛과 바람에 흐르는 굴뚝 연기를 더한다.',
    ];
    let state = { step: 6, sun: 35, playback: false, comparison: false, reduced: false };
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    state.reduced = reduced.matches;
    const PALETTE = {
        green: ['#545933','#62663a','#737749','#81814a','#929155','#a29d62','#b3a664'],
        roof: ['#263944','#314953','#42606a','#58767a','#729087','#9ea990'],
        bark: ['#4f3430','#654132','#875336','#a26a42'],
    };
    const pond = [[310,86],[328,96],[325,114],[347,130],[366,145],[372,168],[387,185],[399,190],[400,224],[306,224],[299,211],[307,187],[292,169],[289,148],[304,127],[300,110]];
    const h = (x, y, salt = 0) => {
        let n = Math.imul(x+155,374761393) ^ Math.imul(y+373,668265263) ^ Math.imul(salt,1597334677);
        n = Math.imul(n ^ (n >>> 13), 1274126177);
        return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    };
    const clamp = (n, a, b) => Math.max(a, Math.min(b,n));
    const pick = (a, r) => a[Math.min(a.length-1,Math.floor(r*a.length))];
    function path(c, points) {
        c.beginPath(); points.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y)); c.closePath();
    }
    function poly(c, color, points) { c.fillStyle = color; path(c, points); c.fill(); }
    function px(c, color, x,y,w=1,h=1) { c.fillStyle=color; c.fillRect(Math.round(x),Math.round(y),w,h); }
    function ellipse(c, color,x,y,rx,ry) {
        c.fillStyle=color; c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); c.fill();
    }
    const bend = (y) => 180 + 31*Math.sin(y*.033+.8);
    function ground(c, dress) {
        px(c,'#7c804b',0,0,W,H);
        for(let y=0;y<H;y+=16) for(let x=0;x<W;x+=16){
            px(c,pick(['#777d49','#7c814d','#818450','#82864f'],h(x,y)),x,y,16,16);
        }
        for(let y=0;y<H;y++){
            const center=bend(y); const width= y<114?16:21;
            const cross=y>144&&y<163;
            for(let x=0;x<W;x++){
                let edge=Math.min(Math.abs(x-center)-width, cross ? Math.max(24-x,x-322, Math.abs(y-154)-10) : 99);
                if(dress)edge+= (h(x>>2,y>>2,7)-.5)*8+(h(x,y,3)-.5)*5;
                if(edge<0&&(!dress||edge<-3||h(x,y,13)>.30))px(c,pick(['#b38a57','#ba925d','#c19863','#be9560'],h(x,y,2)),x,y);
                if(dress&&edge>0&&h(x,y,19)>(edge<9?.945:.975)){
                    const green=pick(PALETTE.green,h(x,y,5));
                    px(c,green,x,y,3,1);px(c,green,x+1,y-2);
                    if (h(x,y,6)>.93)px(c,h(x,y,8)>.6?'#e2b081':'#d2c789',x+1,y-2);
                }
                if(dress&&edge<-3&&h(x,y,44)>.994){px(c,'#956f4b',x,y,2,1);px(c,'#cfa870',x,y-1,2,1);}
            }
        }
        // Distinct village terraces establish depth even with optics off.
        for(const [x0,x1,y0,high] of [[0,109,77,8],[128,171,78,5],[218,283,76,7],[331,400,75,7]]){
            poly(c,'#9b9270',[[x0,y0-2],[x1,y0-2],[x1-3,y0+high],[x0,y0+high]]);
            for(let row=0;row<high;row+=3)for(let x=x0;x<x1-2;x+=6){
                const xx=x+(row%2)*2, yy=y0+row;
                px(c,pick(['#705e50','#80745e','#98866b','#b0a383'],h(x,yy,86)),xx,yy,5,2);
            }
            px(c,'#beb087',x0,y0-2,x1-x0,1);
            px(c,'#555339',x0,y0+high,x1-x0-3,1);
        }
        for(let row=0;row<7;row++){
            const y=74+row*2,w=16+row;
            px(c,'#716454',120-w/2,y,w,2);
            px(c,'#c0ad84',120-w/2,y,w,1);
        }
        poly(c,'#515c44',pond);
        c.save(); path(c,pond); c.clip(); px(c,'#34666d',280,85,120,140);
        for(let y=91;y<H;y+=3) for(let x=287;x<W;x+=7) if(h(x,y,32)>.52) px(c,pick(['#45777b','#5d8989','#679593','#2d5966'],h(x,y,33)),x+h(x,y,34)*7,y,2+h(x,y,35)*8,1);
        c.restore();
    }
    const structures=[
        {x:29,y:61,s:.65,roof:'rust'}, {x:144,y:65,s:.64,roof:'blue'}, {x:262,y:59,s:.62,roof:'rust'},
        {x:268,y:137,s:1.32,roof:'blue',mill:true}, {x:58,y:154,s:.91,roof:'rust'}, {x:123,y:209,s:.60,roof:'blue'},
        {x:379,y:111,s:.74,roof:'rust'},
    ];
    const trees=[
        [0,55,.78],[76,60,.89],[107,52,.57],[196,47,.65],[217,53,.71],[303,61,.64],[353,60,.78],[397,57,.81],
        [111,135,1.24],[145,121,.77],[25,116,.86],[204,99,.74],[225,160,.56],[15,214,1.12],[209,205,.92],[384,151,.63],
    ];
    const tiles=[
        [[12,71],[65,71]],[[73,111],[95,111]],[[36,177],[73,177]],[[178,112],[202,112]],
        [[230,180],[273,180]],[[325,78],[370,78]],[[150,181],[166,181]],
    ];
    function stone(c,x,y,w=3) { px(c,'#70624d',x,y,w,3);px(c,'#a29c75',x,y-1,w,2);px(c,'#b8ae84',x,y-1,1,1); }
    function detail(c) {
        for(const [[x,y],[end]] of tiles){for(let i=x;i<end;i+=7){px(c,'#6c5140',i,y,1,8);px(c,'#a4744b',i,y-3,2,8);} px(c,'#a78055',x,y+2,end-x,1);px(c,'#c39766',x,y-1,end-x,1);}
        for(let n=0;n<80;n++){
            const x=Math.floor(h(n,9,2)*W), y=60+h(n,31,3)*158;
            if(x>287&&y>100||Math.abs(x-bend(y))<15)continue;
            if(n%3===0) stone(c,x,y,2+Math.floor(h(n,3,3)*4));
            else{px(c,'#505938',x,y,5,2);px(c,'#9b9a55',x+1,y-1,3,2); if(n%5===0)px(c,'#e3a06b',x+2,y-2,1,1);}
        }
        // The stone ford reads as a separate ground plane beneath the buildings.
        for(let y=178;y<194;y+=3)for(let x=284;x<390;x+=6){
            if(x>305&&x<383) continue; stone(c,x+(y%2),y,5);
        }
    }
    function material(height, x, y, colors, lx, ly, shade) {
        const n=height(x,y), dx=(height(x+1,y)-height(x-1,y))*.48, dy=(height(x,y+1)-height(x,y-1))*.48;
        const cos=(-dx*lx-dy*ly+.58)/Math.hypot(dx,dy,1);
        const q=shade?clamp(.27+.39*cos+n*.16+(h(x,y,33)-.5)*.19,0,.999):clamp(.43+n*.19+(h(x,y,33)-.5)*.20,0,.999);
        return pick(colors,q);
    }
    function foundations(c, ox, oy, scale, typed, step, lx, ly, mill = false) {
        const roof = typed==='blue'?PALETTE.roof:['#51353c','#653741','#814747','#985b4b','#b77852','#ca9264'];
        c.save(); c.translate(Math.round(ox),Math.round(oy)); c.scale(scale,scale);
        px(c,'#3e3830',-27,-29,54,30);
        px(c,'#b78b59',-25,-27,50,25);
        for (let y=-26;y<-3;y+=3) for(let x=-24;x<25;x+=2){
            const plank=(xx,yy)=>((xx+Math.floor(yy/4)*7+256)%9===0?.9:.1)+(h(xx,yy,89)*.18);
            px(c,material(plank,x,y,['#76533d','#95663e','#b18354','#bc905d','#cea470'],lx,ly,step>=4),x,y,2,3);
        }
        for(let y=-7;y<1;y+=2)for(let x=-25;x<25;x+=4)px(c,pick(['#6e6751','#827259','#9b8667','#b29873'],h(x,y,33)),x+(y%3)/2,y,4,2);
        // Gable with low-resolution face normals from stepped roof tiles.
        poly(c,roof[0],[[-33,-30],[-21,-51],[20,-51],[33,-30],[29,-27],[-30,-27]]);
        c.save();path(c,[[-31,-30],[-20,-50],[20,-50],[31,-30]]);c.clip();
        const relief=(x,y)=>{const row=Math.floor((y+52)/4);const u=(x+94+(row%2)*4)%8;const v=(y+52)%4;return (u===0?0:.57)+(v===3?.5:0)+h(x>>1,y>>1,54)*.16;};
        for(let y=-51;y<-29;y++)for(let x=-33;x<34;x++)px(c,material(relief,x,y,roof,lx,ly,step>=4),x,y);
        c.restore();
        if (mill) {
            poly(c,roof[5],[[-32,-30],[-19,-54],[-11,-54],[-24,-30]]);
            poly(c,roof[1],[[14,-48],[19,-49],[32,-30],[23,-31]]);
            for(let y=-48;y<-30;y+=4)px(c,roof[3],-13-(y+48)/3,y,27+(y+48)/2,1);
            poly(c,'#4b3a31',[[25,-27],[33,-22],[32,-6],[24,-1]]);
            poly(c,'#997b56',[[26,-24],[31,-22],[30,-8],[26,-5]]);
            for(let y=-23;y<-4;y+=5)px(c,'#c59a63',25,y,5,1);
            for(let y=-9;y<2;y+=2)for(let x=-24;x<22;x+=5){
                const xx=x+Math.abs(y)%3;
                px(c,pick(['#8c775d','#a88e6a','#9a805f','#c1a276'],h(x,y,92)),xx,y,4,1);
            }
        }
        px(c,roof[4],-19,-50,39,1);px(c,roof[1],-29,-30,59,2);
        for(const x of [-25,-11,11,24])px(c,'#604131',x,-26,2,19);
        if(mill&&step>=4) {
            // Separate stone bevels and timber edge normals. Reversing the sun
            // reverses the side highlight; the albedo and mask never move.
            const light=lx>=0?1:-1;
            for(let row=0;row<5;row++)for(let x=-24;x<24;x+=5){
                const xx=x+(row%2)*2,y=-9+row*2;
                px(c,'#725d4f',xx,y,5,2);
                px(c,'#ba9f79',xx,y,4,1);
                px(c,'#d6b78b',xx+(light>0?3:0),y,1,1);
            }
            for(const x of [-25,-11,11,24]){
                px(c,'#4d3328',x-(light>0?0:1),-26,2,17);
                px(c,'#ce925b',x+light,-25,1,15);
            }
            // Eave occlusion is local, below the raised edge and above the wall.
            px(c,'rgba(42,31,31,.62)',-27,-28,55,2);
            px(c,'#b0b49b',-24,-32,49,1);
            for(let row=0;row<4;row++)for(let x=-14;x<21;x+=8){
                const xx=x+(row%2)*3,y=-47+row*4;
                px(c,roof[1],xx,y,3,2);
                px(c,roof[4],xx+(light>0?2:0),y,1,2);
                px(c,roof[4],xx,y+2,3,1);
            }
        }
        px(c,'#70472e',-25,-13,50,2);
        for(const x of [-18,11]){
           px(c,'#674437',x,-24,9,10);px(c,step>=6?'#eac173':'#657071',x+2,-22,5,6);
           px(c,step>=6?'#ffe4a1':'#a2a08b',x+2,-22,2,3);px(c,'#875738',x+4,-22,1,7);
           px(c,'#a37e51',x,-14,10,2);
        }
        px(c,'#55342d',-6,-14,12,13);px(c,'#916044',-4,-12,8,11);px(c,'#bd9062',-1,-7,1,1);
        if (mill) {
            px(c,'#4d362d',-10,-29,20,2);px(c,'#c69763',-10,-27,20,1);
            px(c,'#513b32',-5,-24,10,8);px(c,step>=6?'#e9c389':'#67767a',-3,-22,6,5);
            px(c,'#72503b',0,-22,1,5);px(c,'#b78656',-5,-17,10,1);
            px(c,'#b89872',-8,0,16,2);px(c,'#83684e',-11,2,21,2);
        }
        px(c,'#624d46',15,-54,7,12);px(c,'#9d7360',16,-56,7,3);px(c,'#523f3a',16,-56,6,1);
        c.restore();
    }
    function oak(c, x,y,salt,scale) {
        c.save();c.translate(x,y);c.scale(scale,scale);
        poly(c,'#694b36',[[-6,0],[-3,-11],[-2,-43],[4,-43],[5,-16],[12,-6],[5,-6],[3,0]]);
        px(c,'#9d7444',1,-27,2,25);
        const leaves = salt%4===0?['#3d563f','#4e6240','#587049','#687f4c','#7c8b53','#90995b','#a8a769']:salt%4===1?['#52513a','#63613d','#766d42','#8c7c47','#a68d4f','#bc9f60','#c9ad70']:PALETTE.green;
        for(let yy=-59;yy<-14;yy++)for(let xx=-39;xx<40;xx++){
            const d=Math.min(((xx+11)/26)**2+((yy+35)/21)**2,((xx-16)/23)**2+((yy+34)/17)**2,(xx/26)**2+((yy+45)/16)**2);
            if(d+h(xx>>1,yy>>1,salt)*.17>1.02)continue;
            const cluster=h(xx>>2,yy>>2,salt), leaf=h(xx,yy,salt+2);
            const lit=clamp(.36+cluster*.43+leaf*.18-(xx+yy+3)*.006-(d>.78?.20:0),0,.999);
            px(c,pick(leaves,lit),xx,yy);
        }
        c.restore();
    }
    function wheel(c,t,step) {
        const x=304,y=114;
        ellipse(c,'#45362e',x+1,y+1,16,19);ellipse(c,'#94613c',x,y,15,18);
        ellipse(c,'#503d31',x,y,12,15);ellipse(c,'#857b55',x,y,10,13);
        for(let i=0;i<8;i++){
            const a=i*Math.PI/4+(step>=5?t*.4:0);
            for(let k=2;k<15;k++)px(c,'#a47545',x+Math.cos(a)*k*.80,y+Math.sin(a)*k,2,1);
        }
        for(let i=0;i<16;i++){
            const a=i*Math.PI/8+(step>=5?t*.4:0);
            const xx=x+Math.cos(a)*13.8,yy=y+Math.sin(a)*17;
            px(c,'#6d4835',xx,yy,2,2);px(c,'#d5a87a',xx-1,yy-1,2,1);
        }
        ellipse(c,'#e0b173',x,y,3,3); px(c,'#ad9865',x-1,y-1,2,2);
    }
    function local(c,x,y,rx,ry,strength,color) {
        c.save();c.translate(x,y);c.scale(rx,ry);
        const g=c.createRadialGradient(0,0,0,0,0,1);
        g.addColorStop(0,color.replace('ALPHA',strength));g.addColorStop(1,color.replace('ALPHA',0));
        c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    }
    function backdrop(c,step,lx,ly) {
        c.drawImage(step>=2?dressed.canvas:base.canvas,0,0);
        if(step<3)return;
        c.fillStyle=step>=6?'rgba(190,108,56,.13)':'rgba(82,70,65,.18)';
        c.fillRect(0,0,W,H);
        const dx= -lx*18, dy=ly*18;
        for(const o of [...structures.map(o=>[o.x,o.y,o.s,1]),...trees.map(o=>[...o,0])]){
            const [x,y,s,shape]=o;
            local(c,x,y,s*(shape?37:24),s*13,.51,'rgba(31,29,28,ALPHA)');
            const a=shape?20:4, b=shape?27:17, k=(shape?2:1.82)*s;
            poly(c,'rgba(44,36,39,.27)',[[x-a*s,y],[x+a*s,y],[x+dx*k+b*s,y+dy*k],[x+dx*k-b*s,y+dy*k]]);
            if(!shape)ellipse(c,'rgba(44,36,39,.26)',x+dx*k,y+dy*k,b*s,6*s);
        }
    }
    function plants(c, time, step) {
        for(let i=0;i<11;i++){
            const y=95+h(i,3,9)*114, x=52+h(i,2,9)*224+Math.sin(time*.6+i*3)*7;
            const bob= Math.sin(time*7+i)>.25 ? 1:0;
            if(step>=3) ellipse(c,'rgba(33,28,30,.34)',x,y+2,4,2);
            px(c,'#493b35',x-2,y-3,5,5);
            px(c,pick(['#a55e49','#586f72','#b19261','#85a185'],h(i,4,9)),x-2,y-4,5,4);
            px(c,'#e1b980',x-1,y-6,3,3);px(c,'#594a3d',x-1,y-7,3,1);
            px(c,'#554634',x-2,y+1,1,1+bob);px(c,'#554634',x+2,y+1,1,2-bob);
        }
    }
    function water(c,t,step,lx,ly) {
        c.save();path(c,pond);c.clip();
        // Mirror only bank objects; don't sample ground, shadows or fog onto water.
        reflectionSource.clearRect(0,0,W,H);
        foundations(reflectionSource,268,137,1.32,'blue',step,lx,ly,true);
        wheel(reflectionSource,t,step);
        for(let row=0;row<47;row++){
            c.globalAlpha=(1-row/53)*.40;
            const ripple=Math.round(Math.sin(row*.57+t*2)*2);
            c.drawImage(reflectionSource.canvas,246,135-row,84,1,289+ripple+row*.43,137+row,84,1);
        }
        c.globalAlpha=1;
        for(let i=0;i<31;i++){
            const y=113+h(i,6,44)*111;
            const x=285+(i*27+t*(2+i%3))%116;px(c,i%4?'rgba(129,184,171,.35)':'rgba(203,207,174,.56)',x,y,2+i%9,1);
        }
        c.restore();
    }
    function atmosphere(c) {
        optics.clearRect(0,0,W,H);
        optics.filter='blur(1.55px)';
        optics.drawImage(opaque.canvas,0,0);
        optics.filter='none';
        optics.globalCompositeOperation='destination-in';
        const alpha=optics.createLinearGradient(0,1,0,108);
        alpha.addColorStop(0,'rgba(0,0,0,.88)');alpha.addColorStop(.65,'rgba(0,0,0,.33)');alpha.addColorStop(1,'transparent');
        optics.fillStyle=alpha;optics.fillRect(0,0,W,H);optics.globalCompositeOperation='source-over';
        c.drawImage(optics.canvas,0,0);
        const fog=c.createLinearGradient(0,0,0,120);
        fog.addColorStop(0,'rgba(218,188,151,.50)');
        fog.addColorStop(.58,'rgba(218,188,151,.17)');
        fog.addColorStop(1,'rgba(230,189,144,0)');
        c.fillStyle=fog;c.fillRect(0,0,W,120);
    }
    function windows(c,t) {
        for(const o of structures){

            const phase=Math.sin(t*2.4+o.x)*.07+.94;
            local(c,o.x,o.y-10,34*o.s,20*o.s,.37*phase,'rgba(255,175,75,ALPHA)');
            const ox=o.x+20*o.s, oy=o.y-58*o.s;
            for(let i=0;i<6;i++){
                const age=(t*.46+i/6)%1, x=ox+age*27, y=oy-age*33;
                const a=(1-age)*.35;
                local(c,x,y,3+age*9,2+age*7,a,'rgba(221,199,166,ALPHA)');
            }
        }
    }
    const objects=[...structures.map(o=>[o.y,'house',o]),...trees.map(o=>[o[1],'tree',o])].sort((a,b)=>a[0]-b[0]);
    ground(base,false);ground(dressed,true);detail(dressed);
    function stage(out,step,t,sun) {
        const r=sun*Math.PI/180, lx=Math.cos(r), ly=Math.sin(r);
        out.clearRect(0,0,W,H);backdrop(out,step,lx,ly);
        for(const [,type,o] of objects){
            if(type==='house')foundations(out,o.x,o.y,o.s,o.roof,step,lx,ly,o.mill);
            else oak(out,o[0],o[1],o[0],o[2]);
        }
        if(step>=5){
            opaque.clearRect(0,0,W,H);opaque.drawImage(out.canvas,0,0);atmosphere(out);water(out,t,step,lx,ly);
        }
        wheel(out,t,step);
        plants(out,t,step);
        if(step>=6)windows(out,t);
    }
    const beforeInput=$('before'), sunInput=$('sun'), readout=$('readout'), buttons=$('stageButtons');
    const label=$('phaseText'), title=$('phaseTitle'), overlay=$('caption');
    let dirty=true,lastFrame=-1000, clock=0,last=0, playOrigin=0;
    function choose(step) {
        state.step=step; dirty=true;
        Array.from(buttons.children).forEach((el,i)=>el.setAttribute('aria-pressed',String(i===step-1)));
        title.textContent=stageNames[step-1];label.textContent=stageText[step-1];
        overlay.textContent=String(step).padStart(2,'0') + ' / 06';
    }
    stageNames.forEach((name,i)=>{
        const b=document.createElement('button');b.type='button';b.textContent=(i+1)+' · '+name;
        b.onclick=()=>{state.playback=false;syncPlayback();choose(i+1);};
        buttons.append(b);
    });
    function syncPlayback(){
        $('play').setAttribute('aria-pressed',String(state.playback));
        $('play').textContent=state.playback?'정지':'6단계 자동 재생';
    }
    $('play').onclick=()=>{state.playback=!state.playback;if(state.playback){playOrigin=clock;choose(1);}syncPlayback();};
    beforeInput.onchange=()=>{state.comparison=beforeInput.checked;dirty=true;};
    sunInput.oninput=()=>{state.sun=Number(sunInput.value);readout.textContent=state.sun+'°';dirty=true;};
    reduced.addEventListener('change',()=>{state.reduced=reduced.matches;dirty=true;});
    document.addEventListener('keydown',(e)=>{
        if(e.target instanceof HTMLInputElement||e.altKey||e.ctrlKey||e.metaKey)return;
        if(/^[1-6]$/.test(e.key)){state.playback=false;syncPlayback();choose(Number(e.key));}
    });
    function present(t) {
        stage(shot,state.step,t,state.sun);
        view.drawImage(shot.canvas,0,0);
        if(state.comparison&&state.step>1){
            stage(previous,state.step-1,t,state.sun);
            view.drawImage(previous.canvas,0,0,W/2,H,0,0,W/2,H);
            px(view,'#e7c88b',W/2,0,1,H);
        }
    }
    function loop(ms){
        if(last)clock+=Math.min(.10,(ms-last)/1000);
        last=ms;
        if(state.playback){const next=Math.min(6,1+Math.floor((clock-playOrigin)/2.5));if(next!==state.step)choose(next);if(clock-playOrigin>=15){state.playback=false;syncPlayback();}}
        if(dirty||(!state.reduced&&state.step>=5&&ms-lastFrame>=100)){
            present(state.reduced?0:clock);lastFrame=ms;dirty=false;
        }
        requestAnimationFrame(loop);
    }
    choose(6);readout.textContent=state.sun+'°';
    present(0);requestAnimationFrame(loop);
})();

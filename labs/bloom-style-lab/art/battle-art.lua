-- BLOOM: original artwork for the flower courtyard. All positions are integer pixels.
local out=assert(app.params.dir, "pass --script-param dir=<art folder>")
local s=Sprite(640,400)
local p=app.pixelColor
local function color(h)
 return p.rgba(tonumber(h:sub(1,2),16),tonumber(h:sub(3,4),16),tonumber(h:sub(5,6),16),#h==8 and tonumber(h:sub(7,8),16) or 255)
end
local function rect(im,k,x,y,w,h)
 local v=color(k)
 for j=y,y+h-1 do for i=x,x+w-1 do
  if i>=0 and j>=0 and i<im.width and j<im.height then im:drawPixel(i,j,v) end
 end end
end
local function poly(im,k,v)
 local minX,minY,maxX,maxY=im.width,im.height,0,0
 for _,q in ipairs(v) do minX=math.min(minX,q[1]);minY=math.min(minY,q[2]);maxX=math.max(maxX,q[1]);maxY=math.max(maxY,q[2]) end
 local ink=color(k)
 for y=math.max(0,minY),math.min(im.height-1,maxY-1) do for x=math.max(0,minX),math.min(im.width-1,maxX-1) do
  local inside=false
  for i=1,#v do
   local a,b=v[i],v[i%#v+1]
   if (a[2]>y+.5)~=(b[2]>y+.5) and x+.5<(b[1]-a[1])*(y+.5-a[2])/(b[2]-a[2])+a[1] then inside=not inside end
  end
  if inside then im:drawPixel(x,y,ink) end
 end end
end
local function disk(im,k,cx,cy,rx,ry)
 local ink=color(k)
 for y=math.max(0,cy-ry),math.min(im.height-1,cy+ry) do
  for x=math.max(0,cx-rx),math.min(im.width-1,cx+rx) do
   if ((x-cx)/rx)^2+((y-cy)/ry)^2<=1 then im:drawPixel(x,y,ink) end
  end
 end
end
local assets,assetByKey={},{}
local function make(key,x,y,w,h)
 local l=s:newLayer();l.name=key
 local image=s:newCel(l,1,Image(w,h),Point(x,y)).image
 local entry={key=key,x=x,y=y,w=w,h=h,parts={image}}
 assets[#assets+1]=entry;assetByKey[key]=entry
 return image
end
local function layer(key,part)
 local asset=assert(assetByKey[key])
 local l=s:newLayer();l.name=key..' / '..part
 local image=s:newCel(l,1,Image(asset.w,asset.h),Point(asset.x,asset.y)).image
 asset.parts[#asset.parts+1]=image
 return image
end

-- Character study: Kenney's Tiny Dungeon (16 px) for readable color masses;
-- Eldiran's 32x32 RPG sprites for three-quarter head and separated arms/boots.
-- Pixel runs below are original. No reference sprite is included in the atlas.
local function runs(im,x,y,palette,rows)
 for j,row in ipairs(rows) do
  assert(x+#row<=im.width and y+j-1<im.height,"art outside cell")
  for i=1,#row do
   local k=row:sub(i,i)
   if k~='.' then im:drawPixel(x+i-1,y+j-1,color(assert(palette[k]))) end
  end
 end
end
local ink='342738'
local hero=make('hero',0,0,32,32)
-- Rear scarf tail starts at the neck, not at the head outline.
runs(hero,4,13,{o=ink,r='8f4f63',R='bf6879',H='e29997'},{
 '...........oooo.',
 '.......ooooRRRo.',
 '....oooRRRRHHro.',
 '..ooRRHHHHrrro..',
 '.oRRHHrrroooo...',
 'oRRrrrooo.......',
 'orrroo..........',
 '.ooo............',
})
runs(layer('hero','trousers and boots'),7,22,{o=ink,p='424459',P='575975',b='634e57',B='86686a'},{
 '....ooooooooo....',
 '...ooPPppppooo...',
 '...oPPPPpppPpo...',
 '..oPPppoooPPpo...',
 '..oPppo...oPpo...',
 '..oBbo....oBbo...',
 '..oBbo....oBBbo..',
 '.oBBbo....oBBBbo.',
 'oBBBBo....oBBBBbo',
 'oooooo....ooooooo',
})
runs(layer('hero','jacket and sword arm'),7,14,{o=ink,j='35545d',J='48767a',H='82a5a0',s='ae775d',S='e4b18a',g='9a6c58',G='dbaf72'},{
 '.....ooooooooo.......',
 '....oHHJJJJjjo.......',
 '...oHHHJJJJJjoo......',
 '..oJJHJJJJJJjojoo....',
 '.oJJjoJJJJJjjoJjooo..',
 '.oJjjoJJJJjjjoJJSSo..',
 'oSSjooJJJjjjooJSSso..',
 'ossooJJJJjjjooSSsoo..',
 '.ooo.oGGGgggooSsoo...',
 '.....oJJHJJjoooo.....',
 '....oJJHJJJJjjo......',
 '....ooooooooooo......',
})
runs(layer('hero','hair, ear and face'),7,1,{o=ink,d='453442',h='64505c',H='937181',s='ca8a73',S='efb890',F='ffdab1',w='fff1d1',e='342639'},{
 '.......oooo..........',
 '......oHhddo.........',
 '......oHhhdo.........',
 '.......oddo..........',
 '.....oooodooooo......',
 '....oHHhHHhhhddo.....',
 '...oHHHHhhhhhhddo....',
 '..oHHhhhhhhhhhddo....',
 '..oHhddddhhhddddo....',
 '..odddssddddsssso....',
 '..oddsSSdSSSSFSSso...',
 '..oddsSSSSweSSweSo...',
 '...oddsSSSSeeSSeeSo..',
 '...oodssSSFSSSSFSSo..',
 '....ooSSSSSSSsssso...',
 '......oSSssssssoo....',
 '.......oooooooo......',
})
runs(layer('hero','scarf collar'),10,15,{o=ink,r='8f4f63',R='bf6879',H='e29997'},{
 'oRRRRRRo........',
 '.oHHHRRRoooooo..',
 '..ooRRRHHHHrro..',
 '....oorrrrroo...',
})
-- Training dummy: target and mounted support each read as one shape.
local target=make('target',34,0,32,32)
runs(target,4,2,{o=ink,w='75534b',W='ac7857',H='d4a46c'},{
 '..........oooo..........',
 '.........oHHWwo.........',
 '.........oWWwwo.........',
 '.........oWWwwo.........',
 '..oooooooooooooooooooo..',
 '.oHHHHHHHHHHHHHHHHHHHwo.',
 'oHWWWWWWWWWWWWWWWWWWWWwo',
 'owwwwwwwwwwwwwwwwwwwwwwo',
 '.oooooooooooooooooooooo.',
})
runs(layer('target','post and stand'),6,8,{o='3c2c32',w='765450',W='a6785c',H='c99770'},{
 '........ooooo.......',
 '........oHWWo.......',
 '........oHWWo.......',
 '........oHWWo.......',
 '........oHWWo.......',
 '........oHWWo.......',
 '........oHWWo.......',
 '........oHWWo.......',
 '........oHWWo.......',
 '........oHWWo.......',
 '........oHWWo.......',
 '........oHWWo.......',
 '........oHWWo.......',
 '........oHWWo.......',
 '........oHWWo.......',
 '........oHWWo.......',
 '........oHWWo.......',
 '........oHWWo.......',
 '........oHWWo.......',
 '........oHWwo.......',
 '.....ooooHWwoooo....',
 '...ooHHHHWWWwwwwoo..',
 '..oHHWWWWWWWwwwwwwwo',
 '..oooooooooooooooooo',
})
runs(layer('target','painted straw rings'),7,8,{o='694841',a='ba845d',A='efd096',h='ffdfa7',r='a25958',R='bd7466'},{
 '.....ooooooo......',
 '...ooAAAAAAAoo....',
 '..oAAAhhhhhAAao...',
 '.oAAAhRRRRRhAAao..',
 '.oAAhRRRRRRRhAao..',
 'oAAhRRRAAARRRhAao.',
 'oAAhRRAahARRRhAao.',
 'oAAhRRArrAARRhAao.',
 'oAAhRRArrAARRhAao.',
 'oAAhRRAAAARRRhAao.',
 'oAAhRRRRRRRRRhAao.',
 '.oAAhRRRRRRRhAao..',
 '.oAAAhhhhhhhAao...',
 '..oAaAAAAAAaao....',
 '...ooaaaaaaoo.....',
 '.....oooooo.......',
})

local sword=make('sword',68,0,11,30)
poly(sword,ink,{{9,0},{11,1},{9,13},{6,20},{10,20},{10,23},{7,24},{7,28},{8,30},{3,30},{2,28},{3,24},{0,23},{0,20},{3,19},{6,11}})
poly(sword,'68818f',{{9,1},{10,2},{8,13},{5,20},{3,20},{6,12}})
poly(sword,'cadcdf',{{9,1},{10,2},{8,12},{5,19},{4,19},{7,11}})
rect(sword,'e7eddb',8,4,1,7);rect(sword,'cb9c62',1,20,8,2);rect(sword,'f2cb86',4,20,4,1)
rect(sword,'875d70',4,22,2,6);rect(sword,'dac18a',4,28,3,1)

local function pine(im,colors,bend)
 poly(im,'4b3d48',{{22,57},{28,58},{27,33},{22,29},{20,53},{17,57}})
 rect(im,'745648',23,48,2,8)
 for k=0,2 do
  local y=36-k*13
  local a=5+k*4; local b=48-k*5
  poly(im,colors[1],{{24+bend,5+(2-k)*11},{31,y-3},{36,y+2},{b,y+8},{b-4,y+13},{31,y+11},{24,y+15},{13,y+12},{a,y+13},{a+4,y+8},{14,y+1}})
  poly(im,colors[2],{{23+bend,5+(2-k)*11},{25,y-2},{20,y+4},{11,y+8},{a+1,y+11},{15,y+10},{21,y+7},{26,y+10},{33,y+6},{b-5,y+7},{32,y+2}})
  poly(im,colors[3],{{23+bend,5+(2-k)*11},{24,y-4},{20,y+2},{15,y+4},{15,y+6},{22,y+3},{26,y+5},{28,y+3}})
  for j=0,2 do rect(im,colors[4],17+j*4,y+3-j,2,j%2+1) end
 end
end
local pineA=make('pineA',80,0,50,60)
local pineB=make('pineB',132,0,50,60)
pine(pineA,{'263f43','365953','497169','67867a'},-2)
pine(pineB,{'323d49','495763','616f76','849083'},4)

local fence=make('fence',184,0,54,24)
poly(fence,'503943',{{1,5},{18,6},{29,5},{53,7},{53,11},{38,10},{24,10},{11,11},{1,10}})
poly(fence,'a18166',{{1,5},{18,6},{29,5},{53,7},{53,8},{31,7},{26,7},{11,8},{2,7}})
poly(fence,'665057',{{1,14},{16,13},{34,14},{53,13},{53,17},{31,18},{12,17},{1,18}})
poly(fence,'94775f',{{1,14},{20,13},{34,14},{53,13},{53,14},{33,16},{20,15},{1,16}})
poly(fence,'4c3a43',{{2,0},{7,1},{8,24},{2,24}})
rect(fence,'ab8769',3,1,3,2);rect(fence,'89665a',3,4,2,15);rect(fence,'ad8b6c',32,7,7,1)

local lantern=make('lantern',240,0,24,36)
poly(lantern,'443741',{{4,35},{3,32},{6,27},{7,14},{4,12},{3,9},{7,7},{12,0},{16,4},{20,7},{22,10},{18,13},{18,25},{22,32},{21,35}})
poly(lantern,'827161',{{6,31},{8,27},{16,27},{19,32},{17,33},{7,33}})
poly(lantern,'a17f61',{{7,10},{11,7},{20,9},{19,11},{7,12}})
rect(lantern,'795550',8,13,10,14);rect(lantern,'c67750',9,14,8,11)
rect(lantern,'f5b574',10,15,6,9);rect(lantern,'ffe4a3',11,16,4,6)
rect(lantern,'986154',12,13,1,14);rect(lantern,'b77d58',8,24,10,2)
rect(lantern,'d9a475',7,11,12,1);rect(lantern,'a58c74',7,32,8,1)

local rock=make('rock',266,0,29,17)
poly(rock,'44434d',{{0,13},{5,5},{13,1},{22,2},{29,9},{28,14},{20,17},{6,17}})
poly(rock,'7d766d',{{2,12},{6,5},{13,2},{21,3},{25,6},{20,9},{13,8},{8,12}})
poly(rock,'62585c',{{8,12},{13,8},{20,9},{25,6},{28,9},{27,13},{19,16},{8,16}})
rect(rock,'a19580',11,5,5,2);rect(rock,'948b77',7,7,5,1);rect(rock,'627066',3,12,6,2)

local grass=make('grass',298,0,13,14)
poly(grass,'46584c',{{0,2},{4,5},{5,9},{5,3},{7,0},{8,8},{11,4},{13,4},{9,14},{3,14}})
poly(grass,'73856a',{{2,4},{5,7},{6,11},{6,4},{7,2},{8,9},{11,6},{9,12},{5,13}})
rect(grass,'b6a978',6,1,1,2);rect(grass,'849275',10,5,2,1)
local flower=make('herb',315,0,13,14)
poly(flower,'53674f',{{2,8},{8,13},{6,5},{7,3},{9,10},{11,7},{13,7},{9,14},{4,14}})
rect(flower,'a56c7c',3,1,4,4);rect(flower,'d89997',2,2,6,2);rect(flower,'e4bb92',4,2,2,1)
rect(flower,'7f9170',7,8,2,3)

local sky=make('duskSky',0,64,384,216)
for i,k in ipairs({'594d68','685875','7d637c','987986','b58b8a','d4a090','ddac92','ddb89b'}) do
 rect(sky,k,0,(i-1)*13,384,i==8 and 130 or 13)
 if i>1 then
  for x=0,383,4 do
   local ridge=math.floor(1.5+math.sin(x*.029+i)*1.45)
   rect(sky,k,x,(i-1)*13-ridge,4,ridge)
  end
 end
end
disk(sky,'c39692',99,53,31,28);disk(sky,'d9ad91',99,53,23,20)
disk(sky,'f2c493',99,53,16,15);disk(sky,'ffe0a5',99,53,12,11)
rect(sky,'d9a995',82,54,31,2);rect(sky,'d9a995',84,58,28,1)
for _,q in ipairs({{1,23,62},{53,32,76},{146,39,102},{228,18,81},{281,28,99},{26,69,84},{204,64,73},{316,59,58}}) do
 local x,y,w=table.unpack(q)
 poly(sky,'aa8194',{{x,y+2},{x+10,y},{x+w-15,y},{x+w,y+3},{x+w-9,y+4},{x+4,y+4}})
 rect(sky,'ba8b99',x+11,y+3,w-22,1)
end
poly(sky,'8f7d90',{{0,101},{31,100},{67,91},{97,98},{122,100},{159,74},{181,80},{208,92},{237,90},{269,73},{281,81},{316,89},{344,84},{384,101},{384,216},{0,216}})
poly(sky,'666d80',{{0,117},{27,109},{55,117},{104,116},{145,105},{170,111},{201,116},{225,111},{252,99},{272,104},{295,114},{347,110},{384,98},{384,216},{0,216}})
poly(sky,'565e72',{{0,124},{35,128},{62,121},{83,123},{117,131},{153,126},{185,120},{221,124},{249,120},{273,126},{304,120},{344,131},{384,119},{384,216},{0,216}})
local ground=make('trail',388,64,208,168)
local rng=836
local function r()
 rng=(rng*1664525+1013904223)%4294967296
 return rng/4294967296
end
local greens={'515e4c','586751','5d6a51','637052','687052'}
local dust={'806b60','897260','8e7865','967d66','a1886f'}
for y=0,167 do for x=0,207 do
 local X=(x/208-.5)*24;local Z=(y/168-.5)*20
 local road=.32*math.sin(X*.83)+.47*math.sin(X*.31)
 local edge=1.72+.24*math.sin(X*.79)+.17*math.sin(X*1.47+Z*.66)
 local field=math.abs(Z-road) < edge+.12*(r()-.5)
 local clump=math.sin(x*.13+math.sin(y*.18))*.6+math.sin(y*.18+x*.065)*.4
 local i=math.max(1,math.min(5,math.floor(2.5+clump*1.45+r()*.65)))
 ground:drawPixel(x,y,color((field and dust or greens)[i]))
end end
for i=1,360 do
 local x=math.floor(r()*208);local y=math.floor(r()*168)
 local base=ground:getPixel(x,y)
 local field=p.rgbaR(base)>115
 if field then rect(ground,dust[2+i%4],x,y,1+i%3,1)
 elseif i%3==0 then rect(ground,greens[3+i%3],x,y,i%2+1,1) end
end

local function sigil(im)
 local cx,cy=23.5,23.5
 for y=0,47 do for x=0,47 do
  local dx,dy=x-cx,y-cy;local r=math.sqrt(dx*dx+dy*dy)
  if (r>18 and r<19.4 and (math.atan(dy,dx)*5/math.pi+.2)%1<.67) or (r>21 and r<21.8 and (math.atan(dy,dx)*10/math.pi)%1<.37) then
   im:drawPixel(x,y,color((x+y)%7<2 and 'ffe2c8' or 'e99ab2'))
  end
 end end
 for _,q in ipairs({{23,2},{23,44},{2,23},{44,23}}) do
  local x,y=table.unpack(q)
  poly(im,'f3c4bb',{{x,y-2},{x+3,y},{x,y+3},{x-2,y}})
 end
end
sigil(make('sigil',388,240,48,48))
local spark=make('spark',438,240,11,13)
poly(spark,'aa667f',{{5,0},{7,5},{11,6},{7,8},{5,13},{4,8},{0,6},{4,5}})
poly(spark,'ffe5c7',{{5,2},{6,5},{9,6},{6,7},{5,10},{4,7},{2,6},{5,5}})
local spray=make('droplet',451,240,7,13)
poly(spray,'447585',{{4,0},{6,5},{7,10},{4,13},{1,12},{0,9},{2,5}})
poly(spray,'84c3c5',{{4,2},{5,6},{6,10},{4,12},{2,11},{1,9},{3,5}})
poly(spray,'d2f1dc',{{4,3},{4,7},{5,9},{3,10},{2,9},{3,6}})

local slash=make('slash',460,240,64,36)
poly(slash,'bb628d',{{0,29},{7,31},{16,32},{31,27},{44,19},{54,9},{62,0},{64,1},{59,12},{52,21},{39,29},{24,35},{11,36},{3,33}})
poly(slash,'ef99ad',{{2,31},{15,33},{27,30},{40,24},{51,15},{59,6},{62,1},{61,7},{54,17},{43,26},{30,32},{19,35},{8,35}})
poly(slash,'ffcfbc',{{6,33},{18,33},{30,29},{43,22},{54,13},{60,7},{55,16},{46,24},{31,31},{21,34}})
rect(slash,'ffe8cb',43,22,3,1);rect(slash,'ffe8cb',51,16,3,1)
local wave=make('wave',526,240,90,40)
poly(wave,'4c8e9ebf',{{0,34},{11,32},{24,33},{37,28},{49,16},{55,7},{63,0},{71,1},{78,7},{83,8},{90,6},{86,16},{85,27},{80,34},{70,37},{56,34},{42,39},{14,40}})
poly(wave,'67afb278',{{5,35},{18,34},{29,35},{42,28},{52,16},{59,6},{66,2},{72,4},{78,10},{87,7},{82,18},{79,27},{72,33},{58,30},{45,36},{27,38},{13,37}})
poly(wave,'a3d9cc',{{32,33},{42,27},{50,18},{59,6},{65,3},{72,5},{78,11},{84,9},{79,16},{74,17},{69,10},{65,9},{60,12},{52,24},{47,29}})
poly(wave,'e1edd0',{{43,26},{50,16},{58,5},{66,2},{70,4},{63,6},{57,11},{52,20}})
rect(wave,'c8e7d2',81,11,4,2);rect(wave,'9accbf',71,21,6,2)

-- Run-length data is bottom-to-top for Three DataTexture. Palette + runs preserve exact RGBA.
local function hex(v)
 return string.format('%02x%02x%02x%02x',p.rgbaR(v),p.rgbaG(v),p.rgbaB(v),p.rgbaA(v))
end
local f=assert(io.open(out..'/battle-art.js','w'))
f:write('// Generated by Aseprite from battle-art.lua. Do not edit.\nexport const battleArt = {\n')
for _,asset in ipairs(assets) do
 local key=asset.key
 local im=Image(asset.w,asset.h)
 for _,part in ipairs(asset.parts) do im:drawImage(part,Point(0,0)) end
 local pal,list,runs={}, {}, {}
 local last,count=nil,0
 local function flush()
  if count>0 then runs[#runs+1]=string.format('%04x%02x',count,last) end
 end
 for y=im.height-1,0,-1 do for x=0,im.width-1 do
  local v=im:getPixel(x,y)
  if pal[v]==nil then pal[v]=#list;list[#list+1]=hex(v);assert(#list<256) end
  local id=pal[v]
  if id~=last or count==65535 then flush();last=id;count=0 end
  count=count+1
 end end
 flush()
 f:write(string.format("  %s:{width:%d,height:%d,palette:'%s',runs:'%s'},\n",key,im.width,im.height,table.concat(list),table.concat(runs)))
end
f:write('};\n');f:close()
s:deleteLayer(s.layers[1])
s:saveAs(out..'/battle-art.aseprite')
s:saveCopyAs(out..'/battle-art.png')

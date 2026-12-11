-- BLOOM HD-2D: editable art atlas, authored in Aseprite Lua.
-- Runtime lights are deliberately not baked here.
local CELL_W, CELL_H, COLS = 128, 88, 4
local s=Sprite(CELL_W*COLS,CELL_H*6)
local ox,oy=0,0
local function cell(id)
 ox=(id%COLS)*CELL_W; oy=math.floor(id/COLS)*CELL_H
end
local function layer(name)
 local l=s:newLayer(); l.name=name
 local im=Image(s.width,s.height); return s:newCel(l,1,im,Point(0,0)).image
end
local function c(h)
 return app.pixelColor.rgba(tonumber(h:sub(1,2),16),tonumber(h:sub(3,4),16),tonumber(h:sub(5,6),16),255)
end
local function rect(im,x,y,w,h,k)
 for yy=y,y+h-1 do for xx=x,x+w-1 do im:drawPixel(xx+ox,yy+oy,c(k)) end end
end
local function poly(im,p,k)
 for y=0,87 do for x=0,127 do
  local inside=false
  for i=1,#p do
   local a,b=p[i],p[i%#p+1]
   if (a[2]>y+.5)~=(b[2]>y+.5) and x+.5<(b[1]-a[1])*(y+.5-a[2])/(b[2]-a[2])+a[1] then inside=not inside end
  end
  if inside then im:drawPixel(x+ox,y+oy,c(k)) end
 end end
end
local function line(im,x,y,ex,ey,k,w)
 local n=math.max(math.abs(ex-x),math.abs(ey-y))
 for i=0,n do rect(im,math.floor(x+(ex-x)*i/n+.5),math.floor(y+(ey-y)*i/n+.5),w,w,k) end
end

local terrain=layer("01 Tiles and water")
local stonework=layer("02 Stone foundations")
local walls=layer("03 Oak and plaster")
local roofs=layer("04 Slate and terracotta")
local limbs=layer("05 Tree trunks")
local leaves=layer("06 Leaf clusters")
local wheel=layer("07 Waterwheel frames")
local decor=layer("08 Grass fence and stones")
local actors=layer("09 Village walkers")
local blue={"344c55","668b93","6b8991",{"76989c","698e96","72979c","60838f"},"527782","92aaa8","789ba0","a5a994"}
local rust={"68483f","a46c56","a57460",{"ba866a","a8735b","b57b62","9c6956"},"8c5748","c89776","ba806d","cda586"}
local function house(id,roofColors)
 cell(id)
local base=stonework
poly(base,{{12,74},{77,74},{92,68},{92,78},{78,84},{12,84}},"555357")
rect(base,12,75,66,7,"7e7a70")
for row=0,1 do
 for x=13-(row*4),73,9 do
  local xx=math.max(12,x)
  rect(base,xx,75+row*4,math.min(x+8,78)-xx,3,({"a19b86","8c8c80","929184"})[(x+row)%3+1])
 end
end
line(base,78,75,91,69,"858279",2)
local wall=walls
poly(wall,{{13,45},{77,45},{91,40},{91,71},{77,78},{13,78}},"52483e")
rect(wall,15,46,62,30,"d5b48a")
poly(wall,{{77,45},{91,40},{91,71},{77,76}},"c7ae8e")
for _,x in ipairs({16,33,53,73}) do rect(wall,x,46,3,31,"78513d");rect(wall,x+1,51,1,20,"976c50") end
rect(wall,17,53,58,2,"78513d")
rect(wall,17,72,57,3,"8a5f43")
line(wall,77,54,90,48,"8a5f43",2)
line(wall,78,73,89,67,"8a5f43",2)
rect(wall,38,61,13,17,"695345");rect(wall,39,62,11,16,"a47551")
for x=41,48,3 do rect(wall,x,63,1,14,"896244") end
rect(wall,46,69,2,2,"d0a278")
rect(wall,36,77,17,2,"aaa391")
for _,x in ipairs({22,59}) do
 rect(wall,x,58,8,10,"745840");rect(wall,x+1,59,6,7,"687f82")
 rect(wall,x+3,58,1,9,"9e7850");rect(wall,x,63,8,1,"9e7850");rect(wall,x-1,67,10,2,"b79364")
end
local roof=roofs
local shape={{4,44},{24,15},{77,15},{96,39},{88,47},{75,48},{5,48}}
poly(roof,shape,roofColors[1])
poly(roof,{{6,43},{25,17},{77,17},{76,45},{6,45}},roofColors[2])
poly(roof,{{77,16},{94,39},{88,44},{76,45}},roofColors[3])
for row=0,5 do
 local y=19+row*4; local left=24-row*3
 for x=left+(row%2)*3,73,8 do
  local w=math.min(7,76-x)
  rect(roof,x,y,w,2,(roofColors[4])[(x+row*7)%4+1])
  rect(roof,x,y+2,w,1,roofColors[5])
 end
end
line(roof,25,16,77,16,roofColors[6],1)
line(roof,77,17,94,39,roofColors[7],1)
line(roof,7,45,74,45,roofColors[8],1)
line(roof,78,44,89,41,roofColors[8],1)
rect(roof,62,11,8,15,"8f746b");rect(roof,67,12,3,14,"786662")
rect(roof,61,10,10,3,"9f8a7b");rect(roof,62,10,8,1,"655a57")

end
house(0,blue); house(1,blue); house(2,rust)
local function ellipse(im,cx,cy,rx,ry,k)
 for y=cy-ry,cy+ry do for x=cx-rx,cx+rx do
  if ((x-cx)/rx)^2+((y-cy)/ry)^2<=1 then im:drawPixel(x+ox,y+oy,c(k)) end
 end end
end
local treePalettes={
 {"374e40","50664b","63794d","7b8a58","96a060"},
 {"454f39","626949","777b50","8e8a52","a59b5c"},
 {"3a594e","4d705e","647f64","74946a","98a776"}
}
for v=1,3 do
 cell(v+2)
 poly(limbs,{{45,79},{55,73},{57,52},{53,39},{57,38},{61,49},{67,37},{71,40},{65,57},{66,71},{75,79},{66,78},{62,82},{57,78}},"6d5443")
 line(limbs,60,56,60,74,"907456",2)
 for i,p in ipairs({{44,51,22,16},{71,48,23,18},{55,30,24,19},{36,35,17,15},{77,28,16,15},{56,45,25,19}}) do
  local x,y,rx,ry=table.unpack(p); x=x+((i*v*3)%7)-3; y=y+((i*v)%5)-2
  local pal=treePalettes[v]
  ellipse(leaves,x,y+2,rx,ry,pal[1]);ellipse(leaves,x,y,rx-1,ry-2,pal[2]);ellipse(leaves,x-1,y-2,rx-3,ry-3,pal[3]);
  for n=1,7 do
   local xx=x+((13*n+i*v)%23)-11; local yy=y-4+((n*11+i)%13)-6
   if ((xx-x)/rx)^2+((yy-y)/ry)^2<.66 then
    rect(leaves,xx,yy,2+n%3,2,pal[4]); if n%3==0 then rect(leaves,xx,yy-1,2,1,pal[5]) end
   end
  end
 end
end
for f=0,7 do
 cell(6+f)
 local angle=f*math.pi/32
local cx,cy=89,60
for y=40,80 do for x=72,106 do
 local q=((x-cx)/16)^2+((y-cy)/19)^2
 if q<=1 and q>=.64 then wheel:drawPixel(x+ox,y+oy,c(q>.9 and "6d4c3b" or "a27b53")) end
end end
for i=0,7 do
 local a=math.pi*i/4+angle
 line(wheel,cx,cy,math.floor(cx+math.cos(a)*13+.5),math.floor(cy+math.sin(a)*16+.5),"967150",2)
end
for i=0,15 do
 local a=math.pi*i/8+angle
 local x=math.floor(cx+math.cos(a)*15+.5);local y=math.floor(cy+math.sin(a)*18+.5)
 rect(wheel,x-1,y-1,3,3,"754f3d");rect(wheel,x-1,y-1,2,1,"ba9569")
end
rect(wheel,87,58,5,5,"614d46");rect(wheel,88,59,3,3,"b6ac96")

end
cell(14)
rect(decor,1,4,18,2,"9d7c55");rect(decor,1,8,18,2,"806647")
for _,x in ipairs({2,9,16}) do rect(decor,x,2,2,10,"775a43");rect(decor,x,2,2,1,"c3a374") end
cell(15)
poly(decor,{{0,7},{1,4},{4,3},{8,5},{9,8},{7,9},{2,9}},"625e52")
poly(decor,{{1,5},{4,3},{7,4},{8,6},{5,7},{2,7}},"a5a18c")
rect(decor,3,4,2,1,"bcb498")
for v=0,2 do
 cell(16+v)
 local k=({"7c904c","9c9a50","ac9761"})[v+1]
 line(decor,5,7,3,3,"556543",1);line(decor,5,7,6,2,k,1);line(decor,5,7,8,4,k,1)
 rect(decor,3,7,5,1,"606d43"); if v==2 then rect(decor,6,1,2,1,"d1ac72") end
end
for id=19,22 do
 cell(id)
 local tunic=({"ad6655","638e96","bc985e","859671"})[id-18]
 for f=0,1 do
  local x=f*12
  rect(actors,x+3,3,4,2,"5b493d");rect(actors,x+3,5,5,3,"dbb584")
  rect(actors,x+2,8,7,4,"634b43");rect(actors,x+3,8,5,3,tunic)
  rect(actors,x+3,12,2,2+f,"534b43");rect(actors,x+7,12,2,3-f,"534b43")
 end
end
cell(23)
local tiles={{"7f8653","87905a","737d4a"},{"bb945f","c59e67","ad8654"},{"3e7174","538486","356368"},{"8f8673","a49a84","766d60"}}
for t,p in ipairs(tiles) do
 local x0=(t-1)*16
 rect(terrain,x0,0,16,16,p[1]);
 for i=0,9 do
  local x=(i*9+t*3)%14;local y=(i*13+t)%16
  rect(terrain,x0+x,y,1+i%3,1,p[2+i%2]);
 end
end
s:deleteLayer(s.layers[1])
local dir=assert(app.params.dir,"--script-param dir=<destination> required")
s:saveAs(dir.."/art-atlas.aseprite")
s:saveCopyAs(dir.."/art-atlas.png")

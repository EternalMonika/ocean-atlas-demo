const catalogue = {
  crab:{
   name:'中华绒螯蟹', latin:'Eriocheir sinensis', category:'甲壳类', draw:specimenArt.crab,
   parts:{
    shell:{
     label:'头胸甲', name:'头胸甲', english:'Carapace', marker:[412,243,380,76],
     note:'覆盖头胸部的硬壳，保护鳃和内脏。图中透过背甲展示了雌蟹的部分器官。',
     chemicals:'几丁质、碳酸钙、蛋白质',
     questions:['河蟹的头胸甲为什么这么硬？','蟹壳加热后为什么会变红？','蟹壳中的几丁质有哪些用途？']
    },
    claw:{
     label:'螯足', name:'螯足肌肉', english:'Cheliped muscle', marker:[195,115,100,60],
     note:'螯足位于步足前方，末端呈钳状。蟹钳内的肌肉控制螯指开合。',
     chemicals:'精氨酸、甘氨酸、丙氨酸',
     questions:['河蟹螯肉的甜味来自哪些氨基酸？','河蟹的螯肉和腿肉口感有何不同？','蒸制时间如何影响蟹螯肉的弹性？']
    },
    liver:{
     label:'肝胰腺', name:'肝胰腺', english:'Hepatopancreas', marker:[302,306,250,531],
     note:'位于头胸甲下，参与消化和脂质储存。蒸熟后，肝胰腺是蟹黄的一部分。',
     chemicals:'油酸、棕榈酸、亚油酸',
     questions:['河蟹的肝胰腺和卵巢有什么区别？','肝胰腺里的脂质如何影响蟹黄风味？','饲料能改变蟹肝胰腺的脂肪酸组成吗？']
    },
    legs:{
     label:'步足', name:'步足肌肉', english:'Walking leg muscle', marker:[594,324,688,178],
     note:'螯足后方的四对步足支撑身体并带动河蟹移动。蟹腿肉中的多种游离氨基酸参与呈味。',
     chemicals:'甘氨酸、丙氨酸、谷氨酸',
     questions:['蟹腿肉的鲜甜味主要来自哪些物质？','冷冻会改变蟹腿肉的弹性吗？','河蟹腿肉和躯干肉哪种更鲜甜？']
    },
    ovary:{
     label:'卵巢', name:'卵巢', english:'Ovary', marker:[407,358,510,531],
     note:'雌蟹的生殖器官，成熟后呈橙红色。它与肝胰腺共同构成通常所说的蟹黄。',
     chemicals:'DHA、EPA、花生四烯酸',
     questions:['雌蟹卵巢成熟时为什么变橙红？','雌蟹卵巢成熟后 DHA 会增加吗？','蟹卵巢和肝胰腺的脂肪酸有何不同？']
    }
   }
  },
  squid:{
   name:'美洲大赤鱿', latin:'Dosidicus gigas', category:'头足类', draw:specimenArt.squid,
   parts:{
    mantle:{
     label:'外套膜', name:'外套膜肌肉', english:'Mantle muscle', marker:[522,147,665,87],
     note:'包裹内脏的筒状肌肉，收缩时推动水流喷出。常见的鱿鱼圈就切自这个部位。',
     chemicals:'牛磺酸、肌氨酸、胶原蛋白',
     questions:['哪些蛋白质影响鱿鱼外套膜的弹性？','鱿鱼圈为什么加热太久会变硬？','冻藏如何影响鱿鱼外套膜的持水性？']
    },
    fin:{
     label:'鳍', name:'鳍肌', english:'Fin muscle', marker:[388,109,224,65],
     note:'外套膜末端两侧的鳍帮助鱿鱼调整游动方向。鳍肌胶原蛋白中的氨基酸包括以下几种。',
     chemicals:'甘氨酸、脯氨酸、羟脯氨酸',
     questions:['鱿鱼鳍和外套膜的胶原蛋白一样吗？','鱿鱼鳍和鱿鱼筒为何口感不同？','如何估算鱿鱼鳍的胶原蛋白含量？']
    },
    digestive:{
     label:'消化腺', name:'消化腺', english:'Digestive gland', marker:[468,222,630,345],
     note:'位于外套膜内，参与食物消化和脂质储存。图中以透视方式显示它与墨囊的位置。',
     chemicals:'DHA、EPA、油酸',
     questions:['大赤鱿消化腺含哪些不饱和脂肪酸？','大赤鱿消化腺比肌肉含更多脂质吗？','食物如何影响大赤鱿消化腺的脂质？']
    },
    ink:{
     label:'墨囊', name:'墨囊', english:'Ink sac', marker:[440,208,211,198],
     note:'储存墨汁的囊状器官。受到威胁时，鱿鱼能经漏斗将墨汁喷出，干扰捕食者。',
     chemicals:'黑色素、牛磺酸、谷氨酸',
     questions:['鱿鱼墨汁为什么呈黑色？','鱿鱼墨汁的游离氨基酸有何作用？','鱿鱼墨汁的颜色在加热后会变化吗？']
    },
    arms:{
     label:'头腕部', name:'头腕部', english:'Head and arms', marker:[354,437,521,505],
     note:'包括头部、八条腕和两条较长的触腕。腕上的吸盘帮助抓握猎物，腕肌中含有多种结构蛋白。',
     chemicals:'胶原蛋白、肌动蛋白、肌球蛋白',
     questions:['鱿鱼的腕和触腕有什么区别？','鱿鱼腕肌的胶原蛋白如何影响口感？','为什么鱿鱼须和鱿鱼圈的口感不同？']
    }
   }
  }
 }
const part=(label,english,marker,chemicals,note,focus)=>({label,name:label,english,marker,chemicals,note,focus})
const crabParts=Object.fromEntries(Object.entries(catalogue.crab.parts).map(([k,p])=>[k,{...p,questions:null}]))
crabParts.legs.note='前三对步足用于爬行，末对呈桨状，可辅助游泳。'
crabParts.shell.note='头胸甲向两侧延伸，侧缘末端有突出的长刺。'
Object.assign(catalogue,{
 shrimp:{name:'南美白对虾',latin:'Litopenaeus vannamei',category:'甲壳类',draw:specimenArt.shrimp,parts:{
  head:part('头胸部','Cephalothorax',[235,223,113,144],'几丁质、虾青素、蛋白质','虾头包括外壳和内部组织，分析时要区分带壳样品和分离后的组织。','色泽'),
  abdomen:part('腹肌','Abdominal muscle',[513,208,621,106],'甘氨酸、丙氨酸、牛磺酸','分节的腹部肌肉是虾仁的主要来源。','弹性'),
  liver:part('肝胰腺','Hepatopancreas',[313,209,292,94],'脂质、蛋白质、磷脂','位于头胸部，参与消化和营养物质储存。','脂质组成'),
  tail:part('尾扇','Tail fan',[442,462,287,524],'几丁质、碳酸钙、蛋白质','尾扇由尾节和两侧的尾肢组成。此处展示外壳成分。','硬度')
 }},
 swimming:{name:'三疣梭子蟹',latin:'Portunus trituberculatus',category:'甲壳类',draw:()=>specimenArt.crab(true),parts:crabParts},
 octopus:{name:'普通章鱼',latin:'Octopus vulgaris',category:'头足类',draw:specimenArt.octopus,parts:{
  arms:part('腕','Arms',[236,410,108,536],'肌球蛋白、胶原蛋白、DHA','八条腕围绕口部排列，内侧分布吸盘。','咀嚼感'),
  mantle:part('外套膜','Mantle',[435,162,582,108],'DHA、EPA、蛋白质','囊状外套膜包裹内脏，收缩时参与喷水运动。','持水性'),
  head:part('头部','Head',[354,318,157,230],'蛋白质、磷脂、脂质','头部位于外套膜与腕之间，两侧有发达的眼。','组织组成'),
  digestive:part('消化腺','Digestive gland',[375,194,194,100],'脂质、DHA、EPA','图中透视显示消化腺，整份内脏样品与单独消化腺需区分。','脂质组成')
 }},
 cuttle:{name:'欧洲乌贼',latin:'Sepia officinalis',category:'头足类',draw:specimenArt.cuttle,parts:{
  bone:part('内壳','Cuttlebone',[380,145,194,83],'碳酸钙、几丁质、蛋白质','内壳又称乌贼骨，内部有许多小室，参与浮力调节。','孔隙结构'),
  fin:part('鳍','Fin',[258,215,115,223],'胶原蛋白、甘氨酸、丙氨酸','鳍沿外套膜两侧伸展，波动时帮助调整方向。','弹性'),
  mantle:part('外套膜','Mantle',[440,143,572,90],'蛋白质、牛磺酸、胶原蛋白','宽扁的外套膜包裹内脏。图中以透视方式显示内壳和墨囊。','持水性'),
  ink:part('墨囊','Ink sac',[432,248,617,279],'黑色素、蛋白质、游离氨基酸','墨囊储存墨汁，墨汁的深色与色素颗粒有关。','颜色稳定性'),
  arms:part('头腕部','Head and arms',[374,394,607,456],'肌动蛋白、胶原蛋白、肌球蛋白','八条腕和两条较长的触腕承担不同的抓握任务。','咀嚼感')
 }}
})
const focusByPart={shell:'硬度',ovary:'脂肪酸组成',legs:'鲜甜味',claw:'弹性',liver:'脂质组成',ink:'颜色稳定性',mantle:'持水性',digestive:'脂肪酸组成',arms:'咀嚼感',fin:'质构'}
const entries=[]
for(const [id,s] of Object.entries(catalogue)){
 s.id=id
 for(const [key,p] of Object.entries(s.parts)){
  p.key=key;p.id=id+'-'+key;p.species=s.name;p.focus??=focusByPart[key]
  p.list=p.chemicals.split('、')
  p.title=s.name+'的'+p.name
  entries.push(p)
 }
}
function questions(p,i){
 const t=p.title,c=p.list[0],f=p.focus
 if(!i)return p.questions||[t+'有什么作用？',t+'中有哪些成分？',t+'的'+f+'和什么有关？']
 if(i===1)return ['如何评价'+t+'的原料品质？','加工时如何监测'+t+'的'+f+'？',t+'用于产品开发要核查哪些标准？']
 return ['如何测定'+t+'中的'+c+'？','如何设计实验研究'+t+'的'+f+'？',t+'的不同研究结果可以直接比较吗？']
}
const examples=[
 [['squid','鱿鱼圈为什么加热太久会变硬？'],['crab','河蟹的肝胰腺和卵巢有什么区别？'],['prawn','虾壳中有哪些成分？'],['shrimp','南美白对虾的腹肌在哪里？'],['squid','鱿鱼墨汁为什么呈黑色？'],['crab','蒸蟹和煮蟹的味道有何区别？']],
 [['shrimp','虾头和虾壳有哪些开发方向？'],['squid','出口鱿鱼制品如何核查添加剂？'],['crab','如何比较梭子蟹的加工工艺？'],['squid','鱿鱼内脏中的脂质有哪些用途？'],['prawn','虾加工副产物能用于包装材料吗？'],['crab','如何评价河蟹原料品质？']],
 [['crab','怎样比较河蟹不同组织的游离氨基酸？'],['squid','大赤鱿不同部位的胶原蛋白有何差异？'],['prawn','如何分析虾壳中几丁质的结构？'],['crab','蒸煮介质如何影响梭子蟹呈味物质？'],['squid','鱿鱼中甲醛含量如何随冻藏时间变化？'],['shrimp','虾副产物中的虾青素如何表征？']]
]

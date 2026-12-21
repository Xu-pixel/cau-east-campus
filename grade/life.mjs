// Permanent fixtures along the east side of the library.
export function libraryPlanters({box,flat,face,block,group,tone,K}){
  const {plain,metal}=K,{sin,cos}=Math,sides=[-1,1];
  // The two slatted boxes stand across the ends of the bays, at the tree.
  group('08 景观/图书馆东侧 · 木花箱');
  for(const x of [66.91,68.46]){
    const z=-24.66;
    box(0x49332a,plain,x,.062,z,1.482,.432,.558);
    for(const s of sides){
      for(let j=0;j<5;j++){
        const c=tone(0x966348,1+.087*cos(j*3.2+x));
        box(c,K.wood,x,.079+j*.084,z+s*.289,1.478,.073,.027);
        box(c,K.wood,x+s*.745,.079+j*.084,z,.029,.073,.562);
      }
      for(const t of sides)box(0x735640,metal,x+s*.723,.013,z+t*.281,.059,.532,.071);
      box(0xb38056,K.wood,x,.496,z+s*.28,1.515,.054,.079);
      box(0xab7952,K.wood,x+s*.724,.496,z,.069,.054,.509)
    }
    flat(0x504633,plain,x,.498,z,1.371,.476);
    for(let j=0;j<32;j++){
      const X=x+.61*sin(j*2.399),Z=z+.183*cos(j*9.141),h=.593+.048*sin(j*4.51);
      face(j%2?0x747342:0x7c7847,plain,[X-.055,.499,Z],[X+.013,.499,Z+.043],[X+.068,h,Z-.072])
    }
    block(x,z,1.518,.612,.39,.49)
  }
}

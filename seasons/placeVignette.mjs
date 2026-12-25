// Small, original architectural motifs for the reading panel. No image requests.
const columns=(x,y,count,dx,height)=>Array.from({length:count},(_,i)=>'M'+(x+dx*i)+' '+y+'v'+height).join('');
const windows=(x,y,n,m)=>Array.from({length:m},(_,i)=>columns(x,y+i*9,n,7,4)).join('');
const shapes={
 library:'M31 94V37l70-15 50 10v62H31ZM31 41l70-14 50 10M101 22v72M52 94V54l35-5v45M55 94V57l29-4v41M60 94V69l20-2v27M61 74l19-2M71 68v26M112 94V40l30 5v49'+
  columns(117,46,5,5,46)+columns(37,49,3,5,43)+'M92 38v54M96 37v55M46 97h50M39 100h62',
 college:'M19 94V51h43V40h14v-5h33v5h13v11h41v43H19ZM17 55h45m60 0h43M59 44h66M62 40v54M122 40v54M74 94V71h36v23M70 71h44v-4H70v4M84 94V79h16v15M92 79v15M68 97h48M61 100h62'+
  windows(26,61,5,3)+windows(129,61,5,3)+windows(71,50,7,2)+columns(78,73,2,28,19),
 main:'M18 94V49h46V29h12v-4h32v4h12v20h46v45H18ZM16 53h48m56 0h48M61 33h62M64 29v65M120 29v65M69 67h46v-7H69zM72 66v28M112 66v28M89 94V78h6v16M65 97h54M58 100h68'+
  columns(80,68,4,8,26)+windows(73,39,6,2)+windows(25,60,5,3)+windows(131,60,5,3),
 arena:'M12 65Q85 6 172 51L150 71H21ZM12 65Q80 35 172 51M21 71q76-27 139-7M26 70l10 24h111l8-28M30 79h121M61 94V81h58v13'+
  columns(42,80,13,8,13)+'M40 97h106M57 100h73',
 gate:'M12 49Q35 51 49 37h85q8 11 34 12l-9 6H21ZM21 55h138v6H21zM28 61v33h6V61M147 61v33h6V61M58 61v33h7V61M116 61v33h7V61M71 53h39v12H71zM36 71h20v16H36zM125 71h20v16h-20zM44 41h94'+
  columns(39,72,4,5,14)+columns(128,72,4,5,14),
 tower:'M81 94l2-48-10-6V23l19-8 19 8v17l-10 6 2 48H81ZM71 23h42M73 27h38M73 40h38M83 46h18M82 60h20M81 79h22M89 94v-9q3-5 6 0v9M92 50v5m0 12v6M92 15V8'+
  columns(77,28,7,5,11)+'M32 94V73h36v21m-41-21l12-6h24l10 6M116 94V68h37v26m-42-26h47',
 bell:'M57 94V36h68v58M62 94V41h58v53M49 36l11-9h62l12 9zM91 41v7M85 51q6-7 12 0l5 22 6 7H74l6-7zM80 73h22M83 63h16M88 81q3 5 6 0M46 96h90',
 garden:'M26 94V68Q99 13 155 57v37M26 68q72-45 129-11M31 65v29M149 55v39M52 56v35m5-37v36M89 47v39m4-39v39M122 48v42m5-41v41M18 94q70-19 144 0M68 102l20-13m21 13L99 89',
 food:'M56 58h70q-3 24-26 30v5H81v-5Q58 81 56 58ZM58 65h66M81 88h19M108 56l26-27m-16 27 23-23M72 50c-10-9 10-11 0-21M86 50c-10-9 10-13 0-25M100 50c-10-9 10-11 0-21M50 93h82'
};
const tree=(x,scale)=>'<path transform="translate('+x+' 94) scale('+scale+')" fill="#215d50" d="M0 0v-11c-16 0-14-18-9-23-2-12 5-23 9-23s12 10 9 23c6 6 5 23-9 23M0-11v-24M0-19l-6-9M0-25l5-7"/>';
export function vignette(kind){
 return '<svg viewBox="0 0 180 104" aria-hidden="true">'+
  '<circle cx="47" cy="36" r="20" stroke="none" fill="#f6d296"/>'+
  '<path d="M6 41h43M20 38h15M123 22h24M107 26h34M75 17q4 0 6 3 2-3 6-3m-25-6q3 0 5 2 2-2 5-2M3 94h174M17 98h17m89 1h27" opacity=".55"/>'+
  '<path fill="#20594f" d="'+(shapes[kind]||shapes.college)+'"/>'+
  tree(22,.64)+tree(34,.43)+tree(153,.52)+tree(166,.81)+'</svg>'
}

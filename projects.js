'use strict';
// Add projects here. A page is a file stem in art/ and thumbs/ plus a caption.
// Reordering this list changes the work index and the viewer sequence.
const disciplines = {
  ai:['AI Studio','AI Creative Studio'],
  branding:['Branding','Branding & Visual Identity'],
  print:['Print','Print & Publishing'],
  social:['Social media','Social Media Campaigns'],
  web:['Web & UI','Website & UI Design'],
  ads:['Advertising','Creative Advertising'],
  art:['Digital art','Digital Art & Photo Manipulation']
};
function series(prefix, captions) {
  return captions.map((title,index)=>[prefix+'-'+String(index+1).padStart(2,'0'),title]);
}
const projects = [
  {id:'gk-jewellers',name:'GK Jewellers',type:'branding',kind:'Brand identity & packaging',layout:'jewels',private:true,
   note:'A monogram drawn from the loops of a pendant, from paper sketches to packaging.',
   pages:series('gk',['The identity','Brand concept','Brainstorming','Mood board','Logo sketches','Refined drawing','Typography','Colour variations','Colour palette','Business cards','Facebook campaign concept','Street poster','Outdoor billboard','Letterhead','Staff passes','Envelopes','Diwali sale tag','Tote and shop sign','Jewellery box'])},
  {id:'paper-generator',name:'Question Paper Generator',type:'web',kind:'Website & UI design',layout:'screen',private:true,
   note:'An exam builder for teachers. From setting up a template to reviewing the final paper.',
   pages:series('screen',['Sign in','Teacher dashboard','Subjects','Template library','Create template','Edit template','Exams','Create exam','Exam sections','Edit exam','Select chapters','Pick questions','Review & export','Paper preview','Question bank','New question'])},
  {id:'moving-online',name:'NEET Goes Online',type:'print',kind:'Print campaign',layout:'poster',private:true,
   note:'One classroom, two ways to take an exam. The shift from paper to screen runs down the centre.',
   pages:[['transition','A4 campaign poster']]},
  {id:'hampi',name:'Hampi in Miniature',type:'art',kind:'Photo manipulation',layout:'hampi',
   note:'The stone chariot, temple and paving of Hampi, composed as one miniature landscape.',
   pages:[['hampi','Heritage poster']]},
  {id:'flashex',name:'FlashEx',type:'branding',kind:'Visual identity & app icon',layout:'flash',private:true,
   note:'A lightning bolt cuts through the A in the wordmark and returns in the app icon.',
   pages:[['logo','Primary and secondary marks']]},
  {id:'paper-builder',name:'Paper Builder Campaign',type:'ads',kind:'Digital advertising',layout:'ads',private:true,
   note:'Three banners showing paper preparation, question filters and board templates.',
   pages:[['preparation','Manual to online'],['filters','Question filters'],['templates','Board templates']]},
  {id:'double-exposure',name:'Double Exposure',type:'art',kind:'Digital art',layout:'double',
   note:'A forest and a profile share a single silhouette.',
   pages:[['double','Portrait composite']]},
  {id:'scanner',name:'FlashEx in Print',type:'print',kind:'Product communication',layout:'scanner',private:true,
   note:'A product comparison for schools. The lightning bolt separates automatic scanning from manual scanning.',
   pages:[['scanner','A4 product flyer']]},
  {id:'gk-social',name:'GK Jewellers Social',type:'social',kind:'Facebook campaign concept',layout:'social',
   note:'A social media application of the jewellery identity, also shown in the full brand presentation.',
   pages:[['gk-11','Facebook post mockups']]},
  {id:'ink-portrait',name:'Self-portrait in Ink',type:'ai',kind:'AI Creative Studio',layout:'inkproof',
   note:'An AI-assisted self-portrait made with ChatGPT for this portfolio.',
   pages:[['sheshank-gourshetty','Digital ink portrait']]}
];

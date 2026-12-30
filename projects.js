'use strict';
// Add projects here. A page is a file stem in art/ and thumbs/ plus a caption.
// Reordering this list changes the work index and the viewer sequence.
const disciplines = {
  ai:['AI Designs','AI Designs'],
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
  {id:'aquamine',name:'Aquamine · 30 Years of Trust',type:'ads',also:['branding','print'],kind:'Packaging & advertising',layout:'water',private:true,
   note:'An anniversary packaging and advertising concept celebrating 30 years of trust. The original label’s wave becomes a visual path connecting three generations, with the number 30 integrated into the anniversary pack.',
   pages:[['aquamine','Anniversary campaign'],['aquamine-1','Original 1 L label'],['aquamine-2','30th anniversary label']]},
  {id:'gk-jewellers',name:'GK Jewellers',type:'branding',kind:'Brand identity & packaging',layout:'jewels',private:true,
   note:'A complete jewellery brand identity concept, developed from pendant-inspired monogram sketches into typography, colour, stationery, advertising and packaging. The presentation shows the design process from initial exploration to final applications.',
   pages:series('gk',['The identity','Brand concept','Brainstorming','Mood board','Logo sketches','Refined drawing','Typography','Colour variations','Colour palette','Business cards','Facebook campaign concept','Street poster','Outdoor billboard','Letterhead','Staff passes','Envelopes','Diwali sale tag','Tote and shop sign','Jewellery box'])},
  {id:'northcove',name:'Three Hearts & Blue Blood',type:'print',also:['ads'],kind:'Educational advertising',layout:'reef',private:true,
   note:'An educational admissions poster designed to spark curiosity. A torn-paper composition brings an octopus into the classroom, while a question-led headline and clear diagrams make the science approachable.',
   pages:[['northcove','Admissions poster']]},
  {id:'paper-generator',name:'Question Paper Generator',type:'web',kind:'Website & UI design',layout:'screen',private:true,
   note:'A 16-screen exam-builder interface for teachers, covering templates, exam setup, chapter selection, question selection and paper review. The layout follows the practical steps of creating and exporting a question paper.',
   pages:series('screen',['Sign in','Teacher dashboard','Subjects','Template library','Create template','Edit template','Exams','Create exam','Exam sections','Edit exam','Select chapters','Pick questions','Review & export','Paper preview','Question bank','New question'])},
  {id:'moving-online',name:'NEET Goes Online',type:'print',kind:'Print campaign',layout:'poster',private:true,
   note:'An A4 campaign poster communicating the transition from paper-based to online examinations. A split classroom composition contrasts the two formats and makes the change immediately visible.',
   pages:[['transition','A4 campaign poster']]},
  {id:'hampi',name:'Hampi in Miniature',type:'art',kind:'Photo manipulation',layout:'hampi',
   note:'A heritage-inspired photo manipulation featuring Hampi’s stone chariot, temple and paving. The elements are composed into a single miniature landscape to emphasise scale and architectural detail.',
   pages:[['hampi','Heritage poster']]},
  {id:'flashex',name:'FlashEx',type:'branding',kind:'Visual identity & app icon',layout:'flash',private:true,
   note:'A visual identity for FlashEx built around a lightning-bolt motif. The mark cuts through the A in the wordmark and carries into the app icon, connecting the primary and secondary brand marks.',
   pages:[['logo','Primary and secondary marks']]},
  {id:'paper-builder',name:'Paper Builder Campaign',type:'ads',kind:'Digital advertising',layout:'ads',private:true,
   note:'A three-part digital advertising campaign for a question paper builder. Each banner communicates a distinct feature: moving from manual to online preparation, filtering questions and using board templates.',
   pages:[['preparation','Manual to online'],['filters','Question filters'],['templates','Board templates']]},
  {id:'double-exposure',name:'Double Exposure',type:'art',kind:'Digital art',layout:'double',
   note:'A double-exposure portrait composition that combines a human profile and forest imagery in one silhouette, exploring the relationship between identity, nature and negative space.',
   pages:[['double','Portrait composite']]},
  {id:'scanner',name:'FlashEx in Print',type:'print',kind:'Product communication',layout:'scanner',private:true,
   note:'An A4 product communication flyer for schools comparing automatic and manual scanning. The brand’s lightning-bolt motif separates the two approaches and supports a clear visual comparison.',
   pages:[['scanner','A4 product flyer']]},
  {id:'gk-social',name:'GK Jewellers Social',type:'social',kind:'Facebook campaign concept',layout:'social',
   note:'A Facebook campaign concept extending the GK Jewellers visual identity into social media. The mockups show how the brand’s visual language carries across digital promotional placements.',
   pages:[['gk-11','Facebook post mockups']]},
  {id:'ink-portrait',gallery:false,name:'Self-portrait in Ink',type:'ai',kind:'AI Creative Studio',layout:'inkproof',
   note:'An AI-assisted illustration created with ChatGPT by reinterpreting a photograph in black ink. Orange halftone dots echo the shirt’s pattern and connect the artwork to the portfolio’s visual identity.',
   pages:[['sheshank-smile','Digital ink portrait']]}
];

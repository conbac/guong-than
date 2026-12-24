/* MIRRORA Online AI First client adapter. No provider key is stored here. */
(function(root){
 "use strict";
 const endpoint=String((root.MIRRORA_CONFIG||{}).aiGatewayUrl||"").replace(/\/$/,"");
 async function request(prompt){
  if(!endpoint)return null;
  const controller=new AbortController(), timeout=setTimeout(()=>controller.abort(),20000);
  try{
   const response=await fetch(endpoint+"/v1/reading",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({prompt}),signal:controller.signal,cache:"no-store"});
   if(!response.ok)return null;
   const data=await response.json(); return typeof data.answer==="string"&&data.answer.trim()?data.answer.trim():null;
  }catch(_){return null}finally{clearTimeout(timeout)}
 }
 async function generate(input){
  const data=input||{},ai=root.MIRRORA_AI;
  if(!endpoint||!ai)return null;
  const analysis=ai.analyzeQuestion({question:data.question,locale:data.locale,featureId:data.featureId,topic:data.topic});
  if(analysis.restrictedDomain||analysis.needsHumanCare)return null;
  const evidence=Array.isArray(data.evidence)?data.evidence.slice(0,5):[];
  const prompt=ai.buildModelInstruction({question:data.question,featureName:data.featureName,analysis,evidence});
  let answer=await request(prompt); if(!answer)return null;
  let review=ai.reviewAnswer({answer,featureName:data.featureName,analysis});
  if(!review.ok){
   answer=await request(prompt+"\n\nRevise once to fix these issues: "+review.issues.join(", ")+". Return only the corrected reading.");
   if(!answer)return null;
   review=ai.reviewAnswer({answer,featureName:data.featureName,analysis});
  }
  return review.ok?{answer,provider:"online"}:null;
 }
 root.MIRRORA_ONLINE=Object.freeze({generate});
})(window);

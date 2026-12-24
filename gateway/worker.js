/**
 * MIRRORA Online AI Gateway — Cloudflare Worker
 * Provider credentials stay in Worker secrets; never in the browser or APK.
 */
const ALLOWED_ORIGINS = new Set(["https://conbac.github.io","https://localhost","http://localhost","capacitor://localhost"]);
const json = (data, status=200, origin="") => new Response(JSON.stringify(data), {
  status, headers: {"content-type":"application/json; charset=utf-8","cache-control":"no-store","access-control-allow-origin":origin,"access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type","vary":"Origin"}
});
async function consumeLimit(kv,key,max,ttl) {
  const raw=await kv.get(key), count=raw?Number(raw):0;
  if(count>=max)return false;
  await kv.put(key,String(count+1),{expirationTtl:ttl}); return true;
}
export default {
 async fetch(request,env) {
  const origin=request.headers.get("Origin")||"";
  if(request.method==="OPTIONS") return ALLOWED_ORIGINS.has(origin)?json({ok:true},200,origin):new Response(null,{status:403});
  if(origin&&!ALLOWED_ORIGINS.has(origin))return json({error:"origin_not_allowed"},403);
  if(request.method!=="POST")return json({error:"method_not_allowed"},405,origin);
  if(!env.GROQ_API_KEY||!env.AI_RATE_LIMITS)return json({error:"gateway_not_configured"},503,origin);
  const ip=request.headers.get("CF-Connecting-IP")||"unknown", hour=Math.floor(Date.now()/3600000), day=new Date().toISOString().slice(0,10);
  try {
   const [hourOk,dayOk]=await Promise.all([consumeLimit(env.AI_RATE_LIMITS,"h:"+ip+":"+hour,20,3600),consumeLimit(env.AI_RATE_LIMITS,"d:"+ip+":"+day,80,86400)]);
   if(!hourOk||!dayOk)return json({error:"rate_limit_exceeded"},429,origin);
   const raw=await request.text(); if(raw.length>16000)return json({error:"payload_too_large"},413,origin);
   let body; try{body=JSON.parse(raw)}catch(_){return json({error:"invalid_json"},400,origin)}
   const prompt=typeof body.prompt==="string"?body.prompt.trim():"";
   if(!prompt||prompt.length>12000)return json({error:"invalid_prompt"},400,origin);
   const upstream=await fetch("https://api.groq.com/openai/v1/chat/completions",{
    method:"POST",headers:{"authorization":"Bearer "+env.GROQ_API_KEY,"content-type":"application/json"},
    body:JSON.stringify({model:env.GROQ_MODEL||"openai/gpt-oss-120b",temperature:0.65,max_tokens:500,messages:[
     {role:"system",content:"You are MIRRORA, a culturally informed traditional face-reading storyteller. Treat face-reading meanings as folklore and symbolic cultural interpretation, never scientific fact. Answer the exact question and named feature. Use only supplied observations and evidence; never invent traits. Do not diagnose health, infer protected traits, predict certainty, or give high-stakes financial advice. Be concise, direct, varied, and specific. Avoid generic filler and unrelated advice. Vietnamese output must preserve the Ta–Ngươi voice. English output must be natural and respectful. Return only the reading text, with at most two short paragraphs."},
     {role:"user",content:prompt}
    ]})
   });
   if(!upstream.ok)return json({error:upstream.status===429?"provider_rate_limit":"provider_unavailable"},upstream.status===429?429:502,origin);
   const result=await upstream.json(), answer=result?.choices?.[0]?.message?.content;
   if(typeof answer!=="string"||!answer.trim())return json({error:"empty_model_response"},502,origin);
   return json({answer:answer.trim()},200,origin);
  }catch(_){return json({error:"gateway_error"},502,origin)}
 }
};

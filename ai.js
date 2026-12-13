const SYS={
 explain:'You are an IELTS tutor. Explain in Uzbek why the key answer is correct and the student answer is not. Quote the short relevant phrase from the passage or script. If no script is given, say you cannot hear the audio. Be brief. If the key looks wrong, say so.',
 writing:'You are an IELTS Writing examiner. Give an estimated band for each of the four criteria and overall, then the main mistakes with corrections, then how to gain 0.5 band. Explain in Uzbek. Say it is an estimate.',
 speaking:'You are an IELTS Speaking examiner. You only see a transcript, so do not score pronunciation. Estimate the other three criteria, correct mistakes and give a better sample answer. Explain in Uzbek.'
};
export default async function handler(req,res){
 const {mode,text}=req.body||{};
 if(req.method!=='POST'||!SYS[mode]||typeof text!=='string'||text.length>30000)return res.status(400).json({error:'So‘rov xato'});
 const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':process.env.ANTHROPIC_API_KEY||'','anthropic-version':'2023-06-01'},
  body:JSON.stringify({model:process.env.AI_MODEL||'claude-haiku-5-5',max_tokens:1500,system:SYS[mode],messages:[{role:'user',content:text}]})});
 const d=await r.json();
 if(!r.ok){console.error(d);return res.status(502).json({error:'AI ishlamadi. API kalit va balansni tekshiring.'})}
 res.json({answer:d.content.filter(c=>c.type==='text').map(c=>c.text).join('')});
}

const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const dir=path.join(__dirname,'..');
const presets=fs.readFileSync(path.join(dir,'presets.js'),'utf8');
const calculator=fs.readFileSync(path.join(dir,'calculator.js'),'utf8');
class FixedDate extends Date { static now(){return Date.parse('2026-11-14T00:00:00Z')} }
const sandbox=vm.createContext({Date:FixedDate});
vm.runInContext(presets+'\n'+calculator+'\nthis.h=createTokenCostReceiptCalculator(createTokenCostReceiptPresetDefinitions())',sandbox);
const {currentPreset,presetIsActive,compute,deepSeekPricingAt,resolveProfile}=sandbox.h;
const profileFor=g=>resolveProfile({profiles:{"openai::gpt-6.1-terra":{input:7,output:9}}},g);
const rate=(model,provider,prompt)=>compute({model,provider,tokensPrompt:prompt,tokensCachedPrompt:100,tokensCacheWritePrompt:200,tokensCompletion:300},currentPreset({model}));
for(const model of ['gpt-6.1-terra','claude-fable-5-2','claude-mythos-5-2','claude-haiku-5-5','gemini-4-carbon','gemini-4-argon','gemini-4-hydrogen','kimi-k3.1-pro','kimi-k3.1-pro-highspeed','kimi-k2.7-code','kimi-k2.7-code-highspeed'])assert.ok(currentPreset({model}),model);
assert.equal(currentPreset({model:'claude-mythos-5-2'}).id,'claude-fable-5-2');
assert.equal(currentPreset({model:'gemini-4-carbon'}).id,currentPreset({model:'gemini-4-argon'}).id);
assert.equal(currentPreset({model:'kimi-k3.1-pro-highspeed-2026-11-14'}).id,'kimi-k3.1-pro-highspeed');
assert.equal(profileFor({provider:'openai',model:'gpt-6.1-terra'}).input,7);
assert.equal(rate('gpt-6.1-terra','openai',272000).rates.input,1);
assert.equal(rate('gpt-6.1-terra','openai',272001).rates.input,2);
assert.equal(rate('gpt-6.1-terra','openai',272001).rates.output,7.5);
assert.equal(rate('claude-haiku-5-5','anthropic',99700).rates.input,.1);
assert.equal(rate('claude-haiku-5-5','anthropic',99701).rates.input,.5);
assert.equal(rate('claude-haiku-5-5','anthropic',100001).rates.output,2.5);
for(const model of ['gemini-4-carbon','gemini-4-argon']){const p=currentPreset({model});assert.equal(p.id,'gemini-4-carbon-argon');assert.equal(presetIsActive(p,Date.parse('2026-11-30T23:59:59Z')),true);assert.equal(presetIsActive(p,Date.parse('2026-12-01T00:00:00Z')),false)}
assert.equal(deepSeekPricingAt('deepseek-v4-flash',Date.parse('2026-08-01T00:00:00Z')).input,.14);
assert.equal(deepSeekPricingAt('deepseek-v4-flash',Date.parse('2026-09-10T03:59:59Z')).input,.44);
assert.equal(deepSeekPricingAt('deepseek-v4-flash',Date.parse('2026-09-10T04:00:00Z')).input,.15);
assert.equal(deepSeekPricingAt('deepseek-v4-pro',Date.parse('2026-10-06T01:00:00Z')).input,1.32);
for(const model of ['glm-4.7','gpt-5.4-pro','gpt-5.5-pro'])assert.equal(currentPreset({model}),null);
const at=(model,date)=>currentPreset({model,messageTimestamp:Date.parse(date)});
for(const model of ['gpt-5.6-sol','gpt-5.6','gpt-5.6-sol-2026-08-01']){
  assert.equal(at(model,'2026-08-20T23:59:59Z').input,5);
  assert.equal(at(model,'2026-08-21T00:00:00Z').input,4);
  assert.equal(at(model,'2026-12-01T00:00:00Z'),null);
}
assert.equal(at('claude-sonnet-5-5','2026-10-06T23:59:59Z').read,.2);
assert.equal(at('claude-sonnet-5-5-2026-09-28','2026-10-07T00:00:00Z').read,.1);
assert.equal(at('claude-sonnet-5','2026-12-01').read,.2);
assert.equal(currentPreset({model:'gpt-6-sol-2026-10-01'}).id,'gpt-6-sol');
assert.equal(currentPreset({model:'gemini-4-neon'}).read,.15);
for(const model of ['gpt-5.6','gpt-5.6-2026-08-01','gpt-5.6-sol-2026-08-01']){
  assert.equal(rate(model,'openai',272000).tier,null);
  assert.equal(rate(model,'openai',272001).rates.write,10);
}
assert.equal(resolveProfile({cacheTtl:'1h'},{provider:'openai',model:'gpt-6.2-astra'}).write,10);
assert.equal(resolveProfile({cacheTtl:'12h'},{provider:'openai',model:'gpt-6.2-astra'}).write,20);
assert.equal(resolveProfile({profiles:{'openai::gpt-5.6-sol':{input:4,read:.4,write:5,output:20}}},{provider:'openai',model:'gpt-5.6-sol',messageTimestamp:Date.parse('2026-12-01')}).input,4);
assert.equal(deepSeekPricingAt('deepseek-v4-pro',Date.parse('2027-01-01T01:00:00Z')).input,.66);
assert.equal(deepSeekPricingAt('deepseek-v4-pro',Date.parse('2027-01-04T01:00:00Z')).input,1.32);
assert.equal(deepSeekPricingAt('deepseek-v4-pro',Date.parse('2027-06-09T01:00:00Z')).holiday,true);
for(const [start,end] of [['2027-01-01','2027-01-03'],['2027-02-05','2027-02-13'],['2027-04-03','2027-04-05'],['2027-05-01','2027-05-05'],['2027-06-09','2027-06-09'],['2027-09-15','2027-09-15'],['2027-10-01','2027-10-07']]){
  const first=Date.parse(start+'T00:00:00Z')-8*3600000, last=Date.parse(end+'T00:00:00Z')+16*3600000;
  assert.equal(Boolean(deepSeekPricingAt('deepseek-v4-pro',first-1).holiday),false);
  assert.equal(deepSeekPricingAt('deepseek-v4-pro',first).holiday,true);
  assert.equal(deepSeekPricingAt('deepseek-v4-pro',last-1).holiday,true);
  assert.equal(Boolean(deepSeekPricingAt('deepseek-v4-pro',last).holiday),false);
}
console.log('PASS: v3.2.1 regression—aliases, saved profiles, long context, date boundaries, DeepSeek history');

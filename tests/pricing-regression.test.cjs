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
  assert.equal(at(model,'2026-11-30T23:59:59Z').input,4);
  const restored=at(model,'2026-12-01T00:00:00Z');
  assert.equal(restored.id,'gpt-5.6-sol-standard');
  for(const [field,expected] of Object.entries({input:5,read:.5,write:6.25,write12h:12.5,output:30,currency:'USD'}))assert.equal(restored[field],expected);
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
// All recognized models use official prices by default, independently of provider and tier.
const legacy={input:2,read:.1,write:0,output:10,adjustment:'subtract-read',currency:'USD',cacheTtl:'5m'};
const newer={...legacy,input:4,read:.2,output:20};
const legacyCfg={profiles:{'google::gemini-4-carbon':legacy}};
const before=JSON.stringify(legacyCfg);
for(const provider of ['google','google_vertex','custom','openai','openrouter','unknown',undefined]){
  for(const suffix of ['', '-flex','-deferred','-deferred-600s','-batch','-fast','-priority']){
    const g={provider,model:'google/gemini-4-carbon'+suffix,serviceTier:'flex',messageTimestamp:Date.parse('2026-12-01')};
    assert.equal(resolveProfile({},g).priceSource,'preset');
    assert.equal(resolveProfile({},g).input,4);
    assert.equal(resolveProfile({}, {...g,messageTimestamp:Date.parse('2026-11-30')}).input,2);
  }
  assert.equal(resolveProfile(legacyCfg,{provider,model:'google/gemini-4-carbon',messageTimestamp:Date.parse('2026-12-01')}).input,4);
}
assert.equal(JSON.stringify(legacyCfg),before);
assert.equal(resolveProfile({profiles:{...legacyCfg.profiles,'custom::google/gemini-4-carbon':newer}},{provider:'custom',model:'google/gemini-4-carbon',messageTimestamp:Date.parse('2026-12-01')}).input,4);
assert.equal(resolveProfile({profiles:{'custom::gemini-4-carbon':newer}},{provider:'custom',model:'google/gemini-4-carbon'}).priceSource,'preset');
const conflicting={profiles:{...legacyCfg.profiles,'openrouter::gemini-4-carbon':newer}};
const conflict=resolveProfile(conflicting,{provider:'custom',model:'gemini-4-carbon',messageTimestamp:Date.parse('2026-12-01')});
assert.equal(conflict.profileConflict,true);assert.equal(conflict.priceSource,'preset');assert.equal(conflict.input,4);
assert.equal(resolveProfile(conflicting,{provider:'google',model:'gemini-4-carbon'}).input,2);
assert.equal(resolveProfile({profiles:{'openrouter::gemini-4-carbon':newer}},{provider:'unknown',providerInferred:true,model:'gemini-4-carbon',messageTimestamp:Date.parse('2026-12-01')}).input,4);
assert.equal(resolveProfile({profiles:{'google::gemini-4-carbon-flex':legacy}},{provider:'custom',model:'google/gemini-4-carbon-flex'}).priceSource,'preset');
assert.equal(resolveProfile({profiles:{'google::gemini-4-carbon-flex':legacy}},{provider:'custom',model:'google/gemini-4-carbon'}).priceSource,'preset');
assert.equal(resolveProfile({profiles:{'custom::gemini-4-carbon':{...legacy,input:0,output:0,read:0}}},{provider:'custom',model:'gemini-4-carbon'}).input,0);
assert.equal(resolveProfile({}, {provider:'google',model:'models/gemini-4-carbon',messageTimestamp:Date.parse('2026-12-01')}).input,4);
assert.equal(resolveProfile({}, {provider:'custom',model:'gpt-5.6-sol',messageTimestamp:Date.parse('2026-12-01')}).priceSource,'preset');
assert.equal(resolveProfile({}, {provider:'custom',model:'unknown-model'}).priceSource,'none');
const proxyLong={provider:'custom',model:'openai/gpt-6.2-sol-flex',tokensPrompt:272001,tokensCompletion:100};
assert.equal(compute(proxyLong,resolveProfile({},proxyLong)).rates.input,4);
const proxyDs={provider:'custom',model:'deepseek/deepseek-v4-pro',tokensPrompt:1000,tokensCompletion:100,messageTimestamp:Date.parse('2026-10-06T01:00:00Z')};
assert.equal(compute(proxyDs,resolveProfile({},proxyDs)).rates.input,1.32);
assert.equal(compute(proxyDs,resolveProfile({profiles:{'custom::deepseek/deepseek-v4-pro':legacy}},proxyDs)).rates.input,2);
// Legacy official snapshots and explicitly automatic profiles follow both sides of the date boundary.
const historicalCases=[
  ['gemini-4-carbon','2026-12-01T00:00:00Z'],['gemini-4-argon','2026-12-01T00:00:00Z'],
  ['gemini-3.6-flash','2027-01-01T00:00:00Z'],['gemini-3.7-flash','2027-01-01T00:00:00Z'],
  ['gemini-3.8-flash','2027-01-01T00:00:00Z'],['claude-sonnet-5-5','2026-10-07T00:00:00Z'],
  ['gpt-5.6-sol','2026-08-21T00:00:00Z'],['gpt-5.6-sol','2026-12-01T00:00:00Z'],
];
for(const [model,boundary] of historicalCases){
  const end=Date.parse(boundary),times=[end-1,end];
  const g={provider:'custom',model,tokensPrompt:1000,tokensCompletion:100,tokensCachedPrompt:10,tokensCacheWritePrompt:10};
  const key='custom::'+model;
  const snapshot=ts=>{const {input,read,write,output,currency,adjustment,cacheTtl}=resolveProfile({cacheTtl:'5m'}, {...g,messageTimestamp:ts});return {input,read,write,output,currency,adjustment,cacheTtl};};
  for(const savedAt of times) for(const mode of [undefined,'preset','fixed']){
    const saved=snapshot(savedAt);if(mode)saved.pricingMode=mode;
    const config={profiles:{[key]:saved}},before=JSON.stringify(config);
    for(const ts of times){
      const p=resolveProfile(config,{...g,messageTimestamp:ts}),expected=mode==='fixed'?snapshot(savedAt):snapshot(ts);
      for(const field of ['input','read','write','output','currency','adjustment']) assert.equal(p[field],expected[field],model+' '+mode+' '+field);
      assert.equal(compute({...g,messageTimestamp:ts},p).total,compute({...g,messageTimestamp:ts},{...expected,priceSource:mode==='fixed'?'saved':'preset'}).total);
    }
    assert.equal(JSON.stringify(config),before);
  }
  const custom={...snapshot(times[0]),input:7};
  assert.equal(resolveProfile({profiles:{[key]:custom}},{...g,messageTimestamp:times[1]}).input,7);
}
const expired={provider:'openai',model:'gpt-5.6-sol',messageTimestamp:Date.parse('2026-12-01')};
assert.equal(resolveProfile({profiles:{'openai::gpt-5.6-sol':{input:4,read:.4,write:5,output:20,currency:'USD',adjustment:'subtract-both',cacheTtl:'30m'}}},expired).priceSource,'preset');
for(const model of ['glm-5.1','glm-5.2','glm-5.3','glm-5.4','glm-5.4-2026-11-24','z-ai/glm-5.4','glm-5.4-flex']) {
  const g={provider:'custom',model,tokensPrompt:1000000,tokensCachedPrompt:200000,tokensCompletion:100000};
  const p=resolveProfile({},g);
  assert.equal(p.id,'glm-5.3');assert.equal(p.input,1.4);assert.equal(p.read,.26);assert.equal(p.output,4.4);
  assert.ok(Math.abs(compute(g,p).total-1.612)<1e-12);
}
const fixedGlm={input:9,read:1,write:0,output:10,currency:'CNY',adjustment:'subtract-read',pricingMode:'fixed'};
assert.equal(resolveProfile({profiles:{'custom::glm-5.4':fixedGlm}},{provider:'custom',model:'glm-5.4'}).input,9);
assert.equal(resolveProfile({profiles:{'custom::glm-5.4':fixedGlm}},{provider:'custom',model:'glm-5.4'}).currency,'CNY');
for(const [ttl,write] of [['30m',6.25],['12h',12.5]]){
  const g={...expired,tokensPrompt:272001,tokensCachedPrompt:100,tokensCacheWritePrompt:200,tokensCompletion:300};
  const p=resolveProfile({cacheTtl:ttl},g);
  assert.equal(p.write,write);assert.equal(compute(g,p).rates.write,write*2);
  assert.equal(compute(g,p).rates.output,45);
}
assert.equal(resolveProfile({currency:'USD'}, {provider:'custom',model:'unknown-model'}).currency,'USD');
console.log('PASS: v3.2.4 regression—aliases, saved profiles, long context, date boundaries, DeepSeek history');

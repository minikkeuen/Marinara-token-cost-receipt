// Token Cost Receipt's standalone estimate functions. No DOM, storage, network or Engine/Shell dependency.
function createTokenCostReceiptCalculator(defs){
  const { PRESETS, DEEPSEEK_V4_RATES, DEEPSEEK_V4_LEGACY_RATES, DEEPSEEK_V4_TIER_START, DEEPSEEK_WEEKEND_RULE_START, DEEPSEEK_V41_FLASH_START }=defs;
  const num=v=>Number.isFinite(Number(v))?Number(v):0;
  function inferProvider(model){
    const value=String(model||'').toLowerCase();
    if(value.startsWith('claude-')||value.startsWith('anthropic/')) return 'anthropic';
    if(value.startsWith('gemini-')||value.startsWith('google/')) return 'google';
    if(value.startsWith('deepseek-')||value.startsWith('deepseek/')) return 'deepseek';
    if(value.startsWith('glm-')||value.startsWith('zhipu/')) return 'zhipu';
    if(value.startsWith('kimi-')||value.startsWith('moonshot/')) return 'moonshot';
    if(/^(?:gpt-|o\d|chatgpt-)/.test(value)||value.startsWith('openai/')) return 'openai';
    return 'unknown';
  }
  const hasReasoningCount=g=>typeof g?.tokensReasoning==='number'&&Number.isFinite(g.tokensReasoning)&&g.tokensReasoning>=0;
  const geminiModel=model=>canonicalModel(model);
  const validCount=v=>Number.isSafeInteger(v)&&v>=0;
  function normalizeUsage(g){
    if(!g||typeof g.model!=='string'||!g.model.trim()||!validCount(g.tokensPrompt)||!validCount(g.tokensCompletion)) return null;
    if([g.tokensCachedPrompt,g.tokensCacheWritePrompt].some(v=>v!=null&&!validCount(v))) return null;
    const generationProvider=typeof g.provider==='string'&&g.provider?g.provider:'unknown';
    return {...g,provider:generationProvider,generationProvider,
      geminiDirectApi:generationProvider==='google'&&geminiModel(g.model).startsWith('gemini-'),
      tokensCachedPrompt:validCount(g.tokensCachedPrompt)?g.tokensCachedPrompt:0,
      tokensCacheWritePrompt:validCount(g.tokensCacheWritePrompt)?g.tokensCacheWritePrompt:0};
  }
  function canonicalModel(model){
    return String(model||'').trim().toLowerCase().replace(/^~?(?:openai|anthropic|google|deepseek|z-ai|zhipu|moonshot)\//,'').replace(/^models\/(?=gemini-)/,'');
  }
  // Normalize known processing aliases for the official model's reference price only.
  function pricingModel(model){return canonicalModel(model).replace(/-(?:flex|batch|fast|priority|deferred(?:-\d+s)?)(?=$)/i,'');}
  function directProvider(g){
    if(g.providerInferred) return false;
    const expected=inferProvider(canonicalModel(g.model));
    const actual=g.generationProvider||g.provider;
    return expected!=='unknown'&&(actual===expected||(expected==='zhipu'&&actual==='zai'));
  }
  function standardTier(g){
    return (!g.serviceTier||['auto','default','standard'].includes(g.serviceTier))&&
      !/(?:^|[-_/])(?:flex|deferred|batch|fast|priority)(?:[-_/]|$)/i.test(g.model||'');
  }
  // A dated preset is a model family, not a fixed price snapshot.
  function presetMatchesModel(p,g){
    if(!p) return false;
    const at=p.activeFrom?Date.parse(p.activeFrom):p.activeUntil?Date.parse(p.activeUntil)-1:Date.now();
    return currentPreset({...g,messageTimestamp:at})?.id===p.id;
  }
  function presetCacheTtl(p,ttl){
    return p.write12h!=null?(ttl==='12h'?'12h':'30m'):p.write1h!=null?(ttl==='1h'?'1h':'5m'):ttl;
  }
  function presetWrite(p,ttl){
    return ttl==='12h'&&p.write12h!=null?p.write12h:ttl==='1h'&&p.write1h!=null?p.write1h:p.write;
  }
  function matchesPresetSnapshot(rate,p,at){
    if(!rate||!p) return false;
    const effective=effectivePreset(p,at);
    const ttl=presetCacheTtl(effective,rate.cacheTtl);
    return ['input','read','write','output'].every(k=>typeof rate[k]==='number'&&Number.isFinite(rate[k])&&rate[k]===(k==='write'?presetWrite(effective,ttl):effective[k]))&&
      typeof rate.currency==='string'&&rate.currency.toUpperCase()===String(effective.currency||'USD').toUpperCase()&&rate.adjustment===effective.adjustment;
  }
  function followsPreset(rate,g){
    if(rate.pricingMode==='fixed') return false;
    if(rate.pricingMode==='preset') return true;
    // Old profiles lack provenance. Interpret only complete exact dated-preset snapshots as automatic.
    return PRESETS.some(p=>(p.activeFrom||p.activeUntil)&&presetMatchesModel(p,g)&&matchesPresetSnapshot(rate,p));
  }
  function automaticProfile(cfg,g,key,ttl,profileConflict=false){
    const preset=currentPreset(g);
    if(preset){
      const at=g.messageTimestamp??Date.now();
      const dynamic=preset.dynamicPricing?deepSeekPricingAt(pricingModel(g.model),at):null;
      const p=dynamic?{...preset,...dynamic}:preset;
      const cacheTtl=presetCacheTtl(p,ttl);
      return {...cfg,...p,key,cacheTtl,write:presetWrite(p,cacheTtl),
        priceSource:'preset',referencePricing:!directProvider(g)||!standardTier(g),profileConflict};
    }
    return {...cfg,key,input:0,read:0,write:0,output:0,priceSource:'none',profileConflict};
  }
  function resolveProfile(cfg,g){
    const key=`${g.provider||''}::${g.model||''}`;
    const profiles=cfg.profiles||{};
    const saved=Object.prototype.hasOwnProperty.call(profiles,key)?profiles[key]:null;
    const useSaved=(rate,priceSource,profileKey)=>followsPreset(rate,g)
      ?automaticProfile(cfg,g,key,rate.cacheTtl??cfg.cacheTtl)
      :{...cfg,...rate,key,priceSource,...(profileKey?{profileKey}:{})};
    if(saved&&typeof saved==='object') return useSaved(saved,'saved');
    const model=canonicalModel(g.model);
    const matches=Object.entries(profiles).flatMap(([profileKey,rate])=>{
      const split=profileKey.indexOf('::');
      if(!model||split<0||!rate||typeof rate!=='object'||canonicalModel(profileKey.slice(split+2))!==model) return [];
      return [{profileKey,provider:profileKey.slice(0,split),raw:profileKey.slice(split+2),rate}];
    });
    const signature=({rate})=>JSON.stringify([followsPreset(rate,g)?'preset':'fixed',...['input','read','write','output'].map(k=>num(rate[k]??cfg[k]))].concat(
      String(rate.currency??cfg.currency??'USD').toUpperCase(),rate.adjustment??cfg.adjustment??'none',rate.cacheTtl??cfg.cacheTtl??'5m'));
    const unique=entries=>entries.length&&entries.every(entry=>signature(entry)===signature(entries[0]))?entries[0]:null;
    const use=(entry,priceSource)=>useSaved(entry.rate,priceSource,entry.profileKey);
    const same=matches.filter(entry=>entry.provider===(g.provider||''));
    let profileConflict=false;
    if(same.length){
      const entry=unique(same);
      if(entry) return use(entry,'saved');
      profileConflict=true;
    }else{
      // Before v3.2.0 RP stored the provider inferred from the model name.
      const unknown=g.providerInferred||!g.provider||g.provider==='unknown';
      const legacy=matches.filter(entry=>unknown||entry.provider==='unknown'||entry.provider===''||
        entry.provider===inferProvider(entry.raw)||entry.provider===inferProvider(model));
      if(legacy.length){
        // Do not silently pick between conflicting legacy rates.
        const entry=unique(matches)&&unique(legacy);
        if(entry) return use(entry,'saved-legacy');
        profileConflict=true;
      }
    }
    if(!profileConflict&&[cfg.input,cfg.read,cfg.write,cfg.output].some(v=>num(v)>0)) return {...cfg,key,priceSource:'legacy'};
    // The model's official Standard rate is the default regardless of route or requested tier.
    return automaticProfile(cfg,g,key,cfg.cacheTtl,profileConflict);
  }
  function deepSeekModelId(value){
    const model=pricingModel(value);
    if(/^deepseek-flash(?:-|$)/.test(model)) return 'deepseek-v4.1-flash';
    if(/^deepseek-v4[.-]1-flash(?:-|$)/.test(model)||/^deepseek-v4\.1-flash(?:-|$)/.test(model)) return 'deepseek-v4.1-flash';
    if(/^deepseek-v4-flash(?:-|$)/.test(model)) return 'deepseek-v4-flash';
    if(/^deepseek-v4-pro(?:-|$)/.test(model)) return 'deepseek-v4-pro';
    return null;
  }
  function isDeepSeekWeekendBeijing(timestamp){
    const beijing=new Date(Number(timestamp)+8*60*60*1000);
    const day=beijing.getUTCDay();
    return day===0||day===6;
  }
  // 2027 State Council holiday schedule; no inferred future dates or retroactive start date.
  function isDeepSeekHolidayBeijing(timestamp){
    const date=new Date(timestamp+8*60*60*1000).toISOString().slice(0,10);
    return [['2027-01-01','2027-01-03'],['2027-02-05','2027-02-13'],['2027-04-03','2027-04-05'],['2027-05-01','2027-05-05'],['2027-06-09','2027-06-09'],['2027-09-15','2027-09-15'],['2027-10-01','2027-10-07']].some(([start,end])=>date>=start&&date<=end);
  }
  function deepSeekPricingAt(modelOrId,now=Date.now()){
    let id=DEEPSEEK_V4_RATES[modelOrId]?modelOrId:deepSeekModelId(modelOrId);
    if(!id) return null;
    const timestamp=Number(now);
    if(!Number.isFinite(timestamp)) return null;
    if(id==='deepseek-v4-flash'&&timestamp>=DEEPSEEK_V41_FLASH_START) id='deepseek-v4.1-flash';
    if(id!=='deepseek-v4.1-flash'&&timestamp<DEEPSEEK_V4_TIER_START){
      return {id,period:'legacy',historical:true,weekend:false,...DEEPSEEK_V4_LEGACY_RATES[id]};
    }
    if(isDeepSeekHolidayBeijing(timestamp)){
      return {id,period:'off-peak',historical:false,weekend:isDeepSeekWeekendBeijing(timestamp),holiday:true,...DEEPSEEK_V4_RATES[id].offPeak};
    }
    if(timestamp>=DEEPSEEK_WEEKEND_RULE_START&&isDeepSeekWeekendBeijing(timestamp)){
      return {id,period:'off-peak',historical:false,weekend:true,...DEEPSEEK_V4_RATES[id].offPeak};
    }
    const hour=new Date(timestamp).getUTCHours();
    const peak=(hour>=1&&hour<4)||(hour>=6&&hour<10);
    return {id,period:peak?'peak':'off-peak',historical:false,weekend:false,...DEEPSEEK_V4_RATES[id][peak?'peak':'offPeak']};
  }
  function deepSeekPricingForUsage(g){
    const id=deepSeekModelId(g.model);
    if(!id) return null;
    if(g.messageTimestamp!=null&&Number.isFinite(Number(g.messageTimestamp))) return deepSeekPricingAt(id,Number(g.messageTimestamp));
    return null;
  }
  function effectivePreset(p,now=Date.now()){
    if(!p?.dynamicPricing) return p;
    const dynamic=deepSeekPricingAt(p.id,now);
    return dynamic?{...p,...dynamic}:p;
  }
  function presetIsActive(p,now=Date.now()){
    return (!p.activeFrom||now>=Date.parse(p.activeFrom))&&(!p.activeUntil||now<Date.parse(p.activeUntil));
  }
  function currentPreset(g){
    const model=pricingModel(g.model);
    const at=g.messageTimestamp!=null&&Number.isFinite(Number(g.messageTimestamp))?Number(g.messageTimestamp):Date.now();
    const candidates=PRESETS.flatMap(p=>(p.modelIds||[p.modelId||p.id]).map(modelId=>({p,modelId})));
    const exact=candidates.find(({p,modelId})=>model===modelId&&presetIsActive(p,at));
    if(exact) return exact.p;
    // This newly listed model must not fall through to the pre-existing GPT-6 Astra fallback.
    // Match named model families and dated aliases before broad legacy fallbacks.
    if(/^gpt-5\.6(?:-sol(?:-|$)|-\d|$)/.test(model)) return PRESETS.find(p=>p.modelIds?.includes('gpt-5.6-sol')&&presetIsActive(p,at))||null;
    if(/^gpt-6-sol(?:-|$)/.test(model)) return PRESETS.find(p=>p.id==='gpt-6-sol')||null;
    if(/^gpt-6-luna(?:-|$)/.test(model)) return PRESETS.find(p=>p.id==='gpt-6-luna')||null;
    if(/^gpt-6(?:\.0)?(?:-astra)?(?:-|$)/.test(model)) return PRESETS.find(p=>p.id==='gpt-6-astra')||null;
    if(/^claude-sonnet-5-5(?:-|$)/.test(model)) return PRESETS.find(p=>(p.modelIds||[p.id]).includes('claude-sonnet-5-5')&&presetIsActive(p,at))||null;
    if(/^gemini-3\.1-pro(?:-|$)/.test(model)) return PRESETS.find(p=>p.id==='gemini-3.1-pro-preview')||null;
    return candidates.sort((a,b)=>b.modelId.length-a.modelId.length).find(({p,modelId})=>{
      if(!presetIsActive(p,at)||!model.startsWith(`${modelId}-`)) return false;
      if(p.id==='gpt-5.4'&&/^gpt-5\.4-(?:mini|nano|pro)(?:-|$)/.test(model)) return false;
      if(p.id==='gpt-5.5'&&/^gpt-5\.5-pro(?:-|$)/.test(model)) return false;
      return true;
    })?.p||null;
  }
  function tierFor(g,raw){
    const provider=String(g.provider||'').toLowerCase(), model=canonicalModel(g.model);
    if(g.providerInferred||!standardTier(g)||Number(g.requestCount)>1) return null;
    if(typeof g.tokensLastRequestInput==='number'&&Number.isFinite(g.tokensLastRequestInput)&&g.tokensLastRequestInput>=0) raw=g.tokensLastRequestInput;
    else if(provider==='anthropic') raw+=num(g.tokensCachedPrompt)+num(g.tokensCacheWritePrompt);
    if(provider==='google'&&/^gemini-3\.1-pro(?:-preview)?(?:-|$)/.test(model)&&raw>200000){
      return {threshold:200000,input:2,read:2,write:1,output:1.5};
    }
    const gpt6=/^(?:gpt-6(?:\.0)?(?:-(?:astra|sol|luna))?|gpt-6\.1-(?:sol|terra)|gpt-6\.2-(?:astra|sol))(?:-|$)/.test(model);
    if(provider==='openai'&&gpt6&&raw>272000){
      return {threshold:272000,input:2,read:2,write:2,output:1.5};
    }
    if(provider==='anthropic'&&/^claude-haiku-5-5(?:-|$)/.test(model)&&raw>100000){
      return {threshold:100000,input:5,read:5,write:5,output:5};
    }
    const gpt54=/^gpt-5\.4(?:-\d|$)/.test(model);
    const gpt55=/^gpt-5\.5(?:-\d|$)/.test(model);
    const gpt56=/^gpt-5\.6(?:$|-\d|-(?:sol(?:-pro)?|terra|luna)(?:-|$))/.test(model);
    if(provider==='openai'&&(gpt54||gpt55||gpt56)&&raw>272000){
      return {threshold:272000,input:2,read:2,write:gpt56?2:1,output:1.5};
    }
    return null;
  }
  function compute(g,p){
    const raw=num(g.tokensPrompt), read=num(g.tokensCachedPrompt), write=num(g.tokensCacheWritePrompt);
    const out=num(g.tokensCompletion)+(g.geminiDirectApi===true&&hasReasoningCount(g)?g.tokensReasoning:0);
    const auto=p.priceSource==='preset';
    const deepSeekPricing=p.dynamicPricing&&(auto||(!p.priceSource&&directProvider(g)&&standardTier(g)))?deepSeekPricingForUsage(g):null;
    const effective=deepSeekPricing?{...p,...deepSeekPricing,adjustment:'subtract-read'}:p;
    let ordinary=raw;
    if(effective.adjustment==='subtract-read') ordinary=Math.max(0,raw-read);
    if(effective.adjustment==='subtract-both') ordinary=Math.max(0,raw-read-write);
    const tierUsage=auto?{...g,model:pricingModel(g.model),provider:inferProvider(pricingModel(g.model)),providerInferred:false,serviceTier:null}:g;
    const tier=tierFor(tierUsage,raw), factor=tier||{input:1,read:1,write:1,output:1};
    const rates={input:num(effective.input)*factor.input,read:num(effective.read)*factor.read,write:num(effective.write)*factor.write,output:num(effective.output)*factor.output};
    const parts={input:ordinary*rates.input/1e6,read:read*rates.read/1e6,write:write*rates.write/1e6,output:out*rates.output/1e6};
    return {raw,ordinary,read,write,out,rates,tier,deepSeekPricing,parts,total:Object.values(parts).reduce((a,b)=>a+b,0)};
  }
  return { normalizeUsage,canonicalModel,directProvider,standardTier,resolveProfile,presetMatchesModel,matchesPresetSnapshot,deepSeekModelId,deepSeekPricingAt,deepSeekPricingForUsage,effectivePreset,presetIsActive,currentPreset,tierFor,compute };
}

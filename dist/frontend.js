// original:receipt
var receipt_default = `function createTokenCostReceiptPresetDefinitions(){
  // Standard text-token rates per 1M tokens, updated 2026-12-01 (see source notes and dated estimates).
  // Sources and unsupported charges: PRICING-SOURCES.md.
  const PRESET_GROUPS = [
    { label:'OpenAI', items:[
      {id:'gpt-6.2-astra',label:'GPT-6.2 Astra',input:8,read:.4,write:10,write12h:20,output:40,adjustment:'subtract-both',currency:'USD'},
      {id:'gpt-6.2-sol',label:'GPT-6.2 Sol',input:2,read:.1,write:2.5,write12h:5,output:10,adjustment:'subtract-both',currency:'USD'},
      {id:'gpt-6-astra',modelId:'gpt-6-astra',label:'GPT-6 Astra',input:10,read:1,write:12.5,write12h:25,output:50,adjustment:'subtract-both',currency:'USD'},
      {id:'gpt-6.1-terra',label:'GPT-6.1 Terra',input:1,read:.05,write:1.25,write12h:2.5,output:5,adjustment:'subtract-both',currency:'USD'},
      {id:'gpt-6.1-sol',label:'GPT-6.1 Sol',input:2,read:.1,write:2.5,write12h:5,output:10,adjustment:'subtract-both',currency:'USD'},
      {id:'gpt-6-sol',modelId:'gpt-6-sol',label:'GPT-6 Sol',input:2,read:.2,write:2.5,write12h:5,output:10,adjustment:'subtract-both',currency:'USD'},
      {id:'gpt-6-luna',label:'GPT-6 Luna',input:.1,read:.01,write:.125,write12h:0.25,output:.5,adjustment:'subtract-both',currency:'USD'},
      {id:'gpt-5.6-terra',label:'GPT-5.6 Terra',input:2,read:.2,write:2.5,write12h:5,output:12,adjustment:'subtract-both',currency:'USD'},
      // Announcement dates only; UTC date boundaries are estimates. No confirmed post-promotion rate yet.
      {id:'gpt-5.6-sol-original',modelIds:['gpt-5.6-sol','gpt-5.6'],label:'GPT-5.6 Sol (2026-08-21 이전)',input:5,read:.5,write:6.25,write12h:12.5,output:30,adjustment:'subtract-both',activeUntil:'2026-08-21',currency:'USD'},
      {id:'gpt-5.6-sol',modelIds:['gpt-5.6-sol','gpt-5.6'],label:'GPT-5.6 Sol (2026-08-21–11-30 프로모션)',input:4,read:.4,write:5,write12h:10,output:20,adjustment:'subtract-both',activeFrom:'2026-08-21',activeUntil:'2026-12-01',currency:'USD'},
      {id:'gpt-5.6-luna',label:'GPT-5.6 Luna',input:.2,read:.02,write:.25,write12h:0.5,output:1.2,adjustment:'subtract-both',currency:'USD'},
      {id:'gpt-5.5',label:'GPT-5.5',input:5,read:.5,write:0,output:30,adjustment:'subtract-read',currency:'USD'},
      {id:'gpt-5.4',label:'GPT-5.4',input:2.5,read:.25,write:0,output:15,adjustment:'subtract-read',currency:'USD'},
      {id:'gpt-5.4-mini',label:'GPT-5.4 mini',input:.75,read:.075,write:0,output:4.5,adjustment:'subtract-read',currency:'USD'},
      {id:'gpt-5.4-nano',label:'GPT-5.4 nano',input:.2,read:.02,write:0,output:1.25,adjustment:'subtract-read',currency:'USD'},
    ]},
    { label:'Anthropic', items:[
      {id:'claude-fable-5-2',modelIds:['claude-fable-5-2','claude-mythos-5-2'],label:'Claude Fable / Mythos 5.2',input:8,read:.2,write:10,write1h:16,output:40,adjustment:'none',currency:'USD'},
      {id:'claude-fable-5-1',modelIds:['claude-fable-5-1','claude-mythos-5-1'],label:'Claude Fable / Mythos 5.1',input:10,read:.25,write:12.5,write1h:20,output:50,adjustment:'none',currency:'USD'},
      {id:'claude-fable-5',modelIds:['claude-fable-5','claude-mythos-5'],label:'Claude Fable / Mythos 5',input:10,read:1,write:12.5,write1h:20,output:50,adjustment:'none',currency:'USD'},
      {id:'claude-opus-5-5',modelId:'claude-opus-5-5',label:'Claude Opus 5.5',input:4,read:.2,write:5,write1h:8,output:20,adjustment:'none',currency:'USD'},
      {id:'claude-opus-5',modelIds:['claude-opus-5','claude-opus-4-8','claude-opus-4-7','claude-opus-4-6','claude-opus-4-5'],label:'Claude Opus 5 / 4.5–4.8',input:5,read:.5,write:6.25,write1h:10,output:25,adjustment:'none',currency:'USD'},
      {id:'claude-sonnet-5',label:'Claude Sonnet 5',input:2,read:.2,write:2.5,write1h:4,output:10,adjustment:'none',currency:'USD'},
      {id:'claude-sonnet-5-5-original',modelIds:['claude-sonnet-5-5'],label:'Claude Sonnet 5.5 (2026-10-07 이전)',input:2,read:.2,write:2.5,write1h:4,output:10,adjustment:'none',activeUntil:'2026-10-07',currency:'USD'},
      {id:'claude-sonnet-5-5',label:'Claude Sonnet 5.5 (2026-10-07부터)',input:2,read:.1,write:2.5,write1h:4,output:10,adjustment:'none',activeFrom:'2026-10-07',currency:'USD'},
      {id:'claude-sonnet-4-6',modelIds:['claude-sonnet-4-6','claude-sonnet-4-5'],label:'Claude Sonnet 4.5 / 4.6',input:3,read:.3,write:3.75,write1h:6,output:15,adjustment:'none',currency:'USD'},
      {id:'claude-haiku-5-5',label:'Claude Haiku 5.5',input:.1,read:.01,write:.125,write1h:.2,output:.5,adjustment:'none',currency:'USD'},
      {id:'claude-haiku-4-5',label:'Claude Haiku 4.5',input:1,read:.1,write:1.25,write1h:2,output:5,adjustment:'none',currency:'USD'},
    ]},
    // Official calendar dates; date-only values use JavaScript's existing UTC parsing.
    { label:'Google Gemini', items:[
      // Gemini 4 Argon introductory rate through 2026-11-30, standard rate from 2026-12-01 (output includes thinking).
      {id:'gemini-4-carbon-argon',modelIds:['gemini-4-carbon','gemini-4-argon'],label:'Gemini 4 Carbon / Argon (2026-11-30까지)',input:2,read:.1,write:0,output:10,adjustment:'subtract-read',activeUntil:'2026-12-01',currency:'USD'},
      {id:'gemini-4-carbon-argon-standard',modelIds:['gemini-4-carbon','gemini-4-argon'],label:'Gemini 4 Carbon / Argon (2026-12-01부터)',input:4,read:.2,write:0,output:20,adjustment:'subtract-read',activeFrom:'2026-12-01',currency:'USD'},
      {id:'gemini-4-neon',label:'Gemini 4 Neon',input:3,read:.15,write:0,output:15,adjustment:'subtract-read',currency:'USD'},
      {id:'gemini-4-hydrogen',label:'Gemini 4 Hydrogen',input:1.5,read:.075,write:0,output:7.5,adjustment:'subtract-read',currency:'USD'},
      {id:'gemini-3.8-flash',modelIds:['gemini-3.8-flash','gemini-3.7-flash','gemini-3.6-flash'],label:'Gemini 3.6 / 3.7 / 3.8 Flash (2026-12-31까지)',input:.75,read:.075,write:0,output:3.75,adjustment:'subtract-read',activeUntil:'2027-01-01',currency:'USD'},
      {id:'gemini-3.8-flash-standard',modelIds:['gemini-3.8-flash','gemini-3.7-flash','gemini-3.6-flash'],label:'Gemini 3.6 / 3.7 / 3.8 Flash (2027-01-01부터)',input:1.5,read:.15,write:0,output:7.5,adjustment:'subtract-read',activeFrom:'2027-01-01',currency:'USD'},
      {id:'gemini-3.5-flash',label:'Gemini 3.5 Flash',input:1.5,read:.15,write:0,output:9,adjustment:'subtract-read',currency:'USD'},
      {id:'gemini-3.1-pro-preview',label:'Gemini 3.1 Pro Preview',input:2,read:.2,write:0,output:12,adjustment:'subtract-read',currency:'USD'},
      {id:'gemini-3.5-flash-lite',label:'Gemini 3.5 Flash-Lite',input:.3,read:.03,write:0,output:2.5,adjustment:'subtract-read',currency:'USD'},
      {id:'gemini-3.1-flash-lite',label:'Gemini 3.1 Flash-Lite',input:.25,read:.025,write:0,output:1.5,adjustment:'subtract-read',currency:'USD'},
    ]},
    { label:'DeepSeek', items:[
      {id:'deepseek-v4.1-flash',modelIds:['deepseek-v4.1-flash','deepseek-v4-1-flash','deepseek-flash','deepseek-v4-flash','deepseek-v4-flash-vision-exp'],label:'DeepSeek 4.1 Flash',input:.15,read:.003,write:0,output:.6,adjustment:'subtract-read',dynamicPricing:'deepseek-v4.1',currency:'USD'},
      {id:'deepseek-v4-pro',label:'DeepSeek V4 Pro',input:.66,read:.022,write:0,output:1.98,adjustment:'subtract-read',dynamicPricing:'deepseek-v4',currency:'USD'},
    ]},
    { label:'GLM', items:[
      {id:'glm-5.3',modelIds:['glm-5.3','glm-5.2','glm-5.1'],label:'GLM-5.1 / 5.2 / 5.3',input:1.4,read:.26,write:0,output:4.4,adjustment:'subtract-read',currency:'USD'},
      {id:'glm-5.3-flash',label:'GLM-5.3 Flash',input:.15,read:.03,write:0,output:.5,adjustment:'subtract-read',currency:'USD'},
      {id:'glm-5.3-flashx',label:'GLM-5.3 FlashX',input:.37,read:.075,write:0,output:1.25,adjustment:'subtract-read',currency:'USD'},
      {id:'glm-5',label:'GLM-5',input:1,read:.2,write:0,output:3.2,adjustment:'subtract-read',currency:'USD'},
    ]},
    { label:'Kimi', items:[
      {id:'kimi-k3.1-pro',label:'Kimi K3.1 Pro',input:2,read:.2,write:2,write1h:4,output:10,adjustment:'subtract-both',currency:'USD'},
      {id:'kimi-k3.1-pro-highspeed',label:'Kimi K3.1 Pro Highspeed',input:4,read:.2,write:4,write1h:8,output:20,adjustment:'subtract-both',currency:'USD'},
      {id:'kimi-k2.7-code',label:'Kimi K2.7 Code',input:.95,read:.19,write:0,output:4,adjustment:'subtract-read',currency:'USD'},
      {id:'kimi-k2.7-code-highspeed',label:'Kimi K2.7 Code Highspeed',input:1.9,read:.38,write:0,output:8,adjustment:'subtract-read',currency:'USD'},
      {id:'kimi-k3',label:'Kimi K3',input:3,read:.3,write:3,write1h:6,output:15,adjustment:'subtract-both',currency:'USD'},
      {id:'kimi-k2.6',label:'Kimi K2.6',input:.95,read:.16,write:0,output:4,adjustment:'subtract-read',currency:'USD'},
    ]},
  ];
  const PRESETS = PRESET_GROUPS.flatMap(group=>group.items);
  const DEEPSEEK_V4_RATES = {
    'deepseek-v4.1-flash': {offPeak:{input:.15,read:.003,write:0,output:.6},peak:{input:.30,read:.006,write:0,output:1.2}},
    'deepseek-v4-flash': {offPeak:{input:.22,read:.007,write:0,output:.66},peak:{input:.44,read:.014,write:0,output:1.32}},
    'deepseek-v4-pro': {offPeak:{input:.66,read:.022,write:0,output:1.98},peak:{input:1.32,read:.044,write:0,output:3.96}},
  };
  const DEEPSEEK_V4_LEGACY_RATES = {
    'deepseek-v4-flash': {input:.14,read:.0028,write:0,output:.28},
    'deepseek-v4-pro': {input:.435,read:.003625,write:0,output:.87},
  };
  // New V4 peak/off-peak pricing began at 2026-08-17 00:00 Beijing time.
  const DEEPSEEK_V4_TIER_START = Date.parse('2026-08-16T16:00:00Z');
  // Weekend-wide off-peak billing began at 2026-08-23 00:00 Beijing time.
  const DEEPSEEK_WEEKEND_RULE_START = Date.parse('2026-08-22T16:00:00Z');
  // Retired V4 Flash aliases switched to V4.1 Flash rates at this official instant.
  const DEEPSEEK_V41_FLASH_START = Date.parse('2026-09-10T04:00:00Z');
  return { PRESET_GROUPS, PRESETS, DEEPSEEK_V4_RATES, DEEPSEEK_V4_LEGACY_RATES, DEEPSEEK_V4_TIER_START, DEEPSEEK_WEEKEND_RULE_START, DEEPSEEK_V41_FLASH_START };
}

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
    if(/^(?:gpt-|o\\d|chatgpt-)/.test(value)||value.startsWith('openai/')) return 'openai';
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
    return String(model||'').trim().toLowerCase().replace(/^~?(?:openai|anthropic|google|deepseek|z-ai|zhipu|moonshot)\\//,'').replace(/^models\\/(?=gemini-)/,'');
  }
  // Normalize known processing aliases for the official model's reference price only.
  function pricingModel(model){return canonicalModel(model).replace(/-(?:flex|batch|fast|priority|deferred(?:-\\d+s)?)(?=$)/i,'');}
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
    const key=\`\${g.provider||''}::\${g.model||''}\`;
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
    if(/^deepseek-v4[.-]1-flash(?:-|$)/.test(model)||/^deepseek-v4\\.1-flash(?:-|$)/.test(model)) return 'deepseek-v4.1-flash';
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
    if(/^gpt-5\\.6(?:-sol(?:-|$)|-\\d|$)/.test(model)) return PRESETS.find(p=>p.modelIds?.includes('gpt-5.6-sol')&&presetIsActive(p,at))||null;
    if(/^gpt-6-sol(?:-|$)/.test(model)) return PRESETS.find(p=>p.id==='gpt-6-sol')||null;
    if(/^gpt-6-luna(?:-|$)/.test(model)) return PRESETS.find(p=>p.id==='gpt-6-luna')||null;
    if(/^gpt-6(?:\\.0)?(?:-astra)?(?:-|$)/.test(model)) return PRESETS.find(p=>p.id==='gpt-6-astra')||null;
    if(/^claude-sonnet-5-5(?:-|$)/.test(model)) return PRESETS.find(p=>(p.modelIds||[p.id]).includes('claude-sonnet-5-5')&&presetIsActive(p,at))||null;
    if(/^gemini-3\\.1-pro(?:-|$)/.test(model)) return PRESETS.find(p=>p.id==='gemini-3.1-pro-preview')||null;
    return candidates.sort((a,b)=>b.modelId.length-a.modelId.length).find(({p,modelId})=>{
      if(!presetIsActive(p,at)||!model.startsWith(\`\${modelId}-\`)) return false;
      if(p.id==='gpt-5.4'&&/^gpt-5\\.4-(?:mini|nano|pro)(?:-|$)/.test(model)) return false;
      if(p.id==='gpt-5.5'&&/^gpt-5\\.5-pro(?:-|$)/.test(model)) return false;
      return true;
    })?.p||null;
  }
  function tierFor(g,raw){
    const provider=String(g.provider||'').toLowerCase(), model=canonicalModel(g.model);
    if(g.providerInferred||!standardTier(g)||Number(g.requestCount)>1) return null;
    if(typeof g.tokensLastRequestInput==='number'&&Number.isFinite(g.tokensLastRequestInput)&&g.tokensLastRequestInput>=0) raw=g.tokensLastRequestInput;
    else if(provider==='anthropic') raw+=num(g.tokensCachedPrompt)+num(g.tokensCacheWritePrompt);
    if(provider==='google'&&/^gemini-3\\.1-pro(?:-preview)?(?:-|$)/.test(model)&&raw>200000){
      return {threshold:200000,input:2,read:2,write:1,output:1.5};
    }
    const gpt6=/^(?:gpt-6(?:\\.0)?(?:-(?:astra|sol|luna))?|gpt-6\\.1-(?:sol|terra)|gpt-6\\.2-(?:astra|sol))(?:-|$)/.test(model);
    if(provider==='openai'&&gpt6&&raw>272000){
      return {threshold:272000,input:2,read:2,write:2,output:1.5};
    }
    if(provider==='anthropic'&&/^claude-haiku-5-5(?:-|$)/.test(model)&&raw>100000){
      return {threshold:100000,input:5,read:5,write:5,output:5};
    }
    const gpt54=/^gpt-5\\.4(?:-\\d|$)/.test(model);
    const gpt55=/^gpt-5\\.5(?:-\\d|$)/.test(model);
    const gpt56=/^gpt-5\\.6(?:$|-\\d|-(?:sol(?:-pro)?|terra|luna)(?:-|$))/.test(model);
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

((marinara) => {
  "use strict";

  if (!marinara?.extension?.id || !marinara.storage) {
    throw new Error("Token Cost Receipt requires Marinara Engine 2.4.0 full-page extension access");
  }

  const storage = marinara.storage;
  const addStyle = css => {
    const style = document.createElement('style');
    style.dataset.tokenCostReceipt = marinara.extension.id;
    style.textContent = css;
    document.head.append(style);
    marinara.onCleanup(() => style.remove());
    return style;
  };
  const addElement = (parent, tag, attrs = {}) => {
    const host = typeof parent === 'string' ? document.querySelector(parent) : parent;
    if (!(host instanceof Element)) return null;
    const element = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value == null || value === false) continue;
      if (key === 'textContent' || key === 'innerHTML') element[key] = String(value);
      else element.setAttribute(key, value === true ? '' : String(value));
    }
    host.append(element);
    marinara.onCleanup(() => element.remove());
    return element;
  };
  const on = (target, event, handler, options) => {
    target.addEventListener(event, handler, options);
    marinara.onCleanup(() => target.removeEventListener(event, handler, options));
    return handler;
  };
  const apiFetch = async (path, options = {}) => {
    const normalized = String(path || '').replace(/^\\/+/, '');
    if (!normalized || normalized.startsWith('admin/') || normalized.startsWith('personal-extensions/')) {
      throw new Error('Token Cost Receipt rejected an unsupported Marinara API path');
    }
    const response = await fetch(\`/api/\${normalized}\`, {
      ...options,
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { Accept: 'application/json', ...(options.headers || {}) },
    });
    const text = await response.text();
    let payload = null;
    try { payload = text ? JSON.parse(text) : null; } catch { payload = text; }
    if (!response.ok) {
      const message = payload && typeof payload === 'object' && ('error' in payload || 'message' in payload)
        ? payload.error || payload.message
        : \`Marinara API request failed (\${response.status})\`;
      throw new Error(String(message));
    }
    return payload;
  };

  const ROOT = 'mari-token-receipt';
  const MESSAGE_BUTTON = \`\${ROOT}-message-button\`;
  if (document.getElementById(ROOT)) return;
  addStyle(\`
.\${MESSAGE_BUTTON}[aria-busy="true"]{cursor:wait;opacity:.45}.\${MESSAGE_BUTTON} svg{pointer-events:none}
#\${ROOT}[hidden]{display:none} #\${ROOT}{position:fixed;z-index:9998;display:flex;flex-direction:column;width:min(360px,calc(100vw - 24px));max-height:min(78vh,640px);color:var(--foreground,#eee);background:var(--card,var(--background,#171717));border:1px solid var(--border,#444);border-radius:12px;box-shadow:0 14px 42px color-mix(in srgb,#050312 55%,transparent);font:12px/1.45 system-ui,sans-serif;overflow:hidden}
#\${ROOT} *{box-sizing:border-box} #\${ROOT} .tr-head{display:flex;flex:0 0 auto;align-items:center;gap:6px;padding:9px 10px 9px 12px;border-bottom:1px solid var(--border,#444);font-weight:700} #\${ROOT} .tr-head span{margin-right:auto} #\${ROOT} button{border:1px solid var(--border,#555);background:var(--secondary,#292929);color:inherit;border-radius:7px;padding:5px 8px;cursor:pointer;font:inherit} #\${ROOT} .tr-icon-btn{display:grid;width:28px;height:28px;place-items:center;border-color:transparent;background:transparent;padding:0;font-size:15px} #\${ROOT} .tr-icon-btn:hover,#\${ROOT} .tr-icon-btn[aria-pressed="true"]{border-color:var(--border,#555);background:var(--secondary,#292929)} #\${ROOT} .tr-icon-btn:focus-visible{outline:2px solid var(--primary,#ffb3d9);outline-offset:1px} #\${ROOT} .tr-body{min-height:0;flex:1;padding:12px;overflow:auto;overscroll-behavior:contain} #\${ROOT} .tr-muted{opacity:.67} #\${ROOT} .tr-title{font-size:13px;font-weight:700;word-break:break-all;margin-bottom:8px} #\${ROOT} .tr-row{display:flex;justify-content:space-between;gap:12px;padding:3px 0} #\${ROOT} .tr-usage{display:grid;grid-template-columns:minmax(0,1fr) 82px auto;align-items:baseline;gap:8px} #\${ROOT} .tr-tokens{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap} #\${ROOT} .tr-total{border-top:1px solid var(--border,#444);margin-top:7px;padding-top:8px;font-weight:800;font-size:14px} #\${ROOT} details{margin-top:10px;border-top:1px solid var(--border,#444);padding-top:8px} #\${ROOT} input,#\${ROOT} select{width:100%;margin:3px 0 7px;padding:6px;border:1px solid var(--border,#555);border-radius:7px;background:var(--background,#181818);color:inherit} #\${ROOT} input[type="checkbox"]{width:16px;height:16px;margin:0;accent-color:var(--primary,#ffb3d9)} #\${ROOT} .tr-grid{display:grid;grid-template-columns:1fr 1fr;gap:0 8px} #\${ROOT} .tr-preset{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:8px;margin:8px 0} #\${ROOT} .tr-preset select{margin-bottom:0} #\${ROOT} .tr-preset button{min-height:31px;white-space:nowrap} #\${ROOT} label{display:block;font-size:11px;opacity:.82} #\${ROOT} .tr-toggle{display:flex;align-items:flex-start;gap:9px;padding:8px 0;border-bottom:1px solid color-mix(in srgb,var(--border,#444) 60%,transparent)} #\${ROOT} .tr-toggle span{display:grid;gap:2px} #\${ROOT} .tr-toggle small{color:var(--muted-foreground,#aaa);font-size:10px;line-height:1.35} #\${ROOT} .tr-settings-title{margin:0 0 5px;font-size:13px} #\${ROOT} .tr-settings-actions{display:flex;gap:7px;margin-top:10px} #\${ROOT} .tr-help h3{margin:0 0 8px;font-size:13px} #\${ROOT} .tr-help h4{margin:12px 0 4px;font-size:12px} #\${ROOT} .tr-help ol,#\${ROOT} .tr-help ul{margin:4px 0;padding-left:18px} #\${ROOT} .tr-help li{margin:5px 0} #\${ROOT} .tr-help-note{margin-top:10px;padding:8px;border:1px solid var(--border,#444);border-radius:8px;background:color-mix(in srgb,var(--secondary,#292929) 55%,transparent)} #\${ROOT} .tr-warn{color:#f5b84b;margin-top:8px} #\${ROOT} .tr-error{color:var(--destructive,#ff6b9d)} #\${ROOT} .tr-tier{margin:7px 0 3px;padding:7px 8px;border:1px solid color-mix(in srgb,#f5b84b 38%,var(--border,#444));border-radius:8px;background:color-mix(in srgb,#f5b84b 8%,var(--background,#171717));color:#f5c66d;font-weight:650}
@media(max-width:520px){#\${ROOT}{left:12px!important;right:12px!important;bottom:calc(12px + env(safe-area-inset-bottom))!important;top:auto!important;width:auto;max-height:70vh}}
  \`);
  const root = addElement(document.body, 'section', { id:ROOT, hidden:'', role:'dialog', 'aria-label':'메시지 토큰 영수증' });
  if (!root) return;
  root.innerHTML = \`<div class="tr-head"><span>메시지 영수증</span><button type="button" class="tr-icon-btn" data-act="help" title="사용법" aria-label="사용법" aria-pressed="false">?</button><button type="button" class="tr-icon-btn" data-act="settings" title="조회 방식 설정" aria-label="조회 방식 설정" aria-pressed="false">⚙</button><button type="button" class="tr-icon-btn" data-act="close" title="닫기" aria-label="닫기">×</button></div><div class="tr-body"><div class="tr-muted">메시지의 영수증 아이콘을 눌러 주세요.</div></div>\`;
  const body = root.querySelector('.tr-body');
  const defaults = { currency:'USD', input:0, read:0, write:0, output:0, adjustment:'none', cacheTtl:'5m', profiles:{}, fx:null, sources:{metadata:true,rpScreen:true,rpPeekFallback:false,conversationPeek:true} };
  const CHAT_MESSAGES_TTL = 15 * 1000;
  const FX_TTL = 6 * 60 * 60 * 1000;
  const { PRESET_GROUPS, PRESETS, DEEPSEEK_V4_RATES, DEEPSEEK_V4_LEGACY_RATES, DEEPSEEK_V4_TIER_START, DEEPSEEK_WEEKEND_RULE_START, DEEPSEEK_V41_FLASH_START } = createTokenCostReceiptPresetDefinitions();
  const { normalizeUsage,canonicalModel,directProvider,standardTier,resolveProfile,presetMatchesModel,matchesPresetSnapshot,deepSeekModelId,deepSeekPricingAt,deepSeekPricingForUsage,effectivePreset,presetIsActive,currentPreset,tierFor,compute }=createTokenCostReceiptCalculator({ PRESETS, DEEPSEEK_V4_RATES, DEEPSEEK_V4_LEGACY_RATES, DEEPSEEK_V4_TIER_START, DEEPSEEK_WEEKEND_RULE_START, DEEPSEEK_V41_FLASH_START });
  let cfg = { ...defaults }, lastReceipt = null, anchorButton = null, activeRequest = null, panelView = 'receipt';
  const chatMessageCaches = new Map();
  let receiptContext = null;
  const num = v => Number.isFinite(Number(v)) ? Number(v) : 0;
  const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const profileCurrency = p => String(p?.currency||cfg.currency||'USD').toUpperCase();
  const money = (v,currency=cfg.currency) => \`\${String(currency||'USD').toUpperCase()} \${v < .01 ? v.toFixed(6) : v.toFixed(4)}\`;
  const supportsFx = currency => ['USD','CNY'].includes(String(currency||'').toUpperCase());
  const fxFor = currency => { const c=String(currency||'USD').toUpperCase(); return cfg.fxRates?.[c] || (cfg.fx?.base===c?cfg.fx:null); };
  const won = (v,currency) => { const rate=num(fxFor(currency)?.rate), krw=v*rate; if(!rate) return '환율 없음'; return \`약 ₩\${krw.toLocaleString('ko-KR',{minimumFractionDigits:krw<1?4:krw<100?2:0,maximumFractionDigits:krw<1?4:krw<100?2:0})}\`; };
  const fxTime = currency => { const fx=fxFor(currency); return fx?.updatedAt ? new Date(fx.updatedAt).toLocaleString('ko-KR') : '아직 갱신 안 됨'; };
  async function updateFx(currency,force=false){
    currency=String(currency||cfg.currency||'USD').toUpperCase();
    if(!supportsFx(currency)) return;
    const current=fxFor(currency);
    const fresh=current?.rate&&Date.now()-num(current.updatedAt)<FX_TTL;
    if(fresh&&!force) return;
    try{
      const res=await fetch(\`https://api.frankfurter.dev/v1/latest?from=\${encodeURIComponent(currency)}&to=KRW\`,{cache:'no-store'});
      if(!res.ok) throw new Error(\`HTTP \${res.status}\`);
      const data=await res.json(), rate=num(data?.rates?.KRW);
      if(!rate) throw new Error('KRW 환율 누락');
      const next={base:currency,rate,updatedAt:Date.now(),marketDate:data.date||null,source:'Frankfurter',error:null};
      cfg.fxRates={...(cfg.fxRates||{}),[currency]:next};
      cfg.fx=next;
    }catch(e){
      const previous=fxFor(currency);
      const next={...(previous||{}),base:currency,rate:num(previous?.rate),source:'Frankfurter',error:String(e?.message||e),lastAttemptAt:Date.now()};
      cfg.fxRates={...(cfg.fxRates||{}),[currency]:next};
      cfg.fx=next;
    }
    await storage.patch({config:cfg}).catch(()=>{});
    if(panelView==='settings') renderSettings();
    else if(lastReceipt) render(lastReceipt.message,lastReceipt.usage,lastReceipt.source);
  }
  async function updateAllFx(force=false){
    for(const currency of ['USD','CNY']) await updateFx(currency,force);
  }
  function activeSidebarChatId(){
    for(const row of document.querySelectorAll('[data-chat-id]')){
      const active=[...row.children].some(child=>child.classList?.contains('mari-chrome-accent-progress'));
      if(active) return row.getAttribute('data-chat-id');
    }
    return null;
  }
  function latestRequestedChatId(){
    for(const entry of performance.getEntriesByType('resource').slice().reverse()){
      const m=entry.name.match(/\\/api\\/chats\\/([^/?]+)\\/messages(?:[/?]|$)/);
      if(m) return decodeURIComponent(m[1]);
    }
    return null;
  }
  function currentChatId(){
    return marinara.receipt.currentChatId();
  }
  const parseTokenNumber = value => {
    const text=String(value??'').trim();
    if(!/^\\d[\\d,.\\s]*$/.test(text)) return null;
    const count=Number(text.replace(/[,.\\s]/g,''));
    return Number.isSafeInteger(count)&&count>=0?count:null;
  };
  function parseAbsoluteTimestamp(value){
    if(value==null||value==='') return null;
    if(typeof value==='number'||/^\\d{10,13}$/.test(String(value).trim())){
      const raw=Number(value), ms=raw<1e12?raw*1000:raw;
      return Number.isFinite(ms)?ms:null;
    }
    const text=String(value).trim();
    if(!/(?:\\d{4}[-/.]\\d{1,2}[-/.]\\d{1,2}|T\\d{2}:\\d{2}|Z$|[+-]\\d{2}:?\\d{2}$)/.test(text)) return null;
    const parsed=Date.parse(text);
    return Number.isFinite(parsed)?parsed:null;
  }
  async function loadChatMessageMetadata(chatId){
    if(!chatId) return null;
    if(marinara.receipt.consumeRevision(chatId)) chatMessageCaches.delete(chatId);
    let cache=chatMessageCaches.get(chatId);
    if(cache?.promise) return cache.promise;
    // Empty/missing metadata and failed attempts also observe the TTL.
    if(cache&&Date.now()-cache.loadedAt<CHAT_MESSAGES_TTL) return cache;
    cache={chatId,loadedAt:0,byId:new Map(),invalidated:new Set(),peeks:new Map(),promise:null};
    chatMessageCaches.set(chatId,cache);
    cache.promise=(async()=>{
      try{
        const messages=await apiFetch(\`chats/\${encodeURIComponent(chatId)}/messages\`);
        for(const message of Array.isArray(messages)?messages:[]){
          if(!message?.id) continue;
          const timestamp=parseAbsoluteTimestamp(message.createdAt);
          let extra=message.extra;
          if(typeof extra==='string'){try{extra=JSON.parse(extra)}catch{extra=null}}
          const generationInfo=extra?.generationInfo;
          const generation=generationInfo&&typeof generationInfo==='object'?{
            provider:generationInfo.provider,model:generationInfo.model,
            tokensPrompt:generationInfo.tokensPrompt,tokensCompletion:generationInfo.tokensCompletion,
            tokensCachedPrompt:generationInfo.tokensCachedPrompt,tokensReasoning:generationInfo.tokensReasoning,
            tokensCacheWritePrompt:generationInfo.tokensCacheWritePrompt,
            tokensLastRequestInput:generationInfo.tokensLastRequestInput,requestCount:generationInfo.requestCount,
            serviceTier:generationInfo.serviceTier,
          }:null;
          if(timestamp==null&&!generation) continue;
          cache.byId.set(String(message.id),{createdAt:timestamp==null?null:String(message.createdAt),timestamp,generation,activeSwipeIndex:message.activeSwipeIndex});
        }
      }catch{
        // Retry on a later click after the TTL, never immediately for a missing ID.
      }finally{
        cache.loadedAt=Date.now();
        cache.promise=null;
      }
      return cache;
    })();
    return cache.promise;
  }
  function formatRpDateTime(timestamp){
    const date=new Date(Number(timestamp));
    if(!Number.isFinite(date.getTime())) return '';
    const month=String(date.getMonth()+1).padStart(2,'0');
    const day=String(date.getDate()).padStart(2,'0');
    const time=date.toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit',hour12:true});
    return \`\${month}.\${day} \${time}\`;
  }
  function applyCreatedAtToMessage(messageElement,meta,chatId){
    if(!(messageElement instanceof Element)||meta?.timestamp==null) return;
    messageElement.dataset.tokenReceiptChatId=chatId;
    messageElement.dataset.tokenReceiptMessageId=messageElement.getAttribute('data-message-id');
    messageElement.dataset.tokenReceiptCreatedAt=meta.createdAt;
    messageElement.dataset.tokenReceiptTimestamp=String(meta.timestamp);
    if(messageElement.closest('[data-component="ChatArea.Conversation"]')) return;
    const nameElement=messageElement.querySelector('.mari-message-name');
    const timeElement=nameElement?.nextElementSibling;
    if(!(timeElement instanceof HTMLElement)) return;
    const formatted=formatRpDateTime(meta.timestamp);
    if(!formatted) return;
    if(timeElement.textContent!==formatted) timeElement.textContent=formatted;
    timeElement.dataset.tokenReceiptDateTime='true';
  }
  function applyCachedMetadataToDom(cache){
    if(!cache||currentChatId()!==cache.chatId) return;
    for(const message of document.querySelectorAll('[data-message-id]')){
      const id=String(message.getAttribute('data-message-id')||'');
      const meta=cache.invalidated?.has(id)?null:cache.byId.get(id);
      if(meta) applyCreatedAtToMessage(message,meta,cache.chatId);
    }
  }
  function visibleSwipe(messageElement){
    const input=messageElement.querySelector('.mari-message-swipes input');
    const value=input?.value;
    return typeof value==='string'&&/^\\d+$/.test(value)&&Number(value)>0?Number(value)-1:null;
  }
  function messageRevision(messageElement){
    const screen=usageFromScreen(messageElement);
    return JSON.stringify([visibleSwipe(messageElement),messageElement.getAttribute('aria-busy'),
      screen?.model,screen?.tokensPrompt,screen?.tokensCompletion,screen?.tokensCachedPrompt,screen?.tokensCacheWritePrompt]);
  }
  function metadataFor(cache,context,screen){
    if(!cache||cache.invalidated.has(context.messageId)) return null;
    const meta=cache.byId.get(context.messageId);
    if(!meta) return null;
    const swipe=visibleSwipe(context.messageElement);
    if(swipe!==null&&Number.isInteger(meta.activeSwipeIndex)&&swipe!==meta.activeSwipeIndex) return null;
    const g=normalizeUsage(meta.generation);
    // On RP, visible counters provide independent evidence that the selected response has not changed.
    if(g&&screen&&(canonicalModel(g.model)!==canonicalModel(screen.model)||
       g.tokensPrompt!==screen.tokensPrompt||g.tokensCompletion!==screen.tokensCompletion||
       g.tokensCachedPrompt!==screen.tokensCachedPrompt||g.tokensCacheWritePrompt!==screen.tokensCacheWritePrompt)) return null;
    return meta;
  }
  function receiptContextIsCurrent(context){
    return receiptContext===context&&!root.hidden&&anchorButton===context.button
      &&context.button.isConnected&&context.messageElement.isConnected
      &&context.messageElement.getAttribute('data-message-id')===context.messageId
      &&currentChatId()===context.chatId&&messageRevision(context.messageElement)===context.revision;
  }
  function usageFromScreen(messageElement){
    const label=[...messageElement.querySelectorAll('[title]')]
      .map(element=>element.getAttribute('title')||'')
      .find(value=>/\\d[\\d,.\\u00a0\\u202f ]*\\s*→\\s*(?:\\d[\\d,.\\u00a0\\u202f ]*|\\?)\\s*tok/i.test(value));
    if(!label) return null;
    const tokenMatch=label.match(/(\\d[\\d,.\\u00a0\\u202f ]*)\\s*→\\s*(\\d[\\d,.\\u00a0\\u202f ]*|\\?)\\s*tok/i);
    const model=String(label.split('·')[0]||'').trim();
    // Model-name display can be disabled independently of token display.
    if(model.includes('→')||model===tokenMatch?.[0]) return null;
    const tokensPrompt=parseTokenNumber(tokenMatch?.[1]);
    const tokensCompletion=parseTokenNumber(tokenMatch?.[2]);
    if(!model||tokensPrompt==null||tokensCompletion==null) return null;
    return {
      provider:'unknown', providerInferred:true, model,
      tokensPrompt, tokensCompletion,
      tokensCachedPrompt:parseTokenNumber(label.match(/cache\\s+hit\\s+(\\d[\\d,.\\u00a0\\u202f ]*)/i)?.[1])||0,
      tokensCacheWritePrompt:parseTokenNumber(label.match(/cache\\s+write\\s+(\\d[\\d,.\\u00a0\\u202f ]*)/i)?.[1])||0,
    };
  }
  function profileFor(g){ return resolveProfile(cfg,g); }
  async function saveProfile(g,autoPreset){
    const key=\`\${g.provider||''}::\${g.model||''}\`; const q=n=>num(root.querySelector(\`[name=\${n}]\`).value);
    const currency=root.querySelector('[name=currency]').value.trim().toUpperCase()||'USD';
    const rate={input:q('input'),read:q('read'),write:q('write'),output:q('output'),currency,adjustment:root.querySelector('[name=adjustment]').value,cacheTtl:root.querySelector('[name=cacheTtl]').value};
    const at=g.messageTimestamp??Date.now();
    const pricingMode=presetMatchesModel(autoPreset,g)&&matchesPresetSnapshot(rate,autoPreset,at)?'preset':'fixed';
    cfg.profiles={...(cfg.profiles||{}),[key]:{...rate,pricingMode}};
    await storage.patch({config:cfg});
    await updateFx(currency,false);
    if(lastReceipt) render(lastReceipt.message,lastReceipt.usage,lastReceipt.source);
  }
  function setPanelView(view){
    panelView=view;
    root.querySelector('[data-act=help]').setAttribute('aria-pressed',String(view==='help'));
    root.querySelector('[data-act=settings]').setAttribute('aria-pressed',String(view==='settings'));
  }
  function renderReceiptOrIdle(){
    if(lastReceipt) render(lastReceipt.message,lastReceipt.usage,lastReceipt.source);
    else{
      setPanelView('receipt');
      body.innerHTML='<div class="tr-muted">메시지의 영수증 아이콘을 눌러 주세요.</div>';
      requestAnimationFrame(placePanel);
    }
  }
  function render(m,g,source){
    setPanelView('receipt');
    const p=profileFor(g), currency=profileCurrency(p), fx=fxFor(currency), c=compute(g,p), configured=p.priceSource!=='none';
    const moneyOrUnknown=v=>configured?money(v,currency):'—';
    const suggested=currentPreset(g);
    const presetOptions=PRESET_GROUPS.map(group=>\`<optgroup label="\${esc(group.label)}">\${group.items.filter(item=>presetIsActive(item)||item.id===suggested?.id).map(item=>\`<option value="\${esc(item.id)}" \${suggested?.id===item.id?'selected':''}>\${esc(item.label)}\${suggested?.id===item.id?' (현재 모델)':''}</option>\`).join('')}</optgroup>\`).join('');
    body.innerHTML=\`<div class="tr-title">\${esc(g.provider||'unknown')} · \${esc(g.model||'unknown model')}</div>
      <div class="tr-row tr-usage"><span>일반 입력</span><span class="tr-tokens">\${c.ordinary.toLocaleString()} tok</span><b>\${moneyOrUnknown(c.parts.input)}</b></div>
      <div class="tr-row tr-usage"><span>캐시 읽기(hit)</span><span class="tr-tokens">\${(g.geminiDirectApi===true||g.geminiCacheUnknown===true)?"미확인":c.read.toLocaleString()+" tok"}</span><b>\${(g.geminiDirectApi===true||g.geminiCacheUnknown===true)?"미확인":moneyOrUnknown(c.parts.read)}</b></div>
      <div class="tr-row tr-usage"><span>캐시 쓰기(created)\${String(g.provider||'').toLowerCase()==='anthropic'||String(g.model||'').toLowerCase().includes('claude-')?\` · \${p.cacheTtl==='1h'?'1h':'5m'}\`:''}</span><span class="tr-tokens">\${(g.geminiDirectApi===true||g.geminiCacheUnknown===true)?"미확인":c.write.toLocaleString()+" tok"}</span><b>\${(g.geminiDirectApi===true||g.geminiCacheUnknown===true)?"미확인":moneyOrUnknown(c.parts.write)}</b></div>
      <div class="tr-row tr-usage"><span>출력 (추론 포함)</span><span class="tr-tokens">\${c.out.toLocaleString()} tok</span><b>\${moneyOrUnknown(c.parts.output)}</b></div>
      <div class="tr-row tr-total"><span>턴 합계</span><span>\${moneyOrUnknown(c.total)}</span></div>
      \${c.tier?\`<div class="tr-tier">장문 요금 적용: 요청 입력 \${c.tier.threshold.toLocaleString()}토큰 초과</div>\`:''}
      \${Number(g.requestCount)>1?'<div class="tr-warn">여러 요청의 합산 사용량입니다. 요청별 장문 할증을 알 수 없어 기본 단가로 추정합니다.</div>':''}
      \${g.providerInferred?'<div class="tr-warn">화면 정보 기반 · 실제 공급자 및 추론 토큰 미확인</div>':''}
      \${p.priceSource==='preset'?\`<div class="tr-muted">모델명 기준 공식 Standard 프리셋 예상액\${p.referencePricing?' · 실제 공급자·처리 등급의 요금과 다를 수 있음':''}</div>\`:''}
      \${p.priceSource==='saved-legacy'?\`<div class="tr-muted">기존 모델 단가 적용 · \${esc(p.profileKey)}</div>\`:''}
      \${p.profileConflict?'<div class="tr-warn">기존 저장 단가가 서로 달라 일치 모델의 공식 단가를 우선 표시합니다. 필요하면 이 연결의 단가를 저장하세요.</div>':''}
      \${p.priceSource==='preset'&&p.write12h!=null?'<div class="tr-muted">OpenAI 캐시 쓰기: '+esc(p.cacheTtl)+' 기준 · 실제 보관 시간 미확인</div>':''}
      \${g.alternateSwipe?'<div class="tr-warn">대체 응답의 실제 호출 시각은 미확인 · 원본 메시지 작성 시각 기준</div>':''}
      \${g.messageTimestampSource==='current-time-estimate'?'<div class="tr-warn">메시지 작성 시각 확인 실패 · 조회 시점의 현재 요금 기준 추정값입니다.</div>':''}
      \${c.deepSeekPricing?\`<div class="tr-tier">\${c.deepSeekPricing.period==='legacy'?'DeepSeek 인상 전 요금 적용 · 2026-08-17 00:00 BJT 이전':c.deepSeekPricing.holiday?'DeepSeek 오프피크 요금 적용 · 중국 공휴일':c.deepSeekPricing.weekend?'DeepSeek 오프피크 요금 적용 · 베이징 주말':\`DeepSeek \${c.deepSeekPricing.period==='peak'?'피크':'오프피크'} 요금 적용 · KST \${c.deepSeekPricing.period==='peak'?'10:00–13:00 / 15:00–19:00':'그 외 시간'}\`}</div>\`:''}
      \${configured&&supportsFx(currency)?\`<div class="tr-row"><span>현재 환율 원화 예상액</span><b>\${won(c.total,currency)}</b></div><div class="tr-muted">\${esc(currency)} 1 = ₩\${num(fx?.rate).toLocaleString('ko-KR')} · 기준 \${esc(fx?.marketDate||'')} · 갱신 \${esc(fxTime(currency))}</div>\${fx?.error?\`<div class="tr-warn">환율 갱신 실패: \${esc(fx.error)}</div>\`:''}\`:''}
      \${configured?'':'<div class="tr-warn">단가를 확인할 수 없습니다. 실제 공급자 가격표를 아래에 입력하세요.</div>'}
      <div class="tr-muted">기록된 input: \${c.raw.toLocaleString()} · 메시지 \${esc(m.id||'')}</div>
      <details><summary>이 모델 단가 설정 (1M 토큰당)</summary><div class="tr-preset"><label>모델 단가 프리셋<select name="preset">\${presetOptions}</select></label><button data-act="load-preset">값 불러오기</button></div><label data-field="cache-ttl">캐시 쓰기 TTL<select name="cacheTtl"><option value="5m" \${!['1h','30m','12h'].includes(p.cacheTtl)?'selected':''}>5분 (Claude/Kimi)</option><option value="1h" \${p.cacheTtl==='1h'?'selected':''}>1시간 (Claude/Kimi)</option><option value="30m" \${p.cacheTtl==='30m'?'selected':''}>30분 (OpenAI)</option><option value="12h" \${p.cacheTtl==='12h'?'selected':''}>12시간 (OpenAI Responses)</option></select></label><div class="tr-muted" data-field="cache-ttl-note">실제 연결의 캐시 보관 시간과 맞춰 선택하세요. 이 설정은 비용 계산용이며 API 설정을 변경하지 않습니다.</div><div class="tr-grid">
      <label>일반 입력<input name="input" type="number" step="any" value="\${num(p.input)}"></label><label>캐시 읽기<input name="read" type="number" step="any" value="\${num(p.read)}"></label>
      <label>캐시 쓰기<input name="write" type="number" step="any" value="\${num(p.write)}"></label><label>출력 (추론 포함)<input name="output" type="number" step="any" value="\${num(p.output)}"></label></div>
      <label>통화<select name="currency"><option value="USD" \${currency==='USD'?'selected':''}>USD (미국 달러)</option><option value="CNY" \${currency==='CNY'?'selected':''}>CNY (중국 위안화)</option></select></label><label>API input 포함 관계<select name="adjustment"><option value="none" \${p.adjustment==='none'?'selected':''}>그대로 과금 (차감 없음)</option><option value="subtract-read" \${p.adjustment==='subtract-read'?'selected':''}>cache read를 input에서 차감</option><option value="subtract-both" \${p.adjustment==='subtract-both'?'selected':''}>cache read + write를 input에서 차감</option></select></label>
      <button data-act="save">저장·재계산</button> \${supportsFx(currency)?'<button data-act="fx">현재 환율 갱신</button>':''}</details>\`;
    marinara.receipt.rendered?.(g,{total:configured?c.total:null,currency},body);
    const selectedPreset=()=>PRESETS.find(item=>item.id===body.querySelector('[name=preset]').value);
    let autoPreset=p.priceSource==='preset'?suggested:null;
    // Editing price fields is fixed-rate intent. Loading a matching preset restores automatic mode.
    for(const name of ['input','read','write','output','currency','adjustment']){
      const field=body.querySelector(\`[name=\${name}]\`);
      field.addEventListener('input',()=>{autoPreset=null;});
      field.addEventListener('change',()=>{autoPreset=null;});
    }
    const syncCacheTtlVisibility=()=>{
      const preset=selectedPreset(), visible=String(g.provider||'').toLowerCase()==='anthropic'||preset?.write1h!=null||preset?.write12h!=null;
      for(const element of body.querySelectorAll('[data-field^=cache-ttl]')) element.hidden=!visible;
    };
    const syncPresetWrite=()=>{
      const preset=effectivePreset(selectedPreset(),g.messageTimestamp??Date.now());
      if(!preset) return;
      const select=body.querySelector('[name=cacheTtl]');
      if(preset.write12h!=null&&!['30m','12h'].includes(select.value)) select.value='30m';
      if(preset.write1h!=null&&!['5m','1h'].includes(select.value)) select.value='5m';
      body.querySelector('[name=write]').value=String(select.value==='12h'&&preset.write12h!=null?preset.write12h:select.value==='1h'&&preset.write1h!=null?preset.write1h:preset.write);
    };
    body.querySelector('[name=preset]').addEventListener('change',syncCacheTtlVisibility);
    body.querySelector('[name=cacheTtl]').addEventListener('change',()=>{
      if(selectedPreset()?.write1h!=null||selectedPreset()?.write12h!=null) syncPresetWrite();
    });
    syncCacheTtlVisibility();
    body.querySelector('[data-act=load-preset]').addEventListener('click',()=>{
      const preset=effectivePreset(selectedPreset(),g.messageTimestamp??Date.now());
      if(!preset) return;
      for(const field of ['input','read','output']) body.querySelector(\`[name=\${field}]\`).value=String(preset[field]);
      syncPresetWrite();
      body.querySelector('[name=currency]').value=String(preset.currency||'USD').toUpperCase();
      body.querySelector('[name=adjustment]').value=preset.adjustment;
      autoPreset=selectedPreset();
    });
    body.querySelector('[data-act=save]').addEventListener('click',()=>saveProfile(g,autoPreset));
    body.querySelector('[data-act=fx]')?.addEventListener('click',async()=>{ body.querySelector('[data-act=fx]').textContent='갱신 중…'; await updateFx(currency,true); });
    body.querySelector('details')?.addEventListener('toggle',()=>requestAnimationFrame(placePanel));
  }
  function renderHelp(){
    setPanelView('help');
    body.innerHTML=\`<div class="tr-help"><h3>간단 설정</h3><ol><li>모델 가격표에서 <b>100만 토큰당 가격 (1M)</b>을 입력합니다.</li><li>가격표에 없는 항목은 <b>0</b>으로 둡니다.</li><li>아래에서 차감 방식을 고르고 저장합니다.</li></ol><h4>메시지별 영수증</h4><ul><li>AI 메시지 아래의 영수증 아이콘을 누르면 해당 메시지 한 건의 예상 비용을 확인합니다.</li><li><b>저장된 사용량:</b> 영수증 클릭 시 조회, 15초 캐시 재사용</li><li><b>RP 화면 정보:</b> 저장된 사용량이 없을 때 화면 표시값 사용</li><li><b>Peek Prompt:</b> 메시지의 전체 프롬프트 1회 조회 (데이터 사용)</li><li>조회 방식은 톱니바퀴 버튼에서 선택합니다.</li></ul><h4>뭘 고르나요?</h4><ul><li><b>캐시 읽기가 0:</b> 그대로 과금</li><li><b>Claude 공식 API:</b> 그대로 과금</li><li><b>OpenAI·DeepSeek 공식 API:</b> cache read 차감</li><li><b>Gemini·GLM 공식 API:</b> cache read 차감</li><li><b>OpenRouter:</b> 우선 그대로 과금</li></ul><div class="tr-help-note">OpenRouter는 <b>OpenRouter 가격표</b>를 사용하세요.</div><div class="tr-help-note">기존 Gemini·GLM 저장 프로필은 자동 변경하지 않습니다. 공식 API 사용 시 해당 모델 프리셋의 <b>값 불러오기</b> 후 <b>저장·재계산</b>을 누르거나, 차감 방식만 <b>cache read를 input에서 차감</b>으로 변경해 저장하세요.</div><div class="tr-muted" style="margin-top:10px">표시 금액은 입력한 토큰 단가를 기준으로 계산한 예상액입니다.</div></div>\`;
    requestAnimationFrame(placePanel);
  }
  function renderSettings(){
    setPanelView('settings');
    const sources={...defaults.sources,...(cfg.sources||{})};
    body.innerHTML=\`<h3 class="tr-settings-title">조회 방식</h3>
      <label class="tr-toggle"><input type="checkbox" name="metadata" \${sources.metadata?'checked':''}><span><b>저장된 사용량 우선</b><small>클릭 시 메시지 API 조회 · 15초 채팅별 캐시</small></span></label>
      <label class="tr-toggle"><input type="checkbox" name="rpScreen" \${sources.rpScreen?'checked':''}><span><b>RP 화면 정보</b><small>저장된 사용량이 없을 때 화면 표시값 사용</small></span></label>
      <label class="tr-toggle"><input type="checkbox" name="rpPeekFallback" \${sources.rpPeekFallback?'checked':''}><span><b>RP Peek Prompt 보완</b><small>메시지의 전체 프롬프트 1회 조회 (데이터 사용)</small></span></label>
      <label class="tr-toggle"><input type="checkbox" name="conversationPeek" \${sources.conversationPeek?'checked':''}><span><b>대화모드 Peek Prompt</b><small>메시지의 전체 프롬프트 1회 조회 (데이터 사용)</small></span></label>
      <div class="tr-settings-actions"><button type="button" data-act="save-sources">저장</button><button type="button" data-act="fx">USD·CNY 환율 갱신</button></div>
      <div class="tr-muted" style="margin-top:8px">USD 환율: \${num(fxFor('USD')?.rate)?\`USD 1 = ₩\${num(fxFor('USD')?.rate).toLocaleString('ko-KR')} · \${esc(fxTime('USD'))}\`:'저장된 환율 없음'}<br>CNY 환율: \${num(fxFor('CNY')?.rate)?\`CNY 1 = ₩\${num(fxFor('CNY')?.rate).toLocaleString('ko-KR')} · \${esc(fxTime('CNY'))}\`:'저장된 환율 없음'}</div>\`;
    body.querySelector('[data-act=save-sources]').addEventListener('click',async()=>{
      cfg.sources={metadata:body.querySelector('[name=metadata]').checked,rpScreen:body.querySelector('[name=rpScreen]').checked,rpPeekFallback:body.querySelector('[name=rpPeekFallback]').checked,conversationPeek:body.querySelector('[name=conversationPeek]').checked};
      await storage.patch({config:cfg});
      body.querySelector('[data-act=save-sources]').textContent='저장됨';
    });
    body.querySelector('[data-act=fx]')?.addEventListener('click',async()=>{
      body.querySelector('[data-act=fx]').textContent='갱신 중…';
      await updateAllFx(true);
    });
    requestAnimationFrame(placePanel);
  }
  function placePanel(){
    if(root.hidden||!anchorButton?.isConnected||innerWidth<=520) return;
    const rect=anchorButton.getBoundingClientRect(), panelWidth=Math.min(360,innerWidth-24);
    root.style.right='auto'; root.style.bottom='auto';
    root.style.left=\`\${Math.min(Math.max(12,rect.left-panelWidth/2+rect.width/2),Math.max(12,innerWidth-panelWidth-12))}px\`;
    const below=rect.bottom+8;
    if(below+root.offsetHeight<=innerHeight-12) root.style.top=\`\${below}px\`;
    else root.style.top=\`\${Math.max(12,rect.top-root.offsetHeight-8)}px\`;
  }
  function closePanel(){
    receiptContext?.button.removeAttribute('aria-busy');
    receiptContext=null;
    activeRequest?.abort(); activeRequest=null;
    root.hidden=true; setPanelView('receipt'); lastReceipt=null; anchorButton=null;
    for(const button of document.querySelectorAll(\`.\${MESSAGE_BUTTON}[aria-expanded="true"]\`)) button.setAttribute('aria-expanded','false');
  }
  function showError(message,detail=''){
    setPanelView('receipt');
    body.innerHTML=\`<div class="tr-error"><b>\${esc(message)}</b></div>\${detail?\`<div class="tr-muted" style="margin-top:7px">\${esc(detail)}</div>\`:''}\`;
    requestAnimationFrame(placePanel);
  }
  async function usageFromPeek(messageId,chatId){
    if(!chatId) throw new Error('현재 채팅 ID를 찾지 못했습니다. 채팅을 다시 선택해 주세요.');
    activeRequest?.abort();
    const request=new AbortController();
    activeRequest=request;
    try{
      const data=await apiFetch(\`/chats/\${encodeURIComponent(chatId)}/peek-prompt\`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messageId}),signal:request.signal});
      if(!data?.generationInfo) throw new Error('이 메시지에는 저장된 generationInfo가 없습니다.');
      return normalizeUsage(data.generationInfo);
    }finally{
      if(activeRequest===request) activeRequest=null;
    }
  }
  async function openReceipt(messageElement,button){
    const samePending=receiptContext&&receiptContext.messageElement===messageElement&&receiptContext.chatId===currentChatId()&&receiptContext.messageId===messageElement.getAttribute('data-message-id')&&receiptContext.revision===messageRevision(messageElement);
    receiptContext?.button.removeAttribute('aria-busy');
    if(!samePending){activeRequest?.abort(); activeRequest=null;}
    for(const other of document.querySelectorAll(\`.\${MESSAGE_BUTTON}[aria-expanded="true"]\`)) other.setAttribute('aria-expanded','false');
    anchorButton=button; button.setAttribute('aria-expanded','true');
    root.hidden=false; setPanelView('receipt'); lastReceipt=null;
    body.innerHTML='<div class="tr-muted">토큰 사용량을 읽는 중…</div>';
    requestAnimationFrame(placePanel);
    const messageId=messageElement.getAttribute('data-message-id');
    const context={chatId:currentChatId(),messageId,messageElement,button,revision:messageRevision(messageElement)};
    receiptContext=context;
    const isConversation=Boolean(messageElement.closest('[data-component="ChatArea.Conversation"]'));
    const sources={...defaults.sources,...(cfg.sources||{})};
    try{
      if(!context.chatId) throw new Error('현재 채팅 ID를 찾지 못했습니다. 채팅을 다시 선택해 주세요.');
      if(messageElement.getAttribute('aria-busy')==='true') throw new Error('응답 생성이 끝난 후 조회해 주세요.');
      if(sources.metadata||(!isConversation&&sources.rpScreen)||(isConversation?sources.conversationPeek:sources.rpPeekFallback)) await marinara.receipt.prepare(messageElement);
      const screen=!isConversation?marinara.receipt.screenUsage(messageElement):null;
      let usage=null, source='', meta=null, cache=null;
      if(sources.metadata||(!isConversation&&sources.rpScreen&&screen)||(isConversation?sources.conversationPeek:sources.rpPeekFallback)){
        cache=await loadChatMessageMetadata(context.chatId);
        if(!receiptContextIsCurrent(context)) return;
        applyCachedMetadataToDom(cache);
        meta=metadataFor(cache,context,screen);
      }
      if(sources.metadata&&meta){usage=normalizeUsage(meta.generation);if(usage)source='metadata';}
      if(!usage&&!isConversation&&sources.rpScreen&&screen){usage=screen;source='screen';}
      const allowPeek=isConversation?sources.conversationPeek:sources.rpPeekFallback;
      // At most one optional Peek per message per metadata cache window, including failures.
      // A known changed response is not allowed to reuse an old Peek result.
      if(!usage&&allowPeek&&cache&&!cache.invalidated.has(messageId)&&(meta||!cache.byId.has(messageId))){
        const key=messageId+'::'+context.revision;
        let peek=cache.peeks.get(messageId);
        if(!peek){
          const promise=usageFromPeek(messageId,context.chatId).catch(()=>null);
          peek={key,promise};cache.peeks.set(messageId,peek);
        }
        if(peek.key===key){
          button.setAttribute('aria-busy','true');
          try{usage=await peek.promise;if(usage)source='peek';}
          finally{if(receiptContext===context)button.removeAttribute('aria-busy');}
        }
      }
      if(!receiptContextIsCurrent(context)) return;
      if(!usage){
        showError('현재 응답의 저장된 사용량을 확인하지 못했습니다.','재생성·Swipe 변경 후에는 캐시가 갱신된 뒤 다시 확인해 주세요.');
        return;
      }
      if(meta?.activeSwipeIndex>0) usage.alternateSwipe=true;
      if(meta?.timestamp!=null){
        usage.messageTimestamp=meta.timestamp;
        usage.messageTimestampSource='message-createdAt';
      }else{
        usage.messageTimestamp=Date.now();
        usage.messageTimestampSource='current-time-estimate';
      }
      lastReceipt={message:{id:messageId},usage,source};
      render(lastReceipt.message,usage,source);
      requestAnimationFrame(placePanel);
    }catch(error){
      if(error?.name==='AbortError'||!receiptContextIsCurrent(context)) return;
      showError('영수증 정보를 불러오지 못했습니다.',error?.message||String(error));
    }
  }
  const RECEIPT_LABEL='이 메시지의 토큰 영수증';
  const RECEIPT_ICON='<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-receipt-text" aria-hidden="true"><path d="M4 2v20l2-2 2 2 2-2 2 2 2-2 2 2 2-2 2 2V2l-2 2-2-2-2 2-2-2-2 2-2-2-2 2Z"/><path d="M16 8h-6"/><path d="M16 12h-6"/><path d="M13 16h-3"/></svg>';
  function decorateMessage(messageElement){
    if(!(messageElement instanceof Element)||messageElement.getAttribute('data-message-role')!=='assistant') return;
    const actions=messageElement.querySelector('.mari-message-actions');
    if(!actions||actions.querySelector(\`.\${MESSAGE_BUTTON}\`)) return;
    const button=document.createElement('button');
    const referenceButton=[...actions.children].find(element=>element instanceof HTMLButtonElement);
    const fallbackClass='inline-flex h-[1.7em] w-[1.7em] shrink-0 items-center justify-center rounded-md p-0 text-[0.8125rem] leading-none transition-all active:scale-90 text-foreground/40 hover:bg-foreground/10 hover:text-foreground/70';
    button.type='button'; button.className=\`\${MESSAGE_BUTTON} \${referenceButton?.className||fallbackClass}\`; button.innerHTML=RECEIPT_ICON;
    button.title=RECEIPT_LABEL; button.setAttribute('aria-label',RECEIPT_LABEL); button.setAttribute('aria-expanded','false'); button.setAttribute('aria-controls',ROOT);
    button.tabIndex=actions.getAttribute('aria-hidden')==='true'?-1:0;
    button.addEventListener('click',event=>{
      event.preventDefault(); event.stopPropagation();
      if(!root.hidden&&anchorButton===button){closePanel();return}
      void openReceipt(messageElement,button);
    });
    actions.insertBefore(button,actions.lastElementChild||null);
  }
  function decorateWithin(node){
    if(!(node instanceof Element)) return;
    if(node.matches('[data-message-id]')) decorateMessage(node);
    const owner=node.matches('.mari-message-actions')?node.closest('[data-message-id]'):null;
    if(owner) decorateMessage(owner);
    for(const message of node.querySelectorAll('[data-message-id]')) decorateMessage(message);
  }
  const observer=new MutationObserver(records=>{
    if(receiptContext&&!receiptContextIsCurrent(receiptContext)) closePanel();
    for(const record of records){
      if(record.type==='attributes'&&record.attributeName==='aria-busy'&&record.target instanceof Element){
        const id=record.target.getAttribute('data-message-id');
        const cache=chatMessageCaches.get(currentChatId());
        if(id&&cache) cache.invalidated.add(id);
      }
      if(record.type==='attributes'&&record.attributeName==='aria-hidden'&&record.target instanceof Element){
        const button=record.target.querySelector(\`.\${MESSAGE_BUTTON}\`);
        if(button) button.tabIndex=record.target.getAttribute('aria-hidden')==='true'?-1:0;
      }
      for(const node of record.addedNodes) decorateWithin(node);
    }
    applyCachedMetadataToDom(chatMessageCaches.get(currentChatId()));
  });
  observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-hidden','aria-busy','class','data-chat-id','data-message-id']});
  marinara.onCleanup(()=>{observer.disconnect();activeRequest?.abort();receiptContext=null;chatMessageCaches.clear();document.querySelectorAll(\`.\${MESSAGE_BUTTON}\`).forEach(button=>button.remove())});
  on(root.querySelector('[data-act=close]'),'click',closePanel);
  on(root.querySelector('[data-act=help]'),'click',()=>{
    if(panelView==='help') renderReceiptOrIdle();
    else renderHelp();
  });
  on(root.querySelector('[data-act=settings]'),'click',()=>{
    if(panelView==='settings') renderReceiptOrIdle();
    else renderSettings();
  });
  on(document,'keydown',event=>{if(!root.hidden&&event.key==='Escape')closePanel()});
  on(document,'pointerdown',event=>{if(!root.hidden&&event.target instanceof Node&&!root.contains(event.target)&&!event.target.closest?.(\`.\${MESSAGE_BUTTON}\`))closePanel()},true);
  on(window,'resize',placePanel);
  storage.get().then(saved=>{
    const state=saved?.value&&typeof saved.value==='object'?saved.value:saved;
    const savedConfig=state?.config||{};
    cfg={...defaults,...savedConfig,sources:{...defaults.sources,...(savedConfig.sources||{})}};
    marinara.receipt.pricing?.({compute,profileFor,currentPreset,effectivePreset,profileCurrency,money,won,supportsFx,
      profiles:()=>Object.entries(cfg.profiles||{}).map(([key,p])=>({key,currency:profileCurrency(p)}))});
    updateAllFx(false).catch(()=>{});
  }).catch(()=>{});
  decorateWithin(document.body);
})(marinara);
`;

// src/entries.js
var ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 7h6M9 11h6M9 15h3"/></svg>';
function addEntries(ctx, panel, refresh) {
  const handles = [], offs = [];
  let tab, stopped = false;
  const open = () => {
    if (stopped)
      return;
    try {
      tab?.activate?.();
      refresh();
    } catch {}
  };
  try {
    if (typeof ctx.ui?.registerDrawerTab === "function") {
      tab = ctx.ui.registerDrawerTab({
        id: "token-receipt",
        title: "토큰 영수증",
        shortName: "영수증",
        headerTitle: "토큰 영수증",
        description: "확장 호출 사용량과 턴당 가격",
        keywords: ["토큰", "영수증", "확장 호출", "턴당 가격", "token", "receipt", "usage", "cost", "price"],
        iconSvg: ICON
      });
      handles.push(tab);
      tab.root.replaceChildren(panel);
      if (typeof tab.onActivate === "function")
        offs.push(tab.onActivate(() => {
          if (!stopped)
            refresh();
        }));
    }
  } catch {}
  try {
    if (typeof tab?.activate === "function" && typeof ctx.ui?.registerInputBarAction === "function") {
      const action = ctx.ui.registerInputBarAction({ id: "token-receipt-open", label: "토큰 영수증", iconSvg: ICON });
      handles.push(action);
      if (typeof action.onClick === "function")
        offs.push(action.onClick(open));
    }
  } catch {}
  return {
    open,
    dispose() {
      if (stopped)
        return;
      stopped = true;
      for (const off of offs) {
        try {
          off?.();
        } catch {}
      }
      for (const handle of handles.reverse()) {
        try {
          handle?.destroy?.();
        } catch {}
      }
    }
  };
}

// src/storage.js
var sequence = 0;
function uid(cryptoObject = globalThis.crypto) {
  if (typeof cryptoObject?.randomUUID === "function")
    return cryptoObject.randomUUID();
  if (typeof cryptoObject?.getRandomValues === "function")
    return Array.from(cryptoObject.getRandomValues(new Uint32Array(4)), (x) => x.toString(16)).join("-");
  return `${Date.now().toString(36)}-${++sequence}-${Math.random().toString(36).slice(2)}`;
}
function storageLink(ctx, timeout = 15000, kind = "token-receipt-settings") {
  const prefix = uid();
  const pending = new Map;
  let stopped = false;
  const off = ctx.onBackendMessage((frame) => {
    if (frame?.type !== kind)
      return;
    const request = pending.get(frame.requestId);
    if (!request)
      return;
    pending.delete(frame.requestId);
    clearTimeout(request.timer);
    if (frame.ok)
      request.resolve(frame.data);
    else
      request.reject(new Error(frame.error || "설정 저장 실패"));
  });
  const call = (action, value) => new Promise((resolve, reject) => {
    if (stopped) {
      reject(new Error("Extension stopped"));
      return;
    }
    const requestId = `${prefix}:${++sequence}`;
    const timer = setTimeout(() => {
      pending.delete(requestId);
      reject(new Error("영수증 설정 서버 응답 시간 초과"));
    }, timeout);
    pending.set(requestId, { resolve, reject, timer });
    try {
      ctx.sendToBackend({ type: kind, requestId, action, value });
    } catch (error) {
      clearTimeout(timer);
      pending.delete(requestId);
      reject(error);
    }
  });
  return {
    call,
    get: () => call("get"),
    patch: (value) => call("patch", value),
    dispose() {
      stopped = true;
      off();
      for (const p of pending.values()) {
        clearTimeout(p.timer);
        p.reject(new Error("Extension stopped"));
      }
      pending.clear();
    }
  };
}

// src/turn-price.js
var modelKey = (g) => `${g.transportProvider || g.provider}::${g.model}`;
function turnSetting(value = {}) {
  const price = value.price === "" || value.price == null ? null : Number(value.price);
  if (price !== null && (!Number.isFinite(price) || price < 0))
    throw new Error("턴당 가격은 0 이상의 숫자여야 합니다.");
  return { price, only: value.only === true };
}
function withTurn(tokenCost, setting) {
  const { price, only } = turnSetting(setting);
  const enabled = price !== null;
  return {
    tokenCost,
    turnCost: enabled ? price : 0,
    enabled,
    only: enabled && only,
    total: tokenCost === null && !(enabled && only) ? null : (enabled && only ? 0 : tokenCost) + (enabled ? price : 0)
  };
}

// src/usage.js
var record = (value) => {
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return {};
    }
  }
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
};
var count = (value) => typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : undefined;
var first = (...values) => values.map(count).find((value) => value !== undefined);
function vertexRoute(input) {
  let model = String(input || "").trim().replace(/^\/+|\/+$/g, "");
  let publisher;
  const resource = model.match(/(?:^|\/)publishers\/([^/]+)\/models\/(.+)$/i);
  if (resource) {
    publisher = resource[1].toLowerCase();
    model = resource[2];
  } else {
    model = model.replace(/^models\//i, "");
    if (model.includes("/")) {
      const at = model.indexOf("/");
      publisher = model.slice(0, at).toLowerCase();
      model = model.slice(at + 1);
    }
  }
  if (!publisher) {
    if (/^claude(?:-|$)/i.test(model))
      publisher = "anthropic";
    else if (/^(?:mistral|codestral|jamba|grok|llama|deepseek|qwen|kimi|minimax|glm|gpt-oss)(?:-|$)/i.test(model))
      publisher = "partner";
    else if (/^gemma.*-maas(?:$|[-.:@])/i.test(model))
      publisher = "google";
  }
  const protocol = publisher === "anthropic" ? "anthropic" : !publisher || publisher === "google" && !/-maas(?:$|[-.:@])/i.test(model) ? "gemini" : "openai";
  return { protocol, model };
}
function activeExtra(message) {
  const extra = record(message?.extra);
  const swipe = Number.isInteger(message?.swipe_id) && message.swipe_id >= 0 ? message.swipe_id : 0;
  const field = (name) => Array.isArray(extra[`${name}BySwipe`]) ? record(extra[`${name}BySwipe`][swipe]) : record(extra[name]);
  return { usage: field("usage"), metrics: field("generationMetrics"), swipe };
}
function mapUsage(message) {
  const { usage: u, metrics, swipe } = activeExtra(message);
  const raw = record(u.provider_raw);
  const transport = String(metrics.provider || "").toLowerCase();
  const originalModel = String(metrics.model || "");
  if (!originalModel || count(u.prompt_tokens) === undefined || count(u.completion_tokens) === undefined)
    return null;
  const vertex = transport === "google_vertex" ? vertexRoute(originalModel) : null;
  const native = transport === "google" || vertex?.protocol === "gemini";
  const anthropic = transport === "anthropic" || vertex?.protocol === "anthropic";
  const read = native ? 0 : first(raw.prompt_tokens_details?.cached_tokens, raw.input_tokens_details?.cached_tokens, raw.cache_read_input_tokens, raw.prompt_cache_hit_tokens, raw.cachedContentTokenCount) ?? 0;
  const write = native ? 0 : first(raw.cache_creation_input_tokens, raw.cache_write_tokens, raw.prompt_tokens_details?.cache_write_tokens, raw.input_tokens_details?.cache_write_tokens) ?? 0;
  const prompt = anthropic ? first(raw.input_tokens) ?? Math.max(0, u.prompt_tokens - read - write) : u.prompt_tokens;
  const reasoning = native ? Math.max(0, (count(u.total_tokens) ?? u.prompt_tokens + u.completion_tokens) - u.prompt_tokens - u.completion_tokens) : first(raw.completion_tokens_details?.reasoning_tokens, raw.output_tokens_details?.reasoning_tokens, raw.reasoning_tokens);
  const notes = [];
  if (native) {
    notes.push("Gemini 직접 연결: 캐시 토큰 미확인 · 캐시 읽기 차감 없이 계산");
    if (reasoning > 0)
      notes.push(`추론 ${reasoning.toLocaleString("ko-KR")} tok 추정 (전체 − 입력 − 출력)`);
    else
      notes.push("추론 토큰: 양의 차이를 확인하지 못해 추가 합산하지 않음");
  }
  if (vertex)
    notes.push(`Vertex ${vertex.protocol} 연결 · 원본 모델 ${originalModel}`);
  return {
    provider: native ? "google" : anthropic ? "anthropic" : transport || "unknown",
    model: vertex ? vertex.model : originalModel,
    tokensPrompt: prompt,
    tokensCompletion: u.completion_tokens,
    tokensCachedPrompt: read,
    tokensCacheWritePrompt: write,
    ...reasoning !== undefined ? { tokensReasoning: reasoning } : {},
    ...count(metrics.tokensLastRequestInput) !== undefined ? { tokensLastRequestInput: metrics.tokensLastRequestInput } : {},
    ...count(metrics.requestCount) !== undefined ? { requestCount: metrics.requestCount } : {},
    ...typeof metrics.serviceTier === "string" ? { serviceTier: metrics.serviceTier } : {},
    geminiDirectApi: native,
    transportProvider: transport,
    notes,
    swipe
  };
}
function createdAt(message) {
  const swipe = Number.isInteger(message?.swipe_id) ? message.swipe_id : 0;
  const date = message?.swipe_dates?.[swipe] ?? message?.send_date ?? message?.created_at;
  if (typeof date !== "number" || !Number.isFinite(date) || date <= 0)
    return null;
  return new Date(date < 1000000000000 ? date * 1000 : date).toISOString();
}
function revision(message) {
  return JSON.stringify([message?.id, message?.swipe_id, activeExtra(message), createdAt(message)]);
}

// src/extension-usage.js
var REPORT_BYTES = 16 * 1024;
function reportUsage(r) {
  const u = r.usage;
  const g = mapUsage({ extra: { generationMetrics: { model: r.model, provider: r.provider }, usage: {
    prompt_tokens: u.prompt,
    completion_tokens: u.completion,
    total_tokens: u.total,
    provider_raw: {
      ...r.providerRaw,
      ...u.cacheRead !== undefined ? { cache_read_input_tokens: u.cacheRead } : {},
      ...u.cacheWrite !== undefined ? { cache_creation_input_tokens: u.cacheWrite } : {}
    }
  } } });
  if (!g.geminiDirectApi) {
    if (u.cacheRead !== undefined)
      g.tokensCachedPrompt = u.cacheRead;
    if (u.cacheWrite !== undefined)
      g.tokensCacheWritePrompt = u.cacheWrite;
    if (g.provider === "anthropic")
      g.tokensPrompt = Math.max(0, u.prompt - g.tokensCachedPrompt - g.tokensCacheWritePrompt);
  }
  if (u.reasoning !== undefined)
    g.tokensReasoning = u.reasoning;
  if (u.cacheUnknown === true) {
    g.tokensCachedPrompt = 0;
    g.tokensCacheWritePrompt = 0;
  }
  return { ...g, cacheUnknown: g.geminiDirectApi || u.cacheUnknown === true, messageTimestamp: Date.parse(r.at) };
}

// src/hub-pricing.js
function quoteReport(report, engine, turns = {}) {
  const g = reportUsage(report), key = modelKey(g);
  const profile = engine.profileFor(g);
  const basis = profile.priceSource === "none" ? "단가 미확인" : profile.priceSource === "preset" ? `공식 Standard 프리셋 · 보고 시각 기준${profile.referencePricing ? " · 참고 예상액" : ""}` : "저장 단가";
  const cost = engine.compute(g, profile), currency = engine.profileCurrency(profile);
  return { ...withTurn(profile.priceSource === "none" ? null : cost.total, turns[key]), currency, g, key, basis, cost, profile };
}
function aggregateReports(reports, engine, turns, { chatId, from = -Infinity, to = Infinity } = {}) {
  const groups = new Map;
  for (const r of reports) {
    const at = Date.parse(r.at);
    if (chatId !== undefined && r.chatId !== chatId || at < from || at > to)
      continue;
    const q = quoteReport(r, engine, turns);
    const key = JSON.stringify([r.extensionId, r.feature, q.currency]);
    const group = groups.get(key) || {
      extensionId: r.extensionId,
      feature: r.feature,
      currency: q.currency,
      calls: 0,
      prompt: 0,
      completion: 0,
      total: 0,
      cost: 0,
      unknownCalls: 0,
      turnCost: 0,
      cacheUnknown: false
    };
    group.calls++;
    group.prompt += r.usage.prompt;
    group.completion += r.usage.completion;
    group.total += r.usage.total;
    if (q.total === null)
      group.unknownCalls++;
    else
      group.cost += q.total;
    group.turnCost += q.turnCost;
    group.cacheUnknown ||= q.g.cacheUnknown;
    groups.set(key, group);
  }
  return [...groups.values()];
}

// src/hub-ui.js
function mountHub(ctx, win, currentChat, recentUsage = () => null) {
  const doc = win.document, link = storageLink(ctx, 15000, "token-receipt-hub");
  let data, engine, current, stopped = false, busy = false, loadVersion = 0, failure = "", failureKey = null;
  const style = doc.createElement("style");
  style.textContent = `.lv-receipt-extras{font:12px/1.5 system-ui;color:var(--lumiverse-text,#eee);box-sizing:border-box}
.lv-receipt-extras[hidden],.lv-receipt-extras [hidden]{display:none!important}
.lv-usage-panel{position:static;width:100%;min-width:0;max-width:100%;padding:12px;overflow-wrap:anywhere}
.lv-usage-panel table{table-layout:fixed}
.lv-usage-panel[hidden]{display:none}.lv-usage-panel h3{margin:0 0 8px}.lv-usage-panel label{display:block;margin:6px 0}.lv-usage-panel input,.lv-usage-panel select,.lv-usage-panel textarea{color:inherit;background:var(--lumiverse-fill,#333);border:1px solid var(--lumiverse-border,#777)}
.lv-usage-panel input:not([type=checkbox]),.lv-usage-panel select,.lv-usage-panel textarea{box-sizing:border-box;width:100%;padding:5px;border-radius:4px}.lv-usage-panel button{cursor:pointer;color:inherit;background:var(--lumiverse-fill,#333);border:1px solid var(--lumiverse-border,#777);border-radius:5px;padding:5px}.lv-usage-panel button:hover{background:var(--lumiverse-fill-hover,#333);border-color:var(--lumiverse-border-hover,#777)}
.lv-usage-panel input::placeholder,.lv-usage-panel textarea::placeholder{color:var(--lumiverse-text-dim,#777)}
.lv-usage-panel table{width:100%;border-collapse:collapse}.lv-usage-panel td,.lv-usage-panel th{border-bottom:1px solid var(--lumiverse-border,#7775);text-align:left;padding:5px;overflow-wrap:anywhere}.lv-usage-panel small,.lv-usage-panel .lv-basis-empty{display:block;color:var(--lumiverse-text-muted,#eee)}
.lv-turn-line,.lv-receipt-note{position:static;overflow-wrap:anywhere;font:11px/1.4 system-ui;margin-top:5px}
#mari-token-receipt[id] .lv-turn-line button{border:0;padding:0 0 0 6px;text-decoration:underline;background:transparent;color:inherit;font:inherit;cursor:pointer}
.lv-receipt-note{color:var(--lumiverse-text-muted,#f5b84b)}.lv-receipt-error,.lv-usage-panel [data-hub="turn-error"]{display:block;color:var(--lumiverse-danger,#ff6b9d);font:11px/1.4 system-ui;overflow-wrap:anywhere}
`;
  const panel = doc.createElement("section");
  panel.id = "lv-usage-panel";
  panel.className = "lv-receipt-extras lv-usage-panel";
  panel.hidden = false;
  panel.setAttribute("aria-label", "확장 호출 및 턴당 가격");
  panel.innerHTML = `<h3>확장 호출</h3><button data-hub="refresh">새로고침</button>
    <p data-hub="status" role="status"></p><small>허용된 확장이 보고한 사용량의 예상액입니다. 보존된 기록만 집계합니다.</small>
    <label>채팅 범위<select data-hub="scope"><option value="chat">현재 채팅</option><option value="all">전체 채팅 (미지정 포함)</option></select></label>
    <label>시작일<input data-hub="from" type="date"></label><label>종료일<input data-hub="to" type="date"></label>
    <div data-hub="summary"></div><div data-hub="rows"></div><details><summary>모델별 산정 근거</summary><div data-hub="basis"></div></details>
    <h3>턴당 가격</h3><small>원작 단가 설정에서 저장한 통화를 따릅니다. 저장 단가가 없으면 보고 시각의 공식 Standard 프리셋을 사용하며, 모델 단가가 없으면 미확인으로 표시합니다.</small>
    <label>모델<select data-hub="model"></select></label><p data-hub="currency"></p>
    <label>턴당 가격<input data-hub="price" type="number" min="0" step="any" placeholder="비워 두면 끔"></label>
    <label><input data-hub="only" type="checkbox"> 토큰 요금 대신 턴당만</label><button data-hub="save-turn">턴당 가격 저장</button><p data-hub="turn-error" role="alert" tabindex="-1" hidden></p>
    <details><summary>수신·보존 설정</summary>
      <label>허용 확장 식별자 (쉼표 또는 줄바꿈)<textarea data-hub="allowlist" rows="4" readonly></textarea></label>
      <small>이 허용 목록은 모든 사용자에게 적용되는 공유 설정입니다. 호스트는 확장 ID만 보증하며, 사용자 귀속은 생산자가 보고한 userId를 신뢰합니다.</small>
      <small data-hub="shared-note">관리자만 바꿀 수 있습니다</small><button data-hub="save-allowlist" disabled>공유 허용 목록 저장</button>
      <label>사용자별 보존 개수<input data-hub="maxReports" type="number" min="1" step="1"></label>
      <label>보존 일수<input data-hub="days" type="number" min="1" step="1"></label>
      <small>보존 범위를 줄이면 오래된 보고가 삭제됩니다. 지출이나 호출 횟수를 제한하지 않습니다.</small>
      <button data-hub="save-retention">보존 설정 저장</button>
    </details>`;
  const turnLine = doc.createElement("div");
  turnLine.className = "lv-turn-line";
  const messageCost = doc.createElement("span"), edit = doc.createElement("button");
  edit.type = "button";
  edit.textContent = "턴당 가격 설정";
  turnLine.append(messageCost, edit);
  const note = doc.createElement("div");
  note.className = "lv-receipt-note";
  note.setAttribute("role", "note");
  const popupError = doc.createElement("span");
  popupError.className = "lv-receipt-error";
  popupError.setAttribute("role", "alert");
  doc.head.append(style);
  const el = (key) => panel.querySelector(`[data-hub="${key}"]`);
  const text = (tag, value) => {
    const node = doc.createElement(tag);
    node.textContent = value;
    return node;
  };
  const amount = (v, currency) => v === null ? "단가 미확인" : `${engine.money(v, currency)}${engine.supportsFx(currency) ? ` · ${engine.won(v, currency)}` : ""}`;
  function status(value) {
    el("status").textContent = value;
  }
  function sharedAccess() {
    const editable = data?.canEditShared === true;
    el("allowlist").readOnly = !editable;
    el("save-allowlist").disabled = busy || !editable;
    el("shared-note").hidden = editable;
  }
  function clearFailure() {
    failure = "";
    failureKey = null;
    popupError.remove();
    el("turn-error").hidden = true;
    el("turn-error").textContent = "";
  }
  function showFailure(message, key = current?.key) {
    failure = message;
    failureKey = key || null;
    status(message);
    sync();
    el("turn-error").textContent = message;
    el("turn-error").hidden = false;
    if (panel.isConnected) {
      try {
        el("turn-error").scrollIntoView?.({ block: "nearest" });
      } catch {}
    }
  }
  function options() {
    const selected = el("model").value;
    const models = new Map;
    const recent = recentUsage();
    if (recent) {
      const key = modelKey(recent);
      const profile = engine.profileFor(recent);
      models.set(key, { label: key, currency: engine.profileCurrency(profile) });
    }
    for (const profile of engine.profiles())
      if (!models.has(profile.key)) {
        models.set(profile.key, { label: profile.key, currency: profile.currency });
      }
    if (current)
      models.set(current.key, { label: current.key, currency: current.currency });
    for (const report of data?.reports || []) {
      const q = quoteReport(report, engine, data.turns);
      models.set(q.key, { label: q.key, currency: q.currency });
    }
    for (const key of Object.keys(data?.turns || {}))
      if (!models.has(key)) {
        const [provider, ...model] = key.split("::");
        const profile = engine.profileFor({ provider, model: model.join("::") });
        models.set(key, { label: key, currency: engine.profileCurrency(profile) });
      }
    el("model").replaceChildren(...[...models].map(([key, value]) => {
      const o = text("option", value.label);
      o.value = key;
      o.dataset.currency = value.currency;
      return o;
    }));
    if (models.has(selected))
      el("model").value = selected;
    fillTurn();
  }
  function fillTurn() {
    const setting = data?.turns?.[el("model").value];
    el("price").value = setting?.price == null ? "" : String(setting.price);
    el("only").checked = setting?.only === true;
    el("currency").textContent = `통화: ${el("model").selectedOptions[0]?.dataset.currency || "모델을 먼저 선택해 주세요"}`;
    el("save-turn").disabled = !el("model").value || busy;
  }
  function render() {
    if (!engine || !data || stopped)
      return;
    const from = el("from").value ? new Date(`${el("from").value}T00:00:00`).getTime() : -Infinity;
    const to = el("to").value ? new Date(`${el("to").value}T23:59:59.999`).getTime() : Infinity;
    const groups = aggregateReports(data.reports, engine, data.turns, {
      chatId: el("scope").value === "chat" ? currentChat() || "" : undefined,
      from,
      to
    });
    const table = doc.createElement("table");
    const header = doc.createElement("tr");
    ["확장 / 기능", "호출 / 토큰", "예상액"].forEach((v) => header.append(text("th", v)));
    table.append(header);
    const totals = new Map;
    for (const group of groups) {
      const row = doc.createElement("tr");
      row.append(text("td", `${group.extensionId} / ${group.feature}`), text("td", `${group.calls}회 · ${group.total.toLocaleString()} tok (입력 ${group.prompt.toLocaleString()} / 출력 ${group.completion.toLocaleString()})${group.cacheUnknown ? " · 캐시 미확인" : ""}`), text("td", `${group.unknownCalls ? (group.unknownCalls === group.calls ? "단가 미확인" : `확인된 소계 ${amount(group.cost, group.currency)}`) + ` · 미확인 ${group.unknownCalls}회` : amount(group.cost, group.currency)} · 턴당 ${engine.money(group.turnCost, group.currency)}`));
      table.append(row);
      const sum = totals.get(group.currency) || { cost: 0, calls: 0, unknownCalls: 0 };
      sum.cost += group.cost;
      sum.calls += group.calls;
      sum.unknownCalls += group.unknownCalls;
      totals.set(group.currency, sum);
    }
    el("rows").replaceChildren(groups.length ? table : text("p", "선택한 범위에 보고된 확장 호출이 없습니다."));
    el("summary").replaceChildren(...[...totals].map(([currency, sum]) => text("p", sum.unknownCalls ? `${currency} · ${sum.unknownCalls === sum.calls ? "단가 미확인" : `확인된 소계: ${amount(sum.cost, currency)}`} · 미확인 ${sum.unknownCalls}회` : `범위 합계: ${amount(sum.cost, currency)}`)));
    const basis = new Map;
    for (const report of data.reports) {
      const q = quoteReport(report, engine, data.turns);
      basis.set(q.key, `${q.key}: ${q.basis} · ${q.currency}${q.g.cacheUnknown ? " · 캐시 미확인, 차감 없음" : ""}`);
    }
    el("basis").replaceChildren(...[...basis.values()].map((value) => text("p", value)));
    if (!basis.size) {
      const empty = text("p", "선택한 범위에 보고된 확장 호출이 없어 산정 근거가 없습니다. 단가는 메시지 영수증의 「이 모델 단가 설정」에서 저장한 값 → 공식 프리셋 순으로 적용됩니다.");
      empty.className = "lv-basis-empty";
      el("basis").append(empty);
    }
    options();
    sync();
  }
  async function request(action = "list", value) {
    const version = ++loadVersion;
    busy = true;
    panel.querySelectorAll("button").forEach((b) => {
      b.disabled = true;
    });
    try {
      const next = await link.call(action, value);
      if (stopped || version !== loadVersion)
        return;
      data = next;
      el("allowlist").value = next.allowlist.join(`
`);
      el("maxReports").value = String(next.retention.maxReports);
      el("days").value = String(next.retention.days);
      clearFailure();
      status(action === "list" ? "" : "저장되었습니다.");
      render();
    } catch {
      if (!stopped && version === loadVersion) {
        if (action === "allowlist" && data)
          data.canEditShared = false;
        showFailure(action === "turn" ? "턴당 가격을 저장하지 못했습니다. 다시 시도해 주세요." : "설정을 읽거나 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.", value?.key);
      }
    } finally {
      busy = false;
      if (!stopped) {
        panel.querySelectorAll("button").forEach((b) => {
          b.disabled = false;
        });
        fillTurn();
        sharedAccess();
      }
    }
  }
  edit.onclick = () => {
    doc.getElementById("mari-token-receipt")?.querySelector('[data-act="close"]')?.click();
    entries.open();
    if (current) {
      el("model").value = current.key;
      fillTurn();
    }
  };
  el("refresh").onclick = () => {
    if (!busy)
      request();
  };
  for (const name of ["scope", "from", "to"])
    el(name).onchange = render;
  el("model").onchange = fillTurn;
  el("save-turn").onclick = () => void request("turn", { key: el("model").value, price: el("price").value, only: el("only").checked });
  el("save-allowlist").onclick = () => void request("allowlist", el("allowlist").value.split(/[\s,]+/).filter(Boolean));
  el("save-retention").onclick = () => void request("retention", { maxReports: Number(el("maxReports").value), days: Number(el("days").value) });
  function sync() {
    if (stopped)
      return;
    const root = doc.getElementById("mari-token-receipt");
    const total = current?.body?.querySelector(".tr-total");
    if (!root || root.hidden || !total?.isConnected || !root.contains(total)) {
      turnLine.remove();
      note.remove();
      popupError.remove();
      return;
    }
    let after = total;
    const q = data && engine ? withTurn(current.total, data.turns[current.key]) : null;
    if (q?.enabled) {
      const value = `턴당 ${engine.money(q.turnCost, current.currency)}${q.only ? " · 토큰 요금 제외" : ""} · 적용 합계 ${amount(q.total, current.currency)}`;
      if (messageCost.textContent !== value)
        messageCost.textContent = value;
      if (total.nextElementSibling !== turnLine)
        total.after(turnLine);
      after = turnLine;
    } else
      turnLine.remove();
    const notes = current.notes?.join(" · ");
    if (notes) {
      if (note.textContent !== notes)
        note.textContent = notes;
      if (after.nextElementSibling !== note)
        after.after(note);
      after = note;
    } else
      note.remove();
    if (failure && (!failureKey || failureKey === current.key)) {
      if (popupError.textContent !== failure)
        popupError.textContent = failure;
      if (q?.enabled) {
        if (popupError.parentElement !== turnLine)
          turnLine.append(popupError);
      } else if (after.nextElementSibling !== popupError)
        after.after(popupError);
    } else
      popupError.remove();
  }
  const entries = addEntries(ctx, panel, () => {
    if (!busy && !stopped)
      request();
  });
  return {
    pricing(value) {
      engine = value;
      request();
    },
    rendered(g, cost, body) {
      current = { ...cost, key: modelKey(g), body, notes: g.notes };
      if (data && engine)
        render();
      else
        sync();
    },
    sync,
    showFailure,
    chatChanged() {
      current = null;
      clearFailure();
      render();
    },
    attachStatus(node) {
      panel.prepend(node);
    },
    dispose() {
      stopped = true;
      entries.dispose();
      link.dispose();
      panel.remove();
      turnLine.remove();
      note.remove();
      popupError.remove();
      style.remove();
    }
  };
}

// src/messages.js
var LIMIT = 50;
var TTL = 15000;
function messageSource(ctx, fetchImpl, now = Date.now) {
  const cache = new Map;
  const signatures = new Map;
  let revisionPending = false;
  let stopped = false;
  let epoch = 0;
  const controllers = new Set;
  const chat = () => ctx.getActiveChat().chatId || null;
  let lastChat = chat();
  function recent() {
    const current = chat();
    if (current !== lastChat) {
      cache.clear();
      signatures.clear();
      revisionPending = true;
      lastChat = current;
    }
    return (ctx.messages.getRecent(LIMIT) || []).filter((m) => m.chat_id === current).slice(-LIMIT);
  }
  function remember(message) {
    const key = `${message.chat_id}:${message.id}`;
    const stamp = revision(message);
    if (signatures.get(key) !== stamp) {
      signatures.set(key, stamp);
      revisionPending = true;
    }
    if (signatures.size > 100)
      signatures.delete(signatures.keys().next().value);
    return message;
  }
  async function page(chatId, query, signal) {
    if (stopped || chat() !== chatId)
      throw new DOMException("Aborted", "AbortError");
    const response = await fetchImpl(`/api/v1/chats/${encodeURIComponent(chatId)}/messages?${query}`, {
      credentials: "same-origin",
      cache: "no-store",
      signal,
      headers: { Accept: "application/json" }
    });
    if (!response.ok)
      throw new Error(`메시지 조회 실패 (${response.status})`);
    const result = await response.json();
    if (!Array.isArray(result.data) || result.data.length > LIMIT)
      throw new Error("Invalid bounded message response");
    if (stopped || chat() !== chatId)
      throw new DOMException("Aborted", "AbortError");
    return result;
  }
  async function locate(chatId, id, index, signal) {
    const tail = await page(chatId, `tail=true&limit=${LIMIT}`, signal);
    const found = tail.data.find((m) => m.id === id && m.chat_id === chatId);
    if (found)
      return found;
    if (!Number.isInteger(index) || index < 0)
      throw new Error("메시지 위치를 찾지 못했습니다. 해당 메시지를 다시 표시해 주세요.");
    let low = 0, high = Math.max(0, Number(tail.total) - tail.data.length - 1);
    for (let probes = 0;low <= high && probes < 24; probes++) {
      const offset = Math.floor((low + high) / 2);
      const result = await page(chatId, `limit=1&offset=${offset}`, signal);
      const m = result.data[0];
      if (!m)
        break;
      if (m.id === id && m.chat_id === chatId)
        return m;
      if (m.index_in_chat < index)
        low = offset + 1;
      else
        high = offset - 1;
    }
    throw new Error("메시지가 변경되었거나 삭제되었습니다. 다시 열어 주세요.");
  }
  async function read(chatId, id, index, signal) {
    const startedAt = epoch;
    if (!chatId || chatId !== chat() || stopped)
      throw new DOMException("Aborted", "AbortError");
    const live = recent().find((m) => m.id === id);
    if (live)
      return remember(live);
    const key = `${chatId}:${id}`;
    let entry = cache.get(key);
    if (!entry || !entry.pending && now() - entry.time >= TTL) {
      const controller = new AbortController;
      controllers.add(controller);
      const timer = setTimeout(() => controller.abort(), 15000);
      entry = { time: now(), pending: true };
      entry.promise = locate(chatId, id, index, controller.signal).then(remember).finally(() => {
        entry.time = now();
        entry.pending = false;
        clearTimeout(timer);
        controllers.delete(controller);
      });
      cache.set(key, entry);
      if (cache.size > 50)
        cache.delete(cache.keys().next().value);
    }
    const value = await entry.promise;
    if (signal?.aborted || chat() !== chatId || stopped || epoch !== startedAt)
      throw new DOMException("Aborted", "AbortError");
    return recent().find((m) => m.id === id) || value;
  }
  return {
    chat,
    recent,
    read,
    peekCached(id) {
      const m = recent().find((m) => m.id === id);
      return m ? remember(m) : null;
    },
    metadata(selected) {
      const rows = recent().filter((m) => m.id !== selected?.id).slice(-(LIMIT - 1));
      if (selected?.chat_id === chat())
        rows.push(selected);
      return rows.map((m) => ({ id: m.id, activeSwipeIndex: m.swipe_id ?? 0, createdAt: createdAt(m), extra: { generationInfo: mapUsage(m) } }));
    },
    consumeRevision() {
      const changed = revisionPending;
      revisionPending = false;
      return changed;
    },
    invalidate() {
      epoch++;
      cache.clear();
      signatures.clear();
      revisionPending = true;
    },
    dispose() {
      stopped = true;
      for (const c of controllers)
        c.abort();
      cache.clear();
      signatures.clear();
    }
  };
}

// src/runtime.js
var ROOT = "mari-token-receipt";
var MANIFEST_NAME = "Token Cost Receipt (Lumiverse)";
var CARDS = '[data-component="BubbleMessage"], [data-component="MinimalMessage"]';
function mount(ctx, original, win = window) {
  const doc = win.document;
  const storage = storageLink(ctx);
  const fetchBase = win.fetch.bind(win);
  const source = messageSource(ctx, fetchBase);
  const hub = mountHub(ctx, win, source.chat, () => {
    for (const message of source.recent().slice().reverse()) {
      if (message.is_user !== false || message.is_system === true)
        continue;
      const usage = mapUsage(message);
      if (usage)
        return usage;
    }
    return null;
  });
  const disposers = [() => hub.dispose()];
  const wrappers = new Map;
  const requests = new Set;
  const timers = new Set;
  let selectionVersion = 0;
  let stopped = false, started = false, selected = null, selectedElement = null, scheduled = false;
  let observer;
  let chatId = source.chat();
  const style = doc.createElement("style");
  style.textContent = `
.lv-receipt-bridge{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font:11px/1.4 system-ui;color:var(--lumiverse-text,#eee);min-width:0}
.lv-receipt-bridge .mari-message-actions{display:inline-flex;flex:none}
.lv-receipt-bridge button{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;padding:5px;border:0;border-radius:7px;background:transparent;color:inherit;cursor:pointer}
.lv-receipt-bridge button:hover{background:var(--lumiverse-fill-hover,#8882)}.lv-receipt-bridge button:focus-visible{outline:2px solid currentColor}
.lv-receipt-usage{overflow-wrap:anywhere}.lv-receipt-usage,.lv-receipt-time{color:var(--lumiverse-text-muted,#aaa)}
.lv-receipt-status{position:static;max-width:100%;padding:12px;background:var(--lumiverse-bg-elevated,#252525);color:var(--lumiverse-text,#fff);border:1px solid var(--lumiverse-border,#888);border-radius:8px;font:12px/1.5 system-ui}
/* Extra root specificity beats vendor CSS loaded later without changing vendor bytes. */
#mari-token-receipt[id]{color:var(--lumiverse-text,#eee);background:var(--lumiverse-bg,#171717);border-color:var(--lumiverse-border,#444);box-shadow:var(--lumiverse-shadow-xl,0 14px 42px #0503128c)}
#mari-token-receipt[id] .tr-head,#mari-token-receipt[id] .tr-total,#mari-token-receipt[id] details{border-color:var(--lumiverse-border,#444)}
#mari-token-receipt[id] button{color:inherit;background:var(--lumiverse-fill,#292929);border-color:var(--lumiverse-border,#555)}
#mari-token-receipt[id] .tr-icon-btn{background:transparent;border-color:transparent}
#mari-token-receipt[id] button:hover,#mari-token-receipt[id] .tr-icon-btn[aria-pressed="true"]{background:var(--lumiverse-fill-hover,#292929);border-color:var(--lumiverse-border-hover,#555)}
#mari-token-receipt[id] .tr-icon-btn:focus-visible{outline-color:var(--lumiverse-primary,#ffb3d9)}
#mari-token-receipt[id] input,#mari-token-receipt[id] select,#mari-token-receipt[id] textarea{color:inherit;background:var(--lumiverse-fill,#181818);border-color:var(--lumiverse-border,#555)}
#mari-token-receipt[id] input[type="checkbox"]{accent-color:var(--lumiverse-primary,#ffb3d9)}
#mari-token-receipt[id] .tr-muted,#mari-token-receipt[id] .tr-toggle small{color:var(--lumiverse-text-muted,#aaa);opacity:1}
#mari-token-receipt[id] label{opacity:1}
#mari-token-receipt[id] .tr-toggle{border-color:var(--lumiverse-border,#444)}
#mari-token-receipt[id] .tr-help-note{background:var(--lumiverse-fill-subtle,#292929);border-color:var(--lumiverse-border,#444)}
#mari-token-receipt[id] .tr-warn{color:var(--lumiverse-text-muted,#f5b84b)}
#mari-token-receipt[id] .tr-error{color:var(--lumiverse-danger,#ff6b9d)}
#mari-token-receipt[id] .tr-tier{color:var(--lumiverse-text,#f5c66d);background:var(--lumiverse-fill-subtle,#171717);border-color:var(--lumiverse-border,#444)}
`;
  doc.head.append(style);
  const status = doc.createElement("div");
  status.className = "lv-receipt-status";
  status.hidden = true;
  hub.attachStatus(status);
  const close = () => {
    selectionVersion++;
    doc.getElementById(ROOT)?.querySelector('[data-act="close"]')?.click();
    selected = null;
    selectedElement = null;
    hub.sync();
  };
  function indexFor(card) {
    const segment = [...card.querySelectorAll("span")].find((el) => /^#\d+$/.test(el.textContent.trim()));
    return segment ? Number(segment.textContent.trim().slice(1)) : undefined;
  }
  function createBridge(card, id, live, signature) {
    const wrapper = doc.createElement("div");
    wrapper.dataset.lvReceipt = "true";
    const bubble = card.dataset.component === "BubbleMessage";
    if (bubble)
      wrapper.dataset.component = "ChatArea.Conversation";
    const bridge = doc.createElement("div");
    bridge.className = "lv-receipt-bridge";
    bridge.dataset.messageId = id;
    bridge.dataset.messageRole = "assistant";
    if (card.hasAttribute("aria-busy"))
      bridge.setAttribute("aria-busy", card.getAttribute("aria-busy"));
    if (Number.isInteger(live?.swipe_id)) {
      const swipes = doc.createElement("span");
      swipes.className = "mari-message-swipes";
      swipes.hidden = true;
      const input = doc.createElement("input");
      input.value = String(live.swipe_id + 1);
      swipes.append(input);
      bridge.append(swipes);
    }
    const index = live?.index_in_chat ?? indexFor(card);
    if (Number.isInteger(index))
      bridge.dataset.index = String(index);
    const actions = doc.createElement("span");
    actions.className = "mari-message-actions";
    bridge.append(actions);
    if (!bubble) {
      const name = doc.createElement("span");
      name.className = "mari-message-name";
      name.hidden = true;
      const time = doc.createElement("span");
      time.className = "lv-receipt-time";
      if (createdAt(live))
        time.textContent = new Date(createdAt(live)).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });
      const label = doc.createElement("span");
      label.className = "lv-receipt-usage";
      const usage = live && mapUsage(live);
      if (usage) {
        label.title = `${usage.model} · ${usage.tokensPrompt} → ${usage.tokensCompletion} tok · cache hit ${usage.tokensCachedPrompt} · cache write ${usage.tokensCacheWritePrompt}`;
        label.textContent = `${usage.model} · ${usage.tokensPrompt.toLocaleString()} → ${usage.tokensCompletion.toLocaleString()} tok`;
      }
      bridge.append(name, time, label);
    }
    wrapper.append(bridge);
    const footer = card.querySelector('[data-spindle-mount="message_footer"]');
    (footer || card).append(wrapper);
    wrappers.set(card, { wrapper, bridge, id, signature });
  }
  function sync() {
    scheduled = false;
    if (stopped || !started)
      return;
    if (chatId !== source.chat()) {
      close();
      source.invalidate();
      chatId = source.chat();
      for (const e of wrappers.values())
        e.wrapper.remove();
      wrappers.clear();
    }
    for (const [card, entry] of wrappers) {
      if (!card.isConnected || !entry.wrapper.isConnected || card.dataset.messageId !== entry.id) {
        entry.wrapper.remove();
        wrappers.delete(card);
      }
    }
    const recent = new Map(source.recent().map((m) => [m.id, m]));
    for (const card of doc.querySelectorAll(CARDS)) {
      if (!chatId || card.dataset.part === "user")
        continue;
      const id = card.dataset.messageId;
      if (!id)
        continue;
      const live = recent.get(id);
      const signature = `${card.dataset.component}:${card.dataset.part}:${card.getAttribute("aria-busy")}:${live ? revision(live) : "unloaded"}`;
      const old = wrappers.get(card);
      if (old?.signature === signature)
        continue;
      if (old) {
        if (old.bridge === selectedElement)
          close();
        old.wrapper.remove();
        wrappers.delete(card);
      }
      createBridge(card, id, live, signature);
    }
    hub.sync();
  }
  function schedule() {
    if (scheduled || stopped)
      return;
    scheduled = true;
    queueMicrotask(sync);
  }
  async function select(element, signal) {
    const version = ++selectionVersion;
    const current = source.chat();
    const id = element?.dataset.messageId;
    const index = element?.dataset.index !== undefined ? Number(element.dataset.index) : undefined;
    const message = await source.read(current, id, index, signal);
    if (stopped || version !== selectionVersion || current !== source.chat() || !element.isConnected)
      throw new DOMException("Aborted", "AbortError");
    selected = message;
    selectedElement = element;
    return message;
  }
  const receipt = {
    pricing: (value) => hub.pricing(value),
    rendered: (usage, cost, body) => {
      const mapped = selected && mapUsage(selected);
      hub.rendered({ ...usage, transportProvider: mapped?.transportProvider, notes: usage.notes ?? mapped?.notes }, cost, body);
    },
    currentChatId: source.chat,
    consumeRevision: () => source.consumeRevision(),
    prepare: (element) => select(element),
    screenUsage: () => {
      const usage = selected && mapUsage(selected);
      if (!usage)
        return null;
      const { tokensReasoning, geminiDirectApi, notes, ...screen } = usage;
      return {
        ...screen,
        provider: "unknown",
        providerInferred: true,
        geminiCacheUnknown: geminiDirectApi === true,
        notes: notes.filter((note) => !note.startsWith("추론 "))
      };
    }
  };
  async function route(input, init = {}) {
    if (stopped)
      throw new DOMException("Aborted", "AbortError");
    const path = String(input);
    const match = path.match(/^\/api\/chats\/([^/]+)\/(messages|peek-prompt)$/);
    if (match) {
      const requestedChat = decodeURIComponent(match[1]);
      if (requestedChat !== source.chat())
        throw new DOMException("Aborted", "AbortError");
      if (match[2] === "messages")
        return new Response(JSON.stringify(source.metadata(selected)), { headers: { "Content-Type": "application/json" } });
      const { messageId } = JSON.parse(init.body || "{}");
      const element = [...wrappers.values()].find((e) => e.id === messageId)?.bridge;
      if (!element)
        throw new Error("메시지가 더 이상 화면에 없습니다.");
      const generationInfo = mapUsage(await select(element, init.signal));
      return new Response(JSON.stringify({ generationInfo }), { headers: { "Content-Type": "application/json" } });
    }
    const url = new URL(path, win.location.href);
    if (url.origin !== "https://api.frankfurter.dev" || url.pathname !== "/v1/latest" || !["USD", "CNY"].includes(url.searchParams.get("from")) || url.searchParams.get("to") !== "KRW")
      throw new Error("Unsupported receipt request");
    const controller = new AbortController;
    requests.add(controller);
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      return await fetchBase(url.href, { ...init, credentials: "omit", signal: controller.signal });
    } finally {
      clearTimeout(timer);
      requests.delete(controller);
    }
  }
  async function begin() {
    try {
      const saved = await storage.get();
      if (stopped)
        return;
      status.hidden = true;
      if (doc.getElementById(ROOT))
        throw new Error("Token Cost Receipt가 이미 실행 중입니다.");
      started = true;
      const marinara = {
        extension: { id: "token_cost_receipt_lv" },
        receipt,
        storage: {
          get: async () => saved,
          patch: async (value) => {
            try {
              return await storage.patch(value);
            } catch (error) {
              if (!stopped) {
                status.textContent = `영수증 설정 저장 실패: ${error.message}`;
                status.hidden = false;
                hub.showFailure("영수증 설정을 저장하지 못했습니다. 다시 시도해 주세요.");
              }
              throw error;
            }
          }
        },
        onCleanup: (fn) => disposers.push(fn)
      };
      const scopedDocument = new Proxy(doc, { get(target, property) {
        if (property === "querySelectorAll")
          return (selector) => selector === "[data-message-id]" ? [...wrappers.values()].map((entry) => entry.bridge) : target.querySelectorAll(selector);
        const value = Reflect.get(target, property, target);
        return typeof value === "function" ? value.bind(target) : value;
      } });
      const execute = new win.Function("marinara", "fetch", "document", original);
      execute(marinara, route, scopedDocument);
      observer = new win.MutationObserver(schedule);
      observer.observe(doc.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["data-part", "data-message-id", "data-component", "aria-busy", "hidden", "style"]
      });
      sync();
    } catch (error) {
      if (stopped)
        return;
      status.textContent = `Token Cost Receipt 시작 실패: ${error.message} · 확장을 다시 켜 주세요.`;
      status.hidden = false;
      hub.showFailure("영수증 설정을 불러오지 못했습니다. 확장을 다시 켜 주세요.");
    }
  }
  const ready = begin();
  disposers.push(ctx.state.subscribe("chat.active", () => {
    close();
    source.invalidate();
    hub.chatChanged();
    schedule();
  }));
  for (const event of ["MESSAGE_EDITED", "MESSAGE_SWIPED", "MESSAGE_DELETED", "GENERATION_ENDED", "GENERATION_METRICS_READY"]) {
    disposers.push(ctx.events.on(event, (payload) => {
      if (payload?.chatId && payload.chatId !== source.chat())
        return;
      const changedId = payload?.messageId || payload?.message?.id;
      if (!changedId || selected?.id === changedId)
        close();
      source.invalidate();
      schedule();
      const timer = setTimeout(() => {
        timers.delete(timer);
        schedule();
      }, 0);
      timers.add(timer);
    }));
  }
  const cleanup = () => {
    if (stopped)
      return;
    stopped = true;
    observer?.disconnect();
    source.dispose();
    storage.dispose();
    for (const timer of timers)
      clearTimeout(timer);
    for (const controller of requests)
      controller.abort();
    for (const dispose of disposers.splice(0).reverse()) {
      try {
        dispose();
      } catch {}
    }
    for (const { wrapper } of wrappers.values())
      wrapper.remove();
    wrappers.clear();
    style.remove();
    status.remove();
  };
  cleanup.ready = ready;
  disposers.push(ctx.events.on("SPINDLE_EXTENSION_STATUS", (payload) => {
    if (payload?.name === MANIFEST_NAME && payload.operation === "removed")
      cleanup();
  }));
  return cleanup;
}

// src/frontend.js
function setup(ctx) {
  return mount(ctx, receipt_default);
}
export {
  setup
};

// Frozen practice baseline tuned on public stage 1, seed 7.
// No engine imports, hidden matrix, future observations or level-specific move list.
export const agent={
    model:"Bolo tracking baseline",modelVersion:"1.0",method:"classical",
    botVersion:"1.0.0",rulesVersion:"tracking-1",study:"retry",
    knowledge:"Tuned on original stage 1 seed 7. Public practice only.",
    trainingSet:"original/1/7",checkpoint:"tracking-1"
};
const clamp=n=>Math.max(-16,Math.min(16,Math.round(n)));
export function steer({tick,research:{ball:b,paddle:p}},swing=23){
    // Lead horizontally. Vary contact along the paddle and alternate attack and retreat.
    const offset=Math.sin((tick+58)/10)*swing;
    return {ticks:4,dx:clamp((b.x-p.x+offset+b.vx*3)/6),
        dy:clamp((b.y-p.y+(tick%48<24?10:48))/6)};
}

export async function play(dispatch,level=1,seed=7,trial=null){
    const rules=trial ? {...agent,...trial.metadata,rulesVersion:"tracking-1/swing-"+trial.swing} : agent;
    const {id}=await dispatch("create",{game:"bolo",generation:"bolo-classic",bank:"original",
        platform:"atari-st-mono",mode:"research",participant:"bot",control:"reactive",
        level,seed,discipline:"simulation-time",policy:"practice",agent:rules});
    try{
        for(let n=0;n<(trial?100:480);n++){
            const observation=await dispatch("observe",{id});
            const result=await dispatch("step",{id,inputs:[steer(observation,trial?.swing)]});
            if(result.status!=="running") break;
        }
        const replay=await dispatch("export",{id});
        const {valid}=await dispatch("verify",{replay});
        if(!valid) throw Error("Replay mismatch");
        return replay;
    }finally{await dispatch("close",{id}).catch(()=>{});}
}

// Bounded empirical rule selection. Never overwrite the frozen reference bot.
export async function train(dispatch,record){
    const started=performance.now();
    const trials=[];
    for(const swing of [0,23]){
        const replay=await play(dispatch,1,7,{swing,metadata:{checkpoint:"candidate-"+swing}});
        await record(replay);
        trials.push({swing,ticks:replay.result.bestTicks});
    }
    const best=trials.filter(t=>t.ticks!==null).sort((a,b)=>a.ticks-b.ticks)[0];
    if(!best) throw Error("No successful training candidate");
    const metadata={trainingRuns:trials.length,checkpoint:"tracking-1/swing-"+best.swing,
        knowledge:"Selected on original/1/7. Public stage 2 is a practice probe, not a blind test.",
        software:"Node.js",softwareVersion:process.version};
    const probe=await play(dispatch,2,7,{swing:best.swing,metadata});
    await record(probe);
    return {trials,selected:best.swing,probe:probe.result,elapsedMs:Math.round(performance.now()-started)};
}

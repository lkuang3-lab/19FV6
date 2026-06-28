const $ = id => document.getElementById(id);

let audioCtx=null, heartbeat=null, ambience=null;
function audio(){
  if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
}
function beep(freq,dur,type="sine",gainVal=.04){
  audio();
  const osc=audioCtx.createOscillator(), gain=audioCtx.createGain();
  osc.type=type; osc.frequency.value=freq; gain.gain.value=gainVal;
  osc.connect(gain); gain.connect(audioCtx.destination);
  osc.start(); gain.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+dur); osc.stop(audioCtx.currentTime+dur);
}
function sfx(name){
  if(name==="click") beep(260,.05,"triangle",.025);
  if(name==="danger"){beep(110,.16,"sawtooth",.055); setTimeout(()=>beep(80,.2,"sawtooth",.04),130);}
  if(name==="button"){beep(520,.08,"sine",.04); setTimeout(()=>beep(780,.08,"sine",.03),80);}
  if(name==="shock"){beep(70,.22,"sawtooth",.08); setTimeout(()=>beep(55,.3,"sawtooth",.05),160);}
  if(name==="alarm"){beep(740,.18,"square",.05); setTimeout(()=>beep(740,.18,"square",.05),300);}
  if(name==="ding"){beep(880,.12,"sine",.06); setTimeout(()=>beep(1170,.16,"sine",.04),120);}
  if(name==="step"){beep(90,.08,"square",.03); setTimeout(()=>beep(80,.08,"square",.025),180); setTimeout(()=>beep(90,.08,"square",.03),340);}
  if(name==="safe"){beep(520,.12,"sine",.04); setTimeout(()=>beep(650,.2,"sine",.04),130);}
  if(name==="fail"){beep(120,.25,"sawtooth",.07); setTimeout(()=>beep(80,.35,"sawtooth",.06),220);}
}
function startAmbience(){
  audio(); if(ambience) return;
  const osc=audioCtx.createOscillator(), gain=audioCtx.createGain();
  osc.type="sine"; osc.frequency.value=47; gain.gain.value=.012;
  osc.connect(gain); gain.connect(audioCtx.destination); osc.start(); ambience={osc,gain};
}
function stopAmbience(){ if(!ambience)return; ambience.gain.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+.4); ambience.osc.stop(audioCtx.currentTime+.45); ambience=null; }
function startHeartbeat(){ if(heartbeat)return; heartbeat=setInterval(()=>{beep(65,.1,"sine",.045); setTimeout(()=>beep(55,.14,"sine",.035),180);},900); }
function stopHeartbeat(){ if(heartbeat){clearInterval(heartbeat); heartbeat=null;} }


function openIntroDoors(){
  $("introDoorLeft")?.classList.add("open");
  $("introDoorRight")?.classList.add("open");
  $("corridorLabel")?.classList.add("show");
}

function closeIntroDoors(){
  $("introDoorLeft")?.classList.remove("open");
  $("introDoorRight")?.classList.remove("open");
  $("corridorLabel")?.classList.remove("show");
}

function strangerWalkOut(){
  $("introStranger")?.classList.add("walk-out");
}

function strangerSprintOut(){
  $("introStranger")?.classList.remove("walk-out");
  $("introStranger")?.classList.add("sprint-out");
}

function animateElevatorMove(targetFloor, after){
  const box = $("elevatorBox");
  box.classList.add("moving");
  $("doorText").textContent = "运行中";
  setTimeout(() => {
    state.floor = targetFloor;
    box.classList.remove("moving");
    sfx("ding");
    render();
    if(after) after();
  }, 650);
}

function animateDoorOpenClose(after){
  state.door = "open";
  render();
  setTimeout(() => {
    state.door = "closed";
    render();
    if(after) after();
  }, 650);
}

function updateAtmosphere(){
  $("alarmOverlay").classList.toggle("hidden", state.alarm !== "active");
  $("game").classList.toggle("alarm-mode", state.alarm === "active");
  $("game").classList.toggle("search-mode", state.phase === "PHASE II / SEARCH");
  $("signalText").classList.toggle("radio-noise", state.guardActive);
}


function fpResetClasses(){
  $("cinemaElevator")?.classList.remove("look-panel", "look-up", "fp-shake", "lights-fail");
}

function fpHandTap(){
  const h = $("fpHand");
  h?.classList.add("show");
  setTimeout(()=>h?.classList.add("tap"), 120);
  setTimeout(()=>h?.classList.remove("show", "tap"), 650);
}

function runFloorChaos(){
  const display = $("introFloor");
  const values = ["18", "19", "ERR", "██", "17", "ERR", "18", "SYSTEM"];
  let i = 0;
  display.classList.add("chaos");
  const timer = setInterval(() => {
    display.textContent = values[i % values.length];
    i++;
    if(i > 13){
      clearInterval(timer);
      display.classList.remove("chaos");
      display.textContent = "SYSTEM";
    }
  }, 85);
}

const introSteps = [
  ["黑屏中，远处传来一声电梯到站提示。", "openingDing"],
  ["电梯门已经打开。你向里面走去。", "fpWalkIn"],
  ["你进入电梯，站定。", "youInside"],
  ["余光里，一个陌生人走了进来，站在你的右侧。", "strangerEnter"],
  ["你们互不认识。电梯里只有灯管的电流声。", ""],
  ["你低头看向控制面板。", "lookPanel"],
  ["右侧伸来一只手，按下了 17 楼。", "press17"],
  ["你的手伸向按钮，按下 19 楼。", "press19"],
  ["你住在这栋楼的顶层。这是你每天都会按下的按钮。", "homeCaption"],
  ["你抬头看向电梯门。", "lookUp"],
  ["电梯门缓缓关闭。", "openingDoorClose"],
  ["楼层显示停在 17。电梯开始上升。", "elevatorRise"],
  ["楼层显示变为 18。", "show18"],
  ["突然，电梯猛烈抖动。", "shake", true],
  ["楼层数字疯狂跳动。", "chaosFloor", true],
  ["17。18。19。ERR。██。ERR。", "chaosMore", true],
  ["显示器最终停在：SYSTEM ACCESS。", "systemAccess", true],
  ["系统接管完成。欢迎进入：十九层追逐博弈。", "system"],
  ["本轮游戏，仅允许一名参与者存活。", "heartbeat", true],
  ["你：逃逸者。陌生人：追击者。", ""],
  ["本局不存在弃权，不存在合作，不存在平局。", ""],
  ["败者将立即终止生命。", "flash", true],
  ["规则载入：逃逸者可充分利用电梯内的一切设施。", "alarm"],
  ["目前已开放设施：报警按钮。", ""],
  ["报警将呼叫守卫，但也会暴露：逃逸者仍在电梯内。", "", true],
  ["守卫不是游戏参与者。他不知道谁是逃逸者，谁是追击者。", ""],
  ["如果逃逸者先找到守卫，并完成身份确认，追击者失败。", ""],
  ["如果追击者先找到守卫，他可以尝试误导守卫。", ""],
  ["守卫有 50% 概率相信追击者，50% 概率保持警惕。", ""],
  ["若守卫被骗离开建筑，报警按钮进入5分钟冷却。", ""],
  ["17楼。电梯门打开。", "doorOpen"],
  ["追击者快速离开电梯。", "fastExit"],
  ["门正在关闭。", "doorSlit"],
  ["追击权限已开放。", "", true],
  ["最后一秒，他突然冲向楼梯。", "sprint", true],
  ["脚步声越来越远。", "stepsAway", true],
  ["这不是逃跑。这是一场预测。", ""],
  ["逃逸者行动开始。", "enter"]
];

let introIndex = 0;
function nextIntro(){
  sfx("click");
  if(introIndex >= introSteps.length){ enterGame(); return; }
  const [text, action, danger] = introSteps[introIndex++];
  $("introText").textContent = text;
  $("introText").classList.toggle("danger", !!danger);
  if(action==="show") startAmbience();
  if(action==="openingDing"){ startAmbience(); $("introFloor").textContent="17"; sfx("ding"); }
  if(action==="fpWalkIn"){ $("introFloor").textContent="17"; openIntroDoors(); $("cinemaElevator").classList.add("walk-in"); }
  if(action==="youInside"){ $("cinemaElevator").classList.remove("walk-in"); }
  if(action==="strangerEnter"){ $("introStranger")?.classList.add("entered"); }
  if(action==="lookPanel"){ $("cinemaElevator").classList.add("look-panel"); }
  if(action==="press17"){ $("intro17").classList.add("lit"); $("introFloor").textContent="17"; sfx("button"); }
  if(action==="press19"){ fpHandTap(); $("intro19").classList.add("lit"); $("introFloor").textContent="17"; sfx("button"); }
  if(action==="homeCaption"){ $("homeCaption")?.classList.add("show"); }
  if(action==="lookUp"){ $("cinemaElevator").classList.remove("look-panel"); $("cinemaElevator").classList.add("look-up"); $("homeCaption")?.classList.remove("show"); }
  if(action==="openingDoorClose"){ closeIntroDoors(); sfx("click"); }
  if(action==="elevatorRise"){ $("introFloor").textContent="17"; $("cinemaElevator").classList.add("fp-shake"); setTimeout(()=>$("cinemaElevator").classList.remove("fp-shake"),900); }
  if(action==="show18"){ $("introFloor").textContent="18"; sfx("button"); }
  if(action==="shake"){ $("cinemaElevator").classList.add("fp-shake", "lights-fail"); sfx("shock"); setTimeout(()=>$("cinemaElevator").classList.remove("fp-shake"),1300); setTimeout(()=>$("cinemaElevator").classList.remove("lights-fail"),1700); }
  if(action==="chaosFloor"){ runFloorChaos(); sfx("danger"); }
  if(action==="chaosMore"){ runFloorChaos(); sfx("shock"); }
  if(action==="systemAccess"){ $("introFloor").textContent="SYSTEM"; }
  if(action==="error"){ $("introFloor").textContent="ERR"; $("introFloor").classList.add("glitch"); sfx("danger"); }
  if(action==="system"){ $("introFloor").textContent="SYSTEM"; }
  if(action==="heartbeat"){ startHeartbeat(); }
  if(action==="flash"){ $("introFlash").classList.add("flash"); sfx("danger"); setTimeout(()=>$("introFlash").classList.remove("flash"),400); }
  if(action==="alarm"){ $("introAlarm").classList.add("lit"); sfx("alarm"); }
  if(action==="ding") sfx("ding");
  if(action==="doorOpen"){ $("introFloor").textContent="17"; $("cinemaElevator").classList.remove("look-up", "look-panel"); sfx("ding"); openIntroDoors(); }
  if(action==="walkOut"){ sfx("step"); strangerWalkOut(); }
  if(action==="fastExit"){ sfx("step"); $("introStranger")?.classList.add("fast-exit"); }
  if(action==="doorClose"){ closeIntroDoors(); sfx("click"); }
  if(action==="doorSlit"){ closeIntroDoors(); $("doorSlit")?.classList.add("show"); sfx("click"); }
  if(action==="sprint"){ sfx("step"); strangerSprintOut(); $("introStranger")?.classList.add("sprint-out"); }
  if(action==="stepsAway"){ sfx("step"); setTimeout(()=>sfx("step"), 280); }
  if(action==="step") sfx("step");
  if(action==="enter") enterGame();
}
$("intro").addEventListener("click", e => { if(e.target.id!=="skipIntro") nextIntro(); });
$("skipIntro").addEventListener("click", e => { e.stopPropagation(); enterGame(); });
function enterGame(){
  stopHeartbeat(); stopAmbience();
  $("intro").classList.add("done");
  setTimeout(()=>{$("intro").style.display="none"; $("game").classList.remove("hidden");},500);
}

function initialState(){
  return {
    round: 1, floor: 17, door: "closed", phase: "PHASE I / PREDICTION",
    alarm: "available", cooldown: 0, guardActive: false, guardFloor: null,
    guardJudgement: null, hiddenPursuerPlan: null, alarmUsedThisRound:false,
    gameOver: false, log: [], secret: []
  };
}
let state = initialState();

function randChoice(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function log(text){ state.log.push({round: state.round, text}); renderLog(); }
function secret(text){ state.secret.push({round: state.round, text}); }

function render(){
  $("roundText").textContent = state.round;
  $("floorText").textContent = `${state.floor}F`;
  $("doorText").textContent = state.door === "open" ? "门已打开" : "门已关闭";
  $("phaseBadge").textContent = state.phase;
  $("alarmText").textContent = state.alarm === "available" ? "可使用" :
    state.alarm === "active" ? "已启动" :
    state.alarm === "cooldown" ? `冷却中 ${state.cooldown}:00` : "已使用";
  $("signalText").textContent = state.guardActive ? signalText() : "未介入";
  $("goalText").textContent = state.guardActive ? "寻找守卫并完成身份确认" : "预测并脱离追击者";

  const pos = {17:"242px",18:"127px",19:"12px"}[state.floor] || "242px";
  $("elevatorBox").style.top = pos;
  $("elevatorBox").classList.toggle("open", state.door==="open");
  if(state.guardActive){
    $("guardDot").classList.add("active");
    $("guardDot").style.top = guardTop();
  } else $("guardDot").classList.remove("active");

  renderTurn();
  renderAlarm();
  updateAtmosphere();
}
function guardTop(){
  if(state.guardFloor >= 19) return "22px";
  if(state.guardFloor >= 18) return "137px";
  if(state.guardFloor >= 17) return "252px";
  return "300px";
}
function signalText(){
  const d = Math.abs(state.floor - state.guardFloor);
  if(d===0) return "信号100%：守卫同层";
  if(d<=1) return "信号强烈：守卫很近";
  if(d<=3) return "收到……有人吗……";
  return "滋……信号很弱";
}
function renderLog(){
  $("playerLog").innerHTML = state.log.map(x=>`<div class="log-entry"><b>Round ${x.round}</b>　${x.text}</div>`).join("");
  $("playerLog").scrollTop = $("playerLog").scrollHeight;
}

function renderTurn(){
  const actions = $("actionButtons");
  actions.innerHTML = "";
  if(state.gameOver){
    $("turnTitle").textContent = "游戏结束";
    $("turnNarrative").textContent = "胜负已定。下方已生成完整回合回放。";
    return;
  }
  if(state.round === 1){
    $("turnTitle").textContent = "第一回合：追击者出电梯";
    $("turnNarrative").textContent = "17楼门已关闭。你只听见楼梯方向传来脚步声。你不知道追击者去了哪里。";
    addAction("留在电梯，继续上行", chooseStay);
    addAction("开门观察17楼", chooseOpen17, "secondary");
    addAction("立刻前往18楼", chooseGo18, "secondary");
    return;
  }
  if(state.phase === "PHASE II / SEARCH"){
    $("turnTitle").textContent = `第${state.round}回合：寻找守卫`;
    $("turnNarrative").textContent = "报警已经启动。你不知道守卫具体在哪，只能通过无线电信号判断方向。追击者的行动不会显示。";
    addAction("留在电梯，继续听无线电", searchStay);
    addAction("向信号更强的楼层移动", searchMove);
    addAction("离开电梯寻找守卫", searchExit, "secondary");
    return;
  }
  if(state.floor === 18){
    $("turnTitle").textContent = `第${state.round}回合：18楼`;
    $("turnNarrative").textContent = "电梯接近18楼。你可以选择是否开门制造信息差。";
    addAction("不停靠，继续前往19楼", chooseGo19);
    addAction("在18楼开门", chooseOpen18, "secondary");
    return;
  }
  if(state.floor === 19){
    $("turnTitle").textContent = `第${state.round}回合：19楼`;
    $("turnNarrative").textContent = "19楼到达。这里不是必然终点，你可以选择继续利用电梯。";
    addAction("立刻关门并向下移动", chooseDown);
    addAction("走出电梯", chooseLeave19, "danger");
    addAction("留在电梯等待", chooseWait19, "secondary");
  }
}
function addAction(text, fn, cls=""){
  const b=document.createElement("button");
  b.textContent=text;
  if(cls) b.className=cls;
  b.onclick=fn;
  $("actionButtons").appendChild(b);
}
function renderAlarm(){
  const btn = $("alarmButton");
  btn.classList.toggle("active", state.alarm==="active");
  if(state.gameOver){ btn.disabled=true; return; }
  btn.disabled = state.alarm !== "available" || state.alarmUsedThisRound;
  btn.textContent = state.alarm === "available" ? (state.alarmUsedThisRound ? "本回合已报警" : "使用报警按钮") :
    state.alarm === "active" ? "报警已启动" :
    state.alarm === "cooldown" ? `报警冷却中：${state.cooldown}:00` : "报警不可用";
}
$("alarmButton").onclick = () => {
  if(state.alarm !== "available" || state.gameOver || state.alarmUsedThisRound) return;
  state.alarm = "active";
  state.phase = "PHASE II / SEARCH";
  state.guardActive = true;
  state.guardFloor = randChoice([14,15,16,17,18,19]);
  state.guardJudgement = Math.random() < 0.5 ? "deceived" : "alert";
  state.hiddenPursuerPlan = randChoice(["guardFirst","huntEscapee","block19"]);
  state.alarmUsedThisRound = true;
  sfx("alarm");
  setTimeout(()=>sfx("alarm"), 650);
  log("你按下报警按钮。警报启动。红光开始闪烁。系统广播：逃逸者仍位于电梯内。");
  log("第三方介入。守卫已进入建筑，但位置未知。");
  secret(`追击者收到报警信息，并选择隐藏策略：${state.hiddenPursuerPlan}。`);
  render();
};

function chooseStay(){ log("你选择留在电梯，继续上行。"); state.door="closed"; secret("追击者在楼梯间移动，但逃逸者视角不可见。"); animateElevatorMove(18, nextRound); }
function chooseOpen17(){ state.door="open"; render(); log("你选择重新打开17楼电梯门。门打开的一瞬间，走廊空无一人。"); if(Math.random()<0.35) return lose("你开门暴露过早。追击者尚未离开足够距离，回头完成截获。"); log("你及时关门，保住了电梯保护。"); setTimeout(()=>{ state.door="closed"; render(); animateElevatorMove(18, nextRound); }, 650); }
function chooseGo18(){ log("你让电梯前往18楼。"); animateElevatorMove(18, nextRound); }
function chooseGo19(){ log("你选择不停靠18楼，继续前往19楼。"); animateElevatorMove(19, nextRound); }
function chooseOpen18(){ state.door="open"; render(); log("你在18楼开门。你听见楼梯间有短暂回声，但无法判断追击者位置。"); if(Math.random()<0.5) return lose("18楼是追击者最强的信息节点。你在开门窗口被预测。"); log("你及时关门，追击者没有在窗口形成接触。"); setTimeout(()=>{ state.door="closed"; render(); animateElevatorMove(19, nextRound); }, 650); }
function chooseDown(){ log("你在19楼立刻关门，并让电梯向下移动。"); $("elevatorBox").classList.add("moving"); sfx("click"); setTimeout(()=>$("elevatorBox").classList.remove("moving"),650); return win("你没有离开电梯。追击者即使抵达19楼楼梯口，也只能观察，无法形成同层接触。"); }
function chooseLeave19(){ log("你在19楼走出电梯。"); if(Math.random()<0.55) return lose("你离开了电梯保护。追击者在19楼形成同层截获。"); return win("追击者未能与你形成同层接触。逃逸者胜出。"); }
function chooseWait19(){ log("你选择留在电梯内等待。"); return win("电梯门关闭前，追击者未能与逃逸者形成同层有效接触。"); }

function searchStay(){ log("你留在电梯里，继续听无线电信号。"); maybePursuerMeetsGuard(); }
function searchMove(){ log("你根据无线电信号移动到更接近守卫的楼层。"); if(state.floor < state.guardFloor) state.floor++; else if(state.floor > state.guardFloor) state.floor--; checkGuardianContact(); }
function searchExit(){ log("你离开电梯，主动寻找守卫。"); if(Math.random()<0.35) return lose("离开电梯后，你失去保护。追击者利用楼梯速度优势完成截获。"); if(state.floor < state.guardFloor) state.floor++; else if(state.floor > state.guardFloor) state.floor--; checkGuardianContact(); }
function maybePursuerMeetsGuard(){
  if(state.hiddenPursuerPlan === "guardFirst" && Math.random()<0.55){
    log("无线电突然中断。系统提示：守卫已被其他人接触。");
    if(state.guardJudgement === "deceived"){
      state.alarm="cooldown"; state.cooldown=5; state.guardActive=false;
      log("守卫接受了对方解释，离开建筑。本次报警失效，5分钟后才可再次报警。");
      secret("追击者先找到守卫，并成功误导守卫。");
      state.phase="PHASE I / PREDICTION"; state.floor=19;
      nextRound(); return;
    } else {
      log("守卫没有相信对方。无线电恢复，守卫继续搜索报警源。");
      secret("追击者先找到守卫，但守卫保持警惕。");
    }
  }
  nextRound();
}
function checkGuardianContact(){
  if(state.floor === state.guardFloor){
    log("无线电信号达到100%。你看见守卫。身份确认开始。");
    if(Math.random()<0.25) return lose("身份确认尚未完成，追击者抢在保护协议启动前赶到。");
    return win("身份确认完成。保护协议启动。追击者失败。");
  }
  maybePursuerMeetsGuard();
}
function nextRound(){
  state.round++;
  state.alarmUsedThisRound=false;
  if(state.alarm==="cooldown"){
    state.cooldown--;
    if(state.cooldown<=0){ state.alarm="available"; log("报警按钮冷却结束，可以再次使用。"); }
  }
  render();
}
function win(reason){ state.gameOver=true; log(reason); sfx("safe"); $("resultBox").style.color="var(--safe)"; $("resultBox").textContent="结果：逃逸者胜出。"; renderReplay(reason,true); render(); }
function lose(reason){ state.gameOver=true; log(reason); sfx("fail"); $("resultBox").style.color="var(--danger)"; $("resultBox").textContent="结果：追击者胜出。"; renderReplay(reason,false); render(); }
function renderReplay(finalReason, escaped){
  const publicLines = state.log.map(x=>`<div class="replay-entry"><b>Round ${x.round}</b>　${x.text}</div>`).join("");
  const secretLines = state.secret.map(x=>`<div class="replay-entry"><b>隐藏信息</b>　${x.text}</div>`).join("");
  const summary = `<div class="replay-entry"><b>总结</b>　${escaped ? "逃逸者通过信息控制或守卫保护赢得本局。" : "追击者通过预测、截获或误导守卫赢得本局。"}</div><div class="replay-entry"><b>关键原因</b>　${finalReason}</div>`;
  $("replayBox").innerHTML = publicLines + secretLines + summary;
  $("restartButton").classList.remove("hidden");
}
$("restartButton").onclick = () => {
  state = initialState();
  $("resultBox").style.color="var(--text)";
  $("resultBox").textContent="游戏进行中。";
  $("replayBox").innerHTML="";
  $("restartButton").classList.add("hidden");
  render();
  log("追击者已经离开电梯。游戏从逃逸者视角开始。");
};
render();
log("追击者已经离开电梯。游戏从逃逸者视角开始。");

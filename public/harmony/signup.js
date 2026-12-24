(()=>{
function mount(){
const el=document.getElementById('harmony-signup')
if(!el||el.shadowRoot)return
const root=el.attachShadow({mode:'open'})
const options=(name,values,type='checkbox')=>values.map(v=>'<label class="tick"><input type="'+type+'" name="'+name+'" value="'+v+'" '+(type==='radio'?'required':'')+'>'+v+'</label>').join('')
root.innerHTML=`<style>
*{box-sizing:border-box}section{font:17px/1.45 Georgia,serif;text-align:left;background:#fcf1d9;color:#302514;border:1px solid #cdab64;border-radius:12px;max-width:655px;margin:30px auto;padding:clamp(16px,4vw,36px)}h2{font:normal clamp(26px,4vw,34px)/1.15 Georgia;margin:4px 0 22px;color:#293e31}label,legend{display:block;margin:12px 0 4px}input,textarea,select,button{font:16px Georgia;padding:11px;border:1px solid #9d875f;border-radius:5px;width:100%;background:#fffaf0;color:#302514}button{background:#203f36;color:#fff6df;padding:14px;margin-top:18px;cursor:pointer}fieldset{border:none;margin:0;padding:0;min-width:0}fieldset fieldset{margin-top:16px;border-top:1px solid #d6bd8d}legend{font-weight:bold}.tick{display:inline-flex;align-items:center;gap:7px;margin:6px 16px 0 0;min-height:36px}input[type=checkbox],input[type=radio]{width:19px;height:19px;accent-color:#26463b;margin:0}small{display:block;margin-top:9px}a{color:inherit}#error{color:#862c14}p{margin:0}textarea{resize:vertical}
</style><section><h2>Be first to know when Harmony is printed</h2>
<form><label>Email<input name="email" type="email" required maxlength="254" autocomplete="email"></label>
<label>First name (optional)<input name="first" autocomplete="given-name" maxlength="70"></label>
<label class="tick"><input name="test" type="checkbox">I'd like to playtest Harmony</label>
<fieldset id="details" disabled hidden><legend>About your playtest</legend>
<label>Country<input name="country" autocomplete="country-name" required maxlength="80"></label>
<label>Time zone<input name="zone" required maxlength="80"></label>
<fieldset><legend>How would you play? Choose all that apply.</legend>${options('players',['Solo','With 2','With 3','With 4 or more'])}</fieldset>
<fieldset><legend>Preferred format</legend>${options('format',['Online','Printed copy','Both'],'radio')}</fieldset>
<fieldset><legend>Which modes interest you?</legend>${options('modes',['Within','Between','Beside','Across','Among'])}</fieldset>
<label>How often do you play card or board games?<select name="frequency" required><option value="">Choose one</option><option>Daily</option><option>Weekly</option><option>Monthly</option><option>Less often</option><option>New to games</option></select></label>
<label>Tell us about yourself (optional)<textarea name="about" maxlength="400"></textarea></label>
<label>Instagram or other social handle (optional)<input name="social" maxlength="100"></label>
<label>Rough follower count (optional)<input name="followers" maxlength="24" placeholder="e.g. 1,500"></label>
<fieldset><legend>May we quote your feedback?</legend>${options('quote',['Yes','No'],'radio')}</fieldset>
<label class="tick"><input type="checkbox" name="adult" required>I am 18 or older</label></fieldset>
<p id="error" role="alert"></p><button>Join the Harmony list</button>
<small>We email about Harmony only, and you can unsubscribe any time. <a href="/privacy/" target="_blank">Privacy</a></small></form><p role="status"></p></section>`
let f=root.querySelector('form'),d=root.querySelector('#details'),b=root.querySelector('button'),err=root.querySelector('#error')
f.elements.zone.value=Intl.DateTimeFormat().resolvedOptions().timeZone||''
f.elements.test.onchange=()=>{d.disabled=d.hidden=!f.elements.test.checked;err.textContent='';b.textContent=d.disabled?'Join the Harmony list':'Join the playtest list'}
f.onsubmit=async e=>{
 e.preventDefault();let data=new FormData(f),obj=Object.fromEntries(data)
 if(obj.test)for(let k of ['players','modes']){obj[k]=data.getAll(k);if(!obj[k].length){err.textContent='Choose at least one '+(k=='players'?'player count.':'mode.');f.querySelector('[name='+k+']').focus();return}}
 b.disabled=true;err.textContent=''
 try{let r=await fetch('/api/harmony-signup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(obj)})
 if(!r.ok||!(await r.json()).ok)throw Error()
 f.hidden=true;root.querySelector('[role=status]').textContent="Thank you. We'll write when the next playtest opens."
 }catch{err.textContent='We could not save your signup. Please check your details and try again.';b.disabled=false}
}
}
mount();new MutationObserver(mount).observe(document.body,{childList:true,subtree:true})
})()

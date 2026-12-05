import {login,logout,getUser,handleAuthCallback,acceptInvite,updateUser} from '@netlify/identity';
const $=id=>document.getElementById(id), form=$('calculator');
const ids=['prevention','escape','internal-units','affected-units']; let inviteToken;
const message=text=>{$('auth-message').textContent=text;};
async function api(options={}) {const response=await fetch('/.netlify/functions/estimates',{...options,headers:{'Content-Type':'application/json'},cache:'no-store'}); if(!response.ok)throw new Error('Request failed');return response.json();}
async function loadRecords(){
 const {records,admin}=await api(); const container=$('records');container.replaceChildren();
 if(!records.length){container.textContent='No estimates saved yet.';return;}
 for(const row of records){const button=document.createElement('button');button.type='button';button.style.margin='0 .5rem .5rem 0';button.textContent=`${new Date(row.created_at).toLocaleString()}${admin?` — ${row.owner_email}`:''}`;
 button.addEventListener('click',()=>{form.reset();for(const id of ids) $(id).value=row.inputs[id] || ''; $('prevention').dispatchEvent(new Event('input',{bubbles:true}));$('escape').dispatchEvent(new Event('input',{bubbles:true}));window.scrollTo({top:0,behavior:'smooth'});});container.append(button);}
}
async function showApp(){const user=await getUser();$('auth').hidden=!!user;$('app').hidden=!user;if(!user)return;$('signed-in').textContent=`Signed in as ${user.email||'user'}`;try{await loadRecords();}catch{$('records').textContent='Unable to load saved estimates. Please try again.';}}
$('login-form').addEventListener('submit',async event=>{event.preventDefault();try{await login($('auth-email').value,$('auth-password').value);$('auth-password').value='';await showApp();}catch{message('Sign in failed. Check your email and password and try again.');}});
$('invite-form').addEventListener('submit',async event=>{event.preventDefault();try{await acceptInvite(inviteToken,$('invite-password').value);inviteToken=undefined;$('invite-password').value='';await showApp();}catch{message('Could not accept the invitation. It may have expired.');}});
$('recovery-form').addEventListener('submit',async event=>{event.preventDefault();try{await updateUser({password:$('recovery-password').value});$('recovery-password').value='';$('recovery-form').hidden=true;await showApp();}catch{message('Could not update the password. Request a new reset link.');}});
$('logout').addEventListener('click',async()=>{await logout();form.reset();$('records').replaceChildren();$('save-status').textContent='';await showApp();});
$('save').addEventListener('click',async()=>{if(!form.reportValidity()||$('error').textContent)return; const data=Object.fromEntries(ids.map(id=>[id,$(id).value]));try{await api({method:'POST',body:JSON.stringify(data)});await loadRecords();$('save-status').textContent='Estimate saved.';}catch{$('save-status').textContent='Could not save the estimate. Please try again.';}});
try{const callback=await handleAuthCallback();if(callback?.type==='invite'&&callback.token){inviteToken=callback.token;$('login-form').hidden=true;$('invite-form').hidden=false;$('auth-title').textContent='Accept invitation';message('Choose a password to finish setting up your account.');}else if(callback?.type==='recovery'){$('login-form').hidden=true;$('recovery-form').hidden=false;$('auth-title').textContent='Set a new password';message('Choose a new password to complete your reset.');}else await showApp();}catch{message('The sign-in link could not be processed. Please try again.');}
